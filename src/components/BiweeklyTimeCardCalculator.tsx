/**
 * [INPUT]: src/lib/biweeklyTimeCard 纯计算层；src/components/NumericInput 受控数字输入组件
 * [OUTPUT]: 导出 BiweeklyTimeCardCalculator —— 14 天两周工时录入（打卡/工时双模式、午休扣除、跨午夜、FLSA 独立计周加班、双倍加班开关、样例/清空、CSV 导出）
 * [POS]: src/components 的 /calculator/biweekly-time-card 客户端套件，按 slug 懒加载，严守 A01/A02/A08 零豁免门禁
 * [PROTOCOL]: 变更时更新此头部，并同步更新 IndustrySuiteCalculatorClient 映射
 */
"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Download, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import {
    BIWEEKLY_TIME_CARD_CSV_FILENAME,
    DEFAULT_DOUBLE_TIME_MULTIPLIER,
    DEFAULT_DOUBLE_TIME_THRESHOLD_HOURS,
    DEFAULT_HOURLY_RATE,
    DEFAULT_OVERTIME_MULTIPLIER,
    DEFAULT_OVERTIME_THRESHOLD_HOURS,
    MAX_BREAK_MINUTES,
    MAX_DAILY_HOURS,
    MAX_HOURLY_RATE,
    MAX_MULTIPLIER,
    MAX_WEEKLY_THRESHOLD,
    buildBiweeklyTimeCardCsv,
    computeBiweeklyTimeCard,
    createEmptyBiweeklyDays,
    createSampleBiweeklyDays,
    formatMinutesHHMM,
    type ComputedWeekSummary,
    type TimeCardDayInput,
    type TimeCardEntryMode,
} from "@/lib/biweeklyTimeCard";

function formatCurrency(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function BiweeklyTimeCardCalculator() {
    const [mode, setMode] = useState<TimeCardEntryMode>("clock");
    const [hourlyRate, setHourlyRate] = useState(DEFAULT_HOURLY_RATE);
    const [overtimeThreshold, setOvertimeThreshold] = useState(DEFAULT_OVERTIME_THRESHOLD_HOURS);
    const [overtimeMultiplier, setOvertimeMultiplier] = useState(DEFAULT_OVERTIME_MULTIPLIER);
    const [doubleTimeEnabled, setDoubleTimeEnabled] = useState(false);
    const [doubleTimeThreshold, setDoubleTimeThreshold] = useState(DEFAULT_DOUBLE_TIME_THRESHOLD_HOURS);
    const [doubleTimeMultiplier, setDoubleTimeMultiplier] = useState(DEFAULT_DOUBLE_TIME_MULTIPLIER);
    const [days, setDays] = useState<TimeCardDayInput[]>(() => createSampleBiweeklyDays());

    const result = useMemo(
        () =>
            computeBiweeklyTimeCard(days, {
                mode,
                hourlyRate,
                overtimeThreshold,
                overtimeMultiplier,
                doubleTimeEnabled,
                doubleTimeThreshold,
                doubleTimeMultiplier,
            }),
        [days, mode, hourlyRate, overtimeThreshold, overtimeMultiplier, doubleTimeEnabled, doubleTimeThreshold, doubleTimeMultiplier]
    );

    const updateDay = useCallback(
        <K extends keyof TimeCardDayInput>(week: 1 | 2, dayName: string, field: K, value: TimeCardDayInput[K]) => {
            setDays((prev) =>
                prev.map((row) => (row.week === week && row.day === dayName ? { ...row, [field]: value } : row))
            );
        },
        []
    );

    const handleLoadSample = useCallback(() => {
        setDays(createSampleBiweeklyDays());
        setHourlyRate(DEFAULT_HOURLY_RATE);
        setOvertimeThreshold(DEFAULT_OVERTIME_THRESHOLD_HOURS);
        setOvertimeMultiplier(DEFAULT_OVERTIME_MULTIPLIER);
        setDoubleTimeEnabled(false);
        setDoubleTimeThreshold(DEFAULT_DOUBLE_TIME_THRESHOLD_HOURS);
        setDoubleTimeMultiplier(DEFAULT_DOUBLE_TIME_MULTIPLIER);
    }, []);

    const handleClear = useCallback(() => {
        setDays(createEmptyBiweeklyDays());
    }, []);

    const handleExportCsv = useCallback(() => {
        const csv = buildBiweeklyTimeCardCsv(days, result);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = BIWEEKLY_TIME_CARD_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [days, result]);

    const renderWeekTable = (summary: ComputedWeekSummary) => {
        const rawWeek = days.filter((d) => d.week === summary.week);
        return (
            <div className="card-neon rounded-2xl p-4 md:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-white">
                        Week {summary.week} <span className="text-xs font-mono text-slate-400">(Mon–Sun · Independent 40h FLSA Cap)</span>
                    </h2>
                    <div className="text-xs font-mono text-[var(--neon-cyan)] tabular-nums">
                        {summary.totalHours.toFixed(2)}h total · {summary.regularHours.toFixed(2)}h reg ·{" "}
                        {summary.overtimeHours.toFixed(2)}h OT
                        {doubleTimeEnabled ? ` · ${summary.doubleTimeHours.toFixed(2)}h DT` : ""} ·{" "}
                        {formatCurrency(summary.grossPay)}
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs tabular-nums">
                        <thead className="bg-slate-900/90 text-slate-300 uppercase font-mono">
                            <tr>
                                <th className="px-3 py-2.5">Day</th>
                                {mode === "clock" ? (
                                    <>
                                        <th className="px-3 py-2.5">Clock In</th>
                                        <th className="px-3 py-2.5">Clock Out</th>
                                    </>
                                ) : (
                                    <th className="px-3 py-2.5">Gross Hours</th>
                                )}
                                <th className="px-3 py-2.5">Lunch (min)</th>
                                <th className="px-3 py-2.5">Net (HH:MM)</th>
                                <th className="px-3 py-2.5">Net (hrs)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {summary.days.map((computed, idx) => {
                                const raw = rawWeek[idx];
                                return (
                                    <tr key={`${summary.week}-${computed.day}`} className="hover:bg-white/5">
                                        <td className="px-3 py-2 font-semibold text-white whitespace-nowrap">
                                            {computed.day}
                                            {computed.isOvernight ? (
                                                <span className="ml-1.5 text-[10px] font-mono text-amber-300">
                                                    +24h
                                                </span>
                                            ) : null}
                                        </td>
                                        {mode === "clock" ? (
                                            <>
                                                <td className="px-3 py-2">
                                                    <input
                                                        type="text"
                                                        inputMode="text"
                                                        placeholder="08:00"
                                                        value={raw.clockIn}
                                                        aria-label={`Week ${summary.week} ${computed.day} clock in HH:MM`}
                                                        onChange={(e) =>
                                                            updateDay(summary.week, computed.day, "clockIn", e.target.value)
                                                        }
                                                        className="input-neon w-24 px-2 py-1.5 rounded-lg text-white font-mono text-xs"
                                                    />
                                                </td>
                                                <td className="px-3 py-2">
                                                    <input
                                                        type="text"
                                                        inputMode="text"
                                                        placeholder="17:00"
                                                        value={raw.clockOut}
                                                        aria-label={`Week ${summary.week} ${computed.day} clock out HH:MM`}
                                                        onChange={(e) =>
                                                            updateDay(summary.week, computed.day, "clockOut", e.target.value)
                                                        }
                                                        className="input-neon w-24 px-2 py-1.5 rounded-lg text-white font-mono text-xs"
                                                    />
                                                </td>
                                            </>
                                        ) : (
                                            <td className="px-3 py-2">
                                                <NumericInput
                                                    min={0}
                                                    max={MAX_DAILY_HOURS}
                                                    emptyFallback={0}
                                                    value={raw.directHours}
                                                    onValueChange={(val) =>
                                                        updateDay(summary.week, computed.day, "directHours", val)
                                                    }
                                                    aria-label={`Week ${summary.week} ${computed.day} gross hours`}
                                                    className="input-neon w-24 px-2 py-1.5 rounded-lg text-white font-mono text-xs"
                                                />
                                            </td>
                                        )}
                                        <td className="px-3 py-2">
                                            <NumericInput
                                                min={0}
                                                max={MAX_BREAK_MINUTES}
                                                emptyFallback={0}
                                                value={raw.lunchMinutes}
                                                onValueChange={(val) =>
                                                    updateDay(summary.week, computed.day, "lunchMinutes", val)
                                                }
                                                aria-label={`Week ${summary.week} ${computed.day} unpaid lunch minutes`}
                                                className="input-neon w-20 px-2 py-1.5 rounded-lg text-white font-mono text-xs"
                                            />
                                        </td>
                                        <td className="px-3 py-2 font-mono text-slate-300">
                                            {computed.error ? (
                                                <span className="text-rose-400">{computed.error}</span>
                                            ) : (
                                                formatMinutesHHMM(computed.netMinutes)
                                            )}
                                        </td>
                                        <td className="px-3 py-2 font-mono text-white font-semibold">
                                            {computed.netHours.toFixed(2)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Pay Rules & Entry Mode */}
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex rounded-xl border border-white/10 bg-slate-900/60 p-1">
                        <button
                            type="button"
                            onClick={() => setMode("clock")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                mode === "clock"
                                    ? "bg-[var(--neon-cyan)] text-black font-bold"
                                    : "text-slate-300 hover:text-white"
                            }`}
                        >
                            Clock In / Out
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("hours")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                mode === "hours"
                                    ? "bg-[var(--neon-cyan)] text-black font-bold"
                                    : "text-slate-300 hover:text-white"
                            }`}
                        >
                            Direct Hours
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={handleLoadSample}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> Load 44h / 38h Sample
                        </button>
                        <button
                            type="button"
                            onClick={handleClear}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-rose-400 hover:text-rose-300"
                        >
                            <Trash2 className="w-3.5 h-3.5" /> Clear All
                        </button>
                        <button
                            type="button"
                            onClick={handleExportCsv}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--neon-cyan)]/50 text-xs font-mono text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/10"
                        >
                            <Download className="w-3.5 h-3.5" /> Export CSV
                        </button>
                        <button
                            type="button"
                            onClick={handleLoadSample}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-300 hover:border-white/40"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Hourly Rate ($/hr)</span>
                        <NumericInput
                            min={0}
                            max={MAX_HOURLY_RATE}
                            emptyFallback={0}
                            value={hourlyRate}
                            onValueChange={setHourlyRate}
                            aria-label="Hourly pay rate in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Weekly OT Threshold (hrs)</span>
                        <NumericInput
                            min={0}
                            max={MAX_WEEKLY_THRESHOLD}
                            emptyFallback={DEFAULT_OVERTIME_THRESHOLD_HOURS}
                            value={overtimeThreshold}
                            onValueChange={setOvertimeThreshold}
                            aria-label="Weekly overtime threshold hours"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">OT Multiplier (x)</span>
                        <NumericInput
                            min={1}
                            max={MAX_MULTIPLIER}
                            emptyFallback={DEFAULT_OVERTIME_MULTIPLIER}
                            value={overtimeMultiplier}
                            onValueChange={setOvertimeMultiplier}
                            aria-label="Overtime pay multiplier"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <div className="space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400 block">Double-Time Rule</span>
                        <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-slate-900/50 cursor-pointer text-xs font-mono text-slate-200">
                            <input
                                type="checkbox"
                                checked={doubleTimeEnabled}
                                onChange={(e) => setDoubleTimeEnabled(e.target.checked)}
                                className="accent-[var(--neon-cyan)]"
                            />
                            Enable 2.0x threshold
                        </label>
                    </div>
                </div>

                {doubleTimeEnabled ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">Double-Time Threshold (hrs/wk)</span>
                            <NumericInput
                                min={0}
                                max={MAX_WEEKLY_THRESHOLD}
                                emptyFallback={DEFAULT_DOUBLE_TIME_THRESHOLD_HOURS}
                                value={doubleTimeThreshold}
                                onValueChange={setDoubleTimeThreshold}
                                aria-label="Weekly double-time threshold hours"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">Double-Time Multiplier (x)</span>
                            <NumericInput
                                min={1}
                                max={MAX_MULTIPLIER}
                                emptyFallback={DEFAULT_DOUBLE_TIME_MULTIPLIER}
                                value={doubleTimeMultiplier}
                                onValueChange={setDoubleTimeMultiplier}
                                aria-label="Double-time pay multiplier"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                    </div>
                ) : null}
            </div>

            {/* Biweekly Summary KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Biweekly Gross Pay</p>
                    <p className="font-display text-2xl font-bold text-white">{formatCurrency(result.grossPay)}</p>
                    <p className="text-xs text-[var(--neon-cyan)]">
                        {result.totalHours.toFixed(2)} hrs ({formatMinutesHHMM(result.totalMinutes)})
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Regular Hours</p>
                    <p className="font-display text-2xl font-bold text-white">{result.regularHours.toFixed(2)} hrs</p>
                    <p className="text-xs text-slate-400">{formatCurrency(result.regularPay)}</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Overtime ({result.overtimeMultiplier}x)</p>
                    <p className="font-display text-2xl font-bold text-amber-300">{result.overtimeHours.toFixed(2)} hrs</p>
                    <p className="text-xs text-slate-400">
                        {formatCurrency(result.overtimePay)}
                        {doubleTimeEnabled && result.doubleTimeHours > 0
                            ? ` + ${result.doubleTimeHours.toFixed(2)}h DT (${formatCurrency(result.doubleTimePay)})`
                            : ""}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">FLSA Split Check</p>
                    <p className="font-display text-lg font-bold text-emerald-300">
                        W1 {result.week1.overtimeHours.toFixed(1)}h · W2 {result.week2.overtimeHours.toFixed(1)}h OT
                    </p>
                    <p className="text-xs text-slate-400">Weeks never averaged</p>
                </div>
            </div>

            {result.hasErrors ? (
                <p className="text-xs font-mono text-rose-400">
                    One or more time cells are invalid. Use 24-hour HH:MM format (for example 08:30 or 17:15); invalid rows count as 0.00 hrs.
                </p>
            ) : null}

            {/* Week 1 & Week 2 Tables */}
            {renderWeekTable(result.week1)}
            {renderWeekTable(result.week2)}
        </div>
    );
}
