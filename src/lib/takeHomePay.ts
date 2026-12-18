/**
 * @INPUT: 无外部依赖；接收年薪或时薪×每周工时、申报身份（single / married / hoh）、州代码、税前 401(k)/HSA 扣除与发薪频率
 * @OUTPUT: 导出 2026 联邦累进税表与标准扣除、FICA（社保 6.2% 封顶 $176,100 + 医保 1.45% + 附加医保 0.9%）、51 个州级所得税模型、
 *          税后年/月/双周/周实得、50 州+DC 对比表（含 SUMMARY_STATE_CODES / selectComparisonRows 折叠摘要筛选）、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 TakeHomePayCalculator 客户端组件与 scripts/verify-bl093-bl054.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明（务必与页面免责一致）：
 * - 联邦所得税：2026 基准的简化累进税率表（Single / Married Filing Jointly / Head of Household）+ 标准扣除额，未计入税收抵免与逐项扣除。
 * - FICA：社保 6.2% 仅对不超过工资基数 $176,100 的部分计征；医保 1.45% 全额计征；附加医保 0.9% 仅对超过 $200,000（Single/HOH）或 $250,000（MFJ）的部分计征。
 * - 税前扣除：传统 401(k) 减少联邦/州应税收入但不减少 FICA 工资；HSA 通过工资单缴存时同时减少联邦/州应税收入与 FICA 工资。
 * - 州所得税：9 个无工资所得税州记 0；固定税率州按单一税率；累进州用「$150,000 以内按典型有效税率 + 超出部分按最高边际税率」的两段估算，仅作规划参考。
 * - 本模块是估算器，不含任何税务建议；真实税负取决于其他收入、扣除、抵免、地方税与居住地规则。
 */

export type FilingStatus = "single" | "married" | "hoh";
export type PayInputMode = "annual" | "hourly";
export type PayFrequency = "annual" | "monthly" | "biweekly" | "weekly";
export type StateTaxType = "none" | "flat" | "progressive";

export interface StateIncomeTax {
    code: string;
    name: string;
    type: StateTaxType;
    /** 固定税率（flat）或最高边际税率（progressive）；无工资所得税州为 0。 */
    topRate: number;
    /** 典型工薪收入的有效税率估算（累进州在 $150,000 以内按此税率计征）。 */
    effectiveRate: number;
    note: string;
}

export interface TakeHomeInput {
    mode: PayInputMode;
    /** 年薪模式下的税前年薪（美元）。 */
    annualSalary?: number;
    /** 时薪模式下的时薪（美元/小时）。 */
    hourlyRate?: number;
    hoursPerWeek?: number;
    weeksPerYear?: number;
    filingStatus: FilingStatus;
    stateCode: string;
    /** 年度税前 401(k) 递延额（美元）。 */
    preTax401k?: number;
    /** 年度税前 HSA 缴存额（美元）。 */
    preTaxHsa?: number;
    payFrequency?: PayFrequency;
}

export interface FicaResult {
    ficaWages: number;
    socialSecurity: number;
    medicare: number;
    additionalMedicare: number;
    total: number;
}

export interface TakeHomeResult {
    grossAnnual: number;
    grossMonthly: number;
    grossBiweekly: number;
    grossWeekly: number;
    preTax401k: number;
    preTaxHsa: number;
    preTaxTotal: number;
    federalTaxable: number;
    federalTax: number;
    marginalFederalRate: number;
    ficaWages: number;
    socialSecurity: number;
    medicare: number;
    additionalMedicare: number;
    ficaTotal: number;
    stateCode: string;
    stateName: string;
    stateType: StateTaxType;
    stateTaxable: number;
    stateTax: number;
    stateRate: number;
    marginalStateRate: number;
    totalTax: number;
    effectiveTaxRate: number;
    netAnnual: number;
    netMonthly: number;
    netBiweekly: number;
    netWeekly: number;
    takeHomeRatio: number;
    payFrequency: PayFrequency;
    paychecksPerYear: number;
    perPaycheckGross: number;
    perPaycheckNet: number;
}

export interface StateComparisonRow {
    code: string;
    name: string;
    type: StateTaxType;
    topRate: number;
    effectiveRate: number;
    stateTax: number;
    netAnnual: number;
    netMonthly: number;
    deltaVsSelected: number;
    selected: boolean;
}

export const TAX_YEAR = 2026;
export const TAX_YEAR_LABEL = "2026 tax year baseline";
export const TAKE_HOME_CSV_FILENAME = "take-home-pay-50-states-2026.csv";

export const SS_WAGE_BASE = 176100;
export const SS_RATE = 0.062;
export const MEDICARE_RATE = 0.0145;
export const ADDITIONAL_MEDICARE_RATE = 0.009;
export const ADDITIONAL_MEDICARE_THRESHOLD: Record<FilingStatus, number> = {
    single: 200000,
    married: 250000,
    hoh: 200000,
};

export const STANDARD_DEDUCTION: Record<FilingStatus, number> = {
    single: 16100,
    married: 32200,
    hoh: 24150,
};

/** 与 /calculator/lottery-tax、/calculator/military-pay-2027 同源的简化 2026 联邦税率表。 */
export const FEDERAL_BRACKETS: Record<FilingStatus, { upTo: number; rate: number }[]> = {
    single: [
        { upTo: 12400, rate: 0.1 },
        { upTo: 50400, rate: 0.12 },
        { upTo: 105700, rate: 0.22 },
        { upTo: 201775, rate: 0.24 },
        { upTo: 256225, rate: 0.32 },
        { upTo: 640600, rate: 0.35 },
        { upTo: Number.POSITIVE_INFINITY, rate: 0.37 },
    ],
    married: [
        { upTo: 24800, rate: 0.1 },
        { upTo: 100800, rate: 0.12 },
        { upTo: 211400, rate: 0.22 },
        { upTo: 403550, rate: 0.24 },
        { upTo: 512450, rate: 0.32 },
        { upTo: 768700, rate: 0.35 },
        { upTo: Number.POSITIVE_INFINITY, rate: 0.37 },
    ],
    hoh: [
        { upTo: 17700, rate: 0.1 },
        { upTo: 67450, rate: 0.12 },
        { upTo: 105700, rate: 0.22 },
        { upTo: 201750, rate: 0.24 },
        { upTo: 256200, rate: 0.32 },
        { upTo: 640600, rate: 0.35 },
        { upTo: Number.POSITIVE_INFINITY, rate: 0.37 },
    ],
};

/** 累进州所得税的两段估算分界：$150,000 以内用有效税率，超出部分用最高边际税率。 */
export const STATE_BLEND_LIMIT = 150000;
export const MAX_ANNUAL_INCOME = 100_000_000;
export const DEFAULT_HOURS_PER_WEEK = 40;
export const DEFAULT_WEEKS_PER_YEAR = 52;

export const PAYCHECKS_PER_YEAR: Record<PayFrequency, number> = {
    annual: 1,
    monthly: 12,
    biweekly: 26,
    weekly: 52,
};

/** 50 州 + DC 的州工资所得税口径（2026 基准；9 个无工资所得税州已标注）。 */
export const STATE_INCOME_TAXES: StateIncomeTax[] = [
    { code: "AL", name: "Alabama", type: "progressive", topRate: 0.05, effectiveRate: 0.034, note: "Progressive, top 5%" },
    { code: "AK", name: "Alaska", type: "none", topRate: 0, effectiveRate: 0, note: "No state wage tax" },
    { code: "AZ", name: "Arizona", type: "flat", topRate: 0.025, effectiveRate: 0.025, note: "Flat 2.5%" },
    { code: "AR", name: "Arkansas", type: "progressive", topRate: 0.039, effectiveRate: 0.026, note: "Progressive, top 3.9%" },
    { code: "CA", name: "California", type: "progressive", topRate: 0.133, effectiveRate: 0.048, note: "Progressive, top 13.3%" },
    { code: "CO", name: "Colorado", type: "flat", topRate: 0.044, effectiveRate: 0.044, note: "Flat 4.4%" },
    { code: "CT", name: "Connecticut", type: "progressive", topRate: 0.0699, effectiveRate: 0.04, note: "Progressive, top 6.99%" },
    { code: "DE", name: "Delaware", type: "progressive", topRate: 0.066, effectiveRate: 0.043, note: "Progressive, top 6.6%" },
    { code: "DC", name: "District of Columbia", type: "progressive", topRate: 0.1075, effectiveRate: 0.055, note: "Progressive, top 10.75%" },
    { code: "FL", name: "Florida", type: "none", topRate: 0, effectiveRate: 0, note: "No state wage tax" },
    { code: "GA", name: "Georgia", type: "flat", topRate: 0.0519, effectiveRate: 0.0519, note: "Flat 5.19% (2026 schedule)" },
    { code: "HI", name: "Hawaii", type: "progressive", topRate: 0.11, effectiveRate: 0.06, note: "Progressive, top 11%" },
    { code: "ID", name: "Idaho", type: "flat", topRate: 0.053, effectiveRate: 0.053, note: "Flat 5.3%" },
    { code: "IL", name: "Illinois", type: "flat", topRate: 0.0495, effectiveRate: 0.0495, note: "Flat 4.95%" },
    { code: "IN", name: "Indiana", type: "flat", topRate: 0.0305, effectiveRate: 0.0305, note: "Flat 3.05%" },
    { code: "IA", name: "Iowa", type: "flat", topRate: 0.038, effectiveRate: 0.038, note: "Flat 3.8% (2026 schedule)" },
    { code: "KS", name: "Kansas", type: "progressive", topRate: 0.0558, effectiveRate: 0.036, note: "Progressive, top 5.58%" },
    { code: "KY", name: "Kentucky", type: "flat", topRate: 0.04, effectiveRate: 0.04, note: "Flat 4%" },
    { code: "LA", name: "Louisiana", type: "flat", topRate: 0.03, effectiveRate: 0.03, note: "Flat 3%" },
    { code: "ME", name: "Maine", type: "progressive", topRate: 0.0715, effectiveRate: 0.048, note: "Progressive, top 7.15%" },
    { code: "MD", name: "Maryland", type: "progressive", topRate: 0.0575, effectiveRate: 0.045, note: "Top 5.75% plus county tax" },
    { code: "MA", name: "Massachusetts", type: "flat", topRate: 0.05, effectiveRate: 0.05, note: "Flat 5% (plus 4% surtax over $1M)" },
    { code: "MI", name: "Michigan", type: "flat", topRate: 0.0425, effectiveRate: 0.0425, note: "Flat 4.25%" },
    { code: "MN", name: "Minnesota", type: "progressive", topRate: 0.0985, effectiveRate: 0.058, note: "Progressive, top 9.85%" },
    { code: "MS", name: "Mississippi", type: "flat", topRate: 0.04, effectiveRate: 0.04, note: "Flat 4% (2026 schedule)" },
    { code: "MO", name: "Missouri", type: "progressive", topRate: 0.047, effectiveRate: 0.032, note: "Progressive, top 4.7%" },
    { code: "MT", name: "Montana", type: "progressive", topRate: 0.059, effectiveRate: 0.042, note: "Progressive, top 5.9%" },
    { code: "NE", name: "Nebraska", type: "progressive", topRate: 0.052, effectiveRate: 0.036, note: "Progressive, top 5.2%" },
    { code: "NV", name: "Nevada", type: "none", topRate: 0, effectiveRate: 0, note: "No state wage tax" },
    { code: "NH", name: "New Hampshire", type: "none", topRate: 0, effectiveRate: 0, note: "No wage tax (interest & dividends only)" },
    { code: "NJ", name: "New Jersey", type: "progressive", topRate: 0.1075, effectiveRate: 0.045, note: "Progressive, top 10.75%" },
    { code: "NM", name: "New Mexico", type: "progressive", topRate: 0.059, effectiveRate: 0.038, note: "Progressive, top 5.9%" },
    { code: "NY", name: "New York", type: "progressive", topRate: 0.109, effectiveRate: 0.052, note: "Progressive, top 10.9% (plus NYC if applicable)" },
    { code: "NC", name: "North Carolina", type: "flat", topRate: 0.0399, effectiveRate: 0.0399, note: "Flat 3.99% (2026 schedule)" },
    { code: "ND", name: "North Dakota", type: "progressive", topRate: 0.025, effectiveRate: 0.015, note: "Progressive, top 2.5%" },
    { code: "OH", name: "Ohio", type: "progressive", topRate: 0.035, effectiveRate: 0.025, note: "Progressive, top 3.5%" },
    { code: "OK", name: "Oklahoma", type: "progressive", topRate: 0.0475, effectiveRate: 0.028, note: "Progressive, top 4.75%" },
    { code: "OR", name: "Oregon", type: "progressive", topRate: 0.099, effectiveRate: 0.065, note: "Progressive, top 9.9%" },
    { code: "PA", name: "Pennsylvania", type: "flat", topRate: 0.0307, effectiveRate: 0.0307, note: "Flat 3.07%" },
    { code: "RI", name: "Rhode Island", type: "progressive", topRate: 0.0599, effectiveRate: 0.043, note: "Progressive, top 5.99%" },
    { code: "SC", name: "South Carolina", type: "progressive", topRate: 0.062, effectiveRate: 0.04, note: "Progressive, top 6.2%" },
    { code: "SD", name: "South Dakota", type: "none", topRate: 0, effectiveRate: 0, note: "No state wage tax" },
    { code: "TN", name: "Tennessee", type: "none", topRate: 0, effectiveRate: 0, note: "No state wage tax" },
    { code: "TX", name: "Texas", type: "none", topRate: 0, effectiveRate: 0, note: "No state wage tax" },
    { code: "UT", name: "Utah", type: "flat", topRate: 0.0455, effectiveRate: 0.0455, note: "Flat 4.55%" },
    { code: "VT", name: "Vermont", type: "progressive", topRate: 0.0875, effectiveRate: 0.048, note: "Progressive, top 8.75%" },
    { code: "VA", name: "Virginia", type: "progressive", topRate: 0.0575, effectiveRate: 0.042, note: "Progressive, top 5.75%" },
    { code: "WA", name: "Washington", type: "none", topRate: 0, effectiveRate: 0, note: "No state wage tax" },
    { code: "WV", name: "West Virginia", type: "progressive", topRate: 0.0482, effectiveRate: 0.035, note: "Progressive, top 4.82%" },
    { code: "WI", name: "Wisconsin", type: "progressive", topRate: 0.0765, effectiveRate: 0.046, note: "Progressive, top 7.65%" },
    { code: "WY", name: "Wyoming", type: "none", topRate: 0, effectiveRate: 0, note: "No state wage tax" },
];

export const NO_INCOME_TAX_STATES: string[] = STATE_INCOME_TAXES.filter((state) => state.type === "none").map(
    (state) => state.code
);

function clampNumber(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
}

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

function normalizeStatus(status: FilingStatus): FilingStatus {
    return status === "married" || status === "hoh" ? status : "single";
}

function normalizeFrequency(frequency?: PayFrequency): PayFrequency {
    return frequency === "annual" || frequency === "monthly" || frequency === "biweekly" || frequency === "weekly"
        ? frequency
        : "annual";
}

/** 查州记录；未知州代码返回 null（调用方走兜底 0 州税）。 */
export function resolveState(code: string): StateIncomeTax | null {
    if (typeof code !== "string") return null;
    const normalized = code.trim().toUpperCase();
    return STATE_INCOME_TAXES.find((state) => state.code === normalized) ?? null;
}

/** 联邦累进所得税（按标准扣除后的应税收入逐档累加）。 */
export function federalIncomeTax(taxableIncome: number, filingStatus: FilingStatus): number {
    const status = normalizeStatus(filingStatus);
    let taxable = clampNumber(taxableIncome, 0, MAX_ANNUAL_INCOME, 0);
    let tax = 0;
    let previous = 0;
    for (const bracket of FEDERAL_BRACKETS[status]) {
        if (taxable <= 0) break;
        const slice = Math.min(taxable, bracket.upTo - previous);
        tax += slice * bracket.rate;
        taxable -= slice;
        previous = bracket.upTo;
    }
    return round2(tax);
}

/** 联邦最高边际税率（最后一档被触达的税率）。 */
export function federalMarginalRate(taxableIncome: number, filingStatus: FilingStatus): number {
    const status = normalizeStatus(filingStatus);
    const taxable = clampNumber(taxableIncome, 0, MAX_ANNUAL_INCOME, 0);
    if (taxable <= 0) return 0;
    const brackets = FEDERAL_BRACKETS[status];
    for (const bracket of brackets) {
        if (taxable <= bracket.upTo) return bracket.rate;
    }
    return brackets[brackets.length - 1].rate;
}

/** FICA：社保封顶工资基数 + 医保 + 高收入附加医保。 */
export function computeFica(ficaWagesInput: number, filingStatus: FilingStatus): FicaResult {
    const status = normalizeStatus(filingStatus);
    const wages = clampNumber(ficaWagesInput, 0, MAX_ANNUAL_INCOME, 0);
    const socialSecurity = round2(Math.min(wages, SS_WAGE_BASE) * SS_RATE);
    const medicare = round2(wages * MEDICARE_RATE);
    const threshold = ADDITIONAL_MEDICARE_THRESHOLD[status];
    const additionalMedicare = round2(Math.max(0, wages - threshold) * ADDITIONAL_MEDICARE_RATE);
    return {
        ficaWages: wages,
        socialSecurity,
        medicare,
        additionalMedicare,
        total: round2(socialSecurity + medicare + additionalMedicare),
    };
}

/** 州所得税：无税州 0；固定税率州单一税率；累进州两段估算。 */
export function computeStateTax(state: StateIncomeTax | null, stateTaxableIncome: number): number {
    if (!state) return 0;
    const taxable = clampNumber(stateTaxableIncome, 0, MAX_ANNUAL_INCOME, 0);
    if (taxable <= 0) return 0;
    if (state.type === "none") return 0;
    if (state.type === "flat") return round2(taxable * state.topRate);
    const blended = Math.min(taxable, STATE_BLEND_LIMIT) * state.effectiveRate;
    const excess = Math.max(0, taxable - STATE_BLEND_LIMIT) * state.topRate;
    return round2(blended + excess);
}

/** 税前年薪：年薪模式直接取年薪，时薪模式按 时薪 × 每周工时 × 每年周数。 */
export function resolveGrossAnnual(input: TakeHomeInput): number {
    if (input.mode === "hourly") {
        const rate = clampNumber(input.hourlyRate ?? 0, 0, 100000, 0);
        const hours = clampNumber(input.hoursPerWeek ?? DEFAULT_HOURS_PER_WEEK, 1, 168, DEFAULT_HOURS_PER_WEEK);
        const weeks = clampNumber(input.weeksPerYear ?? DEFAULT_WEEKS_PER_YEAR, 1, 52, DEFAULT_WEEKS_PER_YEAR);
        return round2(rate * hours * weeks);
    }
    return round2(clampNumber(input.annualSalary ?? 0, 0, MAX_ANNUAL_INCOME, 0));
}

/** 主计算入口：产出年/月/双周/周实得与联邦税、FICA、州税明细。 */
export function computeTakeHome(input: TakeHomeInput): TakeHomeResult {
    const status = normalizeStatus(input.filingStatus);
    const frequency = normalizeFrequency(input.payFrequency);
    const grossAnnual = resolveGrossAnnual(input);

    const raw401k = clampNumber(input.preTax401k ?? 0, 0, MAX_ANNUAL_INCOME, 0);
    const preTax401k = Math.min(raw401k, grossAnnual);
    const rawHsa = clampNumber(input.preTaxHsa ?? 0, 0, MAX_ANNUAL_INCOME, 0);
    const preTaxHsa = Math.min(rawHsa, Math.max(0, grossAnnual - preTax401k));
    const preTaxTotal = round2(preTax401k + preTaxHsa);

    const federalTaxable = Math.max(0, round2(grossAnnual - preTaxTotal - STANDARD_DEDUCTION[status]));
    const federalTax = federalIncomeTax(federalTaxable, status);

    const fica = computeFica(Math.max(0, grossAnnual - preTaxHsa), status);

    const state = resolveState(input.stateCode);
    const stateTaxable = Math.max(0, round2(grossAnnual - preTaxTotal));
    const stateTax = computeStateTax(state, stateTaxable);

    const totalTax = round2(federalTax + fica.total + stateTax);
    const netAnnual = Math.max(0, round2(grossAnnual - totalTax - preTaxTotal));

    const paychecksPerYear = PAYCHECKS_PER_YEAR[frequency];
    const marginalStateRate = state ? (state.type === "none" ? 0 : state.topRate) : 0;

    return {
        grossAnnual,
        grossMonthly: round2(grossAnnual / 12),
        grossBiweekly: round2(grossAnnual / 26),
        grossWeekly: round2(grossAnnual / 52),
        preTax401k,
        preTaxHsa,
        preTaxTotal,
        federalTaxable,
        federalTax,
        marginalFederalRate: federalMarginalRate(federalTaxable, status),
        ficaWages: fica.ficaWages,
        socialSecurity: fica.socialSecurity,
        medicare: fica.medicare,
        additionalMedicare: fica.additionalMedicare,
        ficaTotal: fica.total,
        stateCode: state ? state.code : "US",
        stateName: state ? state.name : "Unknown state (federal only)",
        stateType: state ? state.type : "none",
        stateTaxable,
        stateTax,
        stateRate: state ? (state.type === "none" ? 0 : state.effectiveRate) : 0,
        marginalStateRate,
        totalTax,
        effectiveTaxRate: grossAnnual > 0 ? round2((totalTax / grossAnnual) * 10000) / 10000 : 0,
        netAnnual,
        netMonthly: round2(netAnnual / 12),
        netBiweekly: round2(netAnnual / 26),
        netWeekly: round2(netAnnual / 52),
        takeHomeRatio: grossAnnual > 0 ? round2((netAnnual / grossAnnual) * 10000) / 10000 : 0,
        payFrequency: frequency,
        paychecksPerYear,
        perPaycheckGross: round2(grossAnnual / paychecksPerYear),
        perPaycheckNet: round2(netAnnual / paychecksPerYear),
    };
}

/** 50 州 + DC 实得对比表（含与当前所选州的年度差额）。 */
export function buildStateComparison(input: TakeHomeInput): StateComparisonRow[] {
    const base = computeTakeHome(input);
    return STATE_INCOME_TAXES.map((state) => {
        const result = computeTakeHome({ ...input, stateCode: state.code });
        return {
            code: state.code,
            name: state.name,
            type: state.type,
            topRate: state.topRate,
            effectiveRate: state.effectiveRate,
            stateTax: result.stateTax,
            netAnnual: result.netAnnual,
            netMonthly: result.netMonthly,
            deltaVsSelected: round2(result.netAnnual - base.netAnnual),
            selected: state.code === base.stateCode,
        };
    });
}

/** 首页摘要表默认展示的高搜索代表州（SSR 只渲染这几行；完整 51 行由客户端展开或搜索）。 */
export const SUMMARY_STATE_CODES: string[] = ["CA", "TX", "NY", "FL", "WA", "IL"];

/**
 * 对比表折叠筛选：未展开且无搜索词时只返回代表州 + 当前选中州（保证 vs selected 列有基准），
 * 展开或输入搜索词时返回完整 51 行（搜索仍按州名/代码过滤）。
 */
export function selectComparisonRows(
    rows: StateComparisonRow[],
    options: { showAll: boolean; filter: string }
): StateComparisonRow[] {
    const needle = options.filter.trim().toLowerCase();
    if (options.showAll || needle.length > 0) {
        return rows.filter(
            (row) =>
                needle.length === 0 ||
                row.name.toLowerCase().includes(needle) ||
                row.code.toLowerCase().includes(needle)
        );
    }
    const summary = new Set<string>(SUMMARY_STATE_CODES);
    return rows.filter((row) => summary.has(row.code) || row.selected);
}

export function escapeCsvField(value: string | number | boolean | null | undefined): string {
    const raw = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(raw)) {
        return `"${raw.replace(/"/g, '""')}"`;
    }
    return raw;
}

/** 50 州对比表 CSV。 */
export function buildStateComparisonCsv(rows: StateComparisonRow[]): string {
    const header = [
        "State Code",
        "State",
        "Income Tax Type",
        "Top Marginal Rate",
        "Effective Rate Estimate",
        "State Tax (USD)",
        "Net Annual (USD)",
        "Net Monthly (USD)",
        "Delta vs Selected State (USD)",
    ];
    const lines = [header.map(escapeCsvField).join(",")];
    for (const row of rows) {
        lines.push(
            [
                row.code,
                row.name,
                row.type,
                `${(row.topRate * 100).toFixed(2)}%`,
                `${(row.effectiveRate * 100).toFixed(2)}%`,
                row.stateTax,
                row.netAnnual,
                row.netMonthly,
                row.deltaVsSelected,
            ]
                .map(escapeCsvField)
                .join(",")
        );
    }
    return lines.join("\r\n");
}

/** 供可分享 URL 使用的参数序列化（仅在浏览器调用）。 */
export function buildShareQuery(input: TakeHomeInput): string {
    const params = new URLSearchParams();
    params.set("mode", input.mode === "hourly" ? "hourly" : "annual");
    if (input.mode === "hourly") {
        params.set("rate", String(clampNumber(input.hourlyRate ?? 0, 0, 100000, 0)));
        params.set("hours", String(clampNumber(input.hoursPerWeek ?? DEFAULT_HOURS_PER_WEEK, 1, 168, DEFAULT_HOURS_PER_WEEK)));
    } else {
        params.set("salary", String(clampNumber(input.annualSalary ?? 0, 0, MAX_ANNUAL_INCOME, 0)));
    }
    params.set("status", normalizeStatus(input.filingStatus));
    params.set("state", (input.stateCode || "").toUpperCase());
    params.set("k401", String(clampNumber(input.preTax401k ?? 0, 0, MAX_ANNUAL_INCOME, 0)));
    params.set("hsa", String(clampNumber(input.preTaxHsa ?? 0, 0, MAX_ANNUAL_INCOME, 0)));
    params.set("freq", normalizeFrequency(input.payFrequency));
    return params.toString();
}
