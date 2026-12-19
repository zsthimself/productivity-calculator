/**
 * [INPUT]: 年营收、营业利润（可为负）、全职人数、可选兼职人数/兼职周均工时/标准全职工时
 * [OUTPUT]: 导出 FTE 折算、Revenue per Employee、Profit per Employee、Operating Margin、5 行业基准对照、CSV 与分享参数纯函数及常量/类型
 * [POS]: src/lib 的 /calculator/revenue-per-employee 纯计算层，供客户端套件与 scripts/test-arch-guard.mjs 离线单测共用，零 React/DOM 依赖
 * [PROTOCOL]: 变更时更新此头部，并确保与 scripts/test-arch-guard.mjs 单测断言同步
 */

/* ==================== Policy Constants & Benchmarks ==================== */

export const REVENUE_PER_EMPLOYEE_CSV_FILENAME = "revenue-per-employee-analysis.csv";
export const DEFAULT_FULL_TIME_HOURS_PER_WEEK = 40;
export const MAX_REVENUE = 1_000_000_000_000;
export const MAX_PROFIT = 1_000_000_000_000;
export const MAX_HEADCOUNT = 10_000_000;
export const MAX_WEEKLY_HOURS = 168;

export interface IndustryRevenueBenchmark {
    sector: string;
    low: number;
    median: number;
    high: number;
    profitMedian: number;
    note: string;
}

export const REVENUE_PER_EMPLOYEE_BENCHMARKS: IndustryRevenueBenchmark[] = [
    {
        sector: "SaaS / Cloud Software",
        low: 250_000,
        median: 380_000,
        high: 750_000,
        profitMedian: 68_000,
        note: "Recurring subscriptions scale with low marginal delivery cost.",
    },
    {
        sector: "Technology & Hardware",
        low: 320_000,
        median: 500_000,
        high: 1_200_000,
        profitMedian: 95_000,
        note: "IP leverage and high unit ASPs lift top-line revenue per FTE.",
    },
    {
        sector: "Retail & E-Commerce",
        low: 180_000,
        median: 260_000,
        high: 400_000,
        profitMedian: 16_000,
        note: "Pass-through inventory raises sales per FTE while margins stay thin.",
    },
    {
        sector: "Professional Services",
        low: 150_000,
        median: 210_000,
        high: 320_000,
        profitMedian: 32_000,
        note: "Revenue scales with billable capacity and realized hourly rates.",
    },
    {
        sector: "Manufacturing",
        low: 220_000,
        median: 310_000,
        high: 480_000,
        profitMedian: 28_000,
        note: "Automation and plant throughput drive output value per worker.",
    },
];

/* ==================== Types ==================== */

export interface RevenuePerEmployeeInput {
    annualRevenue: number;
    operatingProfit: number;
    fullTimeCount: number;
    partTimeCount: number;
    avgPartTimeHoursPerWeek: number;
    standardFullTimeHoursPerWeek: number;
}

export type BenchmarkStatus = "below" | "within" | "above" | "n/a";

export interface RevenuePerEmployeeBenchmarkRow extends IndustryRevenueBenchmark {
    status: BenchmarkStatus;
}

export interface RevenuePerEmployeeResult {
    annualRevenue: number;
    operatingProfit: number;
    fullTimeCount: number;
    partTimeCount: number;
    avgPartTimeHoursPerWeek: number;
    standardFullTimeHoursPerWeek: number;
    partTimeFte: number;
    totalFte: number;
    hasValidFte: boolean;
    revenuePerEmployee: number;
    monthlyRevenuePerEmployee: number;
    profitPerEmployee: number;
    operatingMarginPct: number;
    tier: string;
    benchmarkRows: RevenuePerEmployeeBenchmarkRow[];
}

/* ==================== Numeric & CSV Helpers ==================== */

function normalizeZero(n: number): number {
    return Object.is(n, -0) ? 0 : n;
}

export function clampRange(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return normalizeZero(value);
}

export function round2(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return normalizeZero(Math.round(value * 100) / 100);
}

export function escapeCsvField(value: string): string {
    if (/[",\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

/* ==================== Core Calculation ==================== */

export function computeFteEquivalent(
    fullTimeCount: number,
    partTimeCount: number,
    avgPartTimeHoursPerWeek: number,
    standardFullTimeHoursPerWeek: number = DEFAULT_FULL_TIME_HOURS_PER_WEEK
): { fullTimeCount: number; partTimeCount: number; partTimeFte: number; totalFte: number; standardHours: number } {
    const safeFullTime = clampRange(fullTimeCount, 0, MAX_HEADCOUNT, 0);
    const safePartTime = clampRange(partTimeCount, 0, MAX_HEADCOUNT, 0);
    const safePartTimeHours = clampRange(avgPartTimeHoursPerWeek, 0, MAX_WEEKLY_HOURS, 0);
    const safeStandardRaw = clampRange(standardFullTimeHoursPerWeek, 0, MAX_WEEKLY_HOURS, DEFAULT_FULL_TIME_HOURS_PER_WEEK);
    const standardHours = safeStandardRaw > 0 ? safeStandardRaw : DEFAULT_FULL_TIME_HOURS_PER_WEEK;

    const partTimeFte = round2((safePartTime * safePartTimeHours) / standardHours);
    const totalFte = round2(safeFullTime + partTimeFte);

    return {
        fullTimeCount: safeFullTime,
        partTimeCount: safePartTime,
        partTimeFte,
        totalFte,
        standardHours,
    };
}

function resolveBenchmarkStatus(revPerEmployee: number, hasValidFte: boolean, row: IndustryRevenueBenchmark): BenchmarkStatus {
    if (!hasValidFte) return "n/a";
    if (revPerEmployee < row.low) return "below";
    if (revPerEmployee > row.high) return "above";
    return "within";
}

function resolveLeverageTier(revPerEmployee: number, hasValidFte: boolean): string {
    if (!hasValidFte) return "No FTE";
    if (revPerEmployee >= 500_000) return "Elite Leverage";
    if (revPerEmployee >= 320_000) return "High Leverage";
    if (revPerEmployee >= 150_000) return "Healthy Range";
    return "Below Benchmark";
}

export function computeRevenuePerEmployee(input: RevenuePerEmployeeInput): RevenuePerEmployeeResult {
    const annualRevenue = clampRange(input.annualRevenue, 0, MAX_REVENUE, 0);
    const operatingProfit = clampRange(input.operatingProfit, -MAX_PROFIT, MAX_PROFIT, 0);
    const avgPartTimeHoursPerWeek = clampRange(input.avgPartTimeHoursPerWeek, 0, MAX_WEEKLY_HOURS, 0);

    const fte = computeFteEquivalent(
        input.fullTimeCount,
        input.partTimeCount,
        avgPartTimeHoursPerWeek,
        input.standardFullTimeHoursPerWeek
    );

    const hasValidFte = fte.totalFte > 0;
    const revenuePerEmployee = hasValidFte ? round2(annualRevenue / fte.totalFte) : 0;
    const monthlyRevenuePerEmployee = hasValidFte ? round2(revenuePerEmployee / 12) : 0;
    const profitPerEmployee = hasValidFte ? round2(operatingProfit / fte.totalFte) : 0;
    const operatingMarginPct = annualRevenue > 0 ? round2((operatingProfit / annualRevenue) * 100) : 0;
    const tier = resolveLeverageTier(revenuePerEmployee, hasValidFte);

    const benchmarkRows: RevenuePerEmployeeBenchmarkRow[] = REVENUE_PER_EMPLOYEE_BENCHMARKS.map((row) => ({
        ...row,
        status: resolveBenchmarkStatus(revenuePerEmployee, hasValidFte, row),
    }));

    return {
        annualRevenue,
        operatingProfit,
        fullTimeCount: fte.fullTimeCount,
        partTimeCount: fte.partTimeCount,
        avgPartTimeHoursPerWeek,
        standardFullTimeHoursPerWeek: fte.standardHours,
        partTimeFte: fte.partTimeFte,
        totalFte: fte.totalFte,
        hasValidFte,
        revenuePerEmployee,
        monthlyRevenuePerEmployee,
        profitPerEmployee,
        operatingMarginPct,
        tier,
        benchmarkRows,
    };
}

/* ==================== CSV & Share Query ==================== */

export function buildRevenuePerEmployeeCsv(result: RevenuePerEmployeeResult): string {
    const rows: [string, string][] = [
        ["Annual Revenue (USD)", String(result.annualRevenue)],
        ["Operating Profit (USD)", String(result.operatingProfit)],
        ["Full-Time Employees", String(result.fullTimeCount)],
        ["Part-Time Staff Count", String(result.partTimeCount)],
        ["Avg Part-Time Hours / Week", String(result.avgPartTimeHoursPerWeek)],
        ["Standard Full-Time Hours / Week", String(result.standardFullTimeHoursPerWeek)],
        ["Part-Time FTE Equivalent", String(result.partTimeFte)],
        ["Total FTE Headcount", String(result.totalFte)],
        ["Revenue per Employee (USD/FTE/yr)", String(result.revenuePerEmployee)],
        ["Monthly Revenue per Employee (USD/FTE/mo)", String(result.monthlyRevenuePerEmployee)],
        ["Profit per Employee (USD/FTE/yr)", String(result.profitPerEmployee)],
        ["Operating Margin (%)", String(result.operatingMarginPct)],
        ["Leverage Tier", result.tier],
    ];

    for (const row of result.benchmarkRows) {
        rows.push([
            `${row.sector} Benchmark (USD/FTE)`,
            `${row.low}-${row.high} (median ${row.median}) - ${row.status}`,
        ]);
    }

    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}

export function buildRevenuePerEmployeeShareQuery(input: RevenuePerEmployeeInput): string {
    const params = new URLSearchParams();
    params.set("rev", String(clampRange(input.annualRevenue, 0, MAX_REVENUE, 0)));
    params.set("profit", String(clampRange(input.operatingProfit, -MAX_PROFIT, MAX_PROFIT, 0)));
    params.set("ft", String(clampRange(input.fullTimeCount, 0, MAX_HEADCOUNT, 0)));
    params.set("pt", String(clampRange(input.partTimeCount, 0, MAX_HEADCOUNT, 0)));
    params.set("pth", String(clampRange(input.avgPartTimeHoursPerWeek, 0, MAX_WEEKLY_HOURS, 0)));
    const std = clampRange(input.standardFullTimeHoursPerWeek, 0, MAX_WEEKLY_HOURS, DEFAULT_FULL_TIME_HOURS_PER_WEEK);
    params.set("std", String(std > 0 ? std : DEFAULT_FULL_TIME_HOURS_PER_WEEK));
    return params.toString();
}
