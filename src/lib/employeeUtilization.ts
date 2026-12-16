/**
 * @INPUT: 无外部依赖；接收团队人数、每人每周可用工时、带薪休假/节假日周数、每人每周可计费工时、内部项目工时、目标利用率 % 与平均计费时薪
 * @OUTPUT: 导出 Billable Utilization %、Total Productive Utilization %、团队可用/可计费/目标工时、距离目标的工时缺口与未利用产能的月/年美元机会成本、
 *          5 行业目标利用率基准表（咨询/代理/SaaS/工程/律所）、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 EmployeeUtilizationCalculator 客户端组件与 scripts/verify-waveF-suites59-62.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明：
 * - 每人年可用工时 = 每人每周可用工时 ×（52 − 带薪休假/节假日周数）。
 * - Billable Utilization % = 每人年可计费工时 ÷ 每人年可用工时 × 100（个人与团队口径一致，团队按人数线性放大）。
 * - Total Productive Utilization % =（可计费工时 + 内部项目工时）÷ 可用工时 × 100，上限夹紧 100%。
 * - 目标工时 = 团队年可用工时 × 目标利用率 %；工时缺口 = max(0, 目标工时 − 团队年可计费工时)。
 * - 未利用产能 = 团队年可用工时 − 团队年可计费工时；机会成本 = 未利用产能 × 平均计费时薪，按月 ÷ 12。
 * - 行业基准区间取 2026 年北美专业服务常见目标带（咨询 70–85%、代理 55–70%、SaaS 70–85%、工程 65–80%、律所 75–85%），
 *   与 75%–85% 通用目标线互相印证；仅作规划参考，不代表任何单一公司的合同条款。
 */

export const WEEKS_PER_YEAR = 52;
export const DEFAULT_TARGET_UTILIZATION_PCT = 80;
export const TARGET_UTILIZATION_BAND = { lowPct: 75, highPct: 85 } as const;
export const EMPLOYEE_UTILIZATION_CSV_FILENAME = "employee-utilization-capacity.csv";
export const MAX_TEAM_SIZE = 10000;
export const MAX_WEEKLY_HOURS = 80;
export const MAX_HOURLY_RATE = 10000;

export interface IndustryUtilizationBenchmark {
    industry: string;
    lowPct: number;
    midPct: number;
    highPct: number;
}

export const INDUSTRY_UTILIZATION_BENCHMARKS: IndustryUtilizationBenchmark[] = [
    { industry: "Consulting", lowPct: 70, midPct: 80, highPct: 85 },
    { industry: "Marketing Agency", lowPct: 55, midPct: 65, highPct: 70 },
    { industry: "SaaS / Technology", lowPct: 70, midPct: 78, highPct: 85 },
    { industry: "Engineering", lowPct: 65, midPct: 75, highPct: 80 },
    { industry: "Law Firm", lowPct: 75, midPct: 82, highPct: 85 },
];

export interface EmployeeUtilizationInput {
    /** 团队人数（FTE）。 */
    teamSize: number;
    /** 每人每周可用工时（默认 40）。 */
    weeklyHoursPerPerson: number;
    /** 每年带薪休假 + 节假日周数（默认 5）。 */
    ptoHolidayWeeks: number;
    /** 每人每个工作周的可计费工时。 */
    billableHoursPerWeek: number;
    /** 每人每个工作周的内部项目 / 行政工时。 */
    internalHoursPerWeek: number;
    /** 目标利用率 %（默认 80）。 */
    targetUtilizationPct: number;
    /** 平均计费时薪（美元）。 */
    avgBillableRate: number;
}

export interface UtilizationBenchmarkRow extends IndustryUtilizationBenchmark {
    status: "below" | "within" | "above";
}

export interface EmployeeUtilizationResult {
    teamSize: number;
    weeklyHoursPerPerson: number;
    ptoHolidayWeeks: number;
    billableHoursPerWeek: number;
    internalHoursPerWeek: number;
    targetUtilizationPct: number;
    avgBillableRate: number;
    weeksWorkedPerYear: number;
    availableHoursPerPerson: number;
    billableHoursPerPerson: number;
    internalHoursPerPerson: number;
    billableUtilizationPct: number;
    totalProductiveUtilizationPct: number;
    teamAvailableHours: number;
    teamBillableHours: number;
    teamInternalHours: number;
    teamTargetBillableHours: number;
    targetGapHours: number;
    targetGapAnnualUsd: number;
    targetGapMonthlyUsd: number;
    unusedCapacityHours: number;
    unusedCapacityAnnualUsd: number;
    unusedCapacityMonthlyUsd: number;
    idleCapacityHours: number;
    idleCapacityAnnualUsd: number;
    idleCapacityMonthlyUsd: number;
    teamBillableRevenueAnnual: number;
    teamBillableRevenueMonthly: number;
    onTarget: boolean;
    status: "below" | "on" | "above";
    statusLabel: string;
    benchmarkRows: UtilizationBenchmarkRow[];
}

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

export function escapeCsvField(value: string): string {
    if (/[",\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

function benchmarkStatus(utilizationPct: number, row: IndustryUtilizationBenchmark): "below" | "within" | "above" {
    if (utilizationPct < row.lowPct) return "below";
    if (utilizationPct > row.highPct) return "above";
    return "within";
}

export function computeEmployeeUtilization(input: EmployeeUtilizationInput): EmployeeUtilizationResult {
    const teamSize = clampNumber(input.teamSize, 0, MAX_TEAM_SIZE, 0);
    const weeklyHoursPerPerson = clampNumber(input.weeklyHoursPerPerson, 0, MAX_WEEKLY_HOURS, 0);
    const ptoHolidayWeeks = clampNumber(input.ptoHolidayWeeks, 0, WEEKS_PER_YEAR, 0);
    const billableHoursPerWeek = clampNumber(input.billableHoursPerWeek, 0, weeklyHoursPerPerson, 0);
    const internalHoursPerWeek = clampNumber(input.internalHoursPerWeek, 0, weeklyHoursPerPerson, 0);
    const targetUtilizationPct = clampNumber(input.targetUtilizationPct, 0, 100, DEFAULT_TARGET_UTILIZATION_PCT);
    const avgBillableRate = clampNumber(input.avgBillableRate, 0, MAX_HOURLY_RATE, 0);

    const weeksWorkedPerYear = round2(WEEKS_PER_YEAR - ptoHolidayWeeks);
    const availableHoursPerPerson = round2(weeklyHoursPerPerson * weeksWorkedPerYear);
    const billableHoursPerPerson = round2(billableHoursPerWeek * weeksWorkedPerYear);
    const internalHoursPerPerson = round2(internalHoursPerWeek * weeksWorkedPerYear);

    const billableUtilizationPct =
        availableHoursPerPerson > 0 ? round2((billableHoursPerPerson / availableHoursPerPerson) * 100) : 0;
    const productiveRaw =
        availableHoursPerPerson > 0
            ? ((billableHoursPerPerson + internalHoursPerPerson) / availableHoursPerPerson) * 100
            : 0;
    const totalProductiveUtilizationPct = round2(Math.min(100, productiveRaw));

    const teamAvailableHours = round2(availableHoursPerPerson * teamSize);
    const teamBillableHours = round2(billableHoursPerPerson * teamSize);
    const teamInternalHours = round2(internalHoursPerPerson * teamSize);
    const teamTargetBillableHours = round2(teamAvailableHours * (targetUtilizationPct / 100));

    const targetGapHours = round2(Math.max(0, teamTargetBillableHours - teamBillableHours));
    const targetGapAnnualUsd = round2(targetGapHours * avgBillableRate);
    const targetGapMonthlyUsd = round2(targetGapAnnualUsd / 12);

    const unusedCapacityHours = round2(Math.max(0, teamAvailableHours - teamBillableHours));
    const unusedCapacityAnnualUsd = round2(unusedCapacityHours * avgBillableRate);
    const unusedCapacityMonthlyUsd = round2(unusedCapacityAnnualUsd / 12);

    const idleCapacityHours = round2(Math.max(0, teamAvailableHours - teamBillableHours - teamInternalHours));
    const idleCapacityAnnualUsd = round2(idleCapacityHours * avgBillableRate);
    const idleCapacityMonthlyUsd = round2(idleCapacityAnnualUsd / 12);

    const teamBillableRevenueAnnual = round2(teamBillableHours * avgBillableRate);
    const teamBillableRevenueMonthly = round2(teamBillableRevenueAnnual / 12);

    const onTarget = billableUtilizationPct >= targetUtilizationPct;
    const status: "below" | "on" | "above" =
        Math.abs(billableUtilizationPct - targetUtilizationPct) < 0.005
            ? "on"
            : billableUtilizationPct > targetUtilizationPct
              ? "above"
              : "below";
    const statusLabel =
        status === "on" ? "On Target" : status === "above" ? "Above Target" : "Below Target";

    const benchmarkRows: UtilizationBenchmarkRow[] = INDUSTRY_UTILIZATION_BENCHMARKS.map((row) => ({
        ...row,
        status: benchmarkStatus(billableUtilizationPct, row),
    }));

    return {
        teamSize,
        weeklyHoursPerPerson,
        ptoHolidayWeeks,
        billableHoursPerWeek,
        internalHoursPerWeek,
        targetUtilizationPct,
        avgBillableRate,
        weeksWorkedPerYear,
        availableHoursPerPerson,
        billableHoursPerPerson,
        internalHoursPerPerson,
        billableUtilizationPct,
        totalProductiveUtilizationPct,
        teamAvailableHours,
        teamBillableHours,
        teamInternalHours,
        teamTargetBillableHours,
        targetGapHours,
        targetGapAnnualUsd,
        targetGapMonthlyUsd,
        unusedCapacityHours,
        unusedCapacityAnnualUsd,
        unusedCapacityMonthlyUsd,
        idleCapacityHours,
        idleCapacityAnnualUsd,
        idleCapacityMonthlyUsd,
        teamBillableRevenueAnnual,
        teamBillableRevenueMonthly,
        onTarget,
        status,
        statusLabel,
        benchmarkRows,
    };
}

export function buildEmployeeUtilizationCsv(result: EmployeeUtilizationResult): string {
    const rows: [string, string][] = [
        ["Team Size (FTE)", String(result.teamSize)],
        ["Weekly Hours per Person", String(result.weeklyHoursPerPerson)],
        ["PTO + Holiday Weeks per Year", String(result.ptoHolidayWeeks)],
        ["Weeks Worked per Year", String(result.weeksWorkedPerYear)],
        ["Billable Hours per Week per Person", String(result.billableHoursPerWeek)],
        ["Internal Hours per Week per Person", String(result.internalHoursPerWeek)],
        ["Available Hours per Person per Year", String(result.availableHoursPerPerson)],
        ["Billable Hours per Person per Year", String(result.billableHoursPerPerson)],
        ["Billable Utilization (%)", String(result.billableUtilizationPct)],
        ["Total Productive Utilization (%)", String(result.totalProductiveUtilizationPct)],
        ["Target Utilization (%)", String(result.targetUtilizationPct)],
        ["Average Billable Rate (USD/hr)", String(result.avgBillableRate)],
        ["Team Available Hours per Year", String(result.teamAvailableHours)],
        ["Team Billable Hours per Year", String(result.teamBillableHours)],
        ["Team Target Billable Hours per Year", String(result.teamTargetBillableHours)],
        ["Target Gap Hours per Year", String(result.targetGapHours)],
        ["Target Gap Opportunity Cost Annual (USD)", String(result.targetGapAnnualUsd)],
        ["Target Gap Opportunity Cost Monthly (USD)", String(result.targetGapMonthlyUsd)],
        ["Unused Capacity Hours per Year", String(result.unusedCapacityHours)],
        ["Unused Capacity Opportunity Cost Annual (USD)", String(result.unusedCapacityAnnualUsd)],
        ["Unused Capacity Opportunity Cost Monthly (USD)", String(result.unusedCapacityMonthlyUsd)],
        ["Idle Capacity Hours per Year", String(result.idleCapacityHours)],
        ["Idle Capacity Opportunity Cost Annual (USD)", String(result.idleCapacityAnnualUsd)],
        ["Idle Capacity Opportunity Cost Monthly (USD)", String(result.idleCapacityMonthlyUsd)],
        ["Team Billable Revenue Annual (USD)", String(result.teamBillableRevenueAnnual)],
        ["Team Billable Revenue Monthly (USD)", String(result.teamBillableRevenueMonthly)],
        ["Status vs Target", result.statusLabel],
    ];
    for (const row of result.benchmarkRows) {
        rows.push([
            `${row.industry} Benchmark Band (%)`,
            `${row.lowPct}-${row.highPct} (mid ${row.midPct}) - ${row.status}`,
        ]);
    }
    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}

export function buildShareQuery(input: EmployeeUtilizationInput): string {
    const params = new URLSearchParams();
    params.set("team", String(clampNumber(input.teamSize, 0, MAX_TEAM_SIZE, 0)));
    params.set("hours", String(clampNumber(input.weeklyHoursPerPerson, 0, MAX_WEEKLY_HOURS, 0)));
    params.set("pto", String(clampNumber(input.ptoHolidayWeeks, 0, WEEKS_PER_YEAR, 0)));
    params.set("billable", String(clampNumber(input.billableHoursPerWeek, 0, MAX_WEEKLY_HOURS, 0)));
    params.set("internal", String(clampNumber(input.internalHoursPerWeek, 0, MAX_WEEKLY_HOURS, 0)));
    params.set("target", String(clampNumber(input.targetUtilizationPct, 0, 100, DEFAULT_TARGET_UTILIZATION_PCT)));
    params.set("rate", String(clampNumber(input.avgBillableRate, 0, MAX_HOURLY_RATE, 0)));
    return params.toString();
}
