/**
 * @INPUT: activeInput 与 activeResult（来自 PercentToGoalCalculator 当前实时输入与纯计算输出）
 * @OUTPUT: PercentToGoalComparisonReport —— 方案 A（当前节奏）vs 方案 B（可调追平/延期方案）对比表 + 1 页式可打印目标进度汇报单
 * @POS: src/components 的子组件，被 PercentToGoalCalculator 挂载；严守 <NumericInput /> 零裸 number 输入与 <=800 行预算
 *
 * @SYNC: 一旦本文件逻辑或打印结构发生变更，同步更新 scripts/guard-wave1-04-tests.mjs。
 */
"use client";

import React, { useMemo, useState } from "react";
import { Printer, Scale } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import {
    computePercentToGoal,
    type PercentToGoalInput,
    type PercentToGoalResult,
} from "@/lib/percentToGoal";

interface Props {
    activeInput: PercentToGoalInput;
    activeResult: PercentToGoalResult;
}

function fmt(value: number, digits = 2): string {
    return value.toLocaleString("en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    });
}

function signed(value: number, suffix = "", digits = 2): string {
    const prefix = value > 0 ? "+" : "";
    return `${prefix}${fmt(value, digits)}${suffix}`;
}

export default function PercentToGoalComparisonReport({ activeInput, activeResult }: Props) {
    const [planBLabel, setPlanBLabel] = useState("Scenario B: Catch-up / Adjusted Plan");
    const [targetOffsetPct, setTargetOffsetPct] = useState(0);
    const [extraDays, setExtraDays] = useState(10);
    const [completedBoostPct, setCompletedBoostPct] = useState(15);

    const planBInput: PercentToGoalInput = useMemo(() => {
        const adjustedTarget = Math.max(0, Math.round(activeInput.target * (1 + targetOffsetPct / 100)));
        const adjustedCompleted = Math.max(0, Math.round(activeInput.completed * (1 + completedBoostPct / 100)));
        const adjustedDays = Math.min(3660, Math.max(1, activeInput.totalDays + extraDays));
        return {
            target: adjustedTarget,
            completed: adjustedCompleted,
            totalDays: adjustedDays,
            daysElapsed: activeInput.daysElapsed,
            unit: activeInput.unit,
        };
    }, [activeInput, targetOffsetPct, completedBoostPct, extraDays]);

    const planBResult = useMemo(() => computePercentToGoal(planBInput), [planBInput]);

    const recommendation = useMemo(() => {
        if (activeResult.goalReached) {
            return "Target reached. Lock in quality controls or consider raising next-period scope.";
        }
        if (activeResult.target <= 0) {
            return "Set a positive period target before comparing catch-up plans.";
        }
        if (activeResult.accelerationPct <= 0) {
            return "Current straight-line pace already meets or exceeds the target. Maintain workflow rhythm.";
        }
        if (activeResult.accelerationPct < 15) {
            return "Small lift needed (<15%): clear approval queues and protect daily focus blocks.";
        }
        if (activeResult.accelerationPct < 50) {
            return "Moderate lift (15%–49%): reallocate capacity from lower-priority tasks and audit weekly checkpoints.";
        }
        return "Large lift (>=50%): pure effort rarely closes this gap — evaluate extending the timeline or trimming scope.";
    }, [activeResult]);

    function applyPreset(label: string, targetPct: number, daysAdd: number, boostPct: number) {
        setPlanBLabel(label);
        setTargetOffsetPct(targetPct);
        setExtraDays(daysAdd);
        setCompletedBoostPct(boostPct);
    }

    return (
        <div
            data-comparison-report="percent-to-goal"
            className="card-neon rounded-2xl p-5 md:p-6 space-y-5 print:bg-white print:text-slate-900 print:border print:border-slate-300 print:shadow-none print:break-inside-avoid"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="font-display text-xl font-bold text-white flex items-center gap-2 print:text-slate-900">
                        <Scale className="w-5 h-5 text-[var(--neon-cyan)] print:text-slate-700" />
                        Scenario A vs Scenario B &amp; 1-Page Goal Brief
                    </h2>
                    <p className="text-xs text-slate-400 print:text-slate-600">
                        Compare your current straight-line pace (Plan A) against a timeline, scope, or output adjustment (Plan B).
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        if (typeof window !== "undefined") window.print();
                    }}
                    className="print:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-xs hover:shadow-[0_0_15px_rgba(0,255,242,0.4)] transition-all cursor-pointer"
                >
                    <Printer className="w-4 h-4" /> Print 1-Page Goal Brief
                </button>
            </div>

            <div className="print:hidden flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => applyPreset("Scenario B: +10 Days Extension", 0, 10, 0)}
                    className="px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] cursor-pointer"
                >
                    Extend +10 days
                </button>
                <button
                    type="button"
                    onClick={() => applyPreset("Scenario B: +15% Output Sprint", 0, 0, 15)}
                    className="px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] cursor-pointer"
                >
                    Boost output +15%
                </button>
                <button
                    type="button"
                    onClick={() => applyPreset("Scenario B: Trim Target -15%", -15, 0, 0)}
                    className="px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] cursor-pointer"
                >
                    Trim target -15%
                </button>
            </div>

            <div className="print:hidden grid gap-4 sm:grid-cols-3">
                <label className="block space-y-1.5">
                    <span className="text-xs uppercase font-mono text-slate-400">Plan B target shift (%)</span>
                    <NumericInput
                        min={-90}
                        max={200}
                        step={5}
                        emptyFallback={0}
                        value={targetOffsetPct}
                        onValueChange={setTargetOffsetPct}
                        aria-label="Scenario B target adjustment percent"
                        className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                    />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-xs uppercase font-mono text-slate-400">Plan B extra days</span>
                    <NumericInput
                        min={0}
                        max={365}
                        step={1}
                        emptyFallback={0}
                        value={extraDays}
                        onValueChange={setExtraDays}
                        aria-label="Scenario B extra days in period"
                        className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                    />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-xs uppercase font-mono text-slate-400">Plan B completed lift (%)</span>
                    <NumericInput
                        min={-90}
                        max={300}
                        step={5}
                        emptyFallback={0}
                        value={completedBoostPct}
                        onValueChange={setCompletedBoostPct}
                        aria-label="Scenario B completed output lift percent"
                        className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                    />
                </label>
            </div>

            <div className="hidden print:block text-xs text-slate-700 border-b border-slate-300 pb-2">
                <strong>ProductivityCalculator.work — Goal Pacing Status Brief</strong> · Unit:{" "}
                {activeInput.unit || "units"} · Period day {activeResult.daysElapsed} of {activeResult.totalDays}
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 print:border-slate-300">
                <table className="w-full text-xs md:text-sm text-left font-mono tabular-nums">
                    <caption className="sr-only">
                        Side-by-side comparison of Scenario A current pace versus Scenario B adjusted goal plan.
                    </caption>
                    <thead className="bg-slate-900/90 text-slate-300 uppercase text-[11px] border-b border-white/10 print:bg-slate-100 print:text-slate-800 print:border-slate-300">
                        <tr>
                            <th className="p-3">Metric</th>
                            <th className="p-3">Plan A: Current Pace</th>
                            <th className="p-3">{planBLabel}</th>
                            <th className="p-3">Delta (B − A)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-slate-200 print:text-slate-900 print:divide-slate-200">
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Target ({activeInput.unit || "units"})</td>
                            <td className="p-3">{fmt(activeResult.target, 0)}</td>
                            <td className="p-3">{fmt(planBResult.target, 0)}</td>
                            <td className="p-3">{signed(planBResult.target - activeResult.target, "", 0)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Completed / Days</td>
                            <td className="p-3">{fmt(activeResult.completed, 0)} ({activeResult.daysElapsed}/{activeResult.totalDays}d)</td>
                            <td className="p-3">{fmt(planBResult.completed, 0)} ({planBResult.daysElapsed}/{planBResult.totalDays}d)</td>
                            <td className="p-3">{signed(planBResult.totalDays - activeResult.totalDays, "d", 0)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Attainment %</td>
                            <td className="p-3">{fmt(activeResult.attainmentPct, 1)}%</td>
                            <td className="p-3 text-[var(--neon-cyan)] print:text-slate-900">{fmt(planBResult.attainmentPct, 1)}%</td>
                            <td className="p-3">{signed(planBResult.attainmentPct - activeResult.attainmentPct, " pts", 1)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Remaining gap</td>
                            <td className="p-3">{fmt(activeResult.remainingGap, 0)}</td>
                            <td className="p-3">{fmt(planBResult.remainingGap, 0)}</td>
                            <td className="p-3">{signed(planBResult.remainingGap - activeResult.remainingGap, "", 0)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Required daily rate</td>
                            <td className="p-3">{fmt(activeResult.requiredDailyRate, 2)}/d</td>
                            <td className="p-3 text-emerald-300 print:text-slate-900">{fmt(planBResult.requiredDailyRate, 2)}/d</td>
                            <td className="p-3">{signed(planBResult.requiredDailyRate - activeResult.requiredDailyRate, "/d", 2)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Projected attainment</td>
                            <td className="p-3">{fmt(activeResult.projectedAttainmentPct, 1)}%</td>
                            <td className="p-3 text-emerald-300 print:text-slate-900">{fmt(planBResult.projectedAttainmentPct, 1)}%</td>
                            <td className="p-3">{signed(planBResult.projectedAttainmentPct - activeResult.projectedAttainmentPct, " pts", 1)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Pace status</td>
                            <td className="p-3">{activeResult.statusLabel}</td>
                            <td className="p-3">{planBResult.statusLabel}</td>
                            <td className="p-3 text-slate-400 print:text-slate-600">—</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4 text-xs text-slate-300 space-y-1 print:bg-slate-50 print:text-slate-800 print:border-slate-300">
                <div className="font-mono uppercase tracking-wider text-[var(--neon-cyan)] print:text-slate-900">
                    Brief Summary &amp; Next Action
                </div>
                <p>{recommendation}</p>
                <p className="text-[11px] text-slate-400 print:text-slate-600">
                    Generated client-side by ProductivityCalculator.work/calculator/percent-to-goal. Linear pacing assumes constant output per calendar day.
                </p>
            </div>
        </div>
    );
}
