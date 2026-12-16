/**
 * @INPUT: 无外部依赖；接收工时日志行（日期 / 任务 / 起止时间 / 休息分钟 / 可计费 / 时薪）
 * @OUTPUT: 导出时间解析、跨午夜班次、休息夹紧、汇总、HH:MM 与十进制小时换算、CSV 与摘要文本纯函数
 * @POS: src/lib 的纯计算层，供 HoursTrackerCalculator 客户端组件与 scripts 回归测试共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

export interface HoursEntry {
    id: string;
    date: string;
    task: string;
    start: string;
    end: string;
    breakMinutes: number;
    billable: boolean;
    hourlyRate: number;
}

export interface EntryResult {
    id: string;
    date: string;
    task: string;
    grossMinutes: number;
    breakMinutes: number;
    netMinutes: number;
    decimalHours: number;
    billable: boolean;
    hourlyRate: number;
    amount: number;
    crossedMidnight: boolean;
    error: string | null;
}

export interface HoursSummary {
    rows: EntryResult[];
    totalMinutes: number;
    totalDecimalHours: number;
    totalHHMM: string;
    billableMinutes: number;
    billableDecimalHours: number;
    billableHHMM: string;
    billableAmount: number;
    totalAmount: number;
    entryCount: number;
}

const MINUTES_PER_DAY = 1440;
const CLOCK_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Parse "HH:MM" (24h) into minutes after midnight, or null when malformed. */
export function parseClock(value: string): number | null {
    if (typeof value !== "string") return null;
    const match = CLOCK_PATTERN.exec(value.trim());
    if (!match) return null;
    return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Gross shift length in minutes. When the end clock time is earlier than the start
 * the shift is treated as crossing midnight; an identical start and end is a zero-length shift.
 */
export function computeShiftMinutes(start: string, end: string): {
    grossMinutes: number;
    crossedMidnight: boolean;
    valid: boolean;
} {
    const startMinutes = parseClock(start);
    const endMinutes = parseClock(end);
    if (startMinutes === null || endMinutes === null) {
        return { grossMinutes: 0, crossedMidnight: false, valid: false };
    }
    if (startMinutes === endMinutes) {
        return { grossMinutes: 0, crossedMidnight: false, valid: true };
    }
    if (endMinutes < startMinutes) {
        return { grossMinutes: endMinutes + MINUTES_PER_DAY - startMinutes, crossedMidnight: true, valid: true };
    }
    return { grossMinutes: endMinutes - startMinutes, crossedMidnight: false, valid: true };
}

/** Clamp a break to a non-negative whole number of minutes that never exceeds the gross shift. */
export function clampBreakMinutes(breakMinutes: number, grossMinutes: number): number {
    const raw = Number.isFinite(breakMinutes) ? Math.floor(breakMinutes) : 0;
    const nonNegative = raw < 0 ? 0 : raw;
    const gross = Number.isFinite(grossMinutes) && grossMinutes > 0 ? Math.floor(grossMinutes) : 0;
    return nonNegative > gross ? gross : nonNegative;
}

export function toDecimalHours(minutes: number): number {
    const safe = Number.isFinite(minutes) && minutes > 0 ? minutes : 0;
    return Math.round((safe / 60) * 100) / 100;
}

export function formatHHMM(minutes: number): string {
    const safe = Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : 0;
    const hours = Math.floor(safe / 60);
    const remainder = safe % 60;
    return `${String(hours).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export function computeEntry(entry: HoursEntry): EntryResult {
    const shift = computeShiftMinutes(entry.start, entry.end);
    const breakMinutes = clampBreakMinutes(entry.breakMinutes, shift.grossMinutes);
    const netMinutes = Math.max(0, shift.grossMinutes - breakMinutes);
    const hourlyRate = Number.isFinite(entry.hourlyRate) && entry.hourlyRate > 0 ? entry.hourlyRate : 0;
    const amount = entry.billable ? Math.round((netMinutes / 60) * hourlyRate * 100) / 100 : 0;

    return {
        id: entry.id,
        date: entry.date ?? "",
        task: entry.task ?? "",
        grossMinutes: shift.grossMinutes,
        breakMinutes,
        netMinutes,
        decimalHours: toDecimalHours(netMinutes),
        billable: Boolean(entry.billable),
        hourlyRate,
        amount,
        crossedMidnight: shift.crossedMidnight,
        error: shift.valid ? null : "Enter both start and end as HH:MM (24-hour clock).",
    };
}

export function summarizeEntries(entries: HoursEntry[]): HoursSummary {
    const rows = (Array.isArray(entries) ? entries : []).map(computeEntry);
    let totalMinutes = 0;
    let billableMinutes = 0;
    let billableAmount = 0;
    let totalAmount = 0;

    for (const row of rows) {
        totalMinutes += row.netMinutes;
        totalAmount += row.amount;
        if (row.billable) {
            billableMinutes += row.netMinutes;
            billableAmount += row.amount;
        }
    }

    return {
        rows,
        totalMinutes,
        totalDecimalHours: toDecimalHours(totalMinutes),
        totalHHMM: formatHHMM(totalMinutes),
        billableMinutes,
        billableDecimalHours: toDecimalHours(billableMinutes),
        billableHHMM: formatHHMM(billableMinutes),
        billableAmount: Math.round(billableAmount * 100) / 100,
        totalAmount: Math.round(totalAmount * 100) / 100,
        entryCount: rows.length,
    };
}

export function escapeCsvField(value: string | number | boolean | null | undefined): string {
    const raw = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(raw)) {
        return `"${raw.replace(/"/g, '""')}"`;
    }
    return raw;
}

export function buildHoursCsv(entries: HoursEntry[]): string {
    const summary = summarizeEntries(entries);
    const header = [
        "Date",
        "Task",
        "Start",
        "End",
        "Break (min)",
        "Net Hours (HH:MM)",
        "Net Hours (decimal)",
        "Billable",
        "Hourly Rate (USD)",
        "Amount (USD)",
    ];
    const lines = [header.map(escapeCsvField).join(",")];
    for (const row of summary.rows) {
        lines.push(
            [
                row.date,
                row.task,
                entries.find((e) => e.id === row.id)?.start ?? "",
                entries.find((e) => e.id === row.id)?.end ?? "",
                row.breakMinutes,
                formatHHMM(row.netMinutes),
                row.decimalHours,
                row.billable ? "yes" : "no",
                row.hourlyRate,
                row.amount,
            ]
                .map(escapeCsvField)
                .join(",")
        );
    }
    lines.push(
        [
            "TOTAL",
            "",
            "",
            "",
            "",
            summary.totalHHMM,
            summary.totalDecimalHours,
            "",
            "",
            summary.totalAmount,
        ]
            .map(escapeCsvField)
            .join(",")
    );
    return lines.join("\r\n");
}

export function buildSummaryText(summary: HoursSummary): string {
    const lines = [
        `Hours tracker summary (${summary.entryCount} ${summary.entryCount === 1 ? "entry" : "entries"})`,
        `Total logged: ${summary.totalHHMM} (${summary.totalDecimalHours} h)`,
        `Billable: ${summary.billableHHMM} (${summary.billableDecimalHours} h)`,
        `Billable amount: $${summary.billableAmount.toFixed(2)}`,
    ];
    for (const row of summary.rows) {
        lines.push(
            `${row.date || "(no date)"} · ${row.task || "(no task)"} · ${formatHHMM(row.netMinutes)} (${row.decimalHours} h)${row.billable ? ` · $${row.amount.toFixed(2)}` : ""}`
        );
    }
    return lines.join("\n");
}

export const HOURS_TRACKER_CSV_FILENAME = "hours-tracker-timesheet.csv";

export function createEmptyEntry(id: string, date: string): HoursEntry {
    return {
        id,
        date,
        task: "",
        start: "09:00",
        end: "17:00",
        breakMinutes: 30,
        billable: true,
        hourlyRate: 0,
    };
}

export function createSampleWeek(): HoursEntry[] {
    return [
        { id: "sample-1", date: "2026-12-14", task: "Client discovery call", start: "09:00", end: "12:00", breakMinutes: 0, billable: true, hourlyRate: 95 },
        { id: "sample-2", date: "2026-12-14", task: "Design sprint", start: "13:00", end: "17:30", breakMinutes: 30, billable: true, hourlyRate: 95 },
        { id: "sample-3", date: "2026-12-15", task: "Internal standup & planning", start: "09:30", end: "11:00", breakMinutes: 0, billable: false, hourlyRate: 95 },
        { id: "sample-4", date: "2026-12-15", task: "Implementation", start: "11:00", end: "18:00", breakMinutes: 45, billable: true, hourlyRate: 95 },
        { id: "sample-5", date: "2026-12-16", task: "Night-shift support", start: "22:00", end: "02:30", breakMinutes: 15, billable: true, hourlyRate: 110 },
        { id: "sample-6", date: "2026-12-16", task: "QA review", start: "13:00", end: "16:15", breakMinutes: 15, billable: true, hourlyRate: 95 },
    ];
}
