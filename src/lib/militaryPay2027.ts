/**
 * @INPUT: 无外部依赖；内置 2026 DFAS 基本月薪基准表（军衔 × 服役年限档）与简化联邦税参数
 * @OUTPUT: 导出服役年限档、2026 基准表查询、2027 涨幅换算、军衔薪酬试算与 CSV 导出纯函数
 * @POS: src/lib 的纯计算层，供 MilitaryPay2027Calculator 客户端组件与 scripts 回归测试共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

export const SERVICE_TIER_THRESHOLDS = [0, 2, 3, 4, 6, 8, 10, 12, 16, 20, 26, 30] as const;

export const SERVICE_TIER_LABELS = [
    "2 or less",
    "Over 2",
    "Over 3",
    "Over 4",
    "Over 6",
    "Over 8",
    "Over 10",
    "Over 12",
    "Over 16",
    "Over 20",
    "Over 26",
    "Over 30",
] as const;

export type GradeGroup = "Enlisted" | "Warrant Officer" | "Commissioned Officer" | "Officer (prior enlisted)";

export interface GradeRow {
    grade: string;
    group: GradeGroup;
    /** 2026 DFAS monthly basic pay aligned to SERVICE_TIER_LABELS; null = grade not payable at that tier. */
    pay2026: (number | null)[];
}

/**
 * 2026 active-duty monthly basic pay (USD, rounded to the nearest dollar).
 * Baseline: FY2026 NDAA 3.8% raise, effective 2026-01-01.
 */
export const GRADE_ROWS: GradeRow[] = [
    { grade: "E-1", group: "Enlisted", pay2026: [2407, 2407, 2407, 2407, 2407, 2407, 2407, 2407, 2407, 2407, 2407, 2407] },
    { grade: "E-2", group: "Enlisted", pay2026: [2698, 2698, 2698, 2698, 2698, 2698, 2698, 2698, 2698, 2698, 2698, 2698] },
    { grade: "E-3", group: "Enlisted", pay2026: [2837, 3015, 3198, 3198, 3198, 3198, 3198, 3198, 3198, 3198, 3198, 3198] },
    { grade: "E-4", group: "Enlisted", pay2026: [3142, 3303, 3482, 3659, 3815, 3815, 3815, 3815, 3815, 3815, 3815, 3815] },
    { grade: "E-5", group: "Enlisted", pay2026: [3343, 3598, 3776, 3947, 4110, 4300, 4395, 4422, 4422, 4422, 4422, 4422] },
    { grade: "E-6", group: "Enlisted", pay2026: [3401, 3743, 3908, 4068, 4236, 4612, 4760, 5044, 5194, 5268, 5268, 5268] },
    { grade: "E-7", group: "Enlisted", pay2026: [3932, 4291, 4456, 4673, 4844, 5135, 5300, 5592, 6001, 6245, 7067, 7067] },
    { grade: "E-8", group: "Enlisted", pay2026: [null, null, null, null, null, 5657, 5907, 6062, 6448, 6995, 7909, 8068] },
    { grade: "E-9", group: "Enlisted", pay2026: [null, null, null, null, null, null, 6910, 7067, 7496, 8105, 9268, 9730] },
    { grade: "W-1", group: "Warrant Officer", pay2026: [4057, 4494, 4611, 4859, 5152, 5585, 5786, 6069, 6565, 7010, 7010, 7010] },
    { grade: "W-2", group: "Warrant Officer", pay2026: [4622, 5059, 5194, 5286, 5586, 6052, 6282, 6509, 7005, 7437, 7714, 7714] },
    { grade: "W-3", group: "Warrant Officer", pay2026: [5223, 5441, 5664, 5738, 5971, 6431, 6910, 7136, 7666, 8477, 9162, 9162] },
    { grade: "W-4", group: "Warrant Officer", pay2026: [5720, 6152, 6329, 6503, 6802, 7098, 7398, 7848, 8620, 9228, 10445, 10654] },
    { grade: "W-5", group: "Warrant Officer", pay2026: [null, null, null, null, null, null, null, null, null, 10170, 11495, 12071] },
    { grade: "O-1", group: "Commissioned Officer", pay2026: [4150, 4320, 5222, 5222, 5222, 5222, 5222, 5222, 5222, 5222, 5222, 5222] },
    { grade: "O-2", group: "Commissioned Officer", pay2026: [4782, 5446, 6272, 6484, 6618, 6618, 6618, 6618, 6618, 6618, 6618, 6618] },
    { grade: "O-3", group: "Commissioned Officer", pay2026: [5535, 6273, 6771, 7383, 7737, 8125, 8376, 8788, 9004, 9004, 9004, 9004] },
    { grade: "O-4", group: "Commissioned Officer", pay2026: [6294, 7286, 7773, 7881, 8332, 8816, 9419, 9888, 10402, 10510, 10510, 10510] },
    { grade: "O-5", group: "Commissioned Officer", pay2026: [7295, 8219, 8787, 8894, 9250, 9462, 9929, 10272, 11392, 12033, 12394, 12394] },
    { grade: "O-6", group: "Commissioned Officer", pay2026: [8751, 9614, 10245, 10245, 10284, 10725, 10784, 10784, 12480, 13751, 15189, 15493] },
    { grade: "O-7", group: "Commissioned Officer", pay2026: [11540, 12076, 12325, 12522, 12879, 13232, 13639, 14046, 15736, 16818, 16904, 17242] },
    { grade: "O-8", group: "Commissioned Officer", pay2026: [13888, 14344, 14645, 14730, 15107, 15736, 15882, 16480, 17166, 18598, 18999, 18999] },
    { grade: "O-9", group: "Commissioned Officer", pay2026: [null, null, null, null, null, null, null, null, null, 18999, 18999, 18999] },
    { grade: "O-10", group: "Commissioned Officer", pay2026: [null, null, null, null, null, null, null, null, null, 18999, 18999, 18999] },
    { grade: "O-1E", group: "Officer (prior enlisted)", pay2026: [null, null, null, 5222, 5577, 5783, 5994, 6201, 6484, 6484, 6484, 6484] },
    { grade: "O-2E", group: "Officer (prior enlisted)", pay2026: [null, null, null, 6484, 6618, 6828, 7184, 7459, 7664, 7664, 7664, 7664] },
    { grade: "O-3E", group: "Officer (prior enlisted)", pay2026: [null, null, null, 7383, 7737, 8125, 8376, 8788, 9337, 9609, 9609, 9609] },
];

export const GRADE_GROUPS: GradeGroup[] = [
    "Enlisted",
    "Warrant Officer",
    "Commissioned Officer",
    "Officer (prior enlisted)",
];

/** 2026 Basic Allowance for Subsistence (monthly, USD). */
export const BAS_2026 = { enlisted: 476.95, officer: 328.48 } as const;

export const DATA_SOURCE = "DFAS 2026 active-duty basic pay table";
export const LAST_VERIFIED = "2026-12-16";
export const RAISE_PRESETS = [3.8, 4.0, 4.5] as const;

/** Simplified 2026 federal income tax parameters used for the rough after-tax estimate. */
export const TAX_STANDARD_DEDUCTION = { single: 16100, married: 32200 } as const;
export const TAX_BRACKETS = {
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
} as const;

const SOCIAL_SECURITY_WAGE_BASE = 184500;
const SOCIAL_SECURITY_RATE = 0.062;
const MEDICARE_RATE = 0.0145;

export type FilingStatus = "single" | "married";

export interface MilitaryPayInput {
    grade: string;
    years: number;
    raisePercent: number;
    withDependents: boolean;
    bahMonthly: number;
    filingStatus: FilingStatus;
}

export interface MilitaryPayResult {
    grade: string;
    group: GradeGroup | null;
    tierIndex: number;
    tierLabel: string;
    /** True when the requested tier is not payable for the grade and the next payable tier was used. */
    adjusted: boolean;
    base2026Monthly: number;
    base2027Monthly: number;
    monthlyIncrease: number;
    annualIncrease: number;
    increasePercent: number;
    bas2026Monthly: number;
    bas2027Monthly: number;
    bahMonthly: number;
    allowancesMonthly: number;
    grossMonthly: number;
    grossAnnual: number;
    taxableAnnual: number;
    federalTaxAnnual: number;
    ficaAnnual: number;
    netAnnual: number;
    netMonthly: number;
}

function clampNumber(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
}

/** Map years of service to the DFAS longevity column index. */
export function resolveTierIndex(years: number): number {
    const safeYears = clampNumber(years, 0, 40, 0);
    let index = 0;
    for (let i = 1; i < SERVICE_TIER_THRESHOLDS.length; i += 1) {
        if (safeYears > SERVICE_TIER_THRESHOLDS[i]) {
            index = i;
        } else {
            break;
        }
    }
    return index;
}

export function getGradeRow(grade: string): GradeRow | undefined {
    return GRADE_ROWS.find((row) => row.grade === grade);
}

export function isOfficerGrade(grade: string): boolean {
    return grade.startsWith("O-") || grade.startsWith("W-");
}

/**
 * Resolve the 2026 monthly basic pay for a grade and years of service.
 * When the exact longevity column is not payable (for example E-9 under 10 years),
 * the next payable column is used and `adjusted` is flagged.
 */
export function resolveBasePay(grade: string, years: number): {
    tierIndex: number;
    base2026Monthly: number;
    adjusted: boolean;
    row: GradeRow | undefined;
} {
    const row = getGradeRow(grade);
    const requested = resolveTierIndex(years);
    if (!row) {
        return { tierIndex: requested, base2026Monthly: 0, adjusted: false, row: undefined };
    }
    const direct = row.pay2026[requested];
    if (typeof direct === "number") {
        return { tierIndex: requested, base2026Monthly: direct, adjusted: false, row };
    }
    for (let i = requested + 1; i < row.pay2026.length; i += 1) {
        const candidate = row.pay2026[i];
        if (typeof candidate === "number") {
            return { tierIndex: i, base2026Monthly: candidate, adjusted: true, row };
        }
    }
    return { tierIndex: requested, base2026Monthly: 0, adjusted: false, row };
}

/** Apply a percentage raise and round to the nearest whole dollar, the way DFAS publishes pay tables. */
export function applyRaise(baseMonthly: number, raisePercent: number): number {
    const safeBase = clampNumber(baseMonthly, 0, 1_000_000, 0);
    const safeRaise = clampNumber(raisePercent, 0, 25, 0);
    return Math.round(safeBase * (1 + safeRaise / 100));
}

export function estimateFederalTax(taxableAnnual: number, filingStatus: FilingStatus): number {
    const income = clampNumber(taxableAnnual, 0, 10_000_000, 0);
    const deduction = TAX_STANDARD_DEDUCTION[filingStatus];
    const brackets = TAX_BRACKETS[filingStatus];
    let taxable = Math.max(0, income - deduction);
    let tax = 0;
    let previousLimit = 0;
    for (const bracket of brackets) {
        if (taxable <= 0) break;
        const slice = Math.min(taxable, bracket.upTo - previousLimit);
        tax += slice * bracket.rate;
        taxable -= slice;
        previousLimit = bracket.upTo;
    }
    return Math.max(0, Math.round(tax));
}

export function estimateFica(basicPayAnnual: number): number {
    const income = clampNumber(basicPayAnnual, 0, 10_000_000, 0);
    const socialSecurity = Math.min(income, SOCIAL_SECURITY_WAGE_BASE) * SOCIAL_SECURITY_RATE;
    const medicare = income * MEDICARE_RATE;
    return Math.max(0, Math.round(socialSecurity + medicare));
}

export function computeMilitaryPay(input: MilitaryPayInput): MilitaryPayResult {
    const raisePercent = clampNumber(input.raisePercent, 0, 25, 0);
    const bahMonthly = clampNumber(input.bahMonthly, 0, 20000, 0);
    const resolved = resolveBasePay(input.grade, input.years);
    const base2026Monthly = resolved.base2026Monthly;
    const base2027Monthly = applyRaise(base2026Monthly, raisePercent);
    const monthlyIncrease = Math.max(0, base2027Monthly - base2026Monthly);
    const annualIncrease = monthlyIncrease * 12;
    const increasePercent = base2026Monthly > 0 ? (monthlyIncrease / base2026Monthly) * 100 : 0;

    const bas2026Monthly = isOfficerGrade(input.grade) ? BAS_2026.officer : BAS_2026.enlisted;
    const bas2027Monthly = Math.round(bas2026Monthly * (1 + raisePercent / 100) * 100) / 100;
    const effectiveBah = input.withDependents ? bahMonthly : 0;
    const allowancesMonthly = Math.round((effectiveBah + bas2027Monthly) * 100) / 100;

    const basicAnnual2027 = base2027Monthly * 12;
    const grossMonthly = Math.round((base2027Monthly + allowancesMonthly) * 100) / 100;
    const grossAnnual = Math.round(grossMonthly * 12 * 100) / 100;
    const taxableAnnual = basicAnnual2027;
    const federalTaxAnnual = estimateFederalTax(taxableAnnual, input.filingStatus);
    const ficaAnnual = estimateFica(taxableAnnual);
    const netAnnual = Math.max(0, Math.round(grossAnnual - federalTaxAnnual - ficaAnnual));
    const netMonthly = Math.round((netAnnual / 12) * 100) / 100;

    return {
        grade: input.grade,
        group: resolved.row ? resolved.row.group : null,
        tierIndex: resolved.tierIndex,
        tierLabel: SERVICE_TIER_LABELS[resolved.tierIndex],
        adjusted: resolved.adjusted,
        base2026Monthly,
        base2027Monthly,
        monthlyIncrease,
        annualIncrease,
        increasePercent,
        bas2026Monthly,
        bas2027Monthly,
        bahMonthly: effectiveBah,
        allowancesMonthly,
        grossMonthly,
        grossAnnual,
        taxableAnnual,
        federalTaxAnnual,
        ficaAnnual,
        netAnnual,
        netMonthly,
    };
}

export function escapeCsvField(value: string | number | null | undefined): string {
    const raw = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(raw)) {
        return `"${raw.replace(/"/g, '""')}"`;
    }
    return raw;
}

/** Full-table CSV export for the currently selected 2027 raise assumption. */
export function buildMilitaryPayCsv(raisePercent: number): string {
    const safeRaise = clampNumber(raisePercent, 0, 25, 0);
    const header = [
        "Pay Grade",
        "Group",
        "Years of Service",
        "2026 Monthly Basic Pay (USD)",
        `2027 Monthly Basic Pay at ${safeRaise}% (USD)`,
        "Monthly Increase (USD)",
        "Annual Increase (USD)",
        "Increase (%)",
    ];
    const lines = [header.map(escapeCsvField).join(",")];
    for (const row of GRADE_ROWS) {
        for (let i = 0; i < SERVICE_TIER_LABELS.length; i += 1) {
            const base = row.pay2026[i];
            if (typeof base !== "number") continue;
            const next = applyRaise(base, safeRaise);
            const monthlyIncrease = Math.max(0, next - base);
            const increasePercent = base > 0 ? Math.round((monthlyIncrease / base) * 10000) / 100 : 0;
            lines.push(
                [
                    row.grade,
                    row.group,
                    SERVICE_TIER_LABELS[i],
                    base,
                    next,
                    monthlyIncrease,
                    monthlyIncrease * 12,
                    increasePercent,
                ]
                    .map(escapeCsvField)
                    .join(",")
            );
        }
    }
    return lines.join("\r\n");
}

export const MILITARY_PAY_CSV_FILENAME = "military-pay-chart-2027.csv";
