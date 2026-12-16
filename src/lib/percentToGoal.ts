/**
 * @INPUT: 无外部依赖；接收目标值、已完成值、周期总天数、已过天数，以及多目标批量列表
 * @OUTPUT: 导出达成率 %、剩余缺口、期望进度 %、当前日均速度、期末预测达成率、追平目标所需每日节奏与加速幅度、
 *          多目标批量进度表、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 PercentToGoalCalculator 客户端组件与 scripts/verify-waveD-bl059-077.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明：
 * - 达成率 % = 已完成值 ÷ 目标值 × 100；目标值 <= 0 时归零，绝不产生 Infinity / NaN。
 * - 期望进度 % = 已过天数 ÷ 周期总天数 × 100；总天数 <= 0 时归零。
 * - 期末预测达成率 % =（当前日均速度 × 周期总天数）÷ 目标值 × 100，当前日均速度 = 已完成值 ÷ 已过天数。
 * - 追平目标所需每日节奏 = 剩余缺口 ÷ 剩余天数；剩余天数为 0 时取剩余缺口（需一次性补齐）。
 * - 全部输入先做 NaN / 负数 / 上限夹紧，输出统一 round2，供页面与 CSV 直接展示。
 */

export type GoalStatus = "reached" | "ahead" | "on-track" | "behind";

export interface PercentToGoalInput {
    /** 周期目标值（件数、金额、注册数等，按单位计）。 */
    target: number;
    /** 当前已完成值。 */
    completed: number;
    /** 周期总天数。 */
    totalDays: number;
    /** 已过天数。 */
    daysElapsed: number;
    /** 单位文案（仅用于页面与分享参数，不影响计算）。 */
    unit?: string;
}

export interface PercentToGoalResult {
    target: number;
    completed: number;
    totalDays: number;
    daysElapsed: number;
    remainingDays: number;
    attainmentPct: number;
    remainingGap: number;
    expectedProgressPct: number;
    paceDeltaPct: number;
    currentDailyRate: number;
    requiredDailyRate: number;
    projectedEndValue: number;
    projectedAttainmentPct: number;
    dailyAcceleration: number;
    accelerationPct: number;
    goalReached: boolean;
    onTrack: boolean;
    status: GoalStatus;
    statusLabel: string;
}

export interface GoalBatchItem {
    name: string;
    target: number;
    completed: number;
    totalDays: number;
    daysElapsed: number;
}

export interface GoalBatchRow extends PercentToGoalResult {
    name: string;
}

export const MAX_GOAL_VALUE = 1_000_000_000_000;
export const MAX_GOAL_DAYS = 3660;
export const PERCENT_TO_GOAL_CSV_FILENAME = "percent-to-goal-progress.csv";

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

export function computePercentToGoal(input: PercentToGoalInput): PercentToGoalResult {
    const target = clampNumber(input.target, 0, MAX_GOAL_VALUE, 0);
    const completed = clampNumber(input.completed, 0, MAX_GOAL_VALUE * 100, 0);
    const totalDays = clampNumber(input.totalDays, 0, MAX_GOAL_DAYS, 0);
    const rawElapsed = clampNumber(input.daysElapsed, 0, MAX_GOAL_DAYS, 0);
    const daysElapsed = totalDays > 0 ? Math.min(rawElapsed, totalDays) : 0;
    const remainingDays = Math.max(0, totalDays - daysElapsed);

    const attainmentPct = target > 0 ? round2((completed / target) * 100) : 0;
    const remainingGap = round2(Math.max(0, target - completed));
    const expectedProgressPct = totalDays > 0 ? round2((daysElapsed / totalDays) * 100) : 0;
    const paceDeltaPct = round2(attainmentPct - expectedProgressPct);

    const rawDailyRate = daysElapsed > 0 ? completed / daysElapsed : 0;
    const currentDailyRate = round2(rawDailyRate);
    const projectedEndValue = totalDays > 0 ? round2(rawDailyRate * totalDays) : round2(completed);
    const projectedAttainmentPct = target > 0 ? round2((projectedEndValue / target) * 100) : 0;

    const rawRequiredDaily = remainingGap <= 0 ? 0 : remainingDays > 0 ? remainingGap / remainingDays : remainingGap;
    const requiredDailyRate = round2(rawRequiredDaily);
    const dailyAcceleration = round2(requiredDailyRate - currentDailyRate);
    const accelerationPct = currentDailyRate > 0 ? round2(((requiredDailyRate - currentDailyRate) / currentDailyRate) * 100) : 0;

    const goalReached = target > 0 && completed >= target;
    const onTrack = goalReached || (target > 0 && projectedAttainmentPct >= 100);

    let status: GoalStatus;
    let statusLabel: string;
    if (goalReached) {
        status = "reached";
        statusLabel = "Goal Reached";
    } else if (target <= 0) {
        status = "behind";
        statusLabel = "Set a Target";
    } else if (onTrack && paceDeltaPct >= 0) {
        status = "ahead";
        statusLabel = "Ahead of Pace";
    } else if (onTrack) {
        status = "on-track";
        statusLabel = "On Track";
    } else {
        status = "behind";
        statusLabel = "Behind Pace";
    }

    return {
        target,
        completed,
        totalDays,
        daysElapsed,
        remainingDays,
        attainmentPct,
        remainingGap,
        expectedProgressPct,
        paceDeltaPct,
        currentDailyRate,
        requiredDailyRate,
        projectedEndValue,
        projectedAttainmentPct,
        dailyAcceleration,
        accelerationPct,
        goalReached,
        onTrack,
        status,
        statusLabel,
    };
}

export function computeGoalBatch(items: GoalBatchItem[]): GoalBatchRow[] {
    return items.map((item, index) => ({
        name: (item.name || `Goal ${index + 1}`).slice(0, 80),
        ...computePercentToGoal(item),
    }));
}

export function buildGoalBatchCsv(rows: GoalBatchRow[]): string {
    const header = [
        "Goal",
        "Target",
        "Completed",
        "Attainment %",
        "Remaining Gap",
        "Days Elapsed",
        "Total Days",
        "Expected Progress %",
        "Current Daily Rate",
        "Required Daily Rate",
        "Projected End Value",
        "Projected Attainment %",
        "Status",
    ].join(",");
    const lines = rows.map((row) =>
        [
            row.name,
            row.target,
            row.completed,
            row.attainmentPct,
            row.remainingGap,
            row.daysElapsed,
            row.totalDays,
            row.expectedProgressPct,
            row.currentDailyRate,
            row.requiredDailyRate,
            row.projectedEndValue,
            row.projectedAttainmentPct,
            row.statusLabel,
        ]
            .map((value) => escapeCsvField(String(value)))
            .join(",")
    );
    return [header, ...lines].join("\r\n");
}

export function buildShareQuery(input: PercentToGoalInput): string {
    const params = new URLSearchParams();
    params.set("target", String(clampNumber(input.target, 0, MAX_GOAL_VALUE, 0)));
    params.set("completed", String(clampNumber(input.completed, 0, MAX_GOAL_VALUE * 100, 0)));
    params.set("days", String(clampNumber(input.totalDays, 0, MAX_GOAL_DAYS, 0)));
    params.set("elapsed", String(clampNumber(input.daysElapsed, 0, MAX_GOAL_DAYS, 0)));
    if (input.unit && input.unit.trim()) params.set("unit", input.unit.trim().slice(0, 24));
    return params.toString();
}
