/**
 * @INPUT: 无外部依赖；接收直接年薪、工资税率 %、工伤险率 %、医保、其他福利、带薪假天数、培训 / 工具开销与每周工时
 * @OUTPUT: 导出间接负担合计、Burden Rate %、Fully Loaded 年度成本、Multiplier（如 1.32x）、Fully Loaded 时薪、
 *          行业基准对比表、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 EmployeeBurdenRateCalculator 客户端组件与 scripts/verify-waveD-bl059-077.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明：
 * - 间接负担项 = 工资税（雇主 FICA 等，默认 7.65%）+ 工伤险（默认 1.5%）+ 医保 + 其他福利 + 带薪休假 + 培训 / 工具。
 * - 带薪休假成本 = 年薪 ÷ 260 个工作日 × 带薪假天数（含节假日折算）。
 * - Burden Rate % = 间接负担合计 ÷ 直接年薪 × 100；年薪为 0 时归零，绝不产生 Infinity / NaN。
 * - Fully Loaded 年度成本 = 直接年薪 + 间接负担合计；Multiplier = Fully Loaded 年度成本 ÷ 直接年薪（含本金 1.0）。
 * - Fully Loaded 时薪 = Fully Loaded 年度成本 ÷（每周工时 × 每年周数）。
 */

export interface EmployeeBurdenInput {
    /** 直接年薪（美元）。 */
    annualSalary: number;
    /** 工资税率（%，默认 7.65 = 雇主 FICA）。 */
    payrollTaxPct?: number;
    /** 工伤险率（%，默认 1.5）。 */
    workersCompPct?: number;
    /** 年度医保支出（美元，默认 7200）。 */
    healthInsurance?: number;
    /** 其他福利（401(k) 匹配、牙科、寿险等，美元，默认 3000）。 */
    otherBenefits?: number;
    /** 带薪假天数（默认 15）。 */
    ptoDays?: number;
    /** 年度培训 / 工具开销（美元，默认 1500）。 */
    trainingTools?: number;
    /** 每周工时（默认 40）。 */
    hoursPerWeek?: number;
    /** 每年周数（默认 52）。 */
    weeksPerYear?: number;
}

export interface BurdenBenchmark {
    industry: string;
    lowPct: number;
    highPct: number;
    midPct: number;
    typicalMultiplier: number;
    note: string;
}

export interface BurdenBenchmarkRow extends BurdenBenchmark {
    status: "below" | "within" | "above";
}

export interface EmployeeBurdenResult {
    annualSalary: number;
    payrollTaxPct: number;
    payrollTaxes: number;
    workersCompPct: number;
    workersComp: number;
    healthInsurance: number;
    otherBenefits: number;
    ptoDays: number;
    paidLeave: number;
    trainingTools: number;
    indirectTotal: number;
    burdenRatePct: number;
    fullyLoadedCost: number;
    multiplier: number;
    annualHours: number;
    baseHourly: number;
    fullyLoadedHourly: number;
    burdenPerHour: number;
    monthlyLoadedCost: number;
    benchmarkRows: BurdenBenchmarkRow[];
}

export const WORKDAYS_PER_YEAR = 260;
export const DEFAULT_PAYROLL_TAX_PCT = 7.65;
export const DEFAULT_WORKERS_COMP_PCT = 1.5;
export const EMPLOYEE_BURDEN_CSV_FILENAME = "employee-burden-rate.csv";

export const INDUSTRY_BURDEN_BENCHMARKS: BurdenBenchmark[] = [
    {
        industry: "Technology / SaaS",
        lowPct: 18,
        highPct: 30,
        midPct: 24,
        typicalMultiplier: 1.24,
        note: "High salaries dilute fixed benefits; equity-heavy packages keep cash burden lower.",
    },
    {
        industry: "Professional Services",
        lowPct: 25,
        highPct: 40,
        midPct: 32,
        typicalMultiplier: 1.32,
        note: "Consulting, legal and accounting firms with 401(k) match and paid leave.",
    },
    {
        industry: "Healthcare",
        lowPct: 28,
        highPct: 42,
        midPct: 35,
        typicalMultiplier: 1.35,
        note: "Higher health premiums and shift differentials lift the burden rate.",
    },
    {
        industry: "Manufacturing",
        lowPct: 30,
        highPct: 45,
        midPct: 37,
        typicalMultiplier: 1.37,
        note: "Workers comp and safety training are material burden lines.",
    },
    {
        industry: "Construction",
        lowPct: 35,
        highPct: 50,
        midPct: 42,
        typicalMultiplier: 1.42,
        note: "Workers comp is the single largest indirect cost on field crews.",
    },
    {
        industry: "Retail / Hospitality",
        lowPct: 18,
        highPct: 30,
        midPct: 24,
        typicalMultiplier: 1.24,
        note: "Lower-wage workforce with thinner benefit packages.",
    },
];

const MAX_SALARY = 100_000_000;
const MAX_MONEY = 10_000_000;

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
}

export function round2(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.round(value * 100) / 100;
}

export function round3(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.round(value * 1000) / 1000;
}

export function escapeCsvField(value: string): string {
    if (/[",\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

export function computeEmployeeBurden(input: EmployeeBurdenInput): EmployeeBurdenResult {
    const annualSalary = clampNumber(input.annualSalary, 0, MAX_SALARY, 0);
    const payrollTaxPct = clampNumber(input.payrollTaxPct ?? DEFAULT_PAYROLL_TAX_PCT, 0, 40, DEFAULT_PAYROLL_TAX_PCT);
    const workersCompPct = clampNumber(input.workersCompPct ?? DEFAULT_WORKERS_COMP_PCT, 0, 40, DEFAULT_WORKERS_COMP_PCT);
    const healthInsurance = clampNumber(input.healthInsurance ?? 7200, 0, MAX_MONEY, 0);
    const otherBenefits = clampNumber(input.otherBenefits ?? 3000, 0, MAX_MONEY, 0);
    const ptoDays = clampNumber(input.ptoDays ?? 15, 0, 60, 0);
    const trainingTools = clampNumber(input.trainingTools ?? 1500, 0, MAX_MONEY, 0);
    const hoursPerWeek = clampNumber(input.hoursPerWeek ?? 40, 1, 168, 40);
    const weeksPerYear = clampNumber(input.weeksPerYear ?? 52, 1, 52, 52);

    const payrollTaxes = round2((annualSalary * payrollTaxPct) / 100);
    const workersComp = round2((annualSalary * workersCompPct) / 100);
    const paidLeave = round2((annualSalary / WORKDAYS_PER_YEAR) * ptoDays);

    const indirectTotal = round2(
        payrollTaxes + workersComp + healthInsurance + otherBenefits + paidLeave + trainingTools
    );
    const burdenRatePct = annualSalary > 0 ? round2((indirectTotal / annualSalary) * 100) : 0;
    const fullyLoadedCost = round2(annualSalary + indirectTotal);
    const multiplier = annualSalary > 0 ? round3(fullyLoadedCost / annualSalary) : 0;

    const annualHours = round2(hoursPerWeek * weeksPerYear);
    const baseHourly = annualHours > 0 ? round2(annualSalary / annualHours) : 0;
    const fullyLoadedHourly = annualHours > 0 ? round2(fullyLoadedCost / annualHours) : 0;
    const burdenPerHour = round2(fullyLoadedHourly - baseHourly);
    const monthlyLoadedCost = round2(fullyLoadedCost / 12);

    const benchmarkRows: BurdenBenchmarkRow[] = INDUSTRY_BURDEN_BENCHMARKS.map((item) => ({
        ...item,
        status: burdenRatePct < item.lowPct ? "below" : burdenRatePct > item.highPct ? "above" : "within",
    }));

    return {
        annualSalary,
        payrollTaxPct,
        payrollTaxes,
        workersCompPct,
        workersComp,
        healthInsurance,
        otherBenefits,
        ptoDays,
        paidLeave,
        trainingTools,
        indirectTotal,
        burdenRatePct,
        fullyLoadedCost,
        multiplier,
        annualHours,
        baseHourly,
        fullyLoadedHourly,
        burdenPerHour,
        monthlyLoadedCost,
        benchmarkRows,
    };
}

export function buildEmployeeBurdenCsv(result: EmployeeBurdenResult): string {
    const rows: [string, string][] = [
        ["Direct Annual Wages (USD)", String(result.annualSalary)],
        ["Payroll Taxes (%)", String(result.payrollTaxPct)],
        ["Payroll Taxes (USD)", String(result.payrollTaxes)],
        ["Workers Comp (%)", String(result.workersCompPct)],
        ["Workers Comp (USD)", String(result.workersComp)],
        ["Health Insurance (USD)", String(result.healthInsurance)],
        ["Other Benefits (USD)", String(result.otherBenefits)],
        ["Paid Leave Days", String(result.ptoDays)],
        ["Paid Leave Cost (USD)", String(result.paidLeave)],
        ["Training & Tools (USD)", String(result.trainingTools)],
        ["Total Indirect Burden (USD)", String(result.indirectTotal)],
        ["Burden Rate (%)", String(result.burdenRatePct)],
        ["Fully Loaded Annual Cost (USD)", String(result.fullyLoadedCost)],
        ["Fully Loaded Multiplier", String(result.multiplier)],
        ["Annual Hours", String(result.annualHours)],
        ["Base Hourly Cost (USD)", String(result.baseHourly)],
        ["Fully Loaded Hourly Cost (USD)", String(result.fullyLoadedHourly)],
        ["Burden per Hour (USD)", String(result.burdenPerHour)],
        ["Monthly Fully Loaded Cost (USD)", String(result.monthlyLoadedCost)],
    ];
    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}

export function buildShareQuery(input: EmployeeBurdenInput): string {
    const params = new URLSearchParams();
    params.set("salary", String(clampNumber(input.annualSalary, 0, MAX_SALARY, 0)));
    params.set("tax", String(clampNumber(input.payrollTaxPct ?? DEFAULT_PAYROLL_TAX_PCT, 0, 40, DEFAULT_PAYROLL_TAX_PCT)));
    params.set("wc", String(clampNumber(input.workersCompPct ?? DEFAULT_WORKERS_COMP_PCT, 0, 40, DEFAULT_WORKERS_COMP_PCT)));
    params.set("health", String(clampNumber(input.healthInsurance ?? 7200, 0, MAX_MONEY, 0)));
    params.set("benefits", String(clampNumber(input.otherBenefits ?? 3000, 0, MAX_MONEY, 0)));
    params.set("pto", String(clampNumber(input.ptoDays ?? 15, 0, 60, 0)));
    params.set("training", String(clampNumber(input.trainingTools ?? 1500, 0, MAX_MONEY, 0)));
    return params.toString();
}
