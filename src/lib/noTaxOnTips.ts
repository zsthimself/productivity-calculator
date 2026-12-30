/**
 * [INPUT]: 无外部依赖（纯 TS 常量与函数，严格沿用 OBBBA IRC §224 法定扣除常数，供浏览器客户端与 Node 离线单测共用）
 * [OUTPUT]: 导出 TIP_OCCUPATION_PRESETS / NO_TAX_TIPS_2026_2027_TABLE / baseCapFor / thresholdFor /
 *          computeTipTaxDeduction / computeTippedWageCompliance 纯计算函数
 * [POS]: src/lib 的 /calculator/no-tax-on-tips 核心法定常数、3 职业预设与 2026 vs 2027 对比真源（BL-327）
 * [PROTOCOL]: 变更扣除上限、退坡阈值、职业预设或对比表时同步更新 NoTaxOnTipsSeoContent 与 test-arch-guard BL-327 用例
 */

export type TipFilingStatus = "single" | "hoh" | "mfj" | "mfs";

export interface TipOccupationPreset {
    key: string;
    label: string;
    note: string;
    tipsPerPeriod: number;
    periods: number;
    status: TipFilingStatus;
    magi: number;
    bracket: number;
    selfEmployed: boolean;
    netBizIncome: number;
}

export interface TipDeductionInput {
    tipsPerPeriod: number;
    periods: number;
    status: TipFilingStatus;
    magi: number;
    bracket: number;
    selfEmployed: boolean;
    netBizIncome: number;
}

export interface TipDeductionResult {
    periodsPerYear: number;
    annualTips: number;
    baseCap: number;
    threshold: number;
    reduction: number;
    phasedCap: number;
    allowableDeduction: number;
    annualSavings: number;
    perPaycheckSavings: number;
    ineligible: boolean;
}

export interface TippedWageInput {
    cashWage: number;
    stateMin: number;
    shiftHours: number;
    shiftTips: number;
}

export interface TippedWageResult {
    totalComp: number;
    effectiveHourly: number;
    requiredComp: number;
    makeUpPay: number;
    maxCreditPerHour: number;
    creditApplied: number;
    compliant: boolean;
}

export interface TipCapYearRow {
    item: string;
    year2026: string;
    year2027: string;
    note: string;
}

/* ==================== 法定常数（OBBBA IRC §224 · 2025–2028） ==================== */

export const STATUTORY_TIP_CAP = 25000;
export const SINGLE_MAGI_THRESHOLD = 150000;
export const MFJ_MAGI_THRESHOLD = 300000;
export const PHASEOUT_PER_1000 = 100;

export function baseCapFor(status: TipFilingStatus): number {
    return status === "mfs" ? 0 : STATUTORY_TIP_CAP;
}

export function thresholdFor(status: TipFilingStatus): number {
    return status === "mfj" ? MFJ_MAGI_THRESHOLD : SINGLE_MAGI_THRESHOLD;
}

/* ==================== 三职业一键预设（估算参考非税务建议） ==================== */

export const TIP_OCCUPATION_PRESETS: TipOccupationPreset[] = [
    {
        key: "server",
        label: "Restaurant Server",
        note: "$500 biweekly tips · $48k MAGI · 12%",
        tipsPerPeriod: 500,
        periods: 26,
        status: "single",
        magi: 48000,
        bracket: 12,
        selfEmployed: false,
        netBizIncome: 25000,
    },
    {
        key: "bartender",
        label: "Bartender",
        note: "$900 biweekly tips · $68k MAGI · 12%",
        tipsPerPeriod: 900,
        periods: 26,
        status: "single",
        magi: 68000,
        bracket: 12,
        selfEmployed: false,
        netBizIncome: 25000,
    },
    {
        key: "stylist_delivery",
        label: "Hairstylist & Delivery",
        note: "$1,100 monthly · SE net cap $11,500",
        tipsPerPeriod: 1100,
        periods: 12,
        status: "single",
        magi: 58000,
        bracket: 12,
        selfEmployed: true,
        netBizIncome: 11500,
    },
];

/* ==================== 2026 vs 2027 扣除上限与退坡速查表 ==================== */

export const NO_TAX_TIPS_2026_2027_TABLE: TipCapYearRow[] = [
    {
        item: "Single / Head of Household Cap",
        year2026: "$25,000 / return",
        year2027: "$25,000 / return",
        note: "IRC §224 statutory window runs through tax year 2028.",
    },
    {
        item: "Married Filing Jointly (MFJ) Cap",
        year2026: "$25,000 / return",
        year2027: "$25,000 / return",
        note: "Shared return limit — not $50,000 for two tipped spouses.",
    },
    {
        item: "Married Filing Separately (MFS)",
        year2026: "$0 (Ineligible)",
        year2027: "$0 (Ineligible)",
        note: "Separate returns cannot claim the Schedule 1-A tips deduction.",
    },
    {
        item: "MAGI Phase-Out Start (Single / HoH)",
        year2026: "$150,000",
        year2027: "$150,000",
        note: "Reduces cap by $100 per full $1,000 over threshold (full out at $400,000).",
    },
    {
        item: "MAGI Phase-Out Start (MFJ)",
        year2026: "$300,000",
        year2027: "$300,000",
        note: "Reduces cap by $100 per full $1,000 over threshold (full out at $550,000).",
    },
    {
        item: "Self-Employed Additional Cap",
        year2026: "Net tipped business income",
        year2027: "Net tipped business income",
        note: "Deduction cannot exceed net profit from the qualified tipped trade.",
    },
    {
        item: "FICA Payroll Tax (SS + Medicare)",
        year2026: "7.65% still applies",
        year2027: "7.65% still applies",
        note: "Federal income tax deduction only; not a payroll tax exemption.",
    },
];

/* ==================== 纯计算函数 ==================== */

function safeNonNegative(n: number): number {
    return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export function computeTipTaxDeduction(input: TipDeductionInput): TipDeductionResult {
    const periodsPerYear = Math.max(1, input.periods || 1);
    const annualTips = safeNonNegative(input.tipsPerPeriod) * periodsPerYear;
    const magiValue = safeNonNegative(input.magi);
    const bracketRate = Math.min(0.37, Math.max(0, (input.bracket || 0) / 100));

    const baseCap = baseCapFor(input.status);
    const threshold = thresholdFor(input.status);
    const reduction = magiValue > threshold ? Math.floor((magiValue - threshold) / 1000) * PHASEOUT_PER_1000 : 0;
    const phasedCap = Math.max(0, baseCap - reduction);
    const seCap = input.selfEmployed ? safeNonNegative(input.netBizIncome) : Number.POSITIVE_INFINITY;
    const allowableDeduction = Math.min(annualTips, phasedCap, seCap);
    const annualSavings = allowableDeduction * bracketRate;
    const perPaycheckSavings = annualSavings / periodsPerYear;

    return {
        periodsPerYear,
        annualTips,
        baseCap,
        threshold,
        reduction,
        phasedCap,
        allowableDeduction,
        annualSavings,
        perPaycheckSavings,
        ineligible: input.status === "mfs",
    };
}

export function computeTippedWageCompliance(input: TippedWageInput): TippedWageResult {
    const hours = safeNonNegative(input.shiftHours);
    const cash = safeNonNegative(input.cashWage);
    const tips = safeNonNegative(input.shiftTips);
    const minWage = safeNonNegative(input.stateMin);

    const totalComp = hours > 0 ? cash * hours + tips : 0;
    const effectiveHourly = hours > 0 ? totalComp / hours : 0;
    const requiredComp = minWage * hours;
    const makeUpPay = hours > 0 ? Math.max(0, requiredComp - totalComp) : 0;
    const maxCreditPerHour = Math.max(0, minWage - cash);
    const creditApplied = hours > 0 ? Math.min(maxCreditPerHour, tips / hours) : 0;

    return {
        totalComp,
        effectiveHourly,
        requiredComp,
        makeUpPay,
        maxCreditPerHour,
        creditApplied,
        compliant: makeUpPay <= 0,
    };
}
