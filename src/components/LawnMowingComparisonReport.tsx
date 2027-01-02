/**
 * @INPUT: activeInput 与 activeResult（来自 LawnMowingCostCalculator 当前实时输入与纯计算输出）
 * @OUTPUT: LawnMowingComparisonReport —— 方案 A（当前报价）vs 方案 B（单次/双周/每周对照合同）对比表 + 1 页式可打印承包商报价单
 * @POS: src/components 的子组件，被 LawnMowingCostCalculator 挂载；严守 0 裸 number 输入与 <=800 行预算
 *
 * @SYNC: 一旦本文件逻辑或打印结构发生变更，同步更新 scripts/guard-wave1-04-tests.mjs。
 */
"use client";

import React, { useMemo, useState } from "react";
import { Printer, Scale } from "lucide-react";
import {
    MOWING_FREQUENCIES,
    computeLawnMowingCost,
    type LawnMowingInput,
    type LawnMowingResult,
    type MowingFrequencyId,
} from "@/lib/lawnMowingCost";

interface Props {
    activeInput: LawnMowingInput;
    activeResult: LawnMowingResult;
}

function money(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function signedMoney(value: number): string {
    const prefix = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${prefix}${money(Math.abs(value))}`;
}

function signedPts(value: number): string {
    const prefix = value > 0 ? "+" : "";
    return `${prefix}${value.toFixed(1)} pts`;
}

export default function LawnMowingComparisonReport({ activeInput, activeResult }: Props) {
    const [compareFreq, setCompareFreq] = useState<MowingFrequencyId>(
        activeInput.frequency === "single" ? "weekly" : "single"
    );

    const planBResult = useMemo(
        () => computeLawnMowingCost({ ...activeInput, frequency: compareFreq }),
        [activeInput, compareFreq]
    );

    const unitLabel = `${activeResult.areaSqFt.toLocaleString("en-US")} sq ft (${activeResult.areaAcres.toFixed(3)} acres)`;

    return (
        <div
            data-comparison-report="lawn-mowing-cost"
            className="card-neon rounded-2xl p-5 md:p-6 space-y-5 print:bg-white print:text-slate-900 print:border print:border-slate-300 print:shadow-none print:break-inside-avoid"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="font-display text-xl font-bold text-white flex items-center gap-2 print:text-slate-900">
                        <Scale className="w-5 h-5 text-[var(--neon-cyan)] print:text-slate-700" />
                        One-Time vs Recurring Quote Comparison &amp; 1-Page Sheet
                    </h2>
                    <p className="text-xs text-slate-400 print:text-slate-600">
                        Compare your active contract (Plan A) against another visit cadence (Plan B) using identical crew, difficulty, and add-on costs.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        if (typeof window !== "undefined") window.print();
                    }}
                    className="print:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-xs hover:shadow-[0_0_15px_rgba(0,255,242,0.4)] transition-all cursor-pointer"
                >
                    <Printer className="w-4 h-4" /> Print 1-Page Quote Sheet
                </button>
            </div>

            <div className="print:hidden flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase font-mono text-slate-400 mr-1">Compare against Plan B:</span>
                {MOWING_FREQUENCIES.map((freq) => (
                    <button
                        key={freq.id}
                        type="button"
                        onClick={() => setCompareFreq(freq.id)}
                        aria-pressed={compareFreq === freq.id}
                        className={`px-3 py-1.5 rounded-lg font-mono text-xs transition-all cursor-pointer ${
                            compareFreq === freq.id
                                ? "bg-[var(--neon-cyan)] text-black font-bold"
                                : "border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)]"
                        }`}
                    >
                        {freq.label} ({freq.discountPct}% off)
                    </button>
                ))}
            </div>

            <div className="hidden print:block text-xs text-slate-700 border-b border-slate-300 pb-2">
                <strong>ProductivityCalculator.work — Lawn Mowing Estimate Sheet</strong> · Property: {unitLabel} ·
                Difficulty ×{activeResult.difficultyMultiplier.toFixed(3)} · Effective rate{" "}
                {Math.round(activeResult.effectiveSqFtPerHour).toLocaleString("en-US")} sq ft/hr
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 print:border-slate-300">
                <table className="w-full text-xs md:text-sm text-left font-mono tabular-nums">
                    <caption className="sr-only">
                        Side-by-side lawn mowing quote comparison between Plan A active frequency and Plan B selected frequency.
                    </caption>
                    <thead className="bg-slate-900/90 text-slate-300 uppercase text-[11px] border-b border-white/10 print:bg-slate-100 print:text-slate-800 print:border-slate-300">
                        <tr>
                            <th className="p-3">Quote metric</th>
                            <th className="p-3">Plan A: {activeResult.frequency.label}</th>
                            <th className="p-3">Plan B: {planBResult.frequency.label}</th>
                            <th className="p-3">Delta (B − A)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-slate-200 print:text-slate-900 print:divide-slate-200">
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Frequency discount</td>
                            <td className="p-3">{activeResult.discountPct}%</td>
                            <td className="p-3">{planBResult.discountPct}%</td>
                            <td className="p-3">{signedPts(planBResult.discountPct - activeResult.discountPct)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Per-visit mid quote</td>
                            <td className="p-3 text-emerald-300 print:text-slate-900">{money(activeResult.quoteMid)}</td>
                            <td className="p-3 text-[var(--neon-cyan)] print:text-slate-900">{money(planBResult.quoteMid)}</td>
                            <td className="p-3">{signedMoney(planBResult.quoteMid - activeResult.quoteMid)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Quote band (low–high)</td>
                            <td className="p-3">{money(activeResult.quoteLow)} – {money(activeResult.quoteHigh)}</td>
                            <td className="p-3">{money(planBResult.quoteLow)} – {money(planBResult.quoteHigh)}</td>
                            <td className="p-3 text-slate-400 print:text-slate-600">—</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Job time / total cost</td>
                            <td className="p-3">{activeResult.jobHours.toFixed(2)}h / {money(activeResult.totalCost)}</td>
                            <td className="p-3">{planBResult.jobHours.toFixed(2)}h / {money(planBResult.totalCost)}</td>
                            <td className="p-3">$0.00</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Net profit / margin</td>
                            <td className="p-3">{money(activeResult.perVisitProfit)} ({activeResult.perVisitMarginPct.toFixed(1)}%)</td>
                            <td className="p-3">{money(planBResult.perVisitProfit)} ({planBResult.perVisitMarginPct.toFixed(1)}%)</td>
                            <td className="p-3">{signedPts(planBResult.perVisitMarginPct - activeResult.perVisitMarginPct)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Season visits / revenue</td>
                            <td className="p-3">{activeResult.visitsPerSeason}× / {money(activeResult.seasonRevenue)}</td>
                            <td className="p-3">{planBResult.visitsPerSeason}× / {money(planBResult.seasonRevenue)}</td>
                            <td className="p-3">{signedMoney(planBResult.seasonRevenue - activeResult.seasonRevenue)}</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-semibold text-white print:text-slate-900">Season net profit</td>
                            <td className="p-3 text-emerald-300 print:text-slate-900">{money(activeResult.seasonProfit)}</td>
                            <td className="p-3 text-[var(--neon-cyan)] print:text-slate-900">{money(planBResult.seasonProfit)}</td>
                            <td className="p-3">{signedMoney(planBResult.seasonProfit - activeResult.seasonProfit)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4 text-xs text-slate-300 space-y-1 print:bg-slate-50 print:text-slate-800 print:border-slate-300">
                <div className="font-mono uppercase tracking-wider text-[var(--neon-cyan)] print:text-slate-900">
                    Contractor Quote Notes
                </div>
                <p>
                    Property: <strong className="text-white print:text-slate-900">{unitLabel}</strong> · Unit rate:{" "}
                    <span className="font-mono">{money(activeResult.pricePer1000SqFt)}/1,000 sq ft</span> ({money(activeResult.pricePerAcre)}/acre) · Add-ons:{" "}
                    <span className="font-mono">{activeResult.addOnIds.length > 0 ? activeResult.addOnIds.join(", ") : "none"}</span>.
                </p>
                <p className="text-[11px] text-slate-400 print:text-slate-600">
                    Estimate only — excludes local sales tax, gate access delays, excessive debris cleanup, permits, and on-site walk-through adjustments. Generated client-side by ProductivityCalculator.work/calculator/lawn-mowing-cost.
                </p>
            </div>
        </div>
    );
}
