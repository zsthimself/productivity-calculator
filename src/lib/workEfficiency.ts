/**
 * @INPUT: 无外部依赖；接收标准定额工时（Standard Hours Allowed）、实际投入工时（Actual Hours Worked）、返工工时（Rework Hours）、停机工时（Downtime Hours）、
 *         小时人力成本与每月批次数，以及可选的多任务批次列表
 * @OUTPUT: 导出 Gross Efficiency %、Net First-Pass Efficiency %、工时差异、浪费工时与隐性人力成本（单批 / 月 / 年）、有效标准小时成本、
 *          多任务批次效率对比行、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 WorkEfficiencyCalculator 客户端组件与 scripts/verify-waveF-suites59-62.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明：
 * - 返工工时与停机工时都是「实际投入工时」的子集：返工夹紧到 [0, 实际工时]，停机再夹紧到 [0, 实际工时 − 返工]，
 *   因此一次通过工时（First-Pass Hours）= 实际工时 − 返工 − 停机，永不为负。
 * - Gross Efficiency % = 标准定额工时 ÷ 实际投入工时 × 100（工业工程通用口径，实际工时为 0 时返回 0）。
 * - Net First-Pass Efficiency % = Gross Efficiency % ×（一次通过工时 ÷ 实际投入工时）：
 *   在总效率之上再扣除返工与停机吃掉的时间份额，反映「一次就做对」的有效效率。
 * - 浪费工时 = 返工 + 停机；隐性人力成本 = 浪费工时 × 小时人力成本，并按每月批次数外推到月 / 年。
 * - 有效标准小时成本 = 单批总人力成本（实际工时 × 小时人力成本）÷ 标准定额工时。
 */

export const DEFAULT_HOURLY_LABOR_COST = 35;
export const DEFAULT_BATCHES_PER_MONTH = 20;
export const WORK_EFFICIENCY_CSV_FILENAME = "work-efficiency-standard-vs-actual.csv";
export const MAX_HOURS = 10000;
export const MAX_HOURLY_LABOR_COST = 1000;
export const MAX_BATCHES_PER_MONTH = 1000;

export interface WorkEfficiencyInput {
    /** 标准定额工时（Standard Hours Allowed）。 */
    standardHours: number;
    /** 实际投入工时（Actual Hours Worked，含返工与停机）。 */
    actualHours: number;
    /** 返工工时（Rework Hours，实际工时的子集）。 */
    reworkHours: number;
    /** 停机工时（Downtime Hours，实际工时的子集）。 */
    downtimeHours: number;
    /** 小时人力成本（美元），默认 35。 */
    hourlyLaborCost: number;
    /** 每月批次数，默认 20。 */
    batchesPerMonth: number;
}

export interface WorkBatchInput {
    name: string;
    standardHours: number;
    actualHours: number;
    reworkHours: number;
    downtimeHours: number;
}

export interface WorkBatchRow {
    name: string;
    standardHours: number;
    actualHours: number;
    reworkHours: number;
    downtimeHours: number;
    firstPassHours: number;
    grossEfficiencyPct: number;
    netFirstPassEfficiencyPct: number;
    wastedHours: number;
    hiddenLaborCost: number;
    status: "above" | "near" | "below";
}

export interface WorkEfficiencyResult {
    standardHours: number;
    actualHours: number;
    reworkHours: number;
    downtimeHours: number;
    hourlyLaborCost: number;
    batchesPerMonth: number;
    firstPassHours: number;
    firstPassSharePct: number;
    grossEfficiencyPct: number;
    netFirstPassEfficiencyPct: number;
    varianceHours: number;
    wastedHours: number;
    wastedSharePct: number;
    hiddenLaborCostPerBatch: number;
    hiddenLaborCostMonthly: number;
    hiddenLaborCostAnnual: number;
    reworkCostAnnual: number;
    totalLaborCostPerBatch: number;
    effectiveCostPerStandardHour: number;
    status: "above" | "near" | "below";
    statusLabel: string;
    batchRows: WorkBatchRow[];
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

function efficiencyStatus(grossEfficiencyPct: number): "above" | "near" | "below" {
    if (grossEfficiencyPct >= 100) return "above";
    if (grossEfficiencyPct >= 85) return "near";
    return "below";
}

function statusText(status: "above" | "near" | "below"): string {
    if (status === "above") return "At or Above Standard";
    if (status === "near") return "Near Standard";
    return "Below Standard";
}

interface SanitizedHours {
    standardHours: number;
    actualHours: number;
    reworkHours: number;
    downtimeHours: number;
    firstPassHours: number;
    grossEfficiencyPct: number;
    netFirstPassEfficiencyPct: number;
    wastedHours: number;
}

function sanitizeHours(
    standardHoursRaw: number,
    actualHoursRaw: number,
    reworkHoursRaw: number,
    downtimeHoursRaw: number
): SanitizedHours {
    const standardHours = clampNumber(standardHoursRaw, 0, MAX_HOURS, 0);
    const actualHours = clampNumber(actualHoursRaw, 0, MAX_HOURS, 0);
    const reworkHours = clampNumber(reworkHoursRaw, 0, actualHours, 0);
    const downtimeHours = clampNumber(downtimeHoursRaw, 0, Math.max(0, actualHours - reworkHours), 0);
    const firstPassHours = round2(Math.max(0, actualHours - reworkHours - downtimeHours));
    const grossEfficiencyPct = actualHours > 0 ? round2((standardHours / actualHours) * 100) : 0;
    const firstPassShare = actualHours > 0 ? firstPassHours / actualHours : 0;
    const netFirstPassEfficiencyPct = actualHours > 0 ? round2((standardHours / actualHours) * firstPassShare * 100) : 0;
    const wastedHours = round2(reworkHours + downtimeHours);
    return {
        standardHours,
        actualHours,
        reworkHours,
        downtimeHours,
        firstPassHours,
        grossEfficiencyPct,
        netFirstPassEfficiencyPct,
        wastedHours,
    };
}

export function computeBatchRows(batches: WorkBatchInput[], hourlyLaborCost: number): WorkBatchRow[] {
    const safeCost = clampNumber(hourlyLaborCost, 0, MAX_HOURLY_LABOR_COST, DEFAULT_HOURLY_LABOR_COST);
    return batches.map((batch) => {
        const safe = sanitizeHours(batch.standardHours, batch.actualHours, batch.reworkHours, batch.downtimeHours);
        const status = efficiencyStatus(safe.grossEfficiencyPct);
        return {
            name: String(batch.name ?? "").trim() || "Untitled batch",
            standardHours: safe.standardHours,
            actualHours: safe.actualHours,
            reworkHours: safe.reworkHours,
            downtimeHours: safe.downtimeHours,
            firstPassHours: safe.firstPassHours,
            grossEfficiencyPct: safe.grossEfficiencyPct,
            netFirstPassEfficiencyPct: safe.netFirstPassEfficiencyPct,
            wastedHours: safe.wastedHours,
            hiddenLaborCost: round2(safe.wastedHours * safeCost),
            status,
        };
    });
}

export function computeWorkEfficiency(
    input: WorkEfficiencyInput,
    batches: WorkBatchInput[] = []
): WorkEfficiencyResult {
    const safe = sanitizeHours(
        input.standardHours,
        input.actualHours,
        input.reworkHours,
        input.downtimeHours
    );
    const hourlyLaborCost = clampNumber(
        input.hourlyLaborCost,
        0,
        MAX_HOURLY_LABOR_COST,
        DEFAULT_HOURLY_LABOR_COST
    );
    const batchesPerMonth = clampNumber(input.batchesPerMonth, 0, MAX_BATCHES_PER_MONTH, DEFAULT_BATCHES_PER_MONTH);

    const firstPassSharePct =
        safe.actualHours > 0 ? round2((safe.firstPassHours / safe.actualHours) * 100) : 0;
    const varianceHours = round2(safe.standardHours - safe.actualHours);
    const wastedSharePct =
        safe.actualHours > 0 ? round2((safe.wastedHours / safe.actualHours) * 100) : 0;

    const hiddenLaborCostPerBatch = round2(safe.wastedHours * hourlyLaborCost);
    const hiddenLaborCostMonthly = round2(hiddenLaborCostPerBatch * batchesPerMonth);
    const hiddenLaborCostAnnual = round2(hiddenLaborCostMonthly * 12);
    const reworkCostAnnual = round2(safe.reworkHours * hourlyLaborCost * batchesPerMonth * 12);

    const totalLaborCostPerBatch = round2(safe.actualHours * hourlyLaborCost);
    const effectiveCostPerStandardHour =
        safe.standardHours > 0 ? round2(totalLaborCostPerBatch / safe.standardHours) : 0;

    const status = efficiencyStatus(safe.grossEfficiencyPct);

    return {
        standardHours: safe.standardHours,
        actualHours: safe.actualHours,
        reworkHours: safe.reworkHours,
        downtimeHours: safe.downtimeHours,
        hourlyLaborCost,
        batchesPerMonth,
        firstPassHours: safe.firstPassHours,
        firstPassSharePct,
        grossEfficiencyPct: safe.grossEfficiencyPct,
        netFirstPassEfficiencyPct: safe.netFirstPassEfficiencyPct,
        varianceHours,
        wastedHours: safe.wastedHours,
        wastedSharePct,
        hiddenLaborCostPerBatch,
        hiddenLaborCostMonthly,
        hiddenLaborCostAnnual,
        reworkCostAnnual,
        totalLaborCostPerBatch,
        effectiveCostPerStandardHour,
        status,
        statusLabel: statusText(status),
        batchRows: computeBatchRows(batches, hourlyLaborCost),
    };
}

export function buildWorkEfficiencyCsv(result: WorkEfficiencyResult): string {
    const rows: [string, string][] = [
        ["Standard Hours Allowed", String(result.standardHours)],
        ["Actual Hours Worked", String(result.actualHours)],
        ["Rework Hours", String(result.reworkHours)],
        ["Downtime Hours", String(result.downtimeHours)],
        ["First-Pass Hours", String(result.firstPassHours)],
        ["First-Pass Share (%)", String(result.firstPassSharePct)],
        ["Gross Efficiency (%)", String(result.grossEfficiencyPct)],
        ["Net First-Pass Efficiency (%)", String(result.netFirstPassEfficiencyPct)],
        ["Variance vs Standard (Hours)", String(result.varianceHours)],
        ["Wasted Hours (Rework + Downtime)", String(result.wastedHours)],
        ["Wasted Share of Actual Hours (%)", String(result.wastedSharePct)],
        ["Hourly Labor Cost (USD)", String(result.hourlyLaborCost)],
        ["Batches per Month", String(result.batchesPerMonth)],
        ["Hidden Labor Cost per Batch (USD)", String(result.hiddenLaborCostPerBatch)],
        ["Hidden Labor Cost per Month (USD)", String(result.hiddenLaborCostMonthly)],
        ["Hidden Labor Cost per Year (USD)", String(result.hiddenLaborCostAnnual)],
        ["Rework Cost per Year (USD)", String(result.reworkCostAnnual)],
        ["Total Labor Cost per Batch (USD)", String(result.totalLaborCostPerBatch)],
        ["Effective Cost per Standard Hour (USD)", String(result.effectiveCostPerStandardHour)],
        ["Status", result.statusLabel],
    ];
    for (const row of result.batchRows) {
        rows.push([
            `Batch: ${row.name}`,
            `std ${row.standardHours} h, actual ${row.actualHours} h, gross ${row.grossEfficiencyPct}%, net ${row.netFirstPassEfficiencyPct}%, waste ${row.wastedHours} h, hidden $${row.hiddenLaborCost}`,
        ]);
    }
    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}

export function buildShareQuery(input: WorkEfficiencyInput): string {
    const params = new URLSearchParams();
    params.set("std", String(clampNumber(input.standardHours, 0, MAX_HOURS, 0)));
    params.set("actual", String(clampNumber(input.actualHours, 0, MAX_HOURS, 0)));
    params.set("rework", String(clampNumber(input.reworkHours, 0, MAX_HOURS, 0)));
    params.set("downtime", String(clampNumber(input.downtimeHours, 0, MAX_HOURS, 0)));
    params.set(
        "cost",
        String(clampNumber(input.hourlyLaborCost, 0, MAX_HOURLY_LABOR_COST, DEFAULT_HOURLY_LABOR_COST))
    );
    params.set(
        "batches",
        String(clampNumber(input.batchesPerMonth, 0, MAX_BATCHES_PER_MONTH, DEFAULT_BATCHES_PER_MONTH))
    );
    return params.toString();
}
