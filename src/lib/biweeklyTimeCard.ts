/**
 * [INPUT]: 14 天两周工时记录（上下班时间 HH:MM 或直接小时数 + 无薪午休分钟）、时薪、加班倍率、每周加班/双倍加班阈值
 * [OUTPUT]: 导出 FLSA 独立按周计算的常规/加班/双倍加班工时与薪资、跨午夜与负值夹紧逻辑、样例/清空数据、RFC 4180 CSV 导出纯函数及类型
 * [POS]: src/lib 的 /calculator/biweekly-time-card 纯计算层，供客户端组件、biweeklyPayroll 与 scripts/test-arch-guard.mjs 离线单测共用，零 React/DOM 依赖
 * [PROTOCOL]: 变更时更新此头部，并确保与 scripts/test-arch-guard.mjs 单测断言同步
 */

/* ==================== Policy Constants ==================== */

export const BIWEEKLY_TIME_CARD_CSV_FILENAME = "biweekly-time-card-flsa.csv";
export const DEFAULT_OVERTIME_THRESHOLD_HOURS = 40;
export const DEFAULT_OVERTIME_MULTIPLIER = 1.5;
export const DEFAULT_DOUBLE_TIME_THRESHOLD_HOURS = 60;
export const DEFAULT_DOUBLE_TIME_MULTIPLIER = 2.0;
export const DEFAULT_HOURLY_RATE = 28;
export const MAX_HOURLY_RATE = 10_000;
export const MAX_DAILY_HOURS = 24;
export const MAX_BREAK_MINUTES = 1_440;
export const MAX_WEEKLY_THRESHOLD = 168;
export const MAX_MULTIPLIER = 10;

export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type DayName = (typeof DAY_NAMES)[number];
export type TimeCardEntryMode = "clock" | "hours";

/* ==================== Types ==================== */

export interface TimeCardDayInput {
    week: 1 | 2;
    day: DayName;
    /** 上班时间 (24 小时制 HH:MM)，clock 模式下使用。 */
    clockIn: string;
    /** 下班时间 (24 小时制 HH:MM)，clock 模式下使用。 */
    clockOut: string;
    /** 无薪午休/休息分钟数（负值夹紧为 0，超班次夹紧为班次长度）。 */
    lunchMinutes: number;
    /** 直接录入工时（小时），hours 模式下使用。 */
    directHours: number;
}

export interface BiweeklyTimeCardConfig {
    mode: TimeCardEntryMode;
    hourlyRate: number;
    overtimeThreshold: number;
    overtimeMultiplier: number;
    doubleTimeEnabled: boolean;
    doubleTimeThreshold: number;
    doubleTimeMultiplier: number;
}

export interface ComputedTimeCardDay {
    week: 1 | 2;
    day: DayName;
    grossMinutes: number;
    appliedBreakMinutes: number;
    netMinutes: number;
    netHours: number;
    isOvernight: boolean;
    error: string | null;
}

export interface ComputedWeekSummary {
    week: 1 | 2;
    days: ComputedTimeCardDay[];
    totalMinutes: number;
    totalHours: number;
    regularHours: number;
    overtimeHours: number;
    doubleTimeHours: number;
    regularPay: number;
    overtimePay: number;
    doubleTimePay: number;
    grossPay: number;
}

export interface BiweeklyTimeCardResult {
    week1: ComputedWeekSummary;
    week2: ComputedWeekSummary;
    totalMinutes: number;
    totalHours: number;
    regularHours: number;
    overtimeHours: number;
    doubleTimeHours: number;
    regularPay: number;
    overtimePay: number;
    doubleTimePay: number;
    grossPay: number;
    overtimeThreshold: number;
    overtimeMultiplier: number;
    doubleTimeEnabled: boolean;
    doubleTimeThreshold: number;
    doubleTimeMultiplier: number;
    hourlyRate: number;
    hasErrors: boolean;
}

/* ==================== Numeric & Time Helpers ==================== */

function normalizeZero(n: number): number {
    return Object.is(n, -0) ? 0 : n;
}

export function round2(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return normalizeZero(Math.round(value * 100) / 100);
}

export function clampRange(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return normalizeZero(value);
}

export function escapeCsvField(value: string): string {
    if (/[",\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

export function parseClockTime(raw: string): number | null {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
    if (!match) return null;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    return hours * 60 + minutes;
}

export function formatMinutesHHMM(totalMinutes: number): string {
    const safe = Math.max(0, Math.round(Number.isFinite(totalMinutes) ? totalMinutes : 0));
    const h = Math.floor(safe / 60);
    const m = safe % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/* ==================== Presets ==================== */

export const DEFAULT_TIME_CARD_CONFIG: BiweeklyTimeCardConfig = {
    mode: "clock",
    hourlyRate: DEFAULT_HOURLY_RATE,
    overtimeThreshold: DEFAULT_OVERTIME_THRESHOLD_HOURS,
    overtimeMultiplier: DEFAULT_OVERTIME_MULTIPLIER,
    doubleTimeEnabled: false,
    doubleTimeThreshold: DEFAULT_DOUBLE_TIME_THRESHOLD_HOURS,
    doubleTimeMultiplier: DEFAULT_DOUBLE_TIME_MULTIPLIER,
};

/** 真实样例：Week 1 = 44.00h (4h OT)，Week 2 = 38.00h (0h OT)，直观展示 FLSA 独立计周规则。 */
export function createSampleBiweeklyDays(): TimeCardDayInput[] {
    return [
        // Week 1: 9 + 9 + 9 + 8.5 + 8.5 = 44.00 hrs (4.00 OT)
        { week: 1, day: "Mon", clockIn: "08:00", clockOut: "17:30", lunchMinutes: 30, directHours: 9.5 },
        { week: 1, day: "Tue", clockIn: "08:00", clockOut: "17:30", lunchMinutes: 30, directHours: 9.5 },
        { week: 1, day: "Wed", clockIn: "08:00", clockOut: "17:30", lunchMinutes: 30, directHours: 9.5 },
        { week: 1, day: "Thu", clockIn: "08:00", clockOut: "17:00", lunchMinutes: 30, directHours: 9.0 },
        { week: 1, day: "Fri", clockIn: "08:00", clockOut: "17:00", lunchMinutes: 30, directHours: 9.0 },
        { week: 1, day: "Sat", clockIn: "", clockOut: "", lunchMinutes: 0, directHours: 0 },
        { week: 1, day: "Sun", clockIn: "", clockOut: "", lunchMinutes: 0, directHours: 0 },
        // Week 2: 8 + 8 + 8 + 7 + 7 = 38.00 hrs (0.00 OT)
        { week: 2, day: "Mon", clockIn: "08:00", clockOut: "16:30", lunchMinutes: 30, directHours: 8.5 },
        { week: 2, day: "Tue", clockIn: "08:00", clockOut: "16:30", lunchMinutes: 30, directHours: 8.5 },
        { week: 2, day: "Wed", clockIn: "08:00", clockOut: "16:30", lunchMinutes: 30, directHours: 8.5 },
        { week: 2, day: "Thu", clockIn: "08:00", clockOut: "15:30", lunchMinutes: 30, directHours: 7.5 },
        { week: 2, day: "Fri", clockIn: "08:00", clockOut: "15:30", lunchMinutes: 30, directHours: 7.5 },
        { week: 2, day: "Sat", clockIn: "", clockOut: "", lunchMinutes: 0, directHours: 0 },
        { week: 2, day: "Sun", clockIn: "", clockOut: "", lunchMinutes: 0, directHours: 0 },
    ];
}

export function createEmptyBiweeklyDays(): TimeCardDayInput[] {
    const out: TimeCardDayInput[] = [];
    for (const week of [1, 2] as const) {
        for (const day of DAY_NAMES) {
            out.push({ week, day, clockIn: "", clockOut: "", lunchMinutes: 0, directHours: 0 });
        }
    }
    return out;
}

/* ==================== Core Calculation ==================== */

export function computeTimeCardDay(day: TimeCardDayInput, mode: TimeCardEntryMode): ComputedTimeCardDay {
    const requestedBreak = clampRange(day.lunchMinutes, 0, MAX_BREAK_MINUTES, 0);

    if (mode === "hours") {
        const safeHours = clampRange(day.directHours, 0, MAX_DAILY_HOURS, 0);
        const grossMinutes = Math.round(safeHours * 60);
        const appliedBreakMinutes = Math.min(requestedBreak, grossMinutes);
        const netMinutes = Math.max(0, grossMinutes - appliedBreakMinutes);
        return {
            week: day.week,
            day: day.day,
            grossMinutes,
            appliedBreakMinutes,
            netMinutes,
            netHours: round2(netMinutes / 60),
            isOvernight: false,
            error: null,
        };
    }

    const startTrimmed = day.clockIn.trim();
    const endTrimmed = day.clockOut.trim();
    if (!startTrimmed && !endTrimmed) {
        return {
            week: day.week,
            day: day.day,
            grossMinutes: 0,
            appliedBreakMinutes: 0,
            netMinutes: 0,
            netHours: 0,
            isOvernight: false,
            error: null,
        };
    }

    const startMin = parseClockTime(startTrimmed);
    const endMin = parseClockTime(endTrimmed);
    if (startMin === null || endMin === null) {
        return {
            week: day.week,
            day: day.day,
            grossMinutes: 0,
            appliedBreakMinutes: 0,
            netMinutes: 0,
            netHours: 0,
            isOvernight: false,
            error: "Use 24h HH:MM format",
        };
    }

    // 同一时刻视为 0 小时以防手误产生 24h 班次；结束早于开始视为跨午夜班次 (+24h)
    if (endMin === startMin) {
        return {
            week: day.week,
            day: day.day,
            grossMinutes: 0,
            appliedBreakMinutes: 0,
            netMinutes: 0,
            netHours: 0,
            isOvernight: false,
            error: null,
        };
    }

    const isOvernight = endMin < startMin;
    const grossMinutes = isOvernight ? endMin + 1440 - startMin : endMin - startMin;
    const appliedBreakMinutes = Math.min(requestedBreak, grossMinutes);
    const netMinutes = Math.max(0, grossMinutes - appliedBreakMinutes);

    return {
        week: day.week,
        day: day.day,
        grossMinutes,
        appliedBreakMinutes,
        netMinutes,
        netHours: round2(netMinutes / 60),
        isOvernight,
        error: null,
    };
}

/**
 * 严格按单周独立拆分常规 / 加班 / 双倍加班工时与薪资（FLSA 40 小时/周规则，绝不跨周抵消）。
 */
export function splitWeeklyHoursAndPay(
    weekHours: number,
    config: Omit<BiweeklyTimeCardConfig, "mode">
): {
    totalHours: number;
    regularHours: number;
    overtimeHours: number;
    doubleTimeHours: number;
    regularPay: number;
    overtimePay: number;
    doubleTimePay: number;
    grossPay: number;
} {
    const safeHours = clampRange(weekHours, 0, MAX_WEEKLY_THRESHOLD, 0);
    const hourlyRate = clampRange(config.hourlyRate, 0, MAX_HOURLY_RATE, 0);
    const otThreshold = clampRange(config.overtimeThreshold, 0, MAX_WEEKLY_THRESHOLD, DEFAULT_OVERTIME_THRESHOLD_HOURS);
    const otMult = clampRange(config.overtimeMultiplier, 1, MAX_MULTIPLIER, DEFAULT_OVERTIME_MULTIPLIER);
    const dtMult = clampRange(config.doubleTimeMultiplier, 1, MAX_MULTIPLIER, DEFAULT_DOUBLE_TIME_MULTIPLIER);
    const rawDtThreshold = clampRange(
        config.doubleTimeThreshold,
        0,
        MAX_WEEKLY_THRESHOLD,
        DEFAULT_DOUBLE_TIME_THRESHOLD_HOURS
    );
    const dtThreshold = Math.max(otThreshold, rawDtThreshold);

    const regularHours = round2(Math.min(safeHours, otThreshold));
    let overtimeHours = 0;
    let doubleTimeHours = 0;

    if (config.doubleTimeEnabled && safeHours > dtThreshold) {
        overtimeHours = round2(Math.max(0, dtThreshold - otThreshold));
        doubleTimeHours = round2(safeHours - dtThreshold);
    } else {
        overtimeHours = round2(Math.max(0, safeHours - otThreshold));
    }

    const regularPay = round2(regularHours * hourlyRate);
    const overtimePay = round2(overtimeHours * hourlyRate * otMult);
    const doubleTimePay = round2(doubleTimeHours * hourlyRate * dtMult);
    const grossPay = round2(regularPay + overtimePay + doubleTimePay);

    return {
        totalHours: round2(safeHours),
        regularHours,
        overtimeHours,
        doubleTimeHours,
        regularPay,
        overtimePay,
        doubleTimePay,
        grossPay,
    };
}

function computeSingleWeek(week: 1 | 2, days: TimeCardDayInput[], config: BiweeklyTimeCardConfig): ComputedWeekSummary {
    const computedDays = days.filter((d) => d.week === week).map((d) => computeTimeCardDay(d, config.mode));
    const totalMinutes = computedDays.reduce((sum, d) => sum + d.netMinutes, 0);
    const split = splitWeeklyHoursAndPay(totalMinutes / 60, config);

    return {
        week,
        days: computedDays,
        totalMinutes,
        totalHours: split.totalHours,
        regularHours: split.regularHours,
        overtimeHours: split.overtimeHours,
        doubleTimeHours: split.doubleTimeHours,
        regularPay: split.regularPay,
        overtimePay: split.overtimePay,
        doubleTimePay: split.doubleTimePay,
        grossPay: split.grossPay,
    };
}

export function computeBiweeklyTimeCard(
    days: TimeCardDayInput[],
    config: BiweeklyTimeCardConfig
): BiweeklyTimeCardResult {
    const safeConfig: BiweeklyTimeCardConfig = {
        mode: config.mode === "hours" ? "hours" : "clock",
        hourlyRate: clampRange(config.hourlyRate, 0, MAX_HOURLY_RATE, 0),
        overtimeThreshold: clampRange(config.overtimeThreshold, 0, MAX_WEEKLY_THRESHOLD, DEFAULT_OVERTIME_THRESHOLD_HOURS),
        overtimeMultiplier: clampRange(config.overtimeMultiplier, 1, MAX_MULTIPLIER, DEFAULT_OVERTIME_MULTIPLIER),
        doubleTimeEnabled: Boolean(config.doubleTimeEnabled),
        doubleTimeThreshold: clampRange(
            config.doubleTimeThreshold,
            0,
            MAX_WEEKLY_THRESHOLD,
            DEFAULT_DOUBLE_TIME_THRESHOLD_HOURS
        ),
        doubleTimeMultiplier: clampRange(config.doubleTimeMultiplier, 1, MAX_MULTIPLIER, DEFAULT_DOUBLE_TIME_MULTIPLIER),
    };

    // FLSA 核心合规：Week 1 与 Week 2 必须分别按每周 40h 独立核算，禁止两周 80h 合并抵消
    const week1 = computeSingleWeek(1, days, safeConfig);
    const week2 = computeSingleWeek(2, days, safeConfig);

    const hasErrors = [...week1.days, ...week2.days].some((d) => d.error !== null);

    return {
        week1,
        week2,
        totalMinutes: week1.totalMinutes + week2.totalMinutes,
        totalHours: round2(week1.totalHours + week2.totalHours),
        regularHours: round2(week1.regularHours + week2.regularHours),
        overtimeHours: round2(week1.overtimeHours + week2.overtimeHours),
        doubleTimeHours: round2(week1.doubleTimeHours + week2.doubleTimeHours),
        regularPay: round2(week1.regularPay + week2.regularPay),
        overtimePay: round2(week1.overtimePay + week2.overtimePay),
        doubleTimePay: round2(week1.doubleTimePay + week2.doubleTimePay),
        grossPay: round2(week1.grossPay + week2.grossPay),
        overtimeThreshold: safeConfig.overtimeThreshold,
        overtimeMultiplier: safeConfig.overtimeMultiplier,
        doubleTimeEnabled: safeConfig.doubleTimeEnabled,
        doubleTimeThreshold: Math.max(safeConfig.overtimeThreshold, safeConfig.doubleTimeThreshold),
        doubleTimeMultiplier: safeConfig.doubleTimeMultiplier,
        hourlyRate: safeConfig.hourlyRate,
        hasErrors,
    };
}

/* ==================== CSV Export ==================== */

export function buildBiweeklyTimeCardCsv(days: TimeCardDayInput[], result: BiweeklyTimeCardResult): string {
    const header = ["Week", "Day", "Clock In", "Clock Out", "Lunch (min)", "Net (HH:MM)", "Net (hrs)", "Overnight"];
    const lines: string[] = [header.join(",")];

    for (const summary of [result.week1, result.week2]) {
        const rawWeek = days.filter((d) => d.week === summary.week);
        summary.days.forEach((d, idx) => {
            const raw = rawWeek[idx];
            const row = [
                `Week ${d.week}`,
                d.day,
                raw ? raw.clockIn : "",
                raw ? raw.clockOut : "",
                String(d.appliedBreakMinutes),
                formatMinutesHHMM(d.netMinutes),
                d.netHours.toFixed(2),
                d.isOvernight ? "Yes" : "No",
            ];
            lines.push(row.map(escapeCsvField).join(","));
        });
        lines.push(
            [
                `Week ${summary.week} Subtotal`,
                "",
                "",
                "",
                "",
                formatMinutesHHMM(summary.totalMinutes),
                summary.totalHours.toFixed(2),
                `Reg ${summary.regularHours.toFixed(2)}h | OT ${summary.overtimeHours.toFixed(2)}h | DT ${summary.doubleTimeHours.toFixed(2)}h | Gross $${summary.grossPay.toFixed(2)}`,
            ]
                .map(escapeCsvField)
                .join(",")
        );
    }

    lines.push(
        [
            "BIWEEKLY TOTAL (FLSA)",
            "",
            "",
            "",
            "",
            formatMinutesHHMM(result.totalMinutes),
            result.totalHours.toFixed(2),
            `Reg ${result.regularHours.toFixed(2)}h | OT ${result.overtimeHours.toFixed(2)}h | DT ${result.doubleTimeHours.toFixed(2)}h | Gross $${result.grossPay.toFixed(2)}`,
        ]
            .map(escapeCsvField)
            .join(",")
    );

    return lines.join("\r\n");
}
