/**
 * @INPUT: src/lib/hoursTracker 纯计算模块（跨午夜班次 / 休息夹紧 / 汇总 / CSV / 摘要文本）
 * @OUTPUT: HoursTrackerCalculator —— 首屏即用的每日工时日志行，localStorage 持久化，CSV 导出与复制汇总
 * @POS: src/components 的 /calculator/hours-tracker 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Clock, Copy, Download, Plus, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import {
    HOURS_TRACKER_CSV_FILENAME,
    buildHoursCsv,
    buildSummaryText,
    createEmptyEntry,
    createSampleWeek,
    summarizeEntries,
    type HoursEntry,
} from "@/lib/hoursTracker";

const STORAGE_KEY = "hours-tracker-entries-v1";

function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

function money(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function HoursTrackerCalculator() {
    const [entries, setEntries] = useState<HoursEntry[]>(() => [createEmptyEntry("row-1", todayIso())]);
    const [hydrated, setHydrated] = useState(false);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        const timer = window.setTimeout(() => {
            try {
                const raw = window.localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        setEntries(parsed as HoursEntry[]);
                    }
                }
            } catch {
                /* corrupted or unavailable storage falls back to the default row */
            }
            setHydrated(true);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
        } catch {
            /* storage quota or private mode — the tracker still works in memory */
        }
    }, [entries, hydrated]);

    const summary = useMemo(() => summarizeEntries(entries), [entries]);

    const updateEntry = useCallback((id: string, patch: Partial<HoursEntry>) => {
        setEntries((current) => current.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));
    }, []);

    function addRow() {
        setEntries((current) => [
            ...current,
            createEmptyEntry(`row-${Date.now()}-${current.length + 1}`, todayIso()),
        ]);
    }

    function removeRow(id: string) {
        setEntries((current) => (current.length <= 1 ? current : current.filter((entry) => entry.id !== id)));
    }

    function clearAll() {
        setEntries([createEmptyEntry(`row-${Date.now()}`, todayIso())]);
    }

    function loadSample() {
        setEntries(createSampleWeek());
    }

    function downloadCsv() {
        if (typeof window === "undefined") return;
        const blob = new Blob([buildHoursCsv(entries)], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = HOURS_TRACKER_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }

    async function copySummary() {
        const text = buildSummaryText(summary);
        try {
            await navigator.clipboard.writeText(text);
            setCopyState("copied");
        } catch {
            setCopyState("failed");
        }
        window.setTimeout(() => setCopyState("idle"), 2500);
    }

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-[var(--neon-cyan)]" />
                        <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                            Daily Work Hours Log
                        </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={addRow}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--neon-cyan)] text-black font-display text-xs font-bold"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add row
                        </button>
                        <button
                            type="button"
                            onClick={loadSample}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 text-white font-display text-xs font-semibold hover:border-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" />
                            Load sample week
                        </button>
                        <button
                            type="button"
                            onClick={clearAll}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 text-slate-300 font-display text-xs font-semibold hover:border-[var(--neon-pink)]"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Clear all
                        </button>
                    </div>
                </div>

                <p className="text-xs text-slate-400">
                    Rows are saved in this browser only (localStorage) — nothing is uploaded. A shift that ends before
                    it starts is treated as an overnight shift, and break minutes are clamped so they can never exceed
                    the shift.
                </p>

                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                        <caption className="sr-only">Work hours log with date, task, start, end, break, billable flag and hourly rate.</caption>
                        <thead>
                            <tr className="border-b border-white/10 text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
                                <th className="py-2.5 px-3">Date</th>
                                <th className="py-2.5 px-3">Task</th>
                                <th className="py-2.5 px-3">Start</th>
                                <th className="py-2.5 px-3">End</th>
                                <th className="py-2.5 px-3">Break (min)</th>
                                <th className="py-2.5 px-3">Billable</th>
                                <th className="py-2.5 px-3">Rate (USD)</th>
                                <th className="py-2.5 px-3">Net</th>
                                <th className="py-2.5 px-3">Amount</th>
                                <th className="py-2.5 px-3"><span className="sr-only">Remove</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {entries.map((entry, index) => {
                                const row = summary.rows[index];
                                return (
                                    <tr key={entry.id} className="hover:bg-white/5 align-top">
                                        <td className="py-2 px-3">
                                            <input
                                                type="date"
                                                value={entry.date}
                                                onChange={(event) => updateEntry(entry.id, { date: event.target.value })}
                                                aria-label={`Date for row ${index + 1}`}
                                                className="input-neon px-2 py-1.5 rounded-lg text-white text-xs"
                                            />
                                        </td>
                                        <td className="py-2 px-3">
                                            <input
                                                type="text"
                                                value={entry.task}
                                                placeholder="Task label"
                                                onChange={(event) => updateEntry(entry.id, { task: event.target.value })}
                                                aria-label={`Task for row ${index + 1}`}
                                                className="input-neon w-36 px-2 py-1.5 rounded-lg text-white text-xs"
                                            />
                                        </td>
                                        <td className="py-2 px-3">
                                            <input
                                                type="time"
                                                value={entry.start}
                                                onChange={(event) => updateEntry(entry.id, { start: event.target.value })}
                                                aria-label={`Start time for row ${index + 1}`}
                                                className="input-neon px-2 py-1.5 rounded-lg text-white text-xs"
                                            />
                                        </td>
                                        <td className="py-2 px-3">
                                            <input
                                                type="time"
                                                value={entry.end}
                                                onChange={(event) => updateEntry(entry.id, { end: event.target.value })}
                                                aria-label={`End time for row ${index + 1}`}
                                                className="input-neon px-2 py-1.5 rounded-lg text-white text-xs"
                                            />
                                        </td>
                                        <td className="py-2 px-3">
                                            <input
                                                type="number"
                                                min={0}
                                                max={1440}
                                                step={5}
                                                value={entry.breakMinutes}
                                                onChange={(event) => {
                                                    const raw = Number.parseInt(event.target.value, 10);
                                                    updateEntry(entry.id, {
                                                        breakMinutes: Number.isFinite(raw) ? Math.min(1440, Math.max(0, raw)) : 0,
                                                    });
                                                }}
                                                aria-label={`Break minutes for row ${index + 1}`}
                                                className="input-neon w-20 px-2 py-1.5 rounded-lg text-white text-xs"
                                            />
                                        </td>
                                        <td className="py-2 px-3">
                                            <input
                                                type="checkbox"
                                                checked={entry.billable}
                                                onChange={(event) => updateEntry(entry.id, { billable: event.target.checked })}
                                                aria-label={`Billable toggle for row ${index + 1}`}
                                                className="accent-[var(--neon-cyan)]"
                                            />
                                        </td>
                                        <td className="py-2 px-3">
                                            <input
                                                type="number"
                                                min={0}
                                                max={10000}
                                                step={1}
                                                value={entry.hourlyRate}
                                                onChange={(event) => {
                                                    const raw = Number.parseFloat(event.target.value);
                                                    updateEntry(entry.id, {
                                                        hourlyRate: Number.isFinite(raw) ? Math.min(10000, Math.max(0, raw)) : 0,
                                                    });
                                                }}
                                                aria-label={`Hourly rate for row ${index + 1}`}
                                                className="input-neon w-20 px-2 py-1.5 rounded-lg text-white text-xs"
                                            />
                                        </td>
                                        <td className="py-2 px-3 text-white">
                                            {row ? (
                                                <>
                                                    <div>{row.error ? "—" : `${row.decimalHours} h`}</div>
                                                    {row.crossedMidnight && (
                                                        <div className="text-[10px] text-amber-300">overnight</div>
                                                    )}
                                                    {row.error && <div className="text-[10px] text-[var(--neon-pink)]">{row.error}</div>}
                                                </>
                                            ) : null}
                                        </td>
                                        <td className="py-2 px-3 text-emerald-300">{row ? money(row.amount) : "—"}</td>
                                        <td className="py-2 px-3">
                                            <button
                                                type="button"
                                                onClick={() => removeRow(entry.id)}
                                                disabled={entries.length <= 1}
                                                aria-label={`Remove row ${index + 1}`}
                                                className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-[var(--neon-pink)] disabled:opacity-40"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <div
                aria-live="polite"
                className="result-glow rounded-2xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums"
            >
                <div>
                    <div className="text-[11px] uppercase font-mono text-slate-400">Total logged</div>
                    <div className="font-display text-2xl font-bold text-white">{summary.totalHHMM}</div>
                    <div className="text-[11px] text-slate-500">{summary.totalDecimalHours} decimal hours</div>
                </div>
                <div>
                    <div className="text-[11px] uppercase font-mono text-slate-400">Billable hours</div>
                    <div className="font-display text-2xl font-bold text-[var(--neon-cyan)]">{summary.billableHHMM}</div>
                    <div className="text-[11px] text-slate-500">{summary.billableDecimalHours} decimal hours</div>
                </div>
                <div>
                    <div className="text-[11px] uppercase font-mono text-slate-400">Billable amount</div>
                    <div className="font-display text-2xl font-bold text-emerald-300">{money(summary.billableAmount)}</div>
                    <div className="text-[11px] text-slate-500">{summary.entryCount} rows logged</div>
                </div>
                <div>
                    <div className="text-[11px] uppercase font-mono text-slate-400">Total amount</div>
                    <div className="font-display text-2xl font-bold text-white">{money(summary.totalAmount)}</div>
                    <div className="text-[11px] text-slate-500">billable rows only</div>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={downloadCsv}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-sm hover:shadow-[0_0_15px_rgba(0,255,242,0.4)] transition-all"
                >
                    <Download className="w-4 h-4" />
                    Export timesheet (CSV)
                </button>
                <button
                    type="button"
                    onClick={copySummary}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 text-white font-display font-semibold text-sm hover:border-[var(--neon-cyan)] transition-all"
                >
                    <Copy className="w-4 h-4" />
                    {copyState === "copied" ? "Summary copied" : copyState === "failed" ? "Copy blocked by browser" : "Copy summary text"}
                </button>
            </div>
        </div>
    );
}
