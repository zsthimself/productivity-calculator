/**
 * @INPUT: 无外部依赖；接收治疗分钟数、排班小时、无薪午休分钟、目标生产力百分比、打卡上班时刻与 Medicare 8-Minute Rule 单元计数
 * @OUTPUT: 导出 PT_SETTING_PRESETS、PT_TARGET_PRESETS、MEDICARE_UNITS、PT_DISCIPLINE_BENCHMARKS、computePtProductivity、computePtClockOut、computeMedicareUnitSum、buildPtSummaryText、buildPtCsv 与 escapeCsvField
 * @POS: src/lib 的物理治疗/作业治疗/言语治疗（PT/OT/SLP）纯计算、预设与导出层，供 PhysicalTherapyCalculator 与 scripts/guard-bl346-tests.mjs 共用，零 React/DOM 依赖
 *
 * @SYNC: 变更公式、预设参数、跨科室基准表或 CSV 字段时同步更新本文件头部与 scripts/guard-bl346-tests.mjs
 */

/* ==================== Types & Constants ==================== */

export const PT_CSV_FILENAME = "physical-therapy-productivity-report.csv";

export type PtActiveTab = "calculator" | "clockout" | "medicare";

export interface PtTargetPreset {
  label: string;
  value: number;
  setting: string;
}

export interface PtSettingPreset {
  key: "snf_85_480" | "outpatient_360" | "concurrent_group_420";
  label: string;
  setting: string;
  description: string;
  treatmentMinutes: number;
  shiftHours: number;
  lunchMinutes: number;
  targetPercent: number;
  clockInTime: string;
}

export interface MedicareUnitRow {
  units: number;
  min: number;
  max: number;
  midpoint: number;
}

export interface PtDisciplineBenchmark {
  discipline: string;
  outpatient: string;
  snf: string;
  acute: string;
  notes: string;
}

export interface PtProductivityInput {
  treatmentMinutes: number;
  shiftHours: number;
  lunchMinutes: number;
  targetPercent: number;
}

export interface PtProductivityResult {
  txMinutes: number;
  totalShiftMins: number;
  lunchMinutes: number;
  paidMinutes: number;
  targetPercent: number;
  productivity: number;
  targetMinutesNeeded: number;
  minuteVariance: number;
  isMet: boolean;
  docAndNonBillableMins: number;
}

export interface PtClockOutInput {
  clockInTime: string;
  completedTxMinutes: number;
  lunchMinutes: number;
  targetPercent: number;
}

export interface PtClockOutResult {
  completedTx: number;
  lunchMinutes: number;
  targetPercent: number;
  requiredPaidMinutes: number;
  totalOnSiteMinutes: number;
  formattedClockOut: string;
}

export const PT_TARGET_PRESETS: PtTargetPreset[] = [
  { label: "75%", value: 75, setting: "Subacute / Acute" },
  { label: "80%", value: 80, setting: "Hospital / SLP" },
  { label: "85%", value: 85, setting: "Outpatient / SNF" },
  { label: "90%", value: 90, setting: "High-Volume / PTA" },
];

export const PT_SETTING_PRESETS: PtSettingPreset[] = [
  {
    key: "snf_85_480",
    label: "SNF 85% Target (480m)",
    setting: "Skilled Nursing Facility",
    description: "8.5h shift minus 30m unpaid lunch = 480m paid; 408m Tx meets 85% exact",
    treatmentMinutes: 408,
    shiftHours: 8.5,
    lunchMinutes: 30,
    targetPercent: 85,
    clockInTime: "08:00",
  },
  {
    key: "outpatient_360",
    label: "Outpatient 1-on-1 (360m)",
    setting: "Outpatient Orthopedic",
    description: "8.0h shift minus 30m unpaid lunch = 450m paid; 360m direct 1-on-1 = 80.0%",
    treatmentMinutes: 360,
    shiftHours: 8.0,
    lunchMinutes: 30,
    targetPercent: 80,
    clockInTime: "08:00",
  },
  {
    key: "concurrent_group_420",
    label: "Concurrent/Group Split (420m)",
    setting: "PDPM Concurrent & Group",
    description: "8.5h shift (480m paid) with PDPM 25% concurrent/group mix = 87.5% (+12m vs 85%)",
    treatmentMinutes: 420,
    shiftHours: 8.5,
    lunchMinutes: 30,
    targetPercent: 85,
    clockInTime: "08:00",
  },
];

export const MEDICARE_UNITS: MedicareUnitRow[] = [
  { units: 1, min: 8, max: 22, midpoint: 15 },
  { units: 2, min: 23, max: 37, midpoint: 30 },
  { units: 3, min: 38, max: 52, midpoint: 45 },
  { units: 4, min: 53, max: 67, midpoint: 60 },
  { units: 5, min: 68, max: 82, midpoint: 75 },
  { units: 6, min: 83, max: 97, midpoint: 90 },
  { units: 7, min: 98, max: 112, midpoint: 105 },
  { units: 8, min: 113, max: 127, midpoint: 120 },
];

export const PT_DISCIPLINE_BENCHMARKS: PtDisciplineBenchmark[] = [
  {
    discipline: "PT (Evaluating)",
    outpatient: "80% – 85%",
    snf: "85% – 88%",
    acute: "70% – 75%",
    notes: "Initial evals, POC updates, and timed CPT 97110–97530 codes",
  },
  {
    discipline: "PTA (Assistant)",
    outpatient: "85% – 90%",
    snf: "90% – 92%",
    acute: "75% – 80%",
    notes: "Direct treatment focus with daily progress notes",
  },
  {
    discipline: "OT (Evaluating)",
    outpatient: "80% – 85%",
    snf: "85% – 88%",
    acute: "68% – 75%",
    notes: "ADL training, adaptive equipment, and MDS Section GG scoring",
  },
  {
    discipline: "COTA (Assistant)",
    outpatient: "85% – 90%",
    snf: "90% – 92%",
    acute: "75% – 80%",
    notes: "Skilled ADL intervention sessions without eval write-ups",
  },
  {
    discipline: "SLP (Speech)",
    outpatient: "75% – 82%",
    snf: "80% – 85%",
    acute: "65% – 72%",
    notes: "Dysphagia/swallow studies, MBS/FEES, and cognitive therapy",
  },
];

/* ==================== Pure Helpers ==================== */

function safeNonNeg(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Object.is(n, -0) ? 0 : n;
}

function round1(n: number): number {
  const val = Math.round(n * 10) / 10;
  return Object.is(val, -0) ? 0 : val;
}

export function escapeCsvField(raw: string): string {
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(raw);
  const value = needsFormulaGuard ? `'${raw}` : raw;
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/* ==================== Calculation Engine ==================== */

export function computePtProductivity(input: PtProductivityInput): PtProductivityResult {
  const txMinutes = safeNonNeg(input.treatmentMinutes);
  const shiftHours = safeNonNeg(input.shiftHours);
  const lunchMinutes = safeNonNeg(input.lunchMinutes);
  const rawTarget = safeNonNeg(input.targetPercent);
  const targetPercent = rawTarget > 0 ? Math.min(100, rawTarget) : 85;

  const totalShiftMins = round1(shiftHours * 60);
  const paidMinutes = round1(Math.max(0, totalShiftMins - lunchMinutes));
  const productivity = paidMinutes > 0 ? round1((txMinutes / paidMinutes) * 100) : 0;
  const targetMinutesNeeded = round1((paidMinutes * targetPercent) / 100);
  const minuteVariance = round1(txMinutes - targetMinutesNeeded);
  const docAndNonBillableMins = round1(Math.max(0, paidMinutes - txMinutes));

  return {
    txMinutes: round1(txMinutes),
    totalShiftMins,
    lunchMinutes: round1(lunchMinutes),
    paidMinutes,
    targetPercent,
    productivity,
    targetMinutesNeeded,
    minuteVariance,
    isMet: paidMinutes > 0 && productivity >= targetPercent,
    docAndNonBillableMins,
  };
}

export function computePtClockOut(input: PtClockOutInput): PtClockOutResult {
  const completedTx = safeNonNeg(input.completedTxMinutes);
  const lunchMinutes = safeNonNeg(input.lunchMinutes);
  const rawTarget = safeNonNeg(input.targetPercent);
  const targetPercent = rawTarget > 0 ? Math.min(100, rawTarget) : 85;
  const targetRatio = targetPercent / 100;

  const requiredPaidMinutes = completedTx > 0 ? Math.ceil(completedTx / targetRatio) : 0;
  const totalOnSiteMinutes = Math.round(requiredPaidMinutes + lunchMinutes);

  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(input.clockInTime.trim());
  const hh = match ? parseInt(match[1], 10) : 8;
  const mm = match ? parseInt(match[2], 10) : 0;
  const inTotalMins = hh * 60 + mm;
  const outTotalMins = (inTotalMins + totalOnSiteMinutes) % 1440;

  const outHours24 = Math.floor(outTotalMins / 60);
  const outMins = outTotalMins % 60;
  const period = outHours24 >= 12 ? "PM" : "AM";
  const outHours12 = outHours24 % 12 === 0 ? 12 : outHours24 % 12;
  const formattedClockOut = `${outHours12.toString().padStart(2, "0")}:${outMins
    .toString()
    .padStart(2, "0")} ${period}`;

  return {
    completedTx: round1(completedTx),
    lunchMinutes: round1(lunchMinutes),
    targetPercent,
    requiredPaidMinutes,
    totalOnSiteMinutes,
    formattedClockOut,
  };
}

export function computeMedicareUnitSum(unitCounts: Record<number, number>): {
  totalUnits: number;
  totalMinutes: number;
} {
  let totalMinutes = 0;
  let totalUnits = 0;
  for (const [unitsStr, rawCount] of Object.entries(unitCounts)) {
    const u = parseInt(unitsStr, 10);
    const c = Math.floor(safeNonNeg(Number(rawCount)));
    if (!Number.isFinite(u) || u <= 0 || c <= 0) continue;
    totalUnits += u * c;
    const rule = MEDICARE_UNITS.find((m) => m.units === u);
    if (rule) {
      totalMinutes += rule.midpoint * c;
    }
  }
  return { totalUnits, totalMinutes };
}

/* ==================== Summary & CSV Builders ==================== */

export function buildPtSummaryText(
  input: PtProductivityInput,
  stats: PtProductivityResult,
  dateLabel?: string
): string {
  const safeHours = safeNonNeg(input.shiftHours);
  const dateLine = dateLabel || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return [
    "--- PT / OT / SLP Therapy Productivity Report ---",
    `Date: ${dateLine}`,
    `Scheduled Shift: ${safeHours} hrs (${stats.totalShiftMins} mins) | Unpaid Lunch: ${stats.lunchMinutes} mins`,
    `Paid Working Time: ${stats.paidMinutes} mins`,
    `Billable Treatment Time: ${stats.txMinutes} mins`,
    `Non-Billable / Documentation: ${stats.docAndNonBillableMins} mins`,
    `Actual Productivity: ${stats.productivity}% (Target Goal: ${stats.targetPercent}%)`,
    `Clinical Status: ${
      stats.paidMinutes <= 0
        ? "No paid shift minutes entered"
        : stats.isMet
          ? `Quota Met (+${stats.minuteVariance} mins buffer)`
          : `Deficit of ${Math.abs(stats.minuteVariance)} treatment mins`
    }`,
    "Verified with https://productivitycalculator.work/calculator/physical-therapy",
  ].join("\n");
}

export function buildPtCsv(
  input: PtProductivityInput,
  stats: PtProductivityResult,
  clockout?: PtClockOutResult,
  dateLabel?: string
): string {
  const rows: string[][] = [
    ["Field", "Value"],
    ["Report", "PT / OT / SLP Therapy Productivity Summary"],
    ["Date", dateLabel || ""],
    ["Scheduled Shift (hours)", String(safeNonNeg(input.shiftHours))],
    ["Scheduled Shift (minutes)", String(stats.totalShiftMins)],
    ["Unpaid Lunch Break (minutes)", String(stats.lunchMinutes)],
    ["Net Paid Working Time (minutes)", String(stats.paidMinutes)],
    ["Direct Billable Treatment (minutes)", String(stats.txMinutes)],
    ["Non-Billable & Documentation (minutes)", String(stats.docAndNonBillableMins)],
    ["Target Productivity (%)", `${stats.targetPercent}%`],
    ["Required Tx Minutes for Target", String(stats.targetMinutesNeeded)],
    ["Actual Productivity (%)", `${stats.productivity}%`],
    ["Minute Variance vs Target", `${stats.minuteVariance >= 0 ? "+" : ""}${stats.minuteVariance}`],
    [
      "Status",
      stats.paidMinutes <= 0 ? "No paid minutes" : stats.isMet ? "Target Met" : "Under Target",
    ],
  ];

  if (clockout) {
    rows.push(["Suggested Clock-Out Time", clockout.formattedClockOut]);
    rows.push(["Clock-Out Required Paid Time (minutes)", String(clockout.requiredPaidMinutes)]);
  }
  rows.push([
    "Notice",
    "Informational clinic planning estimate only; verify payer and facility rules separately.",
  ]);

  return rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}
