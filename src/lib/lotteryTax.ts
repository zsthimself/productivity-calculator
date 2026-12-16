/**
 * @INPUT: 无外部依赖；接收中奖总额、州代码、申报身份、兑奖模式（一次性 / 30 年递增年金）与现金比例
 * @OUTPUT: 导出联邦 24% 预扣与实际联邦税、州彩票税、一次性 vs 年金对比、金额梯度表、50 州税率表、两张 CSV 的纯函数
 * @POS: src/lib 的纯计算层，供 LotteryTaxCalculator 客户端组件与 scripts 回归测试共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明（务必与页面免责一致）：
 * - 联邦税：与 /calculator/military-pay-2027 同源的简化 2026 联邦税率表（标准扣除 + 7 档边际税率，顶档 37%）。
 * - 州税：各州对彩票奖金适用的最高边际州所得税率；无州所得税的州与明确豁免彩票奖金的州（CA / DE）记为 0。
 * - 本模块是估算器，不含任何税务建议；真实税负取决于当年其他收入、扣除、抵免与居住地规则。
 */

export type FilingStatus = "single" | "married";
export type PayoutMode = "lump-sum" | "annuity";

export interface StateLotteryTax {
    code: string;
    name: string;
    /** 彩票奖金适用的最高边际州所得税率（小数）。 */
    rate: number;
    /** 该州是否完全没有州所得税。 */
    noIncomeTax: boolean;
    /** 该州有所得税但明确豁免彩票奖金。 */
    lotteryExempt: boolean;
}

export interface LotteryInput {
    /** 公布的税前中奖总额（美元）。 */
    jackpot: number;
    /** 一次性现金兑付占公布总额的比例（例如 0.52）。 */
    cashRatio: number;
    stateCode: string;
    filingStatus: FilingStatus;
    /** 年金年限，默认 30。 */
    annuityYears?: number;
    /** 年金每年递增比例，默认 0.05（5%）。 */
    annuityGrowth?: number;
}

export interface LumpSumResult {
    jackpot: number;
    cashOption: number;
    federalWithholding: number;
    federalTaxActual: number;
    federalShortfall: number;
    federalMarginalRate: number;
    stateRate: number;
    stateTax: number;
    netCash: number;
    effectiveTaxRate: number;
}

export interface AnnuityRow {
    year: number;
    grossPayment: number;
    federalWithholding: number;
    federalTaxActual: number;
    federalShortfall: number;
    stateTax: number;
    netPayment: number;
}

export interface AnnuityResult {
    jackpot: number;
    years: number;
    growth: number;
    firstPayment: number;
    rows: AnnuityRow[];
    grossTotal: number;
    federalWithholdingTotal: number;
    federalTaxTotal: number;
    federalShortfallTotal: number;
    stateTaxTotal: number;
    netTotal: number;
}

export interface LotteryComparison {
    state: StateLotteryTax;
    lump: LumpSumResult;
    annuity: AnnuityResult;
    /** 一次性净额与年金净额合计之差（正数 = 一次性更多）。 */
    netDifference: number;
}

export interface LadderRow {
    jackpot: number;
    cashOption: number;
    lumpNet: number;
    annuityNetTotal: number;
    lumpFederalShortfall: number;
}

/** IRS 对超过 $5,000 的彩票奖金强制预扣 24%；这不等于最终税负。 */
export const FEDERAL_WITHHOLDING_RATE = 0.24;

/** 与 /calculator/military-pay-2027 同源的简化 2026 联邦参数。 */
export const TAX_STANDARD_DEDUCTION: Record<FilingStatus, number> = { single: 16100, married: 32200 };

export const TAX_BRACKETS: Record<FilingStatus, { upTo: number; rate: number }[]> = {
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
};

export const LOTTERY_PRESETS: number[] = [1_000_000, 10_000_000, 50_000_000, 100_000_000, 500_000_000, 1_000_000_000];

export const LOTTERY_STATE_CSV_FILENAME = "lottery-tax-50-states.csv";
export const LOTTERY_ANNUITY_CSV_FILENAME = "lottery-annuity-30yr-schedule.csv";

export const DEFAULT_CASH_RATIO = 0.52;
export const DEFAULT_ANNUITY_YEARS = 30;
export const DEFAULT_ANNUITY_GROWTH = 0.05;

/** 50 州 + DC 的彩票奖金州税口径（无州所得税州与 CA / DE 豁免州已标出）。 */
export const STATE_LOTTERY_TAXES: StateLotteryTax[] = [
    { code: "AL", name: "Alabama", rate: 0.05, noIncomeTax: false, lotteryExempt: false },
    { code: "AK", name: "Alaska", rate: 0, noIncomeTax: true, lotteryExempt: true },
    { code: "AZ", name: "Arizona", rate: 0.025, noIncomeTax: false, lotteryExempt: false },
    { code: "AR", name: "Arkansas", rate: 0.044, noIncomeTax: false, lotteryExempt: false },
    { code: "CA", name: "California", rate: 0, noIncomeTax: false, lotteryExempt: true },
    { code: "CO", name: "Colorado", rate: 0.044, noIncomeTax: false, lotteryExempt: false },
    { code: "CT", name: "Connecticut", rate: 0.0699, noIncomeTax: false, lotteryExempt: false },
    { code: "DE", name: "Delaware", rate: 0, noIncomeTax: false, lotteryExempt: true },
    { code: "DC", name: "District of Columbia", rate: 0.1075, noIncomeTax: false, lotteryExempt: false },
    { code: "FL", name: "Florida", rate: 0, noIncomeTax: true, lotteryExempt: true },
    { code: "GA", name: "Georgia", rate: 0.0539, noIncomeTax: false, lotteryExempt: false },
    { code: "HI", name: "Hawaii", rate: 0.11, noIncomeTax: false, lotteryExempt: false },
    { code: "ID", name: "Idaho", rate: 0.0569, noIncomeTax: false, lotteryExempt: false },
    { code: "IL", name: "Illinois", rate: 0.0495, noIncomeTax: false, lotteryExempt: false },
    { code: "IN", name: "Indiana", rate: 0.0305, noIncomeTax: false, lotteryExempt: false },
    { code: "IA", name: "Iowa", rate: 0.057, noIncomeTax: false, lotteryExempt: false },
    { code: "KS", name: "Kansas", rate: 0.0558, noIncomeTax: false, lotteryExempt: false },
    { code: "KY", name: "Kentucky", rate: 0.04, noIncomeTax: false, lotteryExempt: false },
    { code: "LA", name: "Louisiana", rate: 0.0425, noIncomeTax: false, lotteryExempt: false },
    { code: "ME", name: "Maine", rate: 0.0715, noIncomeTax: false, lotteryExempt: false },
    { code: "MD", name: "Maryland", rate: 0.0575, noIncomeTax: false, lotteryExempt: false },
    { code: "MA", name: "Massachusetts", rate: 0.05, noIncomeTax: false, lotteryExempt: false },
    { code: "MI", name: "Michigan", rate: 0.0425, noIncomeTax: false, lotteryExempt: false },
    { code: "MN", name: "Minnesota", rate: 0.0985, noIncomeTax: false, lotteryExempt: false },
    { code: "MS", name: "Mississippi", rate: 0.047, noIncomeTax: false, lotteryExempt: false },
    { code: "MO", name: "Missouri", rate: 0.048, noIncomeTax: false, lotteryExempt: false },
    { code: "MT", name: "Montana", rate: 0.059, noIncomeTax: false, lotteryExempt: false },
    { code: "NE", name: "Nebraska", rate: 0.0584, noIncomeTax: false, lotteryExempt: false },
    { code: "NV", name: "Nevada", rate: 0, noIncomeTax: true, lotteryExempt: true },
    { code: "NH", name: "New Hampshire", rate: 0, noIncomeTax: true, lotteryExempt: true },
    { code: "NJ", name: "New Jersey", rate: 0.1075, noIncomeTax: false, lotteryExempt: false },
    { code: "NM", name: "New Mexico", rate: 0.059, noIncomeTax: false, lotteryExempt: false },
    { code: "NY", name: "New York", rate: 0.109, noIncomeTax: false, lotteryExempt: false },
    { code: "NC", name: "North Carolina", rate: 0.0425, noIncomeTax: false, lotteryExempt: false },
    { code: "ND", name: "North Dakota", rate: 0.025, noIncomeTax: false, lotteryExempt: false },
    { code: "OH", name: "Ohio", rate: 0.035, noIncomeTax: false, lotteryExempt: false },
    { code: "OK", name: "Oklahoma", rate: 0.0475, noIncomeTax: false, lotteryExempt: false },
    { code: "OR", name: "Oregon", rate: 0.099, noIncomeTax: false, lotteryExempt: false },
    { code: "PA", name: "Pennsylvania", rate: 0.0307, noIncomeTax: false, lotteryExempt: false },
    { code: "RI", name: "Rhode Island", rate: 0.0599, noIncomeTax: false, lotteryExempt: false },
    { code: "SC", name: "South Carolina", rate: 0.062, noIncomeTax: false, lotteryExempt: false },
    { code: "SD", name: "South Dakota", rate: 0, noIncomeTax: true, lotteryExempt: true },
    { code: "TN", name: "Tennessee", rate: 0, noIncomeTax: true, lotteryExempt: true },
    { code: "TX", name: "Texas", rate: 0, noIncomeTax: true, lotteryExempt: true },
    { code: "UT", name: "Utah", rate: 0.0455, noIncomeTax: false, lotteryExempt: false },
    { code: "VT", name: "Vermont", rate: 0.0875, noIncomeTax: false, lotteryExempt: false },
    { code: "VA", name: "Virginia", rate: 0.0575, noIncomeTax: false, lotteryExempt: false },
    { code: "WA", name: "Washington", rate: 0, noIncomeTax: true, lotteryExempt: true },
    { code: "WV", name: "West Virginia", rate: 0.0482, noIncomeTax: false, lotteryExempt: false },
    { code: "WI", name: "Wisconsin", rate: 0.0765, noIncomeTax: false, lotteryExempt: false },
    { code: "WY", name: "Wyoming", rate: 0, noIncomeTax: true, lotteryExempt: true },
];

const MAX_JACKPOT = 10_000_000_000;

function clampNumber(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
}

function roundDollars(value: number): number {
    return Math.round(value);
}

/** 查州记录；未知州代码返回 null（调用方需走兜底 0 州税）。 */
export function resolveState(code: string): StateLotteryTax | null {
    if (typeof code !== "string") return null;
    const normalized = code.trim().toUpperCase();
    return STATE_LOTTERY_TAXES.find((state) => state.code === normalized) ?? null;
}

/** 州税口径：未知的州代码按 0 处理，但保留 null 供 UI 提示。 */
export function resolveStateRate(code: string): number {
    const state = resolveState(code);
    if (!state) return 0;
    if (state.noIncomeTax || state.lotteryExempt) return 0;
    return clampNumber(state.rate, 0, 0.2, 0);
}

/** 联邦边际税率（最后一档被触达的税率）。 */
export function federalMarginalRate(income: number, filingStatus: FilingStatus): number {
    const safe = clampNumber(income, 0, MAX_JACKPOT, 0);
    const taxable = Math.max(0, safe - TAX_STANDARD_DEDUCTION[filingStatus]);
    if (taxable <= 0) return 0;
    const brackets = TAX_BRACKETS[filingStatus];
    for (const bracket of brackets) {
        if (taxable <= bracket.upTo) return bracket.rate;
    }
    return brackets[brackets.length - 1].rate;
}

/** 简化联邦所得税（按标准扣除 + 边际税率表逐档累加）。 */
export function estimateFederalTax(income: number, filingStatus: FilingStatus): number {
    const safe = clampNumber(income, 0, MAX_JACKPOT, 0);
    let taxable = Math.max(0, safe - TAX_STANDARD_DEDUCTION[filingStatus]);
    let tax = 0;
    let previousLimit = 0;
    for (const bracket of TAX_BRACKETS[filingStatus]) {
        if (taxable <= 0) break;
        const slice = Math.min(taxable, bracket.upTo - previousLimit);
        tax += slice * bracket.rate;
        taxable -= slice;
        previousLimit = bracket.upTo;
    }
    return Math.max(0, roundDollars(tax));
}

/** 一次性现金兑付：24% 预扣 vs 实际联邦税 vs 州税 vs 到手净额。 */
export function computeLumpSum(input: LotteryInput): LumpSumResult {
    const jackpot = clampNumber(input.jackpot, 0, MAX_JACKPOT, 0);
    const cashRatio = clampNumber(input.cashRatio, 0, 1, DEFAULT_CASH_RATIO);
    const filingStatus: FilingStatus = input.filingStatus === "married" ? "married" : "single";
    const stateRate = resolveStateRate(input.stateCode);

    const cashOption = roundDollars(jackpot * cashRatio);
    const federalWithholding = roundDollars(cashOption * FEDERAL_WITHHOLDING_RATE);
    const federalTaxActual = estimateFederalTax(cashOption, filingStatus);
    const federalShortfall = Math.max(0, federalTaxActual - federalWithholding);
    const stateTax = roundDollars(cashOption * stateRate);
    const netCash = Math.max(0, cashOption - federalTaxActual - stateTax);
    const effectiveTaxRate = cashOption > 0 ? (federalTaxActual + stateTax) / cashOption : 0;

    return {
        jackpot,
        cashOption,
        federalWithholding,
        federalTaxActual,
        federalShortfall,
        federalMarginalRate: federalMarginalRate(cashOption, filingStatus),
        stateRate,
        stateTax,
        netCash,
        effectiveTaxRate,
    };
}

/**
 * 30 年递增年金：首期由「总额守恒」反解，使各期税前付款之和严格等于公布总额。
 * first = J * g / ((1 + g)^n - 1)，g = 0 时退化为 J / n。
 */
export function firstAnnuityPayment(jackpot: number, years: number, growth: number): number {
    const safeJackpot = clampNumber(jackpot, 0, MAX_JACKPOT, 0);
    const safeYears = Math.max(1, Math.min(50, Math.floor(clampNumber(years, 1, 50, DEFAULT_ANNUITY_YEARS))));
    const safeGrowth = clampNumber(growth, 0, 0.2, DEFAULT_ANNUITY_GROWTH);
    if (safeJackpot <= 0) return 0;
    if (safeGrowth === 0) return safeJackpot / safeYears;
    const denominator = Math.pow(1 + safeGrowth, safeYears) - 1;
    if (denominator <= 0) return safeJackpot / safeYears;
    return (safeJackpot * safeGrowth) / denominator;
}

export function computeAnnuity(input: LotteryInput): AnnuityResult {
    const jackpot = clampNumber(input.jackpot, 0, MAX_JACKPOT, 0);
    const years = Math.max(1, Math.min(50, Math.floor(clampNumber(input.annuityYears ?? DEFAULT_ANNUITY_YEARS, 1, 50, DEFAULT_ANNUITY_YEARS))));
    const growth = clampNumber(input.annuityGrowth ?? DEFAULT_ANNUITY_GROWTH, 0, 0.2, DEFAULT_ANNUITY_GROWTH);
    const filingStatus: FilingStatus = input.filingStatus === "married" ? "married" : "single";
    const stateRate = resolveStateRate(input.stateCode);

    const first = firstAnnuityPayment(jackpot, years, growth);
    const rows: AnnuityRow[] = [];
    let grossTotal = 0;
    let federalWithholdingTotal = 0;
    let federalTaxTotal = 0;
    let federalShortfallTotal = 0;
    let stateTaxTotal = 0;
    let netTotal = 0;

    for (let index = 0; index < years; index += 1) {
        // 末年用「总额守恒」补差，避免浮点累计误差让合计偏离公布总额。
        const rawPayment = index === years - 1 ? jackpot - grossTotal : first * Math.pow(1 + growth, index);
        const grossPayment = Math.max(0, roundDollars(rawPayment));
        const federalWithholding = roundDollars(grossPayment * FEDERAL_WITHHOLDING_RATE);
        const federalTaxActual = estimateFederalTax(grossPayment, filingStatus);
        const federalShortfall = Math.max(0, federalTaxActual - federalWithholding);
        const stateTax = roundDollars(grossPayment * stateRate);
        const netPayment = Math.max(0, grossPayment - federalTaxActual - stateTax);

        rows.push({
            year: index + 1,
            grossPayment,
            federalWithholding,
            federalTaxActual,
            federalShortfall,
            stateTax,
            netPayment,
        });

        grossTotal += grossPayment;
        federalWithholdingTotal += federalWithholding;
        federalTaxTotal += federalTaxActual;
        federalShortfallTotal += federalShortfall;
        stateTaxTotal += stateTax;
        netTotal += netPayment;
    }

    return {
        jackpot,
        years,
        growth,
        firstPayment: rows.length > 0 ? rows[0].grossPayment : 0,
        rows,
        grossTotal,
        federalWithholdingTotal,
        federalTaxTotal,
        federalShortfallTotal,
        stateTaxTotal,
        netTotal,
    };
}

export function comparePayouts(input: LotteryInput): LotteryComparison {
    const state = resolveState(input.stateCode) ?? {
        code: "US",
        name: "Unknown state (federal only)",
        rate: 0,
        noIncomeTax: false,
        lotteryExempt: false,
    };
    const lump = computeLumpSum(input);
    const annuity = computeAnnuity(input);
    return {
        state,
        lump,
        annuity,
        netDifference: lump.netCash - annuity.netTotal,
    };
}

/** 金额梯度速查表：固定梯度 + 当前州 + 当前申报身份。 */
export function buildAmountLadder(input: LotteryInput, presets: number[] = LOTTERY_PRESETS): LadderRow[] {
    const list = Array.isArray(presets) && presets.length > 0 ? presets : LOTTERY_PRESETS;
    return list.map((jackpot) => {
        const rowInput: LotteryInput = { ...input, jackpot };
        const lump = computeLumpSum(rowInput);
        const annuity = computeAnnuity(rowInput);
        return {
            jackpot: lump.jackpot,
            cashOption: lump.cashOption,
            lumpNet: lump.netCash,
            annuityNetTotal: annuity.netTotal,
            lumpFederalShortfall: lump.federalShortfall,
        };
    });
}

export function escapeCsvField(value: string | number | boolean | null | undefined): string {
    const raw = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(raw)) {
        return `"${raw.replace(/"/g, '""')}"`;
    }
    return raw;
}

/** 50 州 + DC 彩票税率表 CSV。 */
export function buildStateTaxCsv(): string {
    const header = ["State Code", "State", "Lottery Tax Rate", "No State Income Tax", "Lottery Winnings Exempt"];
    const lines = [header.map(escapeCsvField).join(",")];
    for (const state of STATE_LOTTERY_TAXES) {
        lines.push(
            [
                state.code,
                state.name,
                `${(state.rate * 100).toFixed(2)}%`,
                state.noIncomeTax ? "yes" : "no",
                state.lotteryExempt ? "yes" : "no",
            ]
                .map(escapeCsvField)
                .join(",")
        );
    }
    return lines.join("\r\n");
}

/** 30 年年金逐期明细 CSV。 */
export function buildAnnuityCsv(annuity: AnnuityResult): string {
    const header = [
        "Year",
        "Gross Payment (USD)",
        "Federal Withholding 24% (USD)",
        "Federal Tax Actual (USD)",
        "Federal Shortfall (USD)",
        "State Tax (USD)",
        "Net Payment (USD)",
    ];
    const lines = [header.map(escapeCsvField).join(",")];
    for (const row of annuity.rows) {
        lines.push(
            [
                row.year,
                row.grossPayment,
                row.federalWithholding,
                row.federalTaxActual,
                row.federalShortfall,
                row.stateTax,
                row.netPayment,
            ]
                .map(escapeCsvField)
                .join(",")
        );
    }
    lines.push(
        [
            "TOTAL",
            annuity.grossTotal,
            annuity.federalWithholdingTotal,
            annuity.federalTaxTotal,
            annuity.federalShortfallTotal,
            annuity.stateTaxTotal,
            annuity.netTotal,
        ]
            .map(escapeCsvField)
            .join(",")
    );
    return lines.join("\r\n");
}

/** 供可分享 URL 使用的参数序列化（仅在浏览器调用）。 */
export function buildShareQuery(input: LotteryInput): string {
    const params = new URLSearchParams();
    params.set("amount", String(clampNumber(input.jackpot, 0, MAX_JACKPOT, 0)));
    params.set("state", (input.stateCode || "").toUpperCase());
    params.set("status", input.filingStatus === "married" ? "married" : "single");
    params.set("cash", String(clampNumber(input.cashRatio, 0, 1, DEFAULT_CASH_RATIO)));
    return params.toString();
}
