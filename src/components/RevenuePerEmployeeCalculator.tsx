/**
 * [INPUT]: src/lib/revenuePerEmployee 纯计算层；src/lib/numericInput (parseQueryNumber)；src/components/NumericInput 受控输入组件
 * [OUTPUT]: 导出 RevenuePerEmployeeCalculator —— 总营收、营业利润、全职人数、可选兼职 FTE 折算、行业基准对比表、CSV 导出与分享链接
 * [POS]: src/components 的 /calculator/revenue-per-employee 客户端套件，按 slug 懒加载，严守 A01/A02/A08 零豁免门禁
 * [PROTOCOL]: 变更时更新此头部，并同步更新 IndustrySuiteCalculatorClient 映射
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download, RotateCcw } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    DEFAULT_FULL_TIME_HOURS_PER_WEEK,
    MAX_HEADCOUNT,
    MAX_PROFIT,
    MAX_REVENUE,
    MAX_WEEKLY_HOURS,
    REVENUE_PER_EMPLOYEE_CSV_FILENAME,
    buildRevenuePerEmployeeCsv,
    buildRevenuePerEmployeeShareQuery,
    computeRevenuePerEmployee,
    type BenchmarkStatus,
    type RevenuePerEmployeeInput,
} from "@/lib/revenuePerEmployee";

interface Preset {
    label: string;
    values: RevenuePerEmployeeInput;
}

const PRESETS: Preset[] = [
    {
        label: "SaaS",
        values: {
            annualRevenue: 9_500_000,
            operatingProfit: 1_900_000,
            fullTimeCount: 24,
            partTimeCount: 2,
            avgPartTimeHoursPerWeek: 20,
            standardFullTimeHoursPerWeek: 40,
        },
    },
    {
        label: "Tech",
        values: {
            annualRevenue: 25_000_000,
            operatingProfit: 4_500_000,
            fullTimeCount: 48,
            partTimeCount: 4,
            avgPartTimeHoursPerWeek: 20,
            standardFullTimeHoursPerWeek: 40,
        },
    },
    {
        label: "Retail",
        values: {
            annualRevenue: 13_000_000,
            operatingProfit: 780_000,
            fullTimeCount: 38,
            partTimeCount: 24,
            avgPartTimeHoursPerWeek: 20,
            standardFullTimeHoursPerWeek: 40,
        },
    },
    {
        label: "Services",
        values: {
            annualRevenue: 4_200_000,
            operatingProfit: 630_000,
            fullTimeCount: 18,
            partTimeCount: 4,
            avgPartTimeHoursPerWeek: 20,
            standardFullTimeHoursPerWeek: 40,
        },
    },
    {
        label: "Manufacturing",
        values: {
            annualRevenue: 18_600_000,
            operatingProfit: 1_674_000,
            fullTimeCount: 58,
            partTimeCount: 4,
            avgPartTimeHoursPerWeek: 20,
            standardFullTimeHoursPerWeek: 40,
        },
    },
];

const DEFAULT_INPUT: RevenuePerEmployeeInput = PRESETS[0].values;

const STATUS_CLASS: Record<BenchmarkStatus, string> = {
    below: "text-amber-300",
    within: "text-emerald-300",
    above: "text-[var(--neon-cyan)]",
    "n/a": "text-slate-400",
};

const STATUS_LABEL: Record<BenchmarkStatus, string> = {
    below: "Below",
    within: "Within",
    above: "Above",
    "n/a": "N/A",
};

function formatCurrency(value: number): string {
    const sign = value < 0 ? "-" : "";
    return `${sign}$${Math.round(Math.abs(value)).toLocaleString("en-US")}`;
}

export default function RevenuePerEmployeeCalculator() {
    const [annualRevenue, setAnnualRevenue] = useState(DEFAULT_INPUT.annualRevenue);
    const [operatingProfit, setOperatingProfit] = useState(DEFAULT_INPUT.operatingProfit);
    const [fullTimeCount, setFullTimeCount] = useState(DEFAULT_INPUT.fullTimeCount);
    const [partTimeCount, setPartTimeCount] = useState(DEFAULT_INPUT.partTimeCount);
    const [avgPartTimeHours, setAvgPartTimeHours] = useState(DEFAULT_INPUT.avgPartTimeHoursPerWeek);
    const [standardHours, setStandardHours] = useState(DEFAULT_INPUT.standardFullTimeHoursPerWeek);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const rev = parseQueryNumber(params, "rev");
            if (rev !== null && rev >= 0) setAnnualRevenue(Math.min(rev, MAX_REVENUE));
            const profit = parseQueryNumber(params, "profit");
            if (profit !== null) setOperatingProfit(Math.max(-MAX_PROFIT, Math.min(profit, MAX_PROFIT)));
            const ft = parseQueryNumber(params, "ft");
            if (ft !== null && ft >= 0) setFullTimeCount(Math.min(ft, MAX_HEADCOUNT));
            const pt = parseQueryNumber(params, "pt");
            if (pt !== null && pt >= 0) setPartTimeCount(Math.min(pt, MAX_HEADCOUNT));
            const pth = parseQueryNumber(params, "pth");
            if (pth !== null && pth >= 0) setAvgPartTimeHours(Math.min(pth, MAX_WEEKLY_HOURS));
            const std = parseQueryNumber(params, "std");
            if (std !== null && std > 0) setStandardHours(Math.min(std, MAX_WEEKLY_HOURS));
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: RevenuePerEmployeeInput = useMemo(
        () => ({
            annualRevenue,
            operatingProfit,
            fullTimeCount,
            partTimeCount,
            avgPartTimeHoursPerWeek: avgPartTimeHours,
            standardFullTimeHoursPerWeek: standardHours,
        }),
        [annualRevenue, operatingProfit, fullTimeCount, partTimeCount, avgPartTimeHours, standardHours]
    );

    const result = useMemo(() => computeRevenuePerEmployee(input), [input]);

    const applyPreset = useCallback((values: RevenuePerEmployeeInput) => {
        setAnnualRevenue(values.annualRevenue);
        setOperatingProfit(values.operatingProfit);
        setFullTimeCount(values.fullTimeCount);
        setPartTimeCount(values.partTimeCount);
        setAvgPartTimeHours(values.avgPartTimeHoursPerWeek);
        setStandardHours(values.standardFullTimeHoursPerWeek);
    }, []);

    const handleDownloadCsv = useCallback(() => {
        const csv = buildRevenuePerEmployeeCsv(result);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = REVENUE_PER_EMPLOYEE_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [result]);

    async function handleCopyShareLink() {
        const query = buildRevenuePerEmployeeShareQuery(input);
        const url = `${window.location.origin}${window.location.pathname}?${query}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopyState("copied");
        } catch {
            setCopyState("failed");
        }
        window.setTimeout(() => setCopyState("idle"), 2500);
    }

    const profitTone =
        !result.hasValidFte
            ? "text-slate-400"
            : result.profitPerEmployee >= 0
              ? "text-emerald-300"
              : "text-rose-400";

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-400 mr-1">
                        Industry Presets:
                    </span>
                    {PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            type="button"
                            onClick={() => applyPreset(preset.values)}
                            className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)] transition-colors"
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Annual Revenue ($)</span>
                        <NumericInput
                            min={0}
                            max={MAX_REVENUE}
                            emptyFallback={0}
                            value={annualRevenue}
                            onValueChange={setAnnualRevenue}
                            aria-label="Total annual revenue in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Operating Profit ($)</span>
                        <NumericInput
                            min={-MAX_PROFIT}
                            max={MAX_PROFIT}
                            emptyFallback={0}
                            value={operatingProfit}
                            onValueChange={setOperatingProfit}
                            aria-label="Annual operating profit or loss in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Full-Time Staff</span>
                        <NumericInput
                            min={0}
                            max={MAX_HEADCOUNT}
                            emptyFallback={0}
                            value={fullTimeCount}
                            onValueChange={setFullTimeCount}
                            aria-label="Full-time employee count"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Part-Time Staff (opt.)</span>
                        <NumericInput
                            min={0}
                            max={MAX_HEADCOUNT}
                            emptyFallback={0}
                            value={partTimeCount}
                            onValueChange={setPartTimeCount}
                            aria-label="Part-time employee or contractor count"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Part-Time Hrs / Week</span>
                        <NumericInput
                            min={0}
                            max={MAX_WEEKLY_HOURS}
                            emptyFallback={0}
                            value={avgPartTimeHours}
                            onValueChange={setAvgPartTimeHours}
                            aria-label="Average weekly hours per part-time worker"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Full-Time Hrs / Week</span>
                        <NumericInput
                            min={1}
                            max={MAX_WEEKLY_HOURS}
                            emptyFallback={DEFAULT_FULL_TIME_HOURS_PER_WEEK}
                            value={standardHours}
                            onValueChange={setStandardHours}
                            aria-label="Standard full-time hours per week"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={handleDownloadCsv}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                    <button
                        type="button"
                        onClick={handleCopyShareLink}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                        <Copy className="w-4 h-4" />{" "}
                        {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy link"}
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset(DEFAULT_INPUT)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-white/40"
                    >
                        <RotateCcw className="w-4 h-4" /> Reset
                    </button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Revenue / Employee</p>
                    <p className="font-display text-2xl font-bold text-white">
                        {result.hasValidFte ? formatCurrency(result.revenuePerEmployee) : "—"}
                    </p>
                    <p className="text-xs text-[var(--neon-cyan)]">{result.tier}</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Monthly / Employee</p>
                    <p className="font-display text-2xl font-bold text-white">
                        {result.hasValidFte ? formatCurrency(result.monthlyRevenuePerEmployee) : "—"}
                    </p>
                    <p className="text-xs text-slate-400">Annualized ÷ 12</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Profit / Employee</p>
                    <p className={`font-display text-2xl font-bold ${profitTone}`}>
                        {result.hasValidFte ? formatCurrency(result.profitPerEmployee) : "—"}
                    </p>
                    <p className="text-xs text-slate-400">{result.operatingMarginPct.toFixed(1)}% operating margin</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Total FTE</p>
                    <p className="font-display text-2xl font-bold text-white">{result.totalFte.toFixed(2)}</p>
                    <p className="text-xs text-slate-400">
                        {result.fullTimeCount} FT + {result.partTimeFte.toFixed(2)} PT
                    </p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <h2 className="font-display text-xl font-bold text-white">Industry Benchmarks</h2>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Sector</th>
                                <th className="p-3">Range / FTE</th>
                                <th className="p-3">Median Rev</th>
                                <th className="p-3">Median Profit</th>
                                <th className="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {result.benchmarkRows.map((row) => (
                                <tr key={row.sector} className="hover:bg-muted/20">
                                    <td className="p-3 font-semibold text-white">{row.sector}</td>
                                    <td className="p-3 font-mono">
                                        {formatCurrency(row.low)} – {formatCurrency(row.high)}
                                    </td>
                                    <td className="p-3 font-mono">{formatCurrency(row.median)}</td>
                                    <td className="p-3 font-mono">{formatCurrency(row.profitMedian)}</td>
                                    <td className={`p-3 font-mono font-semibold ${STATUS_CLASS[row.status]}`}>
                                        {STATUS_LABEL[row.status]}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
