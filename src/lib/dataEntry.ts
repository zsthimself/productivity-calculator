/**
 * @INPUT: 无外部依赖；接收 KPH/WPM 速度、准确率百分比、每小时错误数、惩罚倍数、班次工时、每条记录击键数、时薪与返工成本参数
 * @OUTPUT: 导出 KEYSTROKES_PER_WORD_HOUR(300)、DATA_ENTRY_ROLE_PRESETS、computeWpmKphConversion、computeKphAccuracy、computeWpmVelocity、computeCostPerThousand、buildDataEntryMarkdown、buildDataEntryCsv 与 escapeCsvField
 * @POS: src/lib 的数据录入 KPH/WPM 实时互算、准确率折算、预设与导出层，供 DataEntryProductivityCalculator 与 scripts/guard-bl346-tests.mjs 共用，零 React/DOM 依赖
 *
 * @SYNC: 变更换算系数、预设、评分阈值或 CSV 列契约时同步更新本文件头部与 scripts/guard-bl346-tests.mjs
 */

/* ==================== Types & Constants ==================== */

export const DATA_ENTRY_CSV_FILENAME = "data-entry-productivity-scorecard.csv";
/** 标准换算口径：1 WPM = 5 keystrokes/min × 60 min/hr = 300 KPH */
export const KEYSTROKES_PER_WORD_HOUR = 300;

export type DataEntryCalcMode = "kph_accuracy" | "wpm_velocity" | "cost_per_thousand";
export type ConverterDirection = "wpm_to_kph" | "kph_to_wpm";

export interface DataEntryRolePreset {
  key: "ten_key_8000" | "general_typing_60wpm" | "invoice_medical_12000";
  label: string;
  subtitle: string;
  grossKph: number;
  wpm: number;
  accuracyPct: number;
  hourlyErrors: number;
  penaltyMultiplier: number;
  shiftHours: number;
  keystrokesPerRecord: number;
  allocatedHours: number;
  shiftTargetRecords: number;
  hourlyWage: number;
  recordsPerHour: number;
  monthlyVolume: number;
  reworkOverheadPct: number;
  benchmarkOffshoreRate: number;
}

export interface WpmKphConversionResult {
  direction: ConverterDirection;
  grossKph: number;
  grossWpm: number;
  accuracyPct: number;
  errorRatePct: number;
  netEffectiveKph: number;
  netEffectiveWpm: number;
  errorKeystrokesPerHour: number;
}

export interface KphAccuracyInput {
  grossKph: number;
  hourlyErrors: number;
  penaltyMultiplier: number;
  shiftHours: number;
}

export interface KphAccuracyResult {
  gross: number;
  errors: number;
  penalty: number;
  deduction: number;
  netKph: number;
  rawAccuracyPct: number;
  netAccuracyPct: number;
  equivalentWpm: number;
  shiftTotalNetKeystrokes: number;
  tierLabel: string;
  tierTone: "emerald" | "cyan" | "indigo" | "rose";
}

export interface WpmVelocityInput {
  grossWpm: number;
  keystrokesPerRecord: number;
  allocatedHours: number;
  shiftTargetRecords: number;
}

export interface WpmVelocityResult {
  hourlyKeystrokes: number;
  recPerHour: number;
  shiftCapacity: number;
  attainmentPct: number;
  secondsPerRecord: number;
  minutesFor100Records: number;
  velocityTier: string;
  tierTone: "emerald" | "indigo" | "rose";
}

export interface CostPerThousandInput {
  hourlyWage: number;
  recordsPerHour: number;
  monthlyVolume: number;
  reworkOverheadPct: number;
  benchmarkOffshoreRate: number;
}

export interface CostPerThousandResult {
  directCostPerRecord: number;
  directCostPer1k: number;
  reworkDragPer1k: number;
  totalCostPer1k: number;
  monthlyInHouseTotal: number;
  monthlyBenchmarkTotal: number;
  monthlyVariance: number;
  costPerRecordWithRework: number;
  ecoRating: string;
  ecoTone: "emerald" | "indigo" | "amber";
}

export const DATA_ENTRY_ROLE_PRESETS: DataEntryRolePreset[] = [
  {
    key: "ten_key_8000",
    label: "10-Key Numeric (8,000 KPH)",
    subtitle: "8,000 KPH · 99.0% Acc · 5x Penalty",
    grossKph: 8000,
    wpm: 26.7,
    accuracyPct: 99.0,
    hourlyErrors: 16,
    penaltyMultiplier: 5,
    shiftHours: 8,
    keystrokesPerRecord: 180,
    allocatedHours: 8,
    shiftTargetRecords: 320,
    hourlyWage: 20.0,
    recordsPerHour: 44,
    monthlyVolume: 20000,
    reworkOverheadPct: 3.0,
    benchmarkOffshoreRate: 165,
  },
  {
    key: "general_typing_60wpm",
    label: "General Typing (60 WPM, 98%)",
    subtitle: "60 WPM = 18,000 KPH · 98.0% Acc",
    grossKph: 18000,
    wpm: 60,
    accuracyPct: 98.0,
    hourlyErrors: 72,
    penaltyMultiplier: 5,
    shiftHours: 8,
    keystrokesPerRecord: 240,
    allocatedHours: 8,
    shiftTargetRecords: 550,
    hourlyWage: 21.0,
    recordsPerHour: 73,
    monthlyVolume: 25000,
    reworkOverheadPct: 4.0,
    benchmarkOffshoreRate: 180,
  },
  {
    key: "invoice_medical_12000",
    label: "Invoice/Medical Entry (12,000 KPH)",
    subtitle: "12,000 KPH · 99.5% Acc · 6x Penalty",
    grossKph: 12000,
    wpm: 40,
    accuracyPct: 99.5,
    hourlyErrors: 10,
    penaltyMultiplier: 6,
    shiftHours: 8,
    keystrokesPerRecord: 240,
    allocatedHours: 8,
    shiftTargetRecords: 380,
    hourlyWage: 24.0,
    recordsPerHour: 50,
    monthlyVolume: 18000,
    reworkOverheadPct: 2.5,
    benchmarkOffshoreRate: 210,
  },
];

/* ==================== Pure Helpers ==================== */

function safeNonNeg(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Object.is(n, -0) ? 0 : n;
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  const clamped = Math.min(max, Math.max(min, n));
  return Object.is(clamped, -0) ? 0 : clamped;
}

function roundTo(n: number, digits: number): number {
  const f = 10 ** digits;
  const out = Math.round(n * f) / f;
  return Object.is(out, -0) ? 0 : out;
}

export function escapeCsvField(raw: string): string {
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(raw);
  const value = needsFormulaGuard ? `'${raw}` : raw;
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/* ==================== WPM <-> KPH Converter ==================== */

export function convertWpmToKph(wpm: number): number {
  return roundTo(safeNonNeg(wpm) * KEYSTROKES_PER_WORD_HOUR, 2);
}

export function convertKphToWpm(kph: number): number {
  return roundTo(safeNonNeg(kph) / KEYSTROKES_PER_WORD_HOUR, 2);
}

export function computeWpmKphConversion(input: {
  direction: ConverterDirection;
  value: number;
  accuracyPct: number;
}): WpmKphConversionResult {
  const safeValue = safeNonNeg(input.value);
  const accuracyPct = clamp(input.accuracyPct, 0, 100);
  const accuracyRatio = accuracyPct / 100;

  const grossKph =
    input.direction === "wpm_to_kph" ? convertWpmToKph(safeValue) : roundTo(safeValue, 2);
  const grossWpm =
    input.direction === "wpm_to_kph" ? roundTo(safeValue, 2) : convertKphToWpm(safeValue);

  const netEffectiveKph = roundTo(grossKph * accuracyRatio, 2);
  const netEffectiveWpm = roundTo(grossWpm * accuracyRatio, 2);
  const errorRatePct = roundTo(100 - accuracyPct, 2);
  const errorKeystrokesPerHour = roundTo(Math.max(0, grossKph - netEffectiveKph), 2);

  return {
    direction: input.direction,
    grossKph,
    grossWpm,
    accuracyPct: roundTo(accuracyPct, 2),
    errorRatePct,
    netEffectiveKph,
    netEffectiveWpm,
    errorKeystrokesPerHour,
  };
}

/* ==================== Mode 1/2/3 Calculation Engines ==================== */

export function computeKphAccuracy(input: KphAccuracyInput): KphAccuracyResult {
  const gross = safeNonNeg(input.grossKph);
  const errors = safeNonNeg(input.hourlyErrors);
  const penalty = Math.max(1, safeNonNeg(input.penaltyMultiplier));
  const hours = safeNonNeg(input.shiftHours);

  const deduction = roundTo(errors * penalty, 2);
  const netKph = roundTo(Math.max(0, gross - deduction), 2);
  const rawAccuracyPct = gross > 0 ? roundTo(Math.max(0, ((gross - errors) / gross) * 100), 2) : 0;
  const netAccuracyPct = gross > 0 ? roundTo(Math.max(0, (netKph / gross) * 100), 2) : 0;
  const equivalentWpm = roundTo(netKph / KEYSTROKES_PER_WORD_HOUR, 2);
  const shiftTotalNetKeystrokes = roundTo(netKph * hours, 2);

  let tierLabel = "Senior Production Clerk (Standard BPO Grade)";
  let tierTone: KphAccuracyResult["tierTone"] = "indigo";

  if (netKph >= 12000) {
    tierLabel = "Elite 10-Key Specialist (Top 5% Velocity)";
    tierTone = "emerald";
  } else if (netKph >= 9500) {
    tierLabel = "Proficient Production Operator (Standard Grade)";
    tierTone = "cyan";
  } else if (netKph < 7500) {
    tierLabel = "Sub-Benchmark Velocity (Remedial Training Required)";
    tierTone = "rose";
  }

  return {
    gross,
    errors,
    penalty,
    deduction,
    netKph,
    rawAccuracyPct,
    netAccuracyPct,
    equivalentWpm,
    shiftTotalNetKeystrokes,
    tierLabel,
    tierTone,
  };
}

export function computeWpmVelocity(input: WpmVelocityInput): WpmVelocityResult {
  const wpm = safeNonNeg(input.grossWpm);
  const kpr = safeNonNeg(input.keystrokesPerRecord);
  const hours = safeNonNeg(input.allocatedHours);
  const target = safeNonNeg(input.shiftTargetRecords);

  const hourlyKeystrokes = roundTo(wpm * KEYSTROKES_PER_WORD_HOUR, 2);
  const recPerHour = kpr > 0 ? roundTo(hourlyKeystrokes / kpr, 2) : 0;
  const shiftCapacity = roundTo(recPerHour * hours, 2);
  const attainmentPct = target > 0 ? roundTo((shiftCapacity / target) * 100, 2) : 0;
  const secondsPerRecord = recPerHour > 0 ? roundTo(3600 / recPerHour, 2) : 0;
  const minutesFor100Records = recPerHour > 0 ? roundTo((100 / recPerHour) * 60, 2) : 0;

  let velocityTier = "Balanced Batch Throughput";
  let tierTone: WpmVelocityResult["tierTone"] = "indigo";

  if (attainmentPct >= 115) {
    velocityTier = "Surplus Velocity (Target Exceeded)";
    tierTone = "emerald";
  } else if (attainmentPct < 85) {
    velocityTier = "Batch Backlog Risk (<85% Target)";
    tierTone = "rose";
  }

  return {
    hourlyKeystrokes,
    recPerHour,
    shiftCapacity,
    attainmentPct,
    secondsPerRecord,
    minutesFor100Records,
    velocityTier,
    tierTone,
  };
}

export function computeCostPerThousand(input: CostPerThousandInput): CostPerThousandResult {
  const wage = safeNonNeg(input.hourlyWage);
  const rph = safeNonNeg(input.recordsPerHour);
  const vol = safeNonNeg(input.monthlyVolume);
  const rework = safeNonNeg(input.reworkOverheadPct);
  const benchmark = safeNonNeg(input.benchmarkOffshoreRate);

  const directCostPerRecord = rph > 0 ? wage / rph : 0;
  const directCostPer1k = roundTo(directCostPerRecord * 1000, 2);
  const reworkDragPer1k = roundTo(directCostPer1k * (rework / 100), 2);
  const totalCostPer1k = roundTo(directCostPer1k + reworkDragPer1k, 2);
  const monthlyInHouseTotal = roundTo((totalCostPer1k / 1000) * vol, 2);
  const monthlyBenchmarkTotal = roundTo((benchmark / 1000) * vol, 2);
  const monthlyVariance = roundTo(monthlyInHouseTotal - monthlyBenchmarkTotal, 2);
  const costPerRecordWithRework = roundTo(totalCostPer1k / 1000, 4);

  let ecoRating = "Competitive Onshore Unit Cost";
  let ecoTone: CostPerThousandResult["ecoTone"] = "indigo";

  if (totalCostPer1k > 0 && benchmark > 0 && totalCostPer1k <= benchmark) {
    ecoRating = "High Internal Cost Efficiency (< BPO Benchmark)";
    ecoTone = "emerald";
  } else if (monthlyVariance > 5000) {
    ecoRating = "Substantial Cost Premium vs Automation/Offshore";
    ecoTone = "amber";
  }

  return {
    directCostPerRecord: roundTo(directCostPerRecord, 4),
    directCostPer1k,
    reworkDragPer1k,
    totalCostPer1k,
    monthlyInHouseTotal,
    monthlyBenchmarkTotal,
    monthlyVariance,
    costPerRecordWithRework,
    ecoRating,
    ecoTone,
  };
}

/* ==================== Export Builders ==================== */

export function buildDataEntryMarkdown(params: {
  mode: DataEntryCalcMode;
  converter: WpmKphConversionResult;
  mode1: KphAccuracyResult;
  mode2: WpmVelocityResult;
  mode3: CostPerThousandResult;
  shiftHours: number;
  grossWpm: number;
  keystrokesPerRecord: number;
  allocatedHours: number;
  shiftTargetRecords: number;
  hourlyWage: number;
  recordsPerHour: number;
  monthlyVolume: number;
  reworkOverheadPct: number;
  benchmarkOffshoreRate: number;
}): string {
  const { mode, converter, mode1, mode2, mode3 } = params;
  const header = `### Data Entry Productivity Scorecard
- Quick Converter (${converter.direction === "wpm_to_kph" ? "WPM -> KPH" : "KPH -> WPM"}): ${converter.grossWpm.toFixed(1)} WPM / ${Math.round(converter.grossKph).toLocaleString()} KPH
- Effective Accuracy-Adjusted (${converter.accuracyPct.toFixed(1)}%): ${converter.netEffectiveWpm.toFixed(1)} Net WPM / ${Math.round(converter.netEffectiveKph).toLocaleString()} Net KPH`;

  if (mode === "kph_accuracy") {
    return `${header}
- Gross Speed: ${mode1.gross.toLocaleString()} KPH
- Keying Errors: ${mode1.errors} errors/hr (Penalty: ${mode1.penalty}x)
- Error Penalty Deduction: -${mode1.deduction.toLocaleString()} KPH
- Net Billable KPH: ${Math.round(mode1.netKph).toLocaleString()} Net KPH
- Raw / Net Accuracy: ${mode1.rawAccuracyPct.toFixed(2)}% / ${mode1.netAccuracyPct.toFixed(2)}%
- Shift Total Net Keystrokes (${params.shiftHours}h): ${Math.round(mode1.shiftTotalNetKeystrokes).toLocaleString()}
- Reference Tier (informational only): ${mode1.tierLabel}`;
  }
  if (mode === "wpm_velocity") {
    return `${header}
- Typing Speed: ${params.grossWpm} WPM (${Math.round(mode2.hourlyKeystrokes).toLocaleString()} KPH gross)
- Complexity: ${params.keystrokesPerRecord} Keystrokes/Record
- Velocity: ${mode2.recPerHour.toFixed(1)} Records/hr (${mode2.secondsPerRecord.toFixed(1)}s per record)
- Shift Capacity (${params.allocatedHours}h): ${Math.round(mode2.shiftCapacity)} Records
- Shift Target: ${params.shiftTargetRecords} Records (${mode2.attainmentPct.toFixed(1)}% Attainment)
- 100-Record Batch Time: ${mode2.minutesFor100Records.toFixed(1)} minutes
- Status: ${mode2.velocityTier}`;
  }
  return `${header}
- Loaded Operator Wage: $${params.hourlyWage.toFixed(2)}/hr
- Output Throughput: ${params.recordsPerHour} Records/hr
- Fully Loaded Cost per 1,000 Records: $${mode3.totalCostPer1k.toFixed(2)}/1k (Rework ${params.reworkOverheadPct}%: +$${mode3.reworkDragPer1k.toFixed(2)})
- Monthly In-House Cost (${params.monthlyVolume.toLocaleString()} recs): $${Math.round(mode3.monthlyInHouseTotal).toLocaleString()}
- BPO Benchmark ($${params.benchmarkOffshoreRate}/1k): $${Math.round(mode3.monthlyBenchmarkTotal).toLocaleString()}
- Assessment: ${mode3.ecoRating}`;
}

export function buildDataEntryCsv(params: {
  mode: DataEntryCalcMode;
  converter: WpmKphConversionResult;
  mode1: KphAccuracyResult;
  mode2: WpmVelocityResult;
  mode3: CostPerThousandResult;
  shiftHours: number;
  grossWpm: number;
  keystrokesPerRecord: number;
  allocatedHours: number;
  shiftTargetRecords: number;
  hourlyWage: number;
  recordsPerHour: number;
  monthlyVolume: number;
  reworkOverheadPct: number;
}): string {
  const { mode, converter, mode1, mode2, mode3 } = params;
  const rows: string[][] = [
    ["Field", "Value"],
    ["Scorecard", "Data Entry Productivity Shift Scorecard"],
    ["Active Mode", mode],
    ["Standard Conversion", "1 WPM = 5 keystrokes/min x 60 = 300 KPH"],
    ["Converter Direction", converter.direction === "wpm_to_kph" ? "WPM to KPH" : "KPH to WPM"],
    ["Converter Gross WPM", converter.grossWpm.toFixed(2)],
    ["Converter Gross KPH", converter.grossKph.toFixed(2)],
    ["Converter Accuracy (%)", `${converter.accuracyPct.toFixed(2)}%`],
    ["Converter Net Effective WPM", converter.netEffectiveWpm.toFixed(2)],
    ["Converter Net Effective KPH", converter.netEffectiveKph.toFixed(2)],
    ["Gross KPH", String(mode1.gross)],
    ["Hourly Errors", String(mode1.errors)],
    ["Error Penalty Multiplier", `${mode1.penalty}x`],
    ["Net Billable KPH", mode1.netKph.toFixed(2)],
    ["Net Accuracy (%)", `${mode1.netAccuracyPct.toFixed(2)}%`],
    ["Shift Net Keystrokes", mode1.shiftTotalNetKeystrokes.toFixed(2)],
    ["WPM Batch Velocity (Records/hr)", mode2.recPerHour.toFixed(2)],
    ["Shift Capacity (Records)", mode2.shiftCapacity.toFixed(2)],
    ["Batch Target Attainment (%)", `${mode2.attainmentPct.toFixed(2)}%`],
    ["Fully Loaded Cost per 1k Records (USD)", mode3.totalCostPer1k.toFixed(2)],
    ["Monthly In-House Spend (USD)", mode3.monthlyInHouseTotal.toFixed(2)],
    [
      "Disclaimer",
      "Benchmarks are for informational planning only and are not HR compliance standards.",
    ],
  ];

  return rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}
