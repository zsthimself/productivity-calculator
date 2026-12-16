/**
 * @INPUT: src/lib/billableHours 纯计算模块（利用率 / 变现率 / 有效时薪 / 6 分钟与 15 分钟增量取整对比 / 年化营收 / CSV / 分享参数）
 * @OUTPUT: BillableHoursCalculator —— 总工时 / 可计费工时 / 开票工时 / 费率 / 增量规则输入区 + 利用率 / 变现率 / 有效时薪 / 年化营收四卡 + 增量取整对比表 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/billable-hours 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import {
    BILLABLE_HOURS_CSV_FILENAME,
    BILLING_INCREMENTS,
    DEFAULT_WEEKS_PER_YEAR,
    buildBillableHoursCsv,
    buildShareQuery,
    computeBillableHours,
    type BillableHoursInput,
    type BillingIncrementId,
} from "@/lib/billableHours";

function money(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function money2(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function pct(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

export default function BillableHoursCalculator() {
    const [totalHours, setTotalHours] = useState(40);
    const [billableHours, setBillableHours] = useState(30);
    const [invoicedHours, setInvoicedHours] = useState(27.05);
    const [hourlyRate, setHourlyRate] = useState(150);
    const [increment, setIncrement] = useState<BillingIncrementId>("6min");
    const [weeksPerYear, setWeeksPerYear] = useState(DEFAULT_WEEKS_PER_YEAR);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const total = Number(params.get("total"));
            if (Number.isFinite(total) && total > 0) setTotalHours(Math.min(total, 168));
            const billable = Number(params.get("billable"));
            if (Number.isFinite(billable) && billable >= 0) setBillableHours(billable);
            const invoiced = Number(params.get("invoiced"));
            if (Number.isFinite(invoiced) && invoiced >= 0) setInvoicedHours(invoiced);
            const rate = Number(params.get("rate"));
            if (Number.isFinite(rate) && rate >= 0) setHourlyRate(rate);
            const inc = params.get("inc");
            if (inc === "none" || inc === "6min" || inc === "15min") setIncrement(inc);
            const weeks = Number(params.get("weeks"));
            if (Number.isFinite(weeks) && weeks >= 1 && weeks <= 52) setWeeksPerYear(weeks);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: BillableHoursInput = useMemo(
        () => ({ totalHours, billableHours, invoicedHours, hourlyRate, increment, weeksPerYear }),
        [totalHours, billableHours, invoicedHours, hourlyRate, increment, weeksPerYear]
    );
    const result = useMemo(() => computeBillableHours(input), [input]);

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

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Total hours worked</span>
                        <input
                            type="number"
                            min={0}
                            max={168}
                            step={0.5}
                            value={totalHours}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setTotalHours(Number.isFinite(raw) && raw > 0 ? Math.min(raw, 168) : 0);
                            }}
                            aria-label="Total hours worked in the period"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Billable hours</span>
                        <input
                            type="number"
                            min={0}
                            max={168}
                            step={0.25}
                            value={billableHours}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setBillableHours(Number.isFinite(raw) && raw > 0 ? Math.min(raw, 168) : 0);
                            }}
                            aria-label="Billable hours in the period"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Invoiced / collected hours</span>
                        <input
                            type="number"
                            min={0}
                            max={168}
                            step={0.05}
                            value={invoicedHours}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setInvoicedHours(Number.isFinite(raw) && raw > 0 ? Math.min(raw, 168) : 0);
                            }}
                            aria-label="Hours actually invoiced or collected"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Hourly rate (USD)</span>
                        <input
                            type="number"
                            min={0}
                            step={5}
                            value={hourlyRate}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setHourlyRate(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="Hourly billing rate in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Billing increment</span>
                        <select
                            value={increment}
                            onChange={(event) => setIncrement(event.target.value as BillingIncrementId)}
                            aria-label="Billing increment rounding rule"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            {BILLING_INCREMENTS.map((item) => (
                                <option key={item.id} value={item.id} className="bg-slate-950 text-white">
                                    {item.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Weeks per year</span>
                        <input
                            type="number"
                            min={1}
                            max={52}
                            step={1}
                            value={weeksPerYear}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setWeeksPerYear(Number.isFinite(raw) && raw > 0 ? Math.min(raw, 52) : DEFAULT_WEEKS_PER_YEAR);
                            }}
                            aria-label="Billable weeks per year for annualized revenue"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => download(BILLABLE_HOURS_CSV_FILENAME, buildBillableHoursCsv(result))}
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
                    Utilization = billable hours ÷ total hours. Realization = invoiced hours ÷ billable hours. Billable
                    hours are capped at total hours and invoiced hours at billable hours, so no input can produce a rate
                    above 100%.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Billable utilization</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{pct(result.utilizationPct)}</p>
                    <p className="text-xs text-slate-400">{result.billableHours} of {result.totalHours} hours</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Realization rate</p>
                    <p className="font-display text-2xl font-bold text-white">{pct(result.realizationPct)}</p>
                    <p className="text-xs text-slate-400">{result.invoicedHours} of {result.billableHours} billed</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Effective hourly rate</p>
                    <p className="font-display text-2xl font-bold text-white">{money2(result.effectiveRatePerBillable)}</p>
                    <p className="text-xs text-slate-400">{money2(result.effectiveRatePerTotal)} per total hour</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Annualized revenue</p>
                    <p className="font-display text-2xl font-bold text-white">{money(result.annualRevenue)}</p>
                    <p className="text-xs text-slate-400">{result.weeksPerYear} weeks · {money(result.weeklyRevenue)} / week</p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Billing increment comparison</h2>
                    <span className="text-xs font-mono text-slate-400">
                        Active rule: {result.increment.label}
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Increment rule</th>
                                <th className="p-3">Rounded invoiced hours</th>
                                <th className="p-3">Weekly revenue</th>
                                <th className="p-3">Annual revenue ({result.weeksPerYear} wks)</th>
                                <th className="p-3">Uplift vs exact time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {result.comparison.map((row) => (
                                <tr
                                    key={row.id}
                                    className={row.id === result.increment.id ? "bg-[var(--neon-cyan)]/10" : "hover:bg-muted/20"}
                                >
                                    <td className="p-3 font-semibold text-white">{row.label}</td>
                                    <td className="p-3 font-mono">{row.roundedInvoicedHours.toFixed(2)} h</td>
                                    <td className="p-3 font-mono">{money2(row.weeklyRevenue)}</td>
                                    <td className="p-3 font-mono">{money(row.annualRevenue)}</td>
                                    <td className="p-3 font-mono">
                                        {row.upliftVsExact >= 0 ? "+" : ""}
                                        {money2(row.upliftVsExact)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Rounded weekly revenue</p>
                        <p className="font-mono text-lg text-white">{money2(result.roundedWeeklyRevenue)}</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Rounding uplift</p>
                        <p className="font-mono text-lg text-white">
                            {money2(result.roundingUplift)} ({pct(result.roundingUpliftPct)})
                        </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Annual billable hours</p>
                        <p className="font-mono text-lg text-white">{result.annualBillableHours.toLocaleString("en-US")}</p>
                    </div>
                </div>
                <p className="text-xs text-slate-400">
                    Six-minute rounding (0.1 hr) is standard for legal and consulting time entries; fifteen-minute
                    rounding (0.25 hr) is common for agencies and trades. Rounding is always up to the next increment,
                    with a floating-point tolerance so an exact 1.1 hr entry stays at 1.1 hr.
                </p>
            </div>
        </div>
    );
}
