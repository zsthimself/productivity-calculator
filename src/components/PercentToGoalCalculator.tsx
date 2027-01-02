/**
 * @INPUT: src/lib/percentToGoal 纯计算模块（达成率 / 剩余缺口 / 期望进度 / 期末预测 / 追平节奏 / 多目标批量 / CSV / 分享参数）；src/lib/numericInput（parseQueryNumber）；src/components/NumericInput 受控数字输入组件
 * @OUTPUT: PercentToGoalCalculator —— 目标与进度输入区 + 达成率 / 缺口 / 预测达成 / 每日加速四卡 + 进度对照条 + 多目标批量进度表 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/percent-to-goal 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download, Plus, Target, Trash2 } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import PercentToGoalComparisonReport from "@/components/PercentToGoalComparisonReport";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    PERCENT_TO_GOAL_CSV_FILENAME,
    buildGoalBatchCsv,
    buildShareQuery,
    computeGoalBatch,
    computePercentToGoal,
    type GoalBatchItem,
    type PercentToGoalInput,
} from "@/lib/percentToGoal";

function num(value: number, digits = 2): string {
    return value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function pct(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

const DEFAULT_GOALS: GoalBatchItem[] = [
    { name: "Q4 Revenue ($)", target: 250000, completed: 112500, totalDays: 91, daysElapsed: 41 },
    { name: "New Signups", target: 1200, completed: 410, totalDays: 30, daysElapsed: 12 },
    { name: "Support Tickets Closed", target: 900, completed: 690, totalDays: 30, daysElapsed: 18 },
];

export default function PercentToGoalCalculator() {
    const [target, setTarget] = useState(100000);
    const [completed, setCompleted] = useState(42000);
    const [totalDays, setTotalDays] = useState(30);
    const [daysElapsed, setDaysElapsed] = useState(12);
    const [unit, setUnit] = useState("units");
    const [goals, setGoals] = useState<GoalBatchItem[]>(DEFAULT_GOALS);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const t = parseQueryNumber(params, "target");
            if (t !== null && t >= 0) setTarget(t);
            const c = parseQueryNumber(params, "completed");
            if (c !== null && c >= 0) setCompleted(c);
            const d = parseQueryNumber(params, "days");
            if (d !== null && d > 0) setTotalDays(d);
            const e = parseQueryNumber(params, "elapsed");
            if (e !== null && e >= 0) setDaysElapsed(e);
            const u = params.get("unit");
            if (u && u.trim()) setUnit(u.trim().slice(0, 24));
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: PercentToGoalInput = useMemo(
        () => ({ target, completed, totalDays, daysElapsed, unit }),
        [target, completed, totalDays, daysElapsed, unit]
    );
    const result = useMemo(() => computePercentToGoal(input), [input]);
    const batchRows = useMemo(() => computeGoalBatch(goals), [goals]);

    const download = useCallback((filename: string, content: string) => {
        const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, []);

    async function copyShareLink() {
        const query = buildShareQuery(input);
        const url = `${window.location.origin}${window.location.pathname}?${query}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopyState("copied");
        } catch {
            setCopyState("failed");
        }
        window.setTimeout(() => setCopyState("idle"), 2500);
    }

    function updateGoal(index: number, patch: Partial<GoalBatchItem>) {
        setGoals((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
    }

    const statusTone =
        result.status === "reached" || result.status === "ahead"
            ? "text-emerald-300 border-emerald-400/50"
            : result.status === "on-track"
              ? "text-[var(--neon-cyan)] border-[var(--neon-cyan)]/50"
              : "text-rose-300 border-rose-400/50";

    const barWidth = Math.min(100, Math.max(0, result.attainmentPct));
    const expectedWidth = Math.min(100, Math.max(0, result.expectedProgressPct));

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Target value</span>
                        <NumericInput
                            min={0}
                            step={1}
                            emptyFallback={0}
                            value={target}
                            onValueChange={setTarget}
                            aria-label="Target value for the period"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Completed so far</span>
                        <NumericInput
                            min={0}
                            step={1}
                            emptyFallback={0}
                            value={completed}
                            onValueChange={setCompleted}
                            aria-label="Value completed so far"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Days in period</span>
                        <NumericInput
                            min={1}
                            max={3660}
                            step={1}
                            emptyFallback={1}
                            value={totalDays}
                            onValueChange={setTotalDays}
                            aria-label="Total days in the goal period"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Days elapsed</span>
                        <NumericInput
                            min={0}
                            max={3660}
                            step={1}
                            emptyFallback={0}
                            value={daysElapsed}
                            onValueChange={setDaysElapsed}
                            aria-label="Days elapsed in the goal period"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Unit label</span>
                        <input
                            type="text"
                            maxLength={24}
                            value={unit}
                            onChange={(event) => setUnit(event.target.value.slice(0, 24))}
                            aria-label="Unit label for the goal"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <div className="flex items-end gap-2">
                        <button
                            type="button"
                            onClick={() => download(PERCENT_TO_GOAL_CSV_FILENAME, buildGoalBatchCsv(batchRows))}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Download className="w-4 h-4" /> Export multi-goal CSV
                        </button>
                        <button
                            type="button"
                            onClick={copyShareLink}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Copy className="w-4 h-4" /> {copyState === "copied" ? "Copied" : "Copy share link"}
                        </button>
                    </div>
                </div>
                <p className="text-xs text-slate-400">
                    Enter a target, what you have completed, and how far into the period you are. Percent to goal is
                    computed against expected pace (days elapsed ÷ days in period) so you can see the gap and the daily
                    rate required to close it.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Percent to goal</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{pct(result.attainmentPct)}</p>
                    <p className="text-xs text-slate-400">{num(result.completed, 0)} of {num(result.target, 0)}</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Remaining gap</p>
                    <p className="font-display text-2xl font-bold text-white">{num(result.remainingGap, 0)}</p>
                    <p className="text-xs text-slate-400">{result.remainingDays} days left</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Projected attainment</p>
                    <p className="font-display text-2xl font-bold text-white">{pct(result.projectedAttainmentPct)}</p>
                    <p className="text-xs text-slate-400">projected end value {num(result.projectedEndValue, 0)}</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Required daily rate</p>
                    <p className="font-display text-2xl font-bold text-white">{num(result.requiredDailyRate)}</p>
                    <p className="text-xs text-slate-400">
                        current {num(result.currentDailyRate)} / day · {result.dailyAcceleration >= 0 ? "+" : ""}
                        {num(result.dailyAcceleration)} lift
                    </p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Pace check: actual vs expected progress</h2>
                    <span className={`px-3 py-1 rounded-full border text-xs font-mono ${statusTone}`}>
                        {result.statusLabel}
                    </span>
                </div>
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Actual progress</span>
                        <span>{pct(result.attainmentPct)}</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-emerald-400" style={{ width: `${barWidth}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Expected progress (day {result.daysElapsed} of {result.totalDays})</span>
                        <span>{pct(result.expectedProgressPct)}</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-[var(--neon-cyan)]" style={{ width: `${expectedWidth}%` }} />
                    </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Pace delta</p>
                        <p className="font-mono text-lg text-white">
                            {result.paceDeltaPct >= 0 ? "+" : ""}
                            {num(result.paceDeltaPct)} pts
                        </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Acceleration needed</p>
                        <p className="font-mono text-lg text-white">
                            {result.dailyAcceleration >= 0 ? "+" : ""}
                            {num(result.accelerationPct)}%
                        </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Current daily average</p>
                        <p className="font-mono text-lg text-white">{num(result.currentDailyRate)} / day</p>
                    </div>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                        <Target className="w-5 h-5 text-[var(--neon-cyan)]" /> Multi-goal progress table
                    </h2>
                    <button
                        type="button"
                        onClick={() =>
                            setGoals((rows) => [
                                ...rows,
                                { name: `Goal ${rows.length + 1}`, target: 1000, completed: 0, totalDays: 30, daysElapsed: 1 },
                            ])
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                        <Plus className="w-3.5 h-3.5" /> Add goal
                    </button>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-2">Goal</th>
                                <th className="p-2">Target</th>
                                <th className="p-2">Completed</th>
                                <th className="p-2">Days</th>
                                <th className="p-2">Elapsed</th>
                                <th className="p-2">Attainment</th>
                                <th className="p-2">Gap</th>
                                <th className="p-2">Projected</th>
                                <th className="p-2">Status</th>
                                <th className="p-2" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {batchRows.map((row, index) => (
                                <tr key={index} className="hover:bg-muted/20">
                                    <td className="p-2">
                                        <input
                                            type="text"
                                            value={goals[index].name}
                                            onChange={(event) => updateGoal(index, { name: event.target.value.slice(0, 80) })}
                                            aria-label={`Goal ${index + 1} name`}
                                            className="w-36 px-2 py-1 rounded-lg bg-background border border-border text-xs text-white"
                                        />
                                    </td>
                                    <td className="p-2">
                                        <NumericInput
                                            min={0}
                                            emptyFallback={0}
                                            value={goals[index].target}
                                            onValueChange={(val) => updateGoal(index, { target: val })}
                                            aria-label={`Goal ${index + 1} target`}
                                            className="w-24 px-2 py-1 rounded-lg bg-background border border-border text-xs text-white font-mono"
                                        />
                                    </td>
                                    <td className="p-2">
                                        <NumericInput
                                            min={0}
                                            emptyFallback={0}
                                            value={goals[index].completed}
                                            onValueChange={(val) => updateGoal(index, { completed: val })}
                                            aria-label={`Goal ${index + 1} completed`}
                                            className="w-24 px-2 py-1 rounded-lg bg-background border border-border text-xs text-white font-mono"
                                        />
                                    </td>
                                    <td className="p-2">
                                        <NumericInput
                                            min={1}
                                            emptyFallback={1}
                                            value={goals[index].totalDays}
                                            onValueChange={(val) => updateGoal(index, { totalDays: val })}
                                            aria-label={`Goal ${index + 1} total days`}
                                            className="w-16 px-2 py-1 rounded-lg bg-background border border-border text-xs text-white font-mono"
                                        />
                                    </td>
                                    <td className="p-2">
                                        <NumericInput
                                            min={0}
                                            emptyFallback={0}
                                            value={goals[index].daysElapsed}
                                            onValueChange={(val) => updateGoal(index, { daysElapsed: val })}
                                            aria-label={`Goal ${index + 1} days elapsed`}
                                            className="w-16 px-2 py-1 rounded-lg bg-background border border-border text-xs text-white font-mono"
                                        />
                                    </td>
                                    <td className="p-2 font-mono text-emerald-300">{pct(row.attainmentPct)}</td>
                                    <td className="p-2 font-mono">{num(row.remainingGap, 0)}</td>
                                    <td className="p-2 font-mono">{pct(row.projectedAttainmentPct)}</td>
                                    <td className="p-2 font-mono">{row.statusLabel}</td>
                                    <td className="p-2">
                                        <button
                                            type="button"
                                            onClick={() => setGoals((rows) => rows.filter((_, i) => i !== index))}
                                            aria-label={`Remove goal ${index + 1}`}
                                            className="text-slate-500 hover:text-rose-400"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Every row recalculates on edit. Export the table to CSV to share a weekly goal review, and copy the
                    share link to reopen this exact target, completed value and timeline.
                </p>
            </div>

            <PercentToGoalComparisonReport activeInput={input} activeResult={result} />
        </div>
    );
}
