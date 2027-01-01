/**
 * [INPUT]: 无外部依赖；接收直接计时分钟数、单价、多 CPT 明细列表、未计时评估标记与 Medicare/AMA 规则模式
 * [OUTPUT]: 导出 8-Minute Rule（CMS 汇总池 + 最大余数分配）与 AMA Substantial Portion Rule（单项 >= 8 分钟独立计单位）纯计算函数、
 *          3 个真实门诊预设、反向单位换算与 CSV 导出工具
 * [POS]: src/lib 的纯计算层，供 BillingUnitsCalculator 与 scripts/guard-bl341-tests.mjs 共用，零 React 依赖
 * [PROTOCOL]: 变更计费阈值、规则差异逻辑、预设或 CSV 字段时同步更新本文件头部与 scripts/guard-bl341-tests.mjs
 */

/* ==================== Types & Constants ==================== */

export type BillingMode = "minutes_to_units" | "multi_cpt" | "units_to_hours";
export type PayerRule = "cms" | "ama";

export interface CptEntry {
  id: number;
  code: string;
  label: string;
  minutes: number;
}

export interface BillingSessionPreset {
  key: "therex_45m" | "mixed_pt_55m" | "manual_estim_38_15";
  label: string;
  description: string;
  singleMinutes: number;
  cpts: CptEntry[];
  untimedEval: boolean;
}

export interface SingleBillingResult {
  mins: number;
  rate: number;
  payerRule: PayerRule;
  cmsUnits: number;
  amaUnits: number;
  activeUnits: number;
  bracket: { min: number; max: number };
  nextThreshold: number;
  minsToNext: number;
  billingHours: number;
  revenue: number;
}

export interface AllocatedCptRow extends CptEntry {
  fullUnits: number;
  remainder: number;
  cmsAllocatedUnits: number;
  amaSeparateUnits: number;
}

export interface MultiCptBillingResult {
  totalTimedMinutes: number;
  cmsTotalUnits: number;
  amaTotalUnits: number;
  untimedUnits: number;
  cmsGrandTotal: number;
  amaGrandTotal: number;
  ruleDifference: number;
  cmsRevenue: number;
  amaRevenue: number;
  rows: AllocatedCptRow[];
}

export interface ReverseBillingResult {
  units: number;
  minMins: number;
  maxMins: number;
  midpoint: number;
  hoursDecimal: number;
  revenue: number;
}

export const BILLING_UNITS_CSV_FILENAME = "8-minute-rule-billing-units.csv";
export const MINUTE_PRESETS = [15, 23, 38, 45, 53, 55, 60, 75] as const;

export const DEFAULT_CPTS: CptEntry[] = [
  { id: 1, code: "97110", label: "Therapeutic Exercise", minutes: 20 },
  { id: 2, code: "97140", label: "Manual Therapy", minutes: 18 },
  { id: 3, code: "97530", label: "Therapeutic Activities", minutes: 17 },
];

export const BILLING_SESSION_PRESETS: BillingSessionPreset[] = [
  {
    key: "therex_45m",
    label: "45m TherEx",
    description: "Single timed CPT 97110 therapeutic exercise session (3 units under CMS & AMA)",
    singleMinutes: 45,
    cpts: [{ id: 1, code: "97110", label: "Therapeutic Exercise", minutes: 45 }],
    untimedEval: false,
  },
  {
    key: "mixed_pt_55m",
    label: "55m Mixed PT",
    description: "97110 (20m) + 97140 (18m) + 97530 (17m): Medicare 4U vs AMA 3U (+1U pooled remainder)",
    singleMinutes: 55,
    cpts: [
      { id: 1, code: "97110", label: "Therapeutic Exercise", minutes: 20 },
      { id: 2, code: "97140", label: "Manual Therapy", minutes: 18 },
      { id: 3, code: "97530", label: "Therapeutic Activities", minutes: 17 },
    ],
    untimedEval: false,
  },
  {
    key: "manual_estim_38_15",
    label: "38m Manual + 15m Estim",
    description: "97140 Manual Therapy (38m) + 97032 Attended E-Stim (15m) = 53m total (4U)",
    singleMinutes: 53,
    cpts: [
      { id: 1, code: "97140", label: "Manual Therapy", minutes: 38 },
      { id: 2, code: "97032", label: "Electrical Stimulation (Attended)", minutes: 15 },
    ],
    untimedEval: false,
  },
];

/* ==================== Pure Calculation Helpers ==================== */

function safeNonNeg(n: number): number {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function computeCmsUnits(totalMinutes: number): number {
  const m = Math.floor(safeNonNeg(totalMinutes));
  if (m < 8) return 0;
  return Math.floor((m + 7) / 15);
}

export function getCmsBracket(units: number): { min: number; max: number } {
  const u = Math.floor(safeNonNeg(units));
  if (u <= 0) return { min: 0, max: 7 };
  return { min: u * 15 - 7, max: u * 15 + 7 };
}

export function computeSingleBillingUnits(
  minutes: number,
  ratePerUnit: number,
  payerRule: PayerRule = "cms"
): SingleBillingResult {
  const mins = Math.floor(safeNonNeg(minutes));
  const rate = safeNonNeg(ratePerUnit);
  const cmsUnits = computeCmsUnits(mins);
  // 单一独立 CPT 代码在 >= 8 分钟时，AMA 与 CMS 阈值一致
  const amaUnits = computeCmsUnits(mins);
  const activeUnits = payerRule === "ama" ? amaUnits : cmsUnits;
  const bracket = getCmsBracket(activeUnits);
  const nextThreshold = activeUnits === 0 ? 8 : (activeUnits + 1) * 15 - 7;
  const minsToNext = Math.max(0, nextThreshold - mins);
  return {
    mins,
    rate,
    payerRule,
    cmsUnits,
    amaUnits,
    activeUnits,
    bracket,
    nextThreshold,
    minsToNext,
    billingHours: round2(activeUnits * 0.25),
    revenue: round2(activeUnits * rate),
  };
}

export function computeMultiCptUnits(
  cpts: CptEntry[],
  untimedEval: boolean,
  ratePerUnit: number = 0
): MultiCptBillingResult {
  const safeRate = safeNonNeg(ratePerUnit);
  const rows: AllocatedCptRow[] = cpts.map((row) => {
    const m = Math.floor(safeNonNeg(row.minutes));
    const fullUnits = Math.floor(m / 15);
    const remainder = m % 15;
    return {
      ...row,
      minutes: m,
      fullUnits,
      remainder,
      cmsAllocatedUnits: fullUnits,
      amaSeparateUnits: computeCmsUnits(m),
    };
  });

  const totalTimedMinutes = rows.reduce((sum, row) => sum + row.minutes, 0);
  const cmsTotalUnits = computeCmsUnits(totalTimedMinutes);
  const assignedFull = rows.reduce((sum, r) => sum + r.fullUnits, 0);
  let extraUnits = Math.max(0, cmsTotalUnits - assignedFull);

  // 最大余数法分配 CMS 汇总余数单位
  const indicesByRemainder = rows
    .map((item, idx) => ({ idx, remainder: item.remainder, minutes: item.minutes }))
    .filter((x) => x.minutes > 0)
    .sort((a, b) => b.remainder - a.remainder);

  for (let i = 0; i < indicesByRemainder.length && extraUnits > 0; i++) {
    rows[indicesByRemainder[i].idx].cmsAllocatedUnits += 1;
    extraUnits -= 1;
  }
  if (extraUnits > 0 && indicesByRemainder.length > 0) {
    rows[indicesByRemainder[0].idx].cmsAllocatedUnits += extraUnits;
  }

  const amaTotalUnits = rows.reduce((sum, r) => sum + r.amaSeparateUnits, 0);
  const untimedUnits = untimedEval ? 1 : 0;
  const cmsGrandTotal = cmsTotalUnits + untimedUnits;
  const amaGrandTotal = amaTotalUnits + untimedUnits;

  return {
    totalTimedMinutes,
    cmsTotalUnits,
    amaTotalUnits,
    untimedUnits,
    cmsGrandTotal,
    amaGrandTotal,
    ruleDifference: cmsGrandTotal - amaGrandTotal,
    cmsRevenue: round2(cmsGrandTotal * safeRate),
    amaRevenue: round2(amaGrandTotal * safeRate),
    rows,
  };
}

export function computeReverseBillingUnits(targetUnits: number, ratePerUnit: number): ReverseBillingResult {
  const units = Math.min(96, Math.floor(safeNonNeg(targetUnits)));
  const rate = safeNonNeg(ratePerUnit);
  const bracket = getCmsBracket(units);
  return {
    units,
    minMins: bracket.min,
    maxMins: bracket.max,
    midpoint: units * 15,
    hoursDecimal: round2(units * 0.25),
    revenue: round2(units * rate),
  };
}

export function escapeCsvField(raw: string): string {
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(raw);
  const value = needsFormulaGuard ? `'${raw}` : raw;
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildBillingUnitsCsv(params: {
  mode: BillingMode;
  payerRule: PayerRule;
  ratePerUnit: number;
  single: SingleBillingResult;
  multi: MultiCptBillingResult;
  reverse: ReverseBillingResult;
}): string {
  const { mode, payerRule, ratePerUnit, single, multi, reverse } = params;
  const rate = safeNonNeg(ratePerUnit);
  const ruleLabel = payerRule === "cms" ? "Medicare CMS 8-Minute Rule" : "AMA Substantial Portion Rule (SPM)";
  const lines: string[][] = [
    ["Section", "Item", "Minutes", "Medicare CMS Units", "AMA SPM Units", "Est Value (USD)", "Notes"],
    ["Summary", "Selected Payer Rule", "", "", "", "", ruleLabel],
    ["Summary", "Rate Per Unit (USD)", "", "", "", rate.toFixed(2), "User-entered unit rate"],
  ];

  if (mode === "multi_cpt") {
    for (const row of multi.rows) {
      lines.push([
        "CPT Line",
        `${row.code} - ${row.label}`,
        String(row.minutes),
        String(row.cmsAllocatedUnits),
        String(row.amaSeparateUnits),
        ((payerRule === "cms" ? row.cmsAllocatedUnits : row.amaSeparateUnits) * rate).toFixed(2),
        `Full 15m: ${row.fullUnits}, Remainder: ${row.remainder}m`,
      ]);
    }
    if (multi.untimedUnits > 0) {
      lines.push([
        "Untimed",
        "Evaluation / Re-Eval (97161-97167)",
        "",
        "1",
        "1",
        rate.toFixed(2),
        "Flat unit excluded from timed minute pool",
      ]);
    }
    lines.push([
      "Total",
      "Session Allowed Total",
      String(multi.totalTimedMinutes),
      String(multi.cmsGrandTotal),
      String(multi.amaGrandTotal),
      (payerRule === "cms" ? multi.cmsRevenue : multi.amaRevenue).toFixed(2),
      `Rule difference (CMS - AMA): ${multi.ruleDifference >= 0 ? "+" : ""}${multi.ruleDifference} unit(s)`,
    ]);
  } else if (mode === "units_to_hours") {
    lines.push([
      "Reverse",
      `Target ${reverse.units} Unit(s)`,
      `${reverse.minMins}-${reverse.maxMins}`,
      String(reverse.units),
      String(reverse.units),
      reverse.revenue.toFixed(2),
      `Midpoint ${reverse.midpoint}m (${reverse.hoursDecimal.toFixed(2)} decimal hrs)`,
    ]);
  } else {
    lines.push([
      "Single CPT",
      "Direct Timed Treatment",
      String(single.mins),
      String(single.cmsUnits),
      String(single.amaUnits),
      single.revenue.toFixed(2),
      `${single.bracket.min}-${single.bracket.max}m bracket (${single.billingHours.toFixed(2)} hrs eq.)`,
    ]);
  }

  lines.push([
    "Notice",
    "Disclaimer",
    "",
    "",
    "",
    "",
    "Informational outpatient audit estimate only; not legal, billing, or compliance advice.",
  ]);

  return lines.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}
