/**
 * [INPUT]: 无外部依赖；接收时薪、加班工时、发薪频率、倍率、申报身份、年度 MAGI 与联邦边际税率
 * [OUTPUT]: 导出 OBBBA IRC §225 / IRS Schedule 1-A 合格 0.5x 溢价扣除、封顶进度占比、经典算例预设与 CSV 导出纯函数
 * [POS]: src/lib 的纯计算层，供 NoTaxOnOvertimeCalculator 与 scripts 回归单测共用，零 React 依赖
 * [PROTOCOL]: 变更扣除公式、上限常量、预设或 CSV 字段时同步更新本文件头部与 scripts/guard-bl336-tests.mjs
 */

/* ==================== Types & Constants ==================== */

export type FilingStatus = "single" | "hoh" | "mfj" | "mfs";

export interface OvertimeTaxInput {
    rate: number;
    otHours: number;
    periods: number;
    multiplier: number;
    status: FilingStatus;
    magi: number;
    bracket: number;
}

export interface OvertimeTaxResult {
    hourly: number;
    hours: number;
    periodsPerYear: number;
    mult: number;
    magiValue: number;
    bracketPct: number;
    grossOvertimePerPeriod: number;
    annualGrossOvertime: number;
    qualifyingPremiumPerPeriod: number;
    annualQualifyingPremium: number;
    baseCap: number;
    threshold: number;
    reduction: number;
    phasedCap: number;
    allowableDeduction: number;
    annualSavings: number;
    perPaycheckSavings: number;
    ineligible: boolean;
    /** 合格加班溢价占有效封顶额度的百分比（0–100，用于封顶进度条） */
    capUtilizationPct: number;
    /** 距封顶尚余可用扣除额度（美元，>= 0） */
    remainingCapRoom: number;
    /** 是否已触及或超过封顶上限 */
    capReached: boolean;
}

export interface OvertimeTaxPreset {
    key: "classic_25_10";
    label: string;
    description: string;
    input: OvertimeTaxInput;
}

export const NO_TAX_ON_OVERTIME_CSV_FILENAME = "no-tax-on-overtime-estimate.csv";

export const OVERTIME_FREQUENCIES = [
    { label: "Weekly (52)", value: 52 },
    { label: "Biweekly (26)", value: 26 },
    { label: "Semi-Monthly (24)", value: 24 },
    { label: "Monthly (12)", value: 12 },
] as const;

export const OVERTIME_MULTIPLIERS = [
    { label: "1.5x FLSA Time-and-a-Half", value: 1.5 },
    { label: "2.0x Double Time", value: 2.0 },
] as const;

export const OVERTIME_STATUSES: { label: string; value: FilingStatus }[] = [
    { label: "Single", value: "single" },
    { label: "Head of Household", value: "hoh" },
    { label: "Married Filing Jointly", value: "mfj" },
    { label: "Married Filing Separately", value: "mfs" },
];

export const OVERTIME_BRACKETS = [10, 12, 22, 24, 32, 35, 37] as const;

export const DEFAULT_OVERTIME_TAX_INPUT: OvertimeTaxInput = {
    rate: 28,
    otHours: 8,
    periods: 26,
    multiplier: 1.5,
    status: "single",
    magi: 85000,
    bracket: 22,
};

export const OVERTIME_TAX_PRESETS: OvertimeTaxPreset[] = [
    {
        key: "classic_25_10",
        label: "$25/hr · 10 OT hrs/wk",
        description: "Classic tax-season example: weekly paycheck, Single, 22% bracket, $65k MAGI",
        input: {
            rate: 25,
            otHours: 10,
            periods: 52,
            multiplier: 1.5,
            status: "single",
            magi: 65000,
            bracket: 22,
        },
    },
];

/* ==================== Pure Calculation Helpers ==================== */

function safeNonNeg(n: number): number {
    return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

export function baseCapForStatus(status: FilingStatus): number {
    if (status === "mfj") return 25000;
    if (status === "mfs") return 0;
    return 12500;
}

export function magiThresholdForStatus(status: FilingStatus): number {
    return status === "mfj" ? 300000 : 150000;
}

/** 计算 OBBBA IRC §225（Schedule 1-A）合格 0.5x 加班溢价扣除与封顶进度。 */
export function computeOvertimeTaxDeduction(input: OvertimeTaxInput): OvertimeTaxResult {
    const hourly = safeNonNeg(input.rate);
    const hours = safeNonNeg(input.otHours);
    const periodsPerYear = Math.max(1, Number.isFinite(input.periods) && input.periods > 0 ? Math.round(input.periods) : 1);
    const mult = Math.max(1, Number.isFinite(input.multiplier) && input.multiplier > 0 ? input.multiplier : 1);
    const magiValue = safeNonNeg(input.magi);
    const bracketPct = Math.min(37, Math.max(0, Number.isFinite(input.bracket) ? input.bracket : 0));
    const bracketRate = bracketPct / 100;

    // 仅 FLSA 法定 0.5x 加班溢价计入扣除（自愿 2.0x 不放大合格基数）
    const grossOvertimePerPeriod = hours * hourly * mult;
    const qualifyingPremiumPerPeriod = hours * hourly * 0.5;
    const annualQualifyingPremium = qualifyingPremiumPerPeriod * periodsPerYear;
    const annualGrossOvertime = grossOvertimePerPeriod * periodsPerYear;

    const baseCap = baseCapForStatus(input.status);
    const threshold = magiThresholdForStatus(input.status);
    const ineligible = input.status === "mfs";
    const reduction = ineligible ? 0 : magiValue > threshold ? Math.floor((magiValue - threshold) / 1000) * 100 : 0;
    const phasedCap = Math.max(0, baseCap - reduction);
    const allowableDeduction = Math.min(annualQualifyingPremium, phasedCap);
    const annualSavings = allowableDeduction * bracketRate;
    const perPaycheckSavings = annualSavings / periodsPerYear;

    const capUtilizationPct =
        phasedCap > 0 ? Math.min(100, round2((annualQualifyingPremium / phasedCap) * 100)) : ineligible ? 0 : 100;
    const remainingCapRoom = round2(Math.max(0, phasedCap - annualQualifyingPremium));
    const capReached = phasedCap > 0 && annualQualifyingPremium >= phasedCap;

    return {
        hourly: round2(hourly),
        hours: round2(hours),
        periodsPerYear,
        mult,
        magiValue: round2(magiValue),
        bracketPct,
        grossOvertimePerPeriod: round2(grossOvertimePerPeriod),
        annualGrossOvertime: round2(annualGrossOvertime),
        qualifyingPremiumPerPeriod: round2(qualifyingPremiumPerPeriod),
        annualQualifyingPremium: round2(annualQualifyingPremium),
        baseCap,
        threshold,
        reduction: round2(reduction),
        phasedCap: round2(phasedCap),
        allowableDeduction: round2(allowableDeduction),
        annualSavings: round2(annualSavings),
        perPaycheckSavings: round2(perPaycheckSavings),
        ineligible,
        capUtilizationPct,
        remainingCapRoom,
        capReached,
    };
}

export function escapeCsvField(value: string | number | boolean | null | undefined): string {
    const raw = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(raw)) {
        return `"${raw.replace(/"/g, '""')}"`;
    }
    return raw;
}

/** 生成报税留底 CSV（含输入、2026/2027 W-2 Box 12 Code TT 与免责说明）。 */
export function buildOvertimeTaxCsv(input: OvertimeTaxInput, result: OvertimeTaxResult): string {
    const rows: [string, string][] = [
        ["Field", "Value"],
        ["Regular Hourly Wage (USD)", result.hourly.toFixed(2)],
        ["Overtime Hours per Pay Period", result.hours.toFixed(2)],
        ["Pay Periods per Year", String(result.periodsPerYear)],
        ["Employer Overtime Multiplier", `${result.mult}x`],
        ["Filing Status", input.status.toUpperCase()],
        ["Estimated Annual MAGI (USD)", result.magiValue.toFixed(2)],
        ["Federal Marginal Tax Bracket", `${result.bracketPct}%`],
        ["Gross Overtime per Pay Period (USD)", result.grossOvertimePerPeriod.toFixed(2)],
        ["Annual Gross Overtime (USD)", result.annualGrossOvertime.toFixed(2)],
        ["FLSA Qualifying 0.5x Premium per Period (USD)", result.qualifyingPremiumPerPeriod.toFixed(2)],
        ["Annual Qualifying 0.5x Premium (USD)", result.annualQualifyingPremium.toFixed(2)],
        ["Base Annual Deduction Cap (USD)", result.baseCap.toFixed(2)],
        ["MAGI Phaseout Threshold (USD)", result.ineligible ? "N/A (MFS ineligible)" : result.threshold.toFixed(2)],
        ["MAGI Phaseout Reduction (USD)", result.reduction.toFixed(2)],
        ["Phased Deduction Cap (USD)", result.phasedCap.toFixed(2)],
        ["Allowable Schedule 1-A Deduction (USD)", result.allowableDeduction.toFixed(2)],
        ["Cap Utilization (%)", `${result.capUtilizationPct.toFixed(2)}%`],
        ["Remaining Cap Room (USD)", result.remainingCapRoom.toFixed(2)],
        ["Estimated Annual Federal Tax Savings (USD)", result.annualSavings.toFixed(2)],
        ["Estimated Per-Paycheck Savings (USD)", result.perPaycheckSavings.toFixed(2)],
        ["2026/2027 Form W-2 Reference", "Box 12 Code TT (verify against final IRS Form W-2 & Schedule 1-A instructions)"],
        ["Tax Disclaimer", "Informational estimate only, not legal or tax advice. FICA (7.65%) still applies; state tax conformity varies."],
    ];
    return rows.map((r) => r.map(escapeCsvField).join(",")).join("\r\n");
}
