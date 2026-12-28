/**
 * [INPUT]: 复用 biweeklyTimeCard.ts 的 clampRange、escapeCsvField 与 round2 辅助函数；零 React/DOM 依赖
 * [OUTPUT]: 导出 PTO 折现纯计算函数 computePtoPayout、预设场景常量、RFC 4180 CSV 导出 buildPtoPayoutCsv 与分享参数 buildPtoPayoutShareQuery
 * [POS]: src/lib 的 /calculator/pto-payout 纯计算层，供 PtoPayoutCalculator 与 scripts/guard-pto-payout-tests.mjs 离线单测共用
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/components/PtoPayoutCalculator.tsx 及单测同步
 */

import { clampRange, escapeCsvField, round2 } from "./biweeklyTimeCard";

/* ==================== Policy Constants ==================== */

export const PTO_PAYOUT_CSV_FILENAME = "pto-payout-estimate.csv";
export const STANDARD_ANNUAL_HOURS = 2_080;
export const DEFAULT_HOURS_PER_DAY = 8;
export const DEFAULT_FEDERAL_SUPPLEMENTAL_TAX_PCT = 22;
export const DEFAULT_STATE_TAX_PCT = 5;
export const DEFAULT_FICA_TAX_PCT = 7.65;

export const MAX_HOURLY_RATE = 10_000;
export const MAX_ANNUAL_SALARY = 100_000_000;
export const MAX_ANNUAL_HOURS = 4_000;
export const MAX_PTO_HOURS = 4_000;
export const MAX_PTO_DAYS = 500;
export const MAX_HOURS_PER_DAY = 24;
export const MAX_FEDERAL_TAX_PCT = 50;
export const MAX_STATE_TAX_PCT = 15;
export const MAX_FICA_TAX_PCT = 15;

export type PtoPayMode = "salary" | "hourly";
export type PtoBalanceUnit = "hours" | "days";

/* ==================== Types ==================== */

export interface PtoPayoutInput {
    payMode: PtoPayMode;
    hourlyRate: number;
    annualSalary: number;
    annualWorkHours: number;
    balanceUnit: PtoBalanceUnit;
    ptoHours: number;
    ptoDays: number;
    hoursPerDay: number;
    includeTaxEstimate: boolean;
    federalTaxRatePct: number;
    stateTaxRatePct: number;
    ficaTaxRatePct: number;
}

export interface PtoPayoutResult {
    payMode: PtoPayMode;
    balanceUnit: PtoBalanceUnit;
    annualWorkHours: number;
    hoursPerDay: number;
    effectiveHourlyRate: number;
    dailyRate: number;
    unusedPtoHours: number;
    equivalentDays: number;
    grossPayout: number;
    includeTaxEstimate: boolean;
    federalTaxRatePct: number;
    stateTaxRatePct: number;
    ficaTaxRatePct: number;
    federalTax: number;
    stateTax: number;
    ficaTax: number;
    totalEstimatedTaxes: number;
    netPayout: number;
    effectiveTaxRatePct: number;
}

/* ==================== Presets ==================== */

export const DEFAULT_PTO_PAYOUT_INPUT: PtoPayoutInput = {
    payMode: "salary",
    hourlyRate: 37.5,
    annualSalary: 78_000,
    annualWorkHours: STANDARD_ANNUAL_HOURS,
    balanceUnit: "hours",
    ptoHours: 80,
    ptoDays: 10,
    hoursPerDay: DEFAULT_HOURS_PER_DAY,
    includeTaxEstimate: true,
    federalTaxRatePct: DEFAULT_FEDERAL_SUPPLEMENTAL_TAX_PCT,
    stateTaxRatePct: DEFAULT_STATE_TAX_PCT,
    ficaTaxRatePct: DEFAULT_FICA_TAX_PCT,
};

export const SAMPLE_HOURLY_PTO_INPUT: PtoPayoutInput = {
    payMode: "hourly",
    hourlyRate: 32,
    annualSalary: 66_560,
    annualWorkHours: STANDARD_ANNUAL_HOURS,
    balanceUnit: "hours",
    ptoHours: 48,
    ptoDays: 6,
    hoursPerDay: DEFAULT_HOURS_PER_DAY,
    includeTaxEstimate: true,
    federalTaxRatePct: DEFAULT_FEDERAL_SUPPLEMENTAL_TAX_PCT,
    stateTaxRatePct: 0,
    ficaTaxRatePct: DEFAULT_FICA_TAX_PCT,
};

export const SAMPLE_SENIOR_PTO_INPUT: PtoPayoutInput = {
    payMode: "salary",
    hourlyRate: 60,
    annualSalary: 124_800,
    annualWorkHours: STANDARD_ANNUAL_HOURS,
    balanceUnit: "days",
    ptoHours: 120,
    ptoDays: 15,
    hoursPerDay: DEFAULT_HOURS_PER_DAY,
    includeTaxEstimate: true,
    federalTaxRatePct: DEFAULT_FEDERAL_SUPPLEMENTAL_TAX_PCT,
    stateTaxRatePct: 6,
    ficaTaxRatePct: DEFAULT_FICA_TAX_PCT,
};

/* ==================== Core Math ==================== */

function normalizeZero(value: number): number {
    return Object.is(value, -0) ? 0 : value;
}

function sanitizePositiveDivisor(value: number, fallback: number, max: number): number {
    if (!Number.isFinite(value) || value <= 0) {
        return fallback;
    }
    return clampRange(value, 1, max, fallback);
}

/**
 * 计算未使用带薪休假（PTO）的税前折现总额与可选预扣税后实得估算。
 * 所有非法输入（NaN / Infinity / 负数 / 0 除数）均安全兜底，绝不产生 NaN 或负实得金额。
 */
export function computePtoPayout(input: PtoPayoutInput): PtoPayoutResult {
    const payMode: PtoPayMode = input.payMode === "hourly" ? "hourly" : "salary";
    const balanceUnit: PtoBalanceUnit = input.balanceUnit === "days" ? "days" : "hours";
    const annualWorkHours = sanitizePositiveDivisor(
        input.annualWorkHours,
        STANDARD_ANNUAL_HOURS,
        MAX_ANNUAL_HOURS
    );
    const hoursPerDay = sanitizePositiveDivisor(
        input.hoursPerDay,
        DEFAULT_HOURS_PER_DAY,
        MAX_HOURS_PER_DAY
    );

    const safeHourly = clampRange(input.hourlyRate, 0, MAX_HOURLY_RATE, 0);
    const safeSalary = clampRange(input.annualSalary, 0, MAX_ANNUAL_SALARY, 0);
    const rawHourlyRate = payMode === "hourly" ? safeHourly : safeSalary / annualWorkHours;
    const effectiveHourlyRate = normalizeZero(round2(rawHourlyRate));

    const safePtoHours = clampRange(input.ptoHours, 0, MAX_PTO_HOURS, 0);
    const safePtoDays = clampRange(input.ptoDays, 0, MAX_PTO_DAYS, 0);
    const unusedPtoHours = normalizeZero(
        round2(balanceUnit === "days" ? safePtoDays * hoursPerDay : safePtoHours)
    );
    const equivalentDays = normalizeZero(round2(unusedPtoHours / hoursPerDay));
    const dailyRate = normalizeZero(round2(rawHourlyRate * hoursPerDay));

    const grossPayout = normalizeZero(round2(rawHourlyRate * unusedPtoHours));

    const includeTaxEstimate = Boolean(input.includeTaxEstimate);
    const federalTaxRatePct = clampRange(input.federalTaxRatePct, 0, MAX_FEDERAL_TAX_PCT, 0);
    const stateTaxRatePct = clampRange(input.stateTaxRatePct, 0, MAX_STATE_TAX_PCT, 0);
    const ficaTaxRatePct = clampRange(input.ficaTaxRatePct, 0, MAX_FICA_TAX_PCT, 0);

    const federalTax = includeTaxEstimate ? normalizeZero(round2(grossPayout * (federalTaxRatePct / 100))) : 0;
    const stateTax = includeTaxEstimate ? normalizeZero(round2(grossPayout * (stateTaxRatePct / 100))) : 0;
    const ficaTax = includeTaxEstimate ? normalizeZero(round2(grossPayout * (ficaTaxRatePct / 100))) : 0;
    const totalEstimatedTaxes = includeTaxEstimate
        ? normalizeZero(round2(Math.min(grossPayout, federalTax + stateTax + ficaTax)))
        : 0;
    const netPayout = normalizeZero(round2(Math.max(0, grossPayout - totalEstimatedTaxes)));
    const effectiveTaxRatePct =
        includeTaxEstimate && grossPayout > 0
            ? normalizeZero(round2((totalEstimatedTaxes / grossPayout) * 100))
            : 0;

    return {
        payMode,
        balanceUnit,
        annualWorkHours,
        hoursPerDay,
        effectiveHourlyRate,
        dailyRate,
        unusedPtoHours,
        equivalentDays,
        grossPayout,
        includeTaxEstimate,
        federalTaxRatePct,
        stateTaxRatePct,
        ficaTaxRatePct,
        federalTax,
        stateTax,
        ficaTax,
        totalEstimatedTaxes,
        netPayout,
        effectiveTaxRatePct,
    };
}

/* ==================== CSV & Share Query ==================== */

export function buildPtoPayoutCsv(result: PtoPayoutResult): string {
    const rows: [string, string][] = [
        ["Field", "Value"],
        ["Pay Basis", result.payMode === "salary" ? `Annual Salary (/${result.annualWorkHours} hrs)` : "Hourly Wage"],
        ["Effective Hourly Rate (USD/hr)", result.effectiveHourlyRate.toFixed(2)],
        ["Daily Equivalent Rate (USD/day)", result.dailyRate.toFixed(2)],
        ["Unused Accrued PTO Hours", result.unusedPtoHours.toFixed(2)],
        ["Equivalent PTO Days", result.equivalentDays.toFixed(2)],
        ["Gross PTO Payout (USD)", result.grossPayout.toFixed(2)],
        ["Tax Estimation Enabled", result.includeTaxEstimate ? "Yes" : "No"],
        ["Federal Supplemental Tax Rate (%)", result.includeTaxEstimate ? result.federalTaxRatePct.toFixed(2) : "0.00"],
        ["Estimated Federal Tax (USD)", result.federalTax.toFixed(2)],
        ["State Tax Rate (%)", result.includeTaxEstimate ? result.stateTaxRatePct.toFixed(2) : "0.00"],
        ["Estimated State Tax (USD)", result.stateTax.toFixed(2)],
        ["FICA Rate (%)", result.includeTaxEstimate ? result.ficaTaxRatePct.toFixed(2) : "0.00"],
        ["Estimated FICA Tax (USD)", result.ficaTax.toFixed(2)],
        ["Total Estimated Taxes (USD)", result.totalEstimatedTaxes.toFixed(2)],
        ["Effective Tax Withholding Rate (%)", result.effectiveTaxRatePct.toFixed(2)],
        ["Estimated Net PTO Payout (USD)", result.netPayout.toFixed(2)],
        ["Disclaimer", "Planning estimate only; not legal, payroll, or tax advice."],
    ];
    return rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}

export function buildPtoPayoutShareQuery(input: PtoPayoutInput): string {
    const params = new URLSearchParams();
    params.set("mode", input.payMode);
    params.set("unit", input.balanceUnit);
    if (input.payMode === "hourly") {
        params.set("rate", String(clampRange(input.hourlyRate, 0, MAX_HOURLY_RATE, 0)));
    } else {
        params.set("salary", String(clampRange(input.annualSalary, 0, MAX_ANNUAL_SALARY, 0)));
        params.set("annual", String(sanitizePositiveDivisor(input.annualWorkHours, STANDARD_ANNUAL_HOURS, MAX_ANNUAL_HOURS)));
    }
    if (input.balanceUnit === "days") {
        params.set("days", String(clampRange(input.ptoDays, 0, MAX_PTO_DAYS, 0)));
        params.set("hpd", String(sanitizePositiveDivisor(input.hoursPerDay, DEFAULT_HOURS_PER_DAY, MAX_HOURS_PER_DAY)));
    } else {
        params.set("hours", String(clampRange(input.ptoHours, 0, MAX_PTO_HOURS, 0)));
    }
    params.set("tax", input.includeTaxEstimate ? "1" : "0");
    if (input.includeTaxEstimate) {
        params.set("fed", String(clampRange(input.federalTaxRatePct, 0, MAX_FEDERAL_TAX_PCT, 0)));
        params.set("state", String(clampRange(input.stateTaxRatePct, 0, MAX_STATE_TAX_PCT, 0)));
        params.set("fica", String(clampRange(input.ficaTaxRatePct, 0, MAX_FICA_TAX_PCT, 0)));
    }
    return params.toString();
}
