/**
 * @INPUT: src/lib/employeeUtilization 纯计算模块（团队利用率 / 总生产利用率 / 目标缺口 / 未利用产能美元机会成本 / 行业基准表 / CSV / 分享参数）；src/lib/numericInput（parseQueryNumber）
 * @OUTPUT: EmployeeUtilizationCalculator —— 团队人数 / 每周工时 / 带薪休假 / 可计费工时 / 内部工时 / 目标利用率 / 计费时薪输入区
 *         + 利用率 / 总生产利用率 / 工时缺口 / 未利用产能四卡 + 机会成本拆解 + 行业基准表 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/employee-utilization 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    DEFAULT_TARGET_UTILIZATION_PCT,
    EMPLOYEE_UTILIZATION_CSV_FILENAME,
    TARGET_UTILIZATION_BAND,
    buildEmployeeUtilizationCsv,
    buildShareQuery,
    computeEmployeeUtilization,
    type EmployeeUtilizationInput,
} from "@/lib/employeeUtilization";

function money(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function num(value: number, digits = 0): string {
    return value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function pct(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

const STATUS_STYLES: Record<string, string> = {
    below: "text-amber-300",
    within: "text-emerald-300",
    above: "text-[var(--neon-cyan)]",
};

export default function EmployeeUtilizationCalculator() {
    const [teamSize, setTeamSize] = useState(10);
    const [weeklyHours, setWeeklyHours] = useState(40);
    const [ptoWeeks, setPtoWeeks] = useState(5);
    const [billablePerWeek, setBillablePerWeek] = useState(25);
    const [internalPerWeek, setInternalPerWeek] = useState(10);
    const [targetPct, setTargetPct] = useState(DEFAULT_TARGET_UTILIZATION_PCT);
    const [avgRate, setAvgRate] = useState(150);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const team = parseQueryNumber(params, "team");
            if (team !== null && team >= 0) setTeamSize(Math.min(team, 10000));
            const hours = parseQueryNumber(params, "hours");
            if (hours !== null && hours >= 0) setWeeklyHours(Math.min(hours, 80));
            const pto = parseQueryNumber(params, "pto");
            if (pto !== null && pto >= 0) setPtoWeeks(Math.min(pto, 52));
            const billable = parseQueryNumber(params, "billable");
            if (billable !== null && billable >= 0) setBillablePerWeek(Math.min(billable, 80));
            const internal = parseQueryNumber(params, "internal");
            if (internal !== null && internal >= 0) setInternalPerWeek(Math.min(internal, 80));
            const target = parseQueryNumber(params, "target");
            if (target !== null && target >= 0) setTargetPct(Math.min(target, 100));
            const rate = parseQueryNumber(params, "rate");
            if (rate !== null && rate >= 0) setAvgRate(rate);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: EmployeeUtilizationInput = useMemo(
        () => ({
            teamSize,
            weeklyHoursPerPerson: weeklyHours,
            ptoHolidayWeeks: ptoWeeks,
            billableHoursPerWeek: billablePerWeek,
            internalHoursPerWeek: internalPerWeek,
            targetUtilizationPct: targetPct,
            avgBillableRate: avgRate,
        }),
        [teamSize, weeklyHours, ptoWeeks, billablePerWeek, internalPerWeek, targetPct, avgRate]
    );
    const result = useMemo(() => computeEmployeeUtilization(input), [input]);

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

    function updateNumber(setter: (value: number) => void, max: number) {
        return (event: React.ChangeEvent<HTMLInputElement>) => {
            const raw = Number.parseFloat(event.target.value);
            setter(Number.isFinite(raw) && raw > 0 ? Math.min(raw, max) : 0);
        };
    }

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Team size (FTE)</span>
                        <input
                            type="number"
                            min={0}
                            max={10000}
                            step={1}
                            value={teamSize}
                            onChange={updateNumber(setTeamSize, 10000)}
                            aria-label="Team size in full-time equivalents"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Weekly hours per person</span>
                        <input
                            type="number"
                            min={0}
                            max={80}
                            step={1}
                            value={weeklyHours}
                            onChange={updateNumber(setWeeklyHours, 80)}
                            aria-label="Scheduled hours per person per week"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">PTO + holiday weeks / year</span>
                        <input
                            type="number"
                            min={0}
                            max={52}
                            step={0.5}
                            value={ptoWeeks}
                            onChange={updateNumber(setPtoWeeks, 52)}
                            aria-label="Paid leave and holiday weeks per year"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Target utilization (%)</span>
                        <input
                            type="number"
                            min={0}
                            max={100}
                            step={1}
                            value={targetPct}
                            onChange={updateNumber(setTargetPct, 100)}
                            aria-label="Target billable utilization percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Billable hours / week / person</span>
                        <input
                            type="number"
                            min={0}
                            max={80}
                            step={0.5}
                            value={billablePerWeek}
                            onChange={updateNumber(setBillablePerWeek, 80)}
                            aria-label="Billable hours per person per week"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Internal hours / week / person</span>
                        <input
                            type="number"
                            min={0}
                            max={80}
                            step={0.5}
                            value={internalPerWeek}
                            onChange={updateNumber(setInternalPerWeek, 80)}
                            aria-label="Internal project hours per person per week"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Average billable rate (USD/hr)</span>
                        <input
                            type="number"
                            min={0}
                            step={5}
                            value={avgRate}
                            onChange={updateNumber(setAvgRate, 10000)}
                            aria-label="Average billable hourly rate in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => download(EMPLOYEE_UTILIZATION_CSV_FILENAME, buildEmployeeUtilizationCsv(result))}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                    <button
                        type="button"
                        onClick={copyShareLink}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                        <Copy className="w-4 h-4" /> {copyState === "copied" ? "Copied" : "Copy share link"}
                    </button>
                </div>
                <p className="text-xs text-slate-400">
                    Available hours = weekly hours × (52 − PTO and holiday weeks). Billable utilization = billable hours ÷
                    available hours; total productive utilization adds internal project hours and is capped at 100%. The
                    common target band is {TARGET_UTILIZATION_BAND.lowPct}%–{TARGET_UTILIZATION_BAND.highPct}%.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Billable utilization</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{pct(result.billableUtilizationPct)}</p>
                    <p className="text-xs text-slate-400">
                        {num(result.billableHoursPerPerson)} of {num(result.availableHoursPerPerson)} h / person / yr
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Total productive utilization</p>
                    <p className="font-display text-2xl font-bold text-white">{pct(result.totalProductiveUtilizationPct)}</p>
                    <p className="text-xs text-slate-400">Billable + internal project hours</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Hours gap to target</p>
                    <p className="font-display text-2xl font-bold text-white">{num(result.targetGapHours)} h</p>
                    <p className="text-xs text-slate-400">
                        Target {pct(result.targetUtilizationPct)} · {result.statusLabel}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Unused capacity cost / yr</p>
                    <p className="font-display text-2xl font-bold text-white">{money(result.unusedCapacityAnnualUsd)}</p>
                    <p className="text-xs text-slate-400">{money(result.unusedCapacityMonthlyUsd)} per month</p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <h2 className="font-display text-xl font-bold text-white">Capacity and opportunity cost breakdown</h2>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Metric</th>
                                <th className="p-3">Hours / year</th>
                                <th className="p-3">Annual USD</th>
                                <th className="p-3">Monthly USD</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Team billable capacity (actual)</td>
                                <td className="p-3 font-mono">{num(result.teamBillableHours)}</td>
                                <td className="p-3 font-mono">{money(result.teamBillableRevenueAnnual)}</td>
                                <td className="p-3 font-mono">{money(result.teamBillableRevenueMonthly)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Target billable hours</td>
                                <td className="p-3 font-mono">{num(result.teamTargetBillableHours)}</td>
                                <td className="p-3 font-mono">{money(result.teamTargetBillableHours * result.avgBillableRate)}</td>
                                <td className="p-3 font-mono">{money((result.teamTargetBillableHours * result.avgBillableRate) / 12)}</td>
                            </tr>
                            <tr className="bg-amber-400/5 hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Gap to target utilization</td>
                                <td className="p-3 font-mono">{num(result.targetGapHours)}</td>
                                <td className="p-3 font-mono">{money(result.targetGapAnnualUsd)}</td>
                                <td className="p-3 font-mono">{money(result.targetGapMonthlyUsd)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Unused capacity (all non-billable)</td>
                                <td className="p-3 font-mono">{num(result.unusedCapacityHours)}</td>
                                <td className="p-3 font-mono">{money(result.unusedCapacityAnnualUsd)}</td>
                                <td className="p-3 font-mono">{money(result.unusedCapacityMonthlyUsd)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Idle capacity (after internal work)</td>
                                <td className="p-3 font-mono">{num(result.idleCapacityHours)}</td>
                                <td className="p-3 font-mono">{money(result.idleCapacityAnnualUsd)}</td>
                                <td className="p-3 font-mono">{money(result.idleCapacityMonthlyUsd)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Team available hours: {num(result.teamAvailableHours)} per year across {num(result.teamSize)} FTE
                    ({(result.weeksWorkedPerYear).toFixed(1)} worked weeks per person). Idle capacity excludes internal
                    project hours, so a gap between unused capacity and idle capacity means non-billable work is planned,
                    not lost.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Industry utilization benchmarks</h2>
                    <span className="text-xs font-mono text-slate-400">Your utilization: {pct(result.billableUtilizationPct)}</span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Industry</th>
                                <th className="p-3">Typical target band</th>
                                <th className="p-3">Midpoint</th>
                                <th className="p-3">Your position</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {result.benchmarkRows.map((row) => (
                                <tr key={row.industry} className="hover:bg-muted/20">
                                    <td className="p-3 font-semibold text-white">{row.industry}</td>
                                    <td className="p-3 font-mono">
                                        {row.lowPct}% – {row.highPct}%
                                    </td>
                                    <td className="p-3 font-mono">{row.midPct}%</td>
                                    <td className={`p-3 font-mono ${STATUS_STYLES[row.status]}`}>{row.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Benchmark bands are planning ranges for 2026 North American professional services teams. Being above a
                    band is not automatically good: sustained utilization over 85% usually means no room for training,
                    sales or admin.
                </p>
            </div>
        </div>
    );
}
