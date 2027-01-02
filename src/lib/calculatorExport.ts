/**
 * @INPUT: 通用计算器输入值、计算模式（productivity / output / input）、可选休息时间、时薪与行业基准
 * @OUTPUT: 导出 escapeCsvField、computeGeneralCalculation、buildGeneralCalculatorCsv 与 GENERAL_CALCULATOR_CSV_FILENAME
 * @POS: src/lib 的纯计算与 CSV 导出辅助层，供 Calculator.tsx（首页核心计算器与通用行业页）与 scripts/guard-bl346-tests.mjs 共用，零 React/DOM 依赖
 *
 * @SYNC: 变更计算公式或 CSV 列契约时同步更新本文件头部与 scripts/guard-bl346-tests.mjs
 */

/* ==================== Types & Constants ==================== */

export type GeneralCalculationMode = "productivity" | "output" | "input";

export const GENERAL_CALCULATOR_CSV_FILENAME = "productivity-calculator-results.csv";

export interface GeneralCalculatorInput {
  mode: GeneralCalculationMode;
  outputValue: string | number;
  inputValue: string | number;
  productivityValue: string | number;
  breakMinutes: string | number;
  hourlyRate?: string | number;
}

export interface GeneralCalculatorOutput {
  mode: GeneralCalculationMode;
  rawOutput: number | null;
  rawInput: number | null;
  targetProductivity: number | null;
  breakMinutes: number;
  effectiveInput: number | null;
  result: number | null;
  hourlyEarnings: number | null;
  costPerUnit: number | null;
}

export interface GeneralCalculatorCsvParams {
  industryName: string;
  industrySlug: string;
  outputLabel: string;
  outputUnit: string;
  inputLabel: string;
  inputUnit: string;
  resultLabel: string;
  resultUnit: string;
  input: GeneralCalculatorInput;
  computed: GeneralCalculatorOutput;
  benchmark?: { average: number; good: number; excellent: number };
}

/* ==================== Pure Helpers ==================== */

function normalizeZero(n: number): number {
  return Object.is(n, -0) ? 0 : n;
}

export function parseFiniteOrNull(raw: string | number | undefined): number | null {
  if (raw === undefined) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? normalizeZero(raw) : null;
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? normalizeZero(parsed) : null;
}

export function escapeCsvField(raw: string): string {
  // 防护电子表格公式注入（=、+、-、@、制表符、回车）并遵守 RFC 4180 引号转义
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(raw);
  const value = needsFormulaGuard ? `'${raw}` : raw;
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function roundTo(n: number, decimals: number): number {
  const factor = 10 ** decimals;
  return normalizeZero(Math.round(n * factor) / factor);
}

/* ==================== Calculation Engine ==================== */

export function computeGeneralCalculation(input: GeneralCalculatorInput): GeneralCalculatorOutput {
  const rawOutput = parseFiniteOrNull(input.outputValue);
  const rawInput = parseFiniteOrNull(input.inputValue);
  const targetProductivity = parseFiniteOrNull(input.productivityValue);
  const parsedBreak = parseFiniteOrNull(input.breakMinutes);
  const breakMinutes = parsedBreak !== null && parsedBreak > 0 ? parsedBreak : 0;
  const effectiveInput =
    rawInput !== null ? normalizeZero(Math.max(0, rawInput - breakMinutes / 60)) : null;

  let result: number | null = null;

  if (input.mode === "productivity") {
    if (rawOutput !== null && effectiveInput !== null && effectiveInput > 0) {
      const ratio = rawOutput / effectiveInput;
      result = Number.isFinite(ratio) ? normalizeZero(ratio) : null;
    }
  } else if (input.mode === "output") {
    if (targetProductivity !== null && effectiveInput !== null) {
      const product = targetProductivity * effectiveInput;
      result = Number.isFinite(product) ? normalizeZero(product) : null;
    }
  } else if (input.mode === "input") {
    if (rawOutput !== null && targetProductivity !== null && targetProductivity > 0) {
      const needed = rawOutput / targetProductivity;
      result = Number.isFinite(needed) ? normalizeZero(needed) : null;
    }
  }

  const rate = parseFiniteOrNull(input.hourlyRate);
  let hourlyEarnings: number | null = null;
  let costPerUnit: number | null = null;
  if (input.mode === "productivity" && rate !== null && rate > 0 && result !== null) {
    const earnings = result * rate;
    hourlyEarnings = Number.isFinite(earnings) ? normalizeZero(earnings) : null;
    if (result > 0) {
      const cpu = rate / result;
      costPerUnit = Number.isFinite(cpu) ? normalizeZero(cpu) : null;
    }
  }

  return {
    mode: input.mode,
    rawOutput,
    rawInput,
    targetProductivity,
    breakMinutes,
    effectiveInput,
    result,
    hourlyEarnings,
    costPerUnit,
  };
}

/* ==================== CSV Builder ==================== */

export function buildGeneralCalculatorCsv(params: GeneralCalculatorCsvParams): string {
  const {
    industryName,
    industrySlug,
    outputLabel,
    outputUnit,
    inputLabel,
    inputUnit,
    resultLabel,
    resultUnit,
    computed,
    benchmark,
  } = params;

  const formulaMap: Record<GeneralCalculationMode, string> = {
    productivity: "Output / Effective Input",
    output: "Target Productivity * Effective Input",
    input: "Output / Target Productivity",
  };

  const resultName =
    computed.mode === "productivity"
      ? resultLabel
      : computed.mode === "output"
        ? outputLabel
        : inputLabel;
  const resultUnitText =
    computed.mode === "productivity"
      ? resultUnit
      : computed.mode === "output"
        ? outputUnit
        : inputUnit;

  const fmt = (v: number | null, digits = 2): string =>
    v !== null && Number.isFinite(v) ? roundTo(v, digits).toFixed(digits) : "N/A";

  const rows: string[][] = [
    ["Field", "Value"],
    ["Calculator", industryName],
    ["Route", `https://productivitycalculator.work/${industrySlug === "general" ? "" : `calculator/${industrySlug}`}`],
    ["Mode", computed.mode],
    ["Formula", formulaMap[computed.mode]],
    [`${outputLabel} (${outputUnit})`, fmt(computed.rawOutput, 2)],
    [`${inputLabel} (${inputUnit})`, fmt(computed.rawInput, 2)],
    ["Unpaid Break Deduction (minutes)", String(roundTo(computed.breakMinutes, 2))],
    [`Effective Input (${inputUnit})`, fmt(computed.effectiveInput, 4)],
    [`Target ${resultLabel} (${resultUnit})`, fmt(computed.targetProductivity, 2)],
    [`Calculated ${resultName} (${resultUnitText})`, fmt(computed.result, 2)],
  ];

  if (computed.hourlyEarnings !== null) {
    rows.push(["Hourly Earnings (USD/hr)", fmt(computed.hourlyEarnings, 2)]);
  }
  if (computed.costPerUnit !== null) {
    rows.push(["Cost Per Unit (USD)", fmt(computed.costPerUnit, 4)]);
  }
  if (benchmark) {
    rows.push([
      `Benchmark Range (${resultUnit})`,
      `Avg ${benchmark.average} / Good ${benchmark.good} / Excellent ${benchmark.excellent}`,
    ]);
  }
  rows.push([
    "Notice",
    "Informational planning estimate only; client-side calculation with no data uploaded.",
  ]);

  return rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}
