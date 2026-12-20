/**
 * [INPUT]: 复用 takeHomePay.ts 2026 联邦税档/标准扣除/FICA 与 contractorVsEmployee.ts FUTA 常量；复用 biweeklyTimeCard.ts FLSA 单周拆分与 CSV 转义
 * [OUTPUT]: 导出年薪(26/27期)与时薪(FLSA独立双周)双模式双周薪资计算、员工实发与雇主真实人力总成本明细、RFC 4180 CSV 导出纯函数及类型
 * [POS]: src/lib 的 /calculator/biweekly-payroll 纯计算层，供客户端组件与 scripts/test-arch-guard.mjs 离线单测共用，零 React/DOM 依赖
 * [PROTOCOL]: 变更时更新此头部，并确保与 takeHomePay.ts / contractorVsEmployee.ts 口径及单测同步
 */

import {
    ADDITIONAL_MEDICARE_RATE,
    ADDITIONAL_MEDICARE_THRESHOLD,
    FEDERAL_BRACKETS,
    MEDICARE_RATE,
    SS_RATE,
    SS_WAGE_BASE,
    STANDARD_DEDUCTION,
    type FilingStatus,
} from "./takeHomePay";
import { FUTA_RATE, FUTA_WAGE_BASE } from "./contractorVsEmployee";
import {
    DEFAULT_OVERTIME_MULTIPLIER,
    DEFAULT_OVERTIME_THRESHOLD_HOURS,
    clampRange,
    escapeCsvField,
    round2,
    splitWeeklyHoursAndPay,
} from "./biweeklyTimeCard";

/* ==================== Policy Constants ==================== */

export const BIWEEKLY_PAYROLL_CSV_FILENAME = "biweekly-payroll-2026.csv";
export const STANDARD_BIWEEKLY_PERIODS = 26;
export const LEAP_BIWEEKLY_PERIODS = 27;
export const MAX_ANNUAL_SALARY = 100_000_000;
export const MAX_PERIOD_DEDUCTION = 100_000;
export const MAX_STATE_TAX_PCT = 25;
export const MAX_HOURLY_RATE = 10_000;
export const MAX_WEEK_HOURS = 168;
export const MAX_OT_MULTIPLIER = 10;

export type BiweeklyPayMode = "salary" | "hourly";
export type BiweeklyPayPeriods = 26 | 27;

/* ==================== Types ==================== */

export interface BiweeklyPayrollInput {
    mode: BiweeklyPayMode;
    payPeriodsPerYear: BiweeklyPayPeriods;
    annualSalary: number;
    hourlyRate: number;
    week1Hours: number;
    week2Hours: number;
    overtimeMultiplier: number;
    filingStatus: FilingStatus;
    /** 每期（双周）税前传统 401(k) 扣除（美元）：减联邦/州税，不减 FICA。 */
    preTax401kPerPeriod: number;
    /** 每期（双周）税前医保扣除 Section 125（美元）：同时减联邦/州税与 FICA。 */
    preTaxHealthPerPeriod: number;
    /** 自定义州所得税税率（%）。 */
    stateTaxRatePct: number;
}

export interface BiweeklyPayrollResult {
    mode: BiweeklyPayMode;
    payPeriodsPerYear: BiweeklyPayPeriods;
    filingStatus: FilingStatus;
    grossPay: number;
    annualizedGross: number;
    regularHours: number;
    overtimeHours: number;
    regularPay: number;
    overtimePay: number;
    preTax401k: number;
    preTaxHealth: number;
    preTaxTotal: number;
    federalTaxableAnnual: number;
    federalTax: number;
    ficaWagesAnnual: number;
    employeeSocialSecurity: number;
    employeeMedicare: number;
    employeeAdditionalMedicare: number;
    employeeFicaTotal: number;
    stateTaxRatePct: number;
    stateTax: number;
    totalEmployeeTaxes: number;
    netPay: number;
    effectiveTaxRatePct: number;
    ssWageBaseCapped: boolean;
    employerSocialSecurity: number;
    employerMedicare: number;
    employerFicaTotal: number;
    employerFuta: number;
    employerTotalTaxes: number;
    employerTotalCost: number;
    annualizedEmployerCost: number;
}

/* ==================== Presets ==================== */

export const DEFAULT_SALARY_PAYROLL_INPUT: BiweeklyPayrollInput = {
    mode: "salary",
    payPeriodsPerYear: STANDARD_BIWEEKLY_PERIODS,
    annualSalary: 78_000,
    hourlyRate: 30,
    week1Hours: 40,
    week2Hours: 40,
    overtimeMultiplier: DEFAULT_OVERTIME_MULTIPLIER,
    filingStatus: "single",
    preTax401kPerPeriod: 150,
    preTaxHealthPerPeriod: 120,
    stateTaxRatePct: 5,
};

export const SAMPLE_HOURLY_PAYROLL_INPUT: BiweeklyPayrollInput = {
    mode: "hourly",
    payPeriodsPerYear: STANDARD_BIWEEKLY_PERIODS,
    annualSalary: 78_000,
    hourlyRate: 28,
    week1Hours: 44,
    week2Hours: 38,
    overtimeMultiplier: DEFAULT_OVERTIME_MULTIPLIER,
    filingStatus: "single",
    preTax401kPerPeriod: 100,
    preTaxHealthPerPeriod: 90,
    stateTaxRatePct: 4.5,
};

/* ==================== Progressive Federal Tax Helper ==================== */

function computeAnnualFederalTax(taxableIncome: number, filingStatus: FilingStatus): number {
    if (taxableIncome <= 0) return 0;
    const brackets = FEDERAL_BRACKETS[filingStatus];
    let tax = 0;
    let prevCap = 0;
    for (const bracket of brackets) {
        if (taxableIncome <= prevCap) break;
        const slice = Math.min(taxableIncome, bracket.upTo) - prevCap;
        tax += slice * bracket.rate;
        prevCap = bracket.upTo;
    }
    return round2(tax);
}

/* ==================== Core Calculation ==================== */

export function computeBiweeklyPayroll(input: BiweeklyPayrollInput): BiweeklyPayrollResult {
    const mode: BiweeklyPayMode = input.mode === "hourly" ? "hourly" : "salary";
    const payPeriodsPerYear: BiweeklyPayPeriods =
        input.payPeriodsPerYear === LEAP_BIWEEKLY_PERIODS ? LEAP_BIWEEKLY_PERIODS : STANDARD_BIWEEKLY_PERIODS;
    const filingStatus: FilingStatus =
        input.filingStatus === "married" || input.filingStatus === "hoh" ? input.filingStatus : "single";

    let grossPay = 0;
    let regularHours = 0;
    let overtimeHours = 0;
    let regularPay = 0;
    let overtimePay = 0;

    if (mode === "salary") {
        const safeSalary = clampRange(input.annualSalary, 0, MAX_ANNUAL_SALARY, 0);
        grossPay = round2(safeSalary / payPeriodsPerYear);
        regularHours = 80;
        overtimeHours = 0;
        regularPay = grossPay;
        overtimePay = 0;
    } else {
        const hourlyRate = clampRange(input.hourlyRate, 0, MAX_HOURLY_RATE, 0);
        const otMult = clampRange(input.overtimeMultiplier, 1, MAX_OT_MULTIPLIER, DEFAULT_OVERTIME_MULTIPLIER);
        const w1 = splitWeeklyHoursAndPay(input.week1Hours, {
            hourlyRate,
            overtimeThreshold: DEFAULT_OVERTIME_THRESHOLD_HOURS,
            overtimeMultiplier: otMult,
            doubleTimeEnabled: false,
            doubleTimeThreshold: 60,
            doubleTimeMultiplier: 2,
        });
        const w2 = splitWeeklyHoursAndPay(input.week2Hours, {
            hourlyRate,
            overtimeThreshold: DEFAULT_OVERTIME_THRESHOLD_HOURS,
            overtimeMultiplier: otMult,
            doubleTimeEnabled: false,
            doubleTimeThreshold: 60,
            doubleTimeMultiplier: 2,
        });
        regularHours = round2(w1.regularHours + w2.regularHours);
        overtimeHours = round2(w1.overtimeHours + w2.overtimeHours);
        regularPay = round2(w1.regularPay + w2.regularPay);
        overtimePay = round2(w1.overtimePay + w2.overtimePay);
        grossPay = round2(regularPay + overtimePay);
    }

    const annualizedGross = round2(grossPay * payPeriodsPerYear);

    // 税前扣除夹紧：单期扣除总和不超过当期总工资，优先保留健康险（Section 125）再扣 401(k)
    const rawHealth = clampRange(input.preTaxHealthPerPeriod, 0, MAX_PERIOD_DEDUCTION, 0);
    const raw401k = clampRange(input.preTax401kPerPeriod, 0, MAX_PERIOD_DEDUCTION, 0);
    const preTaxHealth = round2(Math.min(rawHealth, grossPay));
    const preTax401k = round2(Math.min(raw401k, Math.max(0, grossPay - preTaxHealth)));
    const preTaxTotal = round2(preTaxHealth + preTax401k);

    const annualHealth = preTaxHealth * payPeriodsPerYear;
    const annual401k = preTax401k * payPeriodsPerYear;

    // 联邦所得税：年化毛薪 - 401(k) - 健康险 - 标准扣除
    const federalTaxableAnnual = round2(
        Math.max(0, annualizedGross - annual401k - annualHealth - STANDARD_DEDUCTION[filingStatus])
    );
    const annualFederalTax = computeAnnualFederalTax(federalTaxableAnnual, filingStatus);
    const federalTax = round2(annualFederalTax / payPeriodsPerYear);

    // FICA：健康险(Section 125)减 FICA 税基，传统 401(k) 不减 FICA 税基
    const ficaWagesAnnual = round2(Math.max(0, annualizedGross - annualHealth));
    const ssWageBaseCapped = ficaWagesAnnual > SS_WAGE_BASE;
    const annualSsTax = Math.min(ficaWagesAnnual, SS_WAGE_BASE) * SS_RATE;
    const annualMedicareTax = ficaWagesAnnual * MEDICARE_RATE;
    const annualAddlMedicare =
        Math.max(0, ficaWagesAnnual - ADDITIONAL_MEDICARE_THRESHOLD[filingStatus]) * ADDITIONAL_MEDICARE_RATE;

    const employeeSocialSecurity = round2(annualSsTax / payPeriodsPerYear);
    const employeeMedicare = round2(annualMedicareTax / payPeriodsPerYear);
    const employeeAdditionalMedicare = round2(annualAddlMedicare / payPeriodsPerYear);
    const employeeFicaTotal = round2(employeeSocialSecurity + employeeMedicare + employeeAdditionalMedicare);

    // 自定义州所得税：按扣除 401(k) 与健康险后的应税工资计征
    const stateTaxRatePct = clampRange(input.stateTaxRatePct, 0, MAX_STATE_TAX_PCT, 0);
    const stateTaxableAnnual = Math.max(0, annualizedGross - annual401k - annualHealth);
    const stateTax = round2((stateTaxableAnnual * (stateTaxRatePct / 100)) / payPeriodsPerYear);

    const totalEmployeeTaxes = round2(federalTax + employeeFicaTotal + stateTax);
    const netPay = round2(Math.max(0, grossPay - preTaxTotal - totalEmployeeTaxes));
    const effectiveTaxRatePct = grossPay > 0 ? round2((totalEmployeeTaxes / grossPay) * 100) : 0;

    // 雇主真实人力成本：Employer FICA (6.2% 社保上限 + 1.45% 医保 = 7.65%) + FUTA (0.6% 首 $7,000)
    const employerSocialSecurity = round2(annualSsTax / payPeriodsPerYear);
    const employerMedicare = round2(annualMedicareTax / payPeriodsPerYear);
    const employerFicaTotal = round2(employerSocialSecurity + employerMedicare);
    const employerFuta = round2((Math.min(ficaWagesAnnual, FUTA_WAGE_BASE) * FUTA_RATE) / payPeriodsPerYear);
    const employerTotalTaxes = round2(employerFicaTotal + employerFuta);
    const employerTotalCost = round2(grossPay + employerTotalTaxes);
    const annualizedEmployerCost = round2(employerTotalCost * payPeriodsPerYear);

    return {
        mode,
        payPeriodsPerYear,
        filingStatus,
        grossPay,
        annualizedGross,
        regularHours,
        overtimeHours,
        regularPay,
        overtimePay,
        preTax401k,
        preTaxHealth,
        preTaxTotal,
        federalTaxableAnnual,
        federalTax,
        ficaWagesAnnual,
        employeeSocialSecurity,
        employeeMedicare,
        employeeAdditionalMedicare,
        employeeFicaTotal,
        stateTaxRatePct,
        stateTax,
        totalEmployeeTaxes,
        netPay,
        effectiveTaxRatePct,
        ssWageBaseCapped,
        employerSocialSecurity,
        employerMedicare,
        employerFicaTotal,
        employerFuta,
        employerTotalTaxes,
        employerTotalCost,
        annualizedEmployerCost,
    };
}

/* ==================== CSV Export ==================== */

export function buildBiweeklyPayrollCsv(result: BiweeklyPayrollResult): string {
    const rows: [string, string][] = [
        ["Pay Mode", result.mode],
        ["Pay Periods Per Year", String(result.payPeriodsPerYear)],
        ["Filing Status", result.filingStatus],
        ["Biweekly Gross Pay (USD)", result.grossPay.toFixed(2)],
        ["Regular Hours", result.regularHours.toFixed(2)],
        ["Overtime Hours (FLSA)", result.overtimeHours.toFixed(2)],
        ["Pre-Tax 401(k) / Period (USD)", result.preTax401k.toFixed(2)],
        ["Pre-Tax Health Insurance / Period (USD)", result.preTaxHealth.toFixed(2)],
        ["Federal Income Tax Withholding (USD)", result.federalTax.toFixed(2)],
        ["Employee Social Security 6.2% (USD)", result.employeeSocialSecurity.toFixed(2)],
        ["Employee Medicare 1.45% (USD)", result.employeeMedicare.toFixed(2)],
        ["Additional Medicare 0.9% (USD)", result.employeeAdditionalMedicare.toFixed(2)],
        [`State Income Tax ${result.stateTaxRatePct}% (USD)`, result.stateTax.toFixed(2)],
        ["Total Employee Taxes (USD)", result.totalEmployeeTaxes.toFixed(2)],
        ["Employee Biweekly Net Pay (USD)", result.netPay.toFixed(2)],
        ["Effective Tax Rate (%)", result.effectiveTaxRatePct.toFixed(2)],
        ["Employer Social Security 6.2% (USD)", result.employerSocialSecurity.toFixed(2)],
        ["Employer Medicare 1.45% (USD)", result.employerMedicare.toFixed(2)],
        ["Employer FICA Total 7.65% (USD)", result.employerFicaTotal.toFixed(2)],
        ["Employer FUTA 0.6% ($7,000 cap) (USD)", result.employerFuta.toFixed(2)],
        ["Employer Biweekly True Labor Cost (USD)", result.employerTotalCost.toFixed(2)],
        ["Annualized Employer Cost (USD)", result.annualizedEmployerCost.toFixed(2)],
    ];

    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}
