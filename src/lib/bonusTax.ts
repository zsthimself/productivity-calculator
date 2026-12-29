/**
 * [INPUT]: 复用 takeHomePay.ts 2026 联邦累进税档/标准扣除/FICA 税率与 biweeklyTimeCard.ts 的 clampRange/escapeCsvField/round2；零 React/DOM 依赖
 * [OUTPUT]: 导出 IRS Pub. 15 奖金税纯计算函数 computeBonusTax（Percentage 22%/37% 超 $1M vs Aggregate 合并预扣对比、401(k) 扣减、2026 社保封顶 $184,500、附加医保 0.9% $200k 雇主预扣线与州税）、预设、CSV 与分享参数
 * [POS]: src/lib 的 /calculator/bonus-tax 纯计算层，供 BonusTaxCalculator 与 scripts/guard-bl325-tests.mjs 离线单测共用
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/components/BonusTaxCalculator.tsx 及单测同步
 */

import {
    ADDITIONAL_MEDICARE_RATE,
    FEDERAL_BRACKETS,
    MEDICARE_RATE,
    SS_RATE,
    STANDARD_DEDUCTION,
    type FilingStatus,
} from "./takeHomePay";
import { clampRange, escapeCsvField, round2 } from "./biweeklyTimeCard";

/* ==================== IRS Pub. 15 & 2026 Policy Constants ==================== */

export const BONUS_TAX_CSV_FILENAME = "bonus-tax-estimate-2026.csv";
export const SUPPLEMENTAL_BASE_RATE = 0.22;
export const SUPPLEMENTAL_HIGH_RATE = 0.37;
export const SUPPLEMENTAL_HIGH_THRESHOLD = 1_000_000;
export const SS_WAGE_BASE_2026 = 184_500;
export const EMPLOYER_ADDL_MEDICARE_THRESHOLD = 200_000;

export const MAX_BONUS_AMOUNT = 100_000_000;
export const MAX_PRIOR_YTD_SUPPLEMENTAL = 100_000_000;
export const MAX_REGULAR_ANNUAL_SALARY = 100_000_000;
export const MAX_YTD_REGULAR_WAGES = 100_000_000;
export const MAX_RETIREMENT_401K_PCT = 100;
export const MAX_STATE_TAX_PCT = 15;

export type BonusPayFrequency = "weekly" | "biweekly" | "semimonthly" | "monthly";
export type BonusWithholdingMethod = "percentage" | "aggregate";

export const PAY_PERIODS_MAP: Record<BonusPayFrequency, number> = {
    weekly: 52,
    biweekly: 26,
    semimonthly: 24,
    monthly: 12,
};

/* ==================== Types ==================== */

export interface BonusTaxInput {
    bonusAmount: number;
    priorYtdSupplemental: number;
    regularAnnualSalary: number;
    payFrequency: BonusPayFrequency;
    filingStatus: FilingStatus;
    ytdRegularWages: number;
    retirement401kPct: number;
    stateTaxRatePct: number;
    includeFica: boolean;
}

export interface BonusMethodBreakdown {
    method: BonusWithholdingMethod;
    federalTax: number;
    federalEffectivePct: number;
    stateTax: number;
    socialSecurityTax: number;
    medicareTax: number;
    additionalMedicareTax: number;
    totalFicaTax: number;
    retirement401kAmount: number;
    totalTaxes: number;
    totalTaxesAnd401k: number;
    netBonus: number;
    effectiveTaxRatePct: number;
}

export interface BonusTaxResult {
    bonusAmount: number;
    priorYtdSupplemental: number;
    regularAnnualSalary: number;
    payFrequency: BonusPayFrequency;
    payPeriodsPerYear: number;
    regularPayPerPeriod: number;
    filingStatus: FilingStatus;
    ytdRegularWages: number;
    retirement401kPct: number;
    retirement401kAmount: number;
    taxableIncomeBonus: number;
    stateTaxRatePct: number;
    includeFica: boolean;
    supplementalBaseTierAmount: number;
    supplementalHighTierAmount: number;
    ssTaxableBonus: number;
    additionalMedicareTaxableBonus: number;
    percentageMethod: BonusMethodBreakdown;
    aggregateMethod: BonusMethodBreakdown;
    federalDifferenceAggregateMinusPercentage: number;
    netDifferencePercentageMinusAggregate: number;
}

/* ==================== Presets ==================== */

export const DEFAULT_BONUS_TAX_INPUT: BonusTaxInput = {
    bonusAmount: 10_000,
    priorYtdSupplemental: 0,
    regularAnnualSalary: 85_000,
    payFrequency: "biweekly",
    filingStatus: "single",
    ytdRegularWages: 70_000,
    retirement401kPct: 0,
    stateTaxRatePct: 5,
    includeFica: true,
};

export const SAMPLE_TECH_BONUS_INPUT: BonusTaxInput = {
    bonusAmount: 25_000,
    priorYtdSupplemental: 5_000,
    regularAnnualSalary: 165_000,
    payFrequency: "biweekly",
    filingStatus: "single",
    ytdRegularWages: 165_000,
    retirement401kPct: 6,
    stateTaxRatePct: 5,
    includeFica: true,
};

export const SAMPLE_EXECUTIVE_BONUS_INPUT: BonusTaxInput = {
    bonusAmount: 1_200_000,
    priorYtdSupplemental: 0,
    regularAnnualSalary: 350_000,
    payFrequency: "semimonthly",
    filingStatus: "married",
    ytdRegularWages: 350_000,
    retirement401kPct: 0,
    stateTaxRatePct: 0,
    includeFica: true,
};

/* ==================== Core Math ==================== */

function normalizeZero(value: number): number {
    return Object.is(value, -0) ? 0 : value;
}

function calcProgressiveFederalTaxAnnual(annualGross: number, filingStatus: FilingStatus): number {
    const safeGross = Math.max(0, annualGross);
    const stdDed = STANDARD_DEDUCTION[filingStatus] ?? STANDARD_DEDUCTION.single;
    const taxable = Math.max(0, safeGross - stdDed);
    if (taxable <= 0) return 0;

    const brackets = FEDERAL_BRACKETS[filingStatus] ?? FEDERAL_BRACKETS.single;
    let remaining = taxable;
    let prevCap = 0;
    let tax = 0;
    for (const { upTo: cap, rate } of brackets) {
        if (remaining <= 0) break;
        const width = cap === Infinity ? remaining : Math.max(0, cap - prevCap);
        const taxed = Math.min(remaining, width);
        tax += taxed * rate;
        remaining -= taxed;
        prevCap = cap;
    }
    return tax;
}

function sanitizeFrequency(freq: BonusPayFrequency): BonusPayFrequency {
    return Object.hasOwn(PAY_PERIODS_MAP, freq) ? freq : "biweekly";
}

function sanitizeFilingStatus(status: FilingStatus): FilingStatus {
    return status === "married" || status === "hoh" ? status : "single";
}

/**
 * 按 IRS Publication 15 第 7 节计算美国奖金预扣税：
 * - Percentage Method：年内累计补充薪资 <= $1,000,000 部分按 22%，超出 $1,000,000 部分按强制 37%。
 * - Aggregate Method：将当期常规薪资 + 应税奖金合并按发薪期年化查 2026 联邦税档，减去常规薪资单期预扣税额。
 * - 传统 401(k) 扣减联邦与州应税所得，但不扣减 FICA 计税基数（IRS 法定口径）。
 * - 2026 FICA：社保 6.2% 封顶 $184,500，医保 1.45% 无上限，雇主端附加医保 0.9% 对年内超 $200,000 工资触发。
 */
export function computeBonusTax(input: BonusTaxInput): BonusTaxResult {
    const bonusAmount = normalizeZero(round2(clampRange(input.bonusAmount, 0, MAX_BONUS_AMOUNT, 0)));
    const priorYtdSupplemental = normalizeZero(
        round2(clampRange(input.priorYtdSupplemental, 0, MAX_PRIOR_YTD_SUPPLEMENTAL, 0))
    );
    const regularAnnualSalary = normalizeZero(
        round2(clampRange(input.regularAnnualSalary, 0, MAX_REGULAR_ANNUAL_SALARY, 0))
    );
    const ytdRegularWages = normalizeZero(
        round2(clampRange(input.ytdRegularWages, 0, MAX_YTD_REGULAR_WAGES, 0))
    );
    const payFrequency = sanitizeFrequency(input.payFrequency);
    const payPeriodsPerYear = PAY_PERIODS_MAP[payFrequency];
    const filingStatus = sanitizeFilingStatus(input.filingStatus);
    const retirement401kPct = clampRange(input.retirement401kPct, 0, MAX_RETIREMENT_401K_PCT, 0);
    const stateTaxRatePct = clampRange(input.stateTaxRatePct, 0, MAX_STATE_TAX_PCT, 0);
    const includeFica = Boolean(input.includeFica);

    const retirement401kAmount = normalizeZero(round2(bonusAmount * (retirement401kPct / 100)));
    const taxableIncomeBonus = normalizeZero(round2(Math.max(0, bonusAmount - retirement401kAmount)));

    // 1. IRS Percentage Method: 22% up to $1M cumulative YTD supplemental wages, 37% above $1M
    const remainingBaseRoom = Math.max(0, SUPPLEMENTAL_HIGH_THRESHOLD - priorYtdSupplemental);
    const supplementalBaseTierAmount = normalizeZero(round2(Math.min(taxableIncomeBonus, remainingBaseRoom)));
    const supplementalHighTierAmount = normalizeZero(
        round2(Math.max(0, taxableIncomeBonus - supplementalBaseTierAmount))
    );
    const percentageFederalRaw =
        supplementalBaseTierAmount * SUPPLEMENTAL_BASE_RATE +
        supplementalHighTierAmount * SUPPLEMENTAL_HIGH_RATE;
    const percentageFederalTax = normalizeZero(round2(Math.min(taxableIncomeBonus, percentageFederalRaw)));

    // 2. IRS Aggregate Method: annualize (regular period pay + taxable bonus) - annualize(regular period pay)
    const regularPayPerPeriod = normalizeZero(round2(regularAnnualSalary / payPeriodsPerYear));
    const regularPeriodTax =
        calcProgressiveFederalTaxAnnual(regularPayPerPeriod * payPeriodsPerYear, filingStatus) / payPeriodsPerYear;
    const combinedPeriodTax =
        calcProgressiveFederalTaxAnnual(
            (regularPayPerPeriod + taxableIncomeBonus) * payPeriodsPerYear,
            filingStatus
        ) / payPeriodsPerYear;
    const aggregateFederalRaw = taxableIncomeBonus > 0 ? Math.max(0, combinedPeriodTax - regularPeriodTax) : 0;
    const aggregateFederalTax = normalizeZero(round2(Math.min(taxableIncomeBonus, aggregateFederalRaw)));

    // 3. State Tax (applies to federal/state taxable bonus after traditional 401(k))
    const stateTax = normalizeZero(round2(taxableIncomeBonus * (stateTaxRatePct / 100)));

    // 4. FICA (Traditional 401(k) does NOT reduce FICA wages; YTD base = regular + prior supplemental)
    const priorTotalYtdWages = ytdRegularWages + priorYtdSupplemental;
    const remainingSsRoom = Math.max(0, SS_WAGE_BASE_2026 - priorTotalYtdWages);
    const ssTaxableBonus = includeFica ? normalizeZero(round2(Math.min(bonusAmount, remainingSsRoom))) : 0;
    const socialSecurityTax = includeFica ? normalizeZero(round2(ssTaxableBonus * SS_RATE)) : 0;
    const medicareTax = includeFica ? normalizeZero(round2(bonusAmount * MEDICARE_RATE)) : 0;

    // Employer mandatory 0.9% Additional Medicare withholding triggers above $200,000 YTD wages
    const wagesAboveAddlBefore = Math.max(0, priorTotalYtdWages - EMPLOYER_ADDL_MEDICARE_THRESHOLD);
    const wagesAboveAddlAfter = Math.max(0, priorTotalYtdWages + bonusAmount - EMPLOYER_ADDL_MEDICARE_THRESHOLD);
    const additionalMedicareTaxableBonus = includeFica
        ? normalizeZero(round2(Math.max(0, wagesAboveAddlAfter - wagesAboveAddlBefore)))
        : 0;
    const additionalMedicareTax = includeFica
        ? normalizeZero(round2(additionalMedicareTaxableBonus * ADDITIONAL_MEDICARE_RATE))
        : 0;
    const totalFicaTax = normalizeZero(round2(socialSecurityTax + medicareTax + additionalMedicareTax));

    const buildBreakdown = (method: BonusWithholdingMethod, fedTax: number): BonusMethodBreakdown => {
        const rawTotalTaxes = fedTax + stateTax + totalFicaTax;
        const maxTaxableRoom = Math.max(0, bonusAmount - retirement401kAmount);
        const totalTaxes = normalizeZero(round2(Math.min(maxTaxableRoom, rawTotalTaxes)));
        const totalTaxesAnd401k = normalizeZero(round2(Math.min(bonusAmount, totalTaxes + retirement401kAmount)));
        const netBonus = normalizeZero(round2(Math.max(0, bonusAmount - totalTaxesAnd401k)));
        const federalEffectivePct =
            bonusAmount > 0 ? normalizeZero(round2((fedTax / bonusAmount) * 100)) : 0;
        const effectiveTaxRatePct =
            bonusAmount > 0 ? normalizeZero(round2((totalTaxes / bonusAmount) * 100)) : 0;

        return {
            method,
            federalTax: fedTax,
            federalEffectivePct,
            stateTax,
            socialSecurityTax,
            medicareTax,
            additionalMedicareTax,
            totalFicaTax,
            retirement401kAmount,
            totalTaxes,
            totalTaxesAnd401k,
            netBonus,
            effectiveTaxRatePct,
        };
    };

    const percentageMethod = buildBreakdown("percentage", percentageFederalTax);
    const aggregateMethod = buildBreakdown("aggregate", aggregateFederalTax);

    return {
        bonusAmount,
        priorYtdSupplemental,
        regularAnnualSalary,
        payFrequency,
        payPeriodsPerYear,
        regularPayPerPeriod,
        filingStatus,
        ytdRegularWages,
        retirement401kPct,
        retirement401kAmount,
        taxableIncomeBonus,
        stateTaxRatePct,
        includeFica,
        supplementalBaseTierAmount,
        supplementalHighTierAmount,
        ssTaxableBonus,
        additionalMedicareTaxableBonus,
        percentageMethod,
        aggregateMethod,
        federalDifferenceAggregateMinusPercentage: normalizeZero(
            round2(aggregateMethod.federalTax - percentageMethod.federalTax)
        ),
        netDifferencePercentageMinusAggregate: normalizeZero(
            round2(percentageMethod.netBonus - aggregateMethod.netBonus)
        ),
    };
}

/* ==================== CSV & Share Query ==================== */

export function buildBonusTaxCsv(result: BonusTaxResult): string {
    const p = result.percentageMethod;
    const a = result.aggregateMethod;
    const rows: [string, string, string][] = [
        ["Line Item", "Percentage Method (22%/37%)", "Aggregate Method (Combined Check)"],
        ["Gross Bonus (USD)", result.bonusAmount.toFixed(2), result.bonusAmount.toFixed(2)],
        ["Pre-Tax 401(k) Deferral (USD)", p.retirement401kAmount.toFixed(2), a.retirement401kAmount.toFixed(2)],
        ["Federal Tax Withholding (USD)", p.federalTax.toFixed(2), a.federalTax.toFixed(2)],
        ["State Income Tax (USD)", p.stateTax.toFixed(2), a.stateTax.toFixed(2)],
        ["Social Security 6.2% (2026 Cap $184,500)", p.socialSecurityTax.toFixed(2), a.socialSecurityTax.toFixed(2)],
        ["Medicare 1.45% (USD)", p.medicareTax.toFixed(2), a.medicareTax.toFixed(2)],
        ["Additional Medicare 0.9% (>$200k YTD)", p.additionalMedicareTax.toFixed(2), a.additionalMedicareTax.toFixed(2)],
        ["Total Estimated Taxes (USD)", p.totalTaxes.toFixed(2), a.totalTaxes.toFixed(2)],
        ["Effective Tax Withholding Rate (%)", p.effectiveTaxRatePct.toFixed(2), a.effectiveTaxRatePct.toFixed(2)],
        ["Estimated Net Take-Home Bonus (USD)", p.netBonus.toFixed(2), a.netBonus.toFixed(2)],
        ["Disclaimer", "Planning estimate only; not tax or legal advice.", "IRS Pub. 15 2026 baseline"],
    ];
    return rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}

export function buildBonusTaxShareQuery(input: BonusTaxInput): string {
    const params = new URLSearchParams();
    params.set("bonus", String(clampRange(input.bonusAmount, 0, MAX_BONUS_AMOUNT, 0)));
    params.set("ytdsup", String(clampRange(input.priorYtdSupplemental, 0, MAX_PRIOR_YTD_SUPPLEMENTAL, 0)));
    params.set("salary", String(clampRange(input.regularAnnualSalary, 0, MAX_REGULAR_ANNUAL_SALARY, 0)));
    params.set("freq", sanitizeFrequency(input.payFrequency));
    params.set("status", sanitizeFilingStatus(input.filingStatus));
    params.set("ytdw", String(clampRange(input.ytdRegularWages, 0, MAX_YTD_REGULAR_WAGES, 0)));
    params.set("k401", String(clampRange(input.retirement401kPct, 0, MAX_RETIREMENT_401K_PCT, 0)));
    params.set("state", String(clampRange(input.stateTaxRatePct, 0, MAX_STATE_TAX_PCT, 0)));
    params.set("fica", input.includeFica ? "1" : "0");
    return params.toString();
}
