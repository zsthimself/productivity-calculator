/**
 * [INPUT]: 复用 biweeklyTimeCard.ts 的 clampRange、escapeCsvField 与 round2 辅助函数；零 React/DOM 依赖
 * [OUTPUT]: 导出遣散费纯计算函数 computeSeverancePay（年薪/时薪双口径、工龄年数 × 每满一年周数 1/2/自定义、上限周数、可选未休 PTO 折现并入、IRS 22%/37% 补充税 + 州税 + FICA 税后估算）、预设、CSV 与分享参数
 * [POS]: src/lib 的 /calculator/severance-pay 纯计算层，供 SeverancePayCalculator 与 scripts/guard-bl325-tests.mjs 离线单测共用
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/components/SeverancePayCalculator.tsx 及单测同步
 */

import { clampRange, escapeCsvField, round2 } from "./biweeklyTimeCard";

/* ==================== Policy Constants ==================== */

export const SEVERANCE_PAY_CSV_FILENAME = "severance-pay-estimate.csv";
export const WEEKS_PER_YEAR = 52;
export const WEEKS_PER_MONTH = 52 / 12;
export const DEFAULT_WEEKLY_HOURS = 40;
export const DEFAULT_FEDERAL_SUPPLEMENTAL_PCT = 22;
export const HIGH_FEDERAL_SUPPLEMENTAL_PCT = 37;
export const SUPPLEMENTAL_MILLION_THRESHOLD = 1_000_000;
export const DEFAULT_STATE_TAX_PCT = 5;
export const DEFAULT_FICA_TAX_PCT = 7.65;

export const MAX_ANNUAL_SALARY = 100_000_000;
export const MAX_HOURLY_RATE = 10_000;
export const MAX_WEEKLY_HOURS = 168;
export const MAX_YEARS_OF_SERVICE = 80;
export const MAX_WEEKS_PER_YEAR_OF_SERVICE = 26;
export const MAX_ADDITIONAL_WEEKS = 104;
export const MAX_CAP_WEEKS = 260;
export const MAX_PTO_PAYOUT_ADDON = 10_000_000;
export const MAX_FEDERAL_TAX_PCT = 50;
export const MAX_STATE_TAX_PCT = 15;
export const MAX_FICA_TAX_PCT = 15;

export type SeverancePayMode = "salary" | "hourly";

/* ==================== Types ==================== */

export interface SeverancePayInput {
    payMode: SeverancePayMode;
    annualSalary: number;
    hourlyRate: number;
    weeklyHours: number;
    yearsOfService: number;
    weeksPerYearOfService: number;
    additionalBaseWeeks: number;
    maxWeeksCap: number;
    unusedPtoPayoutAddon: number;
    includeTaxEstimate: boolean;
    federalTaxRatePct: number;
    stateTaxRatePct: number;
    ficaTaxRatePct: number;
}

export interface SeverancePayResult {
    payMode: SeverancePayMode;
    weeklyPay: number;
    yearsOfService: number;
    weeksPerYearOfService: number;
    additionalBaseWeeks: number;
    rawSeveranceWeeks: number;
    appliedSeveranceWeeks: number;
    wasCapped: boolean;
    equivalentMonths: number;
    grossSeverancePay: number;
    unusedPtoPayoutAddon: number;
    totalGrossPackage: number;
    includeTaxEstimate: boolean;
    federalTaxRatePct: number;
    stateTaxRatePct: number;
    ficaTaxRatePct: number;
    federalTax: number;
    stateTax: number;
    ficaTax: number;
    totalEstimatedTaxes: number;
    estimatedNetPackage: number;
    effectiveTaxRatePct: number;
}

/* ==================== Presets ==================== */

export const DEFAULT_SEVERANCE_INPUT: SeverancePayInput = {
    payMode: "salary",
    annualSalary: 85_000,
    hourlyRate: 40.87,
    weeklyHours: DEFAULT_WEEKLY_HOURS,
    yearsOfService: 5,
    weeksPerYearOfService: 2,
    additionalBaseWeeks: 0,
    maxWeeksCap: 0,
    unusedPtoPayoutAddon: 0,
    includeTaxEstimate: true,
    federalTaxRatePct: DEFAULT_FEDERAL_SUPPLEMENTAL_PCT,
    stateTaxRatePct: DEFAULT_STATE_TAX_PCT,
    ficaTaxRatePct: DEFAULT_FICA_TAX_PCT,
};

export const SAMPLE_HOURLY_SEVERANCE_INPUT: SeverancePayInput = {
    payMode: "hourly",
    annualSalary: 58_240,
    hourlyRate: 28,
    weeklyHours: DEFAULT_WEEKLY_HOURS,
    yearsOfService: 3,
    weeksPerYearOfService: 1,
    additionalBaseWeeks: 2,
    maxWeeksCap: 0,
    unusedPtoPayoutAddon: 1_120,
    includeTaxEstimate: true,
    federalTaxRatePct: DEFAULT_FEDERAL_SUPPLEMENTAL_PCT,
    stateTaxRatePct: 0,
    ficaTaxRatePct: DEFAULT_FICA_TAX_PCT,
};

export const SAMPLE_SENIOR_SEVERANCE_INPUT: SeverancePayInput = {
    payMode: "salary",
    annualSalary: 140_000,
    hourlyRate: 67.31,
    weeklyHours: DEFAULT_WEEKLY_HOURS,
    yearsOfService: 10,
    weeksPerYearOfService: 2,
    additionalBaseWeeks: 4,
    maxWeeksCap: 26,
    unusedPtoPayoutAddon: 4_800,
    includeTaxEstimate: true,
    federalTaxRatePct: DEFAULT_FEDERAL_SUPPLEMENTAL_PCT,
    stateTaxRatePct: 6,
    ficaTaxRatePct: DEFAULT_FICA_TAX_PCT,
};

/* ==================== Core Math ==================== */

function normalizeZero(value: number): number {
    return Object.is(value, -0) ? 0 : value;
}

/**
 * 计算遣散费（Severance Pay）税前总额、含未休 PTO 折现总包及预扣税后净到手估算。
 * - 默认按 22% 联邦补充税率估算；若使用默认 22% 且总包超过 $1,000,000，超出部分自动按 IRS Pub. 15 37% 计征。
 * - 负数 / 0 / NaN / Infinity 均安全兜底，绝不产生 NaN 或负实得金额。
 */
export function computeSeverancePay(input: SeverancePayInput): SeverancePayResult {
    const payMode: SeverancePayMode = input.payMode === "hourly" ? "hourly" : "salary";
    const safeSalary = clampRange(input.annualSalary, 0, MAX_ANNUAL_SALARY, 0);
    const safeHourly = clampRange(input.hourlyRate, 0, MAX_HOURLY_RATE, 0);
    const safeWeeklyHours = clampRange(input.weeklyHours, 0, MAX_WEEKLY_HOURS, 0);

    const rawWeeklyPay = payMode === "hourly" ? safeHourly * safeWeeklyHours : safeSalary / WEEKS_PER_YEAR;
    const weeklyPay = normalizeZero(round2(rawWeeklyPay));

    const yearsOfService = normalizeZero(round2(clampRange(input.yearsOfService, 0, MAX_YEARS_OF_SERVICE, 0)));
    const weeksPerYearOfService = normalizeZero(
        round2(clampRange(input.weeksPerYearOfService, 0, MAX_WEEKS_PER_YEAR_OF_SERVICE, 0))
    );
    const additionalBaseWeeks = normalizeZero(
        round2(clampRange(input.additionalBaseWeeks, 0, MAX_ADDITIONAL_WEEKS, 0))
    );
    const maxWeeksCap = normalizeZero(round2(clampRange(input.maxWeeksCap, 0, MAX_CAP_WEEKS, 0)));
    const unusedPtoPayoutAddon = normalizeZero(
        round2(clampRange(input.unusedPtoPayoutAddon, 0, MAX_PTO_PAYOUT_ADDON, 0))
    );

    const rawSeveranceWeeks = normalizeZero(round2(yearsOfService * weeksPerYearOfService + additionalBaseWeeks));
    const wasCapped = maxWeeksCap > 0 && rawSeveranceWeeks > maxWeeksCap;
    const appliedSeveranceWeeks = wasCapped ? maxWeeksCap : rawSeveranceWeeks;
    const equivalentMonths = normalizeZero(round2(appliedSeveranceWeeks / WEEKS_PER_MONTH));

    const grossSeverancePay = normalizeZero(round2(rawWeeklyPay * appliedSeveranceWeeks));
    const totalGrossPackage = normalizeZero(round2(grossSeverancePay + unusedPtoPayoutAddon));

    const includeTaxEstimate = Boolean(input.includeTaxEstimate);
    const federalTaxRatePct = clampRange(input.federalTaxRatePct, 0, MAX_FEDERAL_TAX_PCT, 0);
    const stateTaxRatePct = clampRange(input.stateTaxRatePct, 0, MAX_STATE_TAX_PCT, 0);
    const ficaTaxRatePct = clampRange(input.ficaTaxRatePct, 0, MAX_FICA_TAX_PCT, 0);

    let federalTax = 0;
    if (includeTaxEstimate && totalGrossPackage > 0) {
        if (
            Math.abs(federalTaxRatePct - DEFAULT_FEDERAL_SUPPLEMENTAL_PCT) < 1e-9 &&
            totalGrossPackage > SUPPLEMENTAL_MILLION_THRESHOLD
        ) {
            const basePortion = SUPPLEMENTAL_MILLION_THRESHOLD;
            const highPortion = totalGrossPackage - SUPPLEMENTAL_MILLION_THRESHOLD;
            federalTax = normalizeZero(
                round2(
                    basePortion * (DEFAULT_FEDERAL_SUPPLEMENTAL_PCT / 100) +
                        highPortion * (HIGH_FEDERAL_SUPPLEMENTAL_PCT / 100)
                )
            );
        } else {
            federalTax = normalizeZero(round2(totalGrossPackage * (federalTaxRatePct / 100)));
        }
    }

    const stateTax = includeTaxEstimate ? normalizeZero(round2(totalGrossPackage * (stateTaxRatePct / 100))) : 0;
    const ficaTax = includeTaxEstimate ? normalizeZero(round2(totalGrossPackage * (ficaTaxRatePct / 100))) : 0;
    const totalEstimatedTaxes = includeTaxEstimate
        ? normalizeZero(round2(Math.min(totalGrossPackage, federalTax + stateTax + ficaTax)))
        : 0;
    const estimatedNetPackage = normalizeZero(round2(Math.max(0, totalGrossPackage - totalEstimatedTaxes)));
    const effectiveTaxRatePct =
        includeTaxEstimate && totalGrossPackage > 0
            ? normalizeZero(round2((totalEstimatedTaxes / totalGrossPackage) * 100))
            : 0;

    return {
        payMode,
        weeklyPay,
        yearsOfService,
        weeksPerYearOfService,
        additionalBaseWeeks,
        rawSeveranceWeeks,
        appliedSeveranceWeeks,
        wasCapped,
        equivalentMonths,
        grossSeverancePay,
        unusedPtoPayoutAddon,
        totalGrossPackage,
        includeTaxEstimate,
        federalTaxRatePct,
        stateTaxRatePct,
        ficaTaxRatePct,
        federalTax,
        stateTax,
        ficaTax,
        totalEstimatedTaxes,
        estimatedNetPackage,
        effectiveTaxRatePct,
    };
}

/* ==================== CSV & Share Query ==================== */

export function buildSeverancePayCsv(result: SeverancePayResult): string {
    const rows: [string, string][] = [
        ["Field", "Value"],
        ["Pay Basis", result.payMode === "hourly" ? "Hourly Rate x Weekly Hours" : "Annual Salary / 52"],
        ["Weekly Pay Rate (USD/week)", result.weeklyPay.toFixed(2)],
        ["Years of Service", result.yearsOfService.toFixed(2)],
        ["Weeks per Year of Service", result.weeksPerYearOfService.toFixed(2)],
        ["Additional Base Weeks", result.additionalBaseWeeks.toFixed(2)],
        ["Applied Severance Weeks", result.appliedSeveranceWeeks.toFixed(2)],
        ["Equivalent Runway (Months)", result.equivalentMonths.toFixed(2)],
        ["Gross Severance Pay (USD)", result.grossSeverancePay.toFixed(2)],
        ["Unused PTO Cash-Out Add-On (USD)", result.unusedPtoPayoutAddon.toFixed(2)],
        ["Total Gross Separation Package (USD)", result.totalGrossPackage.toFixed(2)],
        ["Tax Estimation Enabled", result.includeTaxEstimate ? "Yes" : "No"],
        ["Estimated Federal Tax (USD)", result.federalTax.toFixed(2)],
        ["Estimated State Tax (USD)", result.stateTax.toFixed(2)],
        ["Estimated FICA Tax (USD)", result.ficaTax.toFixed(2)],
        ["Total Estimated Taxes (USD)", result.totalEstimatedTaxes.toFixed(2)],
        ["Effective Tax Withholding Rate (%)", result.effectiveTaxRatePct.toFixed(2)],
        ["Estimated Net Take-Home Package (USD)", result.estimatedNetPackage.toFixed(2)],
        ["Disclaimer", "Planning estimate only; not legal, HR, or tax advice."],
    ];
    return rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}

export function buildSeveranceShareQuery(input: SeverancePayInput): string {
    const params = new URLSearchParams();
    params.set("mode", input.payMode === "hourly" ? "hourly" : "salary");
    if (input.payMode === "hourly") {
        params.set("rate", String(clampRange(input.hourlyRate, 0, MAX_HOURLY_RATE, 0)));
        params.set("whrs", String(clampRange(input.weeklyHours, 0, MAX_WEEKLY_HOURS, 0)));
    } else {
        params.set("salary", String(clampRange(input.annualSalary, 0, MAX_ANNUAL_SALARY, 0)));
    }
    params.set("yrs", String(clampRange(input.yearsOfService, 0, MAX_YEARS_OF_SERVICE, 0)));
    params.set("wpy", String(clampRange(input.weeksPerYearOfService, 0, MAX_WEEKS_PER_YEAR_OF_SERVICE, 0)));
    params.set("basew", String(clampRange(input.additionalBaseWeeks, 0, MAX_ADDITIONAL_WEEKS, 0)));
    params.set("cap", String(clampRange(input.maxWeeksCap, 0, MAX_CAP_WEEKS, 0)));
    params.set("pto", String(clampRange(input.unusedPtoPayoutAddon, 0, MAX_PTO_PAYOUT_ADDON, 0)));
    params.set("tax", input.includeTaxEstimate ? "1" : "0");
    if (input.includeTaxEstimate) {
        params.set("fed", String(clampRange(input.federalTaxRatePct, 0, MAX_FEDERAL_TAX_PCT, 0)));
        params.set("state", String(clampRange(input.stateTaxRatePct, 0, MAX_STATE_TAX_PCT, 0)));
        params.set("fica", String(clampRange(input.ficaTaxRatePct, 0, MAX_FICA_TAX_PCT, 0)));
    }
    return params.toString();
}
