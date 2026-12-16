/**
 * @INPUT: 无外部依赖；接收周期总工时、可计费工时、实际开票工时、小时费率、计费增量（无取整 / 6 分钟 / 15 分钟）与年化周数
 * @OUTPUT: 导出 Billable Utilization %、Realization Rate %、有效时薪（按可计费工时 / 按总工时）、周营收与年化营收预测、
 *          6 分钟（0.1h）与 15 分钟（0.25h）增量取整对比、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 BillableHoursCalculator 客户端组件与 scripts/verify-waveD-bl059-077.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明：
 * - Billable Utilization % = 可计费工时 ÷ 总工时 × 100。
 * - Realization Rate % = 实际开票工时 ÷ 可计费工时 × 100（已开票 / 已赚取）。
 * - Effective Hourly Rate（按可计费工时）= 实际开票工时 × 小时费率 ÷ 可计费工时。
 * - Effective Hourly Rate（按总工时）= 周营收 ÷ 总工时，反映真实全工时产出。
 * - 计费增量取整一律向上取整（ceiling）到最近增量：6 分钟 = 0.1h（律所 / 咨询），15 分钟 = 0.25h（代理 / 工程服务）；
 *   使用 1e-9 容差避免浮点误差把 1.1h 误进到 1.2h。
 * - 年化营收 = 周营收 × 年化周数（默认 46 周，预留年假与节假日）。
 */

export type BillingIncrementId = "none" | "6min" | "15min";

export interface BillingIncrement {
    id: BillingIncrementId;
    minutes: number;
    stepHours: number;
    label: string;
}

export interface BillableHoursInput {
    /** 周期总工时（默认按周，0–168）。 */
    totalHours: number;
    /** 周期内可计费工时（不得超过总工时）。 */
    billableHours: number;
    /** 周期内实际开票 / 回收工时（不得超过可计费工时）。 */
    invoicedHours: number;
    /** 小时费率（美元）。 */
    hourlyRate: number;
    /** 计费增量规则。 */
    increment: BillingIncrementId;
    /** 年化周数，默认 46。 */
    weeksPerYear?: number;
}

export interface IncrementComparisonRow {
    id: BillingIncrementId;
    label: string;
    minutes: number;
    roundedInvoicedHours: number;
    weeklyRevenue: number;
    annualRevenue: number;
    upliftVsExact: number;
}

export interface BillableHoursResult {
    totalHours: number;
    billableHours: number;
    invoicedHours: number;
    hourlyRate: number;
    increment: BillingIncrement;
    weeksPerYear: number;
    utilizationPct: number;
    realizationPct: number;
    effectiveRatePerBillable: number;
    effectiveRatePerTotal: number;
    weeklyRevenue: number;
    annualRevenue: number;
    annualTotalHours: number;
    annualBillableHours: number;
    roundedBillableHours: number;
    roundedInvoicedHours: number;
    roundedWeeklyRevenue: number;
    annualRoundedRevenue: number;
    roundingUplift: number;
    roundingUpliftPct: number;
    comparison: IncrementComparisonRow[];
}

export const BILLING_INCREMENTS: BillingIncrement[] = [
    { id: "none", minutes: 0, stepHours: 0, label: "Exact time (no rounding)" },
    { id: "6min", minutes: 6, stepHours: 0.1, label: "6-minute / 0.1 hr (legal & consulting)" },
    { id: "15min", minutes: 15, stepHours: 0.25, label: "15-minute / 0.25 hr (agency & trades)" },
];

export const DEFAULT_WEEKS_PER_YEAR = 46;
export const MAX_WEEKLY_HOURS = 168;
export const MAX_HOURLY_RATE = 10000;
export const BILLABLE_HOURS_CSV_FILENAME = "billable-hours-realization.csv";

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

export function resolveIncrement(id: BillingIncrementId): BillingIncrement {
    return BILLING_INCREMENTS.find((item) => item.id === id) ?? BILLING_INCREMENTS[0];
}

/** 向上取整到最近计费增量（0 分钟 = 精确到 0.01h）。 */
export function roundUpToIncrement(hours: number, incrementMinutes: number): number {
    const safeHours = clampNumber(hours, 0, MAX_WEEKLY_HOURS, 0);
    const safeMinutes = clampNumber(incrementMinutes, 0, 60, 0);
    if (safeHours <= 0) return 0;
    if (safeMinutes <= 0) return round2(safeHours);
    const step = safeMinutes / 60;
    const steps = Math.ceil(safeHours / step - 1e-9);
    return round2(steps * step);
}

export function computeBillableHours(input: BillableHoursInput): BillableHoursResult {
    const totalHours = clampNumber(input.totalHours, 0, MAX_WEEKLY_HOURS, 0);
    const billableHours = clampNumber(input.billableHours, 0, totalHours, 0);
    const invoicedHours = clampNumber(input.invoicedHours, 0, billableHours, 0);
    const hourlyRate = clampNumber(input.hourlyRate, 0, MAX_HOURLY_RATE, 0);
    const weeksPerYear = clampNumber(input.weeksPerYear ?? DEFAULT_WEEKS_PER_YEAR, 1, 52, DEFAULT_WEEKS_PER_YEAR);
    const increment = resolveIncrement(input.increment);

    const utilizationPct = totalHours > 0 ? round2((billableHours / totalHours) * 100) : 0;
    const realizationPct = billableHours > 0 ? round2((invoicedHours / billableHours) * 100) : 0;
    const effectiveRatePerBillable = billableHours > 0 ? round2((invoicedHours * hourlyRate) / billableHours) : 0;
    const weeklyRevenue = round2(invoicedHours * hourlyRate);
    const effectiveRatePerTotal = totalHours > 0 ? round2(weeklyRevenue / totalHours) : 0;
    const annualRevenue = round2(weeklyRevenue * weeksPerYear);
    const annualTotalHours = round2(totalHours * weeksPerYear);
    const annualBillableHours = round2(billableHours * weeksPerYear);

    const roundedBillableHours = roundUpToIncrement(billableHours, increment.minutes);
    const roundedInvoicedHours = roundUpToIncrement(invoicedHours, increment.minutes);
    const roundedWeeklyRevenue = round2(roundedInvoicedHours * hourlyRate);
    const annualRoundedRevenue = round2(roundedWeeklyRevenue * weeksPerYear);
    const roundingUplift = round2(roundedWeeklyRevenue - weeklyRevenue);
    const roundingUpliftPct = weeklyRevenue > 0 ? round2((roundingUplift / weeklyRevenue) * 100) : 0;

    const comparison: IncrementComparisonRow[] = BILLING_INCREMENTS.map((item) => {
        const rounded = roundUpToIncrement(invoicedHours, item.minutes);
        const weekly = round2(rounded * hourlyRate);
        return {
            id: item.id,
            label: item.label,
            minutes: item.minutes,
            roundedInvoicedHours: rounded,
            weeklyRevenue: weekly,
            annualRevenue: round2(weekly * weeksPerYear),
            upliftVsExact: round2(weekly - weeklyRevenue),
        };
    });

    return {
        totalHours,
        billableHours,
        invoicedHours,
        hourlyRate,
        increment,
        weeksPerYear,
        utilizationPct,
        realizationPct,
        effectiveRatePerBillable,
        effectiveRatePerTotal,
        weeklyRevenue,
        annualRevenue,
        annualTotalHours,
        annualBillableHours,
        roundedBillableHours,
        roundedInvoicedHours,
        roundedWeeklyRevenue,
        annualRoundedRevenue,
        roundingUplift,
        roundingUpliftPct,
        comparison,
    };
}

export function buildBillableHoursCsv(result: BillableHoursResult): string {
    const rows: [string, string][] = [
        ["Total Hours", String(result.totalHours)],
        ["Billable Hours", String(result.billableHours)],
        ["Invoiced Hours", String(result.invoicedHours)],
        ["Hourly Rate (USD)", String(result.hourlyRate)],
        ["Billable Utilization (%)", String(result.utilizationPct)],
        ["Realization Rate (%)", String(result.realizationPct)],
        ["Effective Hourly Rate per Billable Hour (USD)", String(result.effectiveRatePerBillable)],
        ["Effective Hourly Rate per Total Hour (USD)", String(result.effectiveRatePerTotal)],
        ["Weekly Invoiced Revenue (USD)", String(result.weeklyRevenue)],
        ["Annualized Revenue (USD)", String(result.annualRevenue)],
        ["Weeks per Year", String(result.weeksPerYear)],
        ["Annual Total Hours", String(result.annualTotalHours)],
        ["Annual Billable Hours", String(result.annualBillableHours)],
        ["Increment Rule", result.increment.label],
        ["Rounded Billable Hours", String(result.roundedBillableHours)],
        ["Rounded Invoiced Hours", String(result.roundedInvoicedHours)],
        ["Rounded Weekly Revenue (USD)", String(result.roundedWeeklyRevenue)],
        ["Rounded Annualized Revenue (USD)", String(result.annualRoundedRevenue)],
        ["Rounding Uplift Weekly (USD)", String(result.roundingUplift)],
        ["Rounding Uplift (%)", String(result.roundingUpliftPct)],
    ];
    for (const item of result.comparison) {
        rows.push([`Revenue at ${item.label} (Annual USD)`, String(item.annualRevenue)]);
    }
    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}

export function buildShareQuery(input: BillableHoursInput): string {
    const params = new URLSearchParams();
    params.set("total", String(clampNumber(input.totalHours, 0, MAX_WEEKLY_HOURS, 0)));
    params.set("billable", String(clampNumber(input.billableHours, 0, MAX_WEEKLY_HOURS, 0)));
    params.set("invoiced", String(clampNumber(input.invoicedHours, 0, MAX_WEEKLY_HOURS, 0)));
    params.set("rate", String(clampNumber(input.hourlyRate, 0, MAX_HOURLY_RATE, 0)));
    params.set("inc", resolveIncrement(input.increment).id);
    params.set("weeks", String(clampNumber(input.weeksPerYear ?? DEFAULT_WEEKS_PER_YEAR, 1, 52, DEFAULT_WEEKS_PER_YEAR)));
    return params.toString();
}
