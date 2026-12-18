/**
 * @INPUT: src/lib/takeHomePay 纯计算模块（2026 联邦税表 / FICA / 51 州模型 / 50 州对比表 / selectComparisonRows / CSV / 分享参数）；src/lib/numericInput（parseQueryNumber）；src/components/NumericInput 受控数字输入组件
 * @OUTPUT: TakeHomePayCalculator —— 首屏输入区 + 年/月/双周/周实得四卡 + 联邦/FICA/州税拆解 + 可搜索排序的 50 州+DC 对比表（SSR 默认 6 个代表州摘要，按钮展开完整 51 行）+ CSV 导出 + 可分享链接（BL-131 去连字符主词 / BL-155 压词数）
 * @POS: src/components 的 /calculator/take-home-pay 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Copy, Download, Search } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    STATE_INCOME_TAXES,
    TAKE_HOME_CSV_FILENAME,
    TAX_YEAR_LABEL,
    buildShareQuery,
    buildStateComparison,
    buildStateComparisonCsv,
    computeTakeHome,
    selectComparisonRows,
    type FilingStatus,
    type PayFrequency,
    type PayInputMode,
    type StateComparisonRow,
    type TakeHomeInput,
} from "@/lib/takeHomePay";

type SortKey = "name" | "net-desc" | "tax-desc";

function money(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function money2(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function percent(value: number, digits = 2): string {
    return `${(value * 100).toFixed(digits)}%`;
}

function signedMoney(value: number): string {
    if (value === 0) return "$0";
    return `${value > 0 ? "+" : "-"}$${Math.abs(Math.round(value)).toLocaleString("en-US")}`;
}

export default function TakeHomePayCalculator() {
    const [mode, setMode] = useState<PayInputMode>("annual");
    const [annualSalary, setAnnualSalary] = useState(100000);
    const [hourlyRate, setHourlyRate] = useState(30);
    const [hoursPerWeek, setHoursPerWeek] = useState(40);
    const [filingStatus, setFilingStatus] = useState<FilingStatus>("single");
    const [stateCode, setStateCode] = useState("TX");
    const [preTax401k, setPreTax401k] = useState(0);
    const [preTaxHsa, setPreTaxHsa] = useState(0);
    const [payFrequency, setPayFrequency] = useState<PayFrequency>("annual");
    const [stateFilter, setStateFilter] = useState("");
    const [sortKey, setSortKey] = useState<SortKey>("net-desc");
    const [showAllStates, setShowAllStates] = useState(false);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            if (params.get("mode") === "hourly") setMode("hourly");
            const salary = parseQueryNumber(params, "salary");
            if (salary !== null && salary >= 0) setAnnualSalary(salary);
            const rate = parseQueryNumber(params, "rate");
            if (rate !== null && rate >= 0) setHourlyRate(rate);
            const hours = parseQueryNumber(params, "hours");
            if (hours !== null && hours > 0 && hours <= 168) setHoursPerWeek(hours);
            const status = params.get("status");
            if (status === "married" || status === "hoh" || status === "single") setFilingStatus(status);
            const state = params.get("state");
            if (state && STATE_INCOME_TAXES.some((item) => item.code === state.toUpperCase())) {
                setStateCode(state.toUpperCase());
            }
            const k401 = parseQueryNumber(params, "k401");
            if (k401 !== null && k401 >= 0) setPreTax401k(k401);
            const hsa = parseQueryNumber(params, "hsa");
            if (hsa !== null && hsa >= 0) setPreTaxHsa(hsa);
            const freq = params.get("freq");
            if (freq === "annual" || freq === "monthly" || freq === "biweekly" || freq === "weekly") {
                setPayFrequency(freq);
            }
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: TakeHomeInput = useMemo(
        () => ({
            mode,
            annualSalary,
            hourlyRate,
            hoursPerWeek,
            filingStatus,
            stateCode,
            preTax401k,
            preTaxHsa,
            payFrequency,
        }),
        [mode, annualSalary, hourlyRate, hoursPerWeek, filingStatus, stateCode, preTax401k, preTaxHsa, payFrequency]
    );

    const result = useMemo(() => computeTakeHome(input), [input]);
    const comparison = useMemo(() => buildStateComparison(input), [input]);

    const visibleRows = useMemo<StateComparisonRow[]>(() => {
        const rows = selectComparisonRows(comparison, { showAll: showAllStates, filter: stateFilter });
        const sorted = [...rows];
        if (sortKey === "name") {
            sorted.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortKey === "tax-desc") {
            sorted.sort((a, b) => b.stateTax - a.stateTax || a.name.localeCompare(b.name));
        } else {
            sorted.sort((a, b) => b.netAnnual - a.netAnnual || a.name.localeCompare(b.name));
        }
        return sorted;
    }, [comparison, stateFilter, sortKey, showAllStates]);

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
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Pay input</span>
                        <div className="flex gap-2">
                            {(["annual", "hourly"] as PayInputMode[]).map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setMode(item)}
                                    className={`px-3.5 py-2 rounded-xl border font-display text-xs font-semibold ${
                                        mode === item
                                            ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)]"
                                            : "border-white/15 text-slate-300"
                                    }`}
                                >
                                    {item === "annual" ? "Annual salary" : "Hourly rate"}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Filing status</span>
                        <div className="flex flex-wrap gap-2">
                            {(["single", "married", "hoh"] as FilingStatus[]).map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => setFilingStatus(status)}
                                    className={`px-3.5 py-2 rounded-xl border font-display text-xs font-semibold ${
                                        filingStatus === status
                                            ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)]"
                                            : "border-white/15 text-slate-300"
                                    }`}
                                >
                                    {status === "single" ? "Single" : status === "married" ? "Married (MFJ)" : "Head of Household"}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {mode === "annual" ? (
                        <label className="block space-y-2">
                            <span className="text-xs uppercase font-mono text-slate-400">Gross annual salary (USD)</span>
                            <NumericInput
                                min={0}
                                step={1000}
                                emptyFallback={0}
                                value={annualSalary}
                                onValueChange={setAnnualSalary}
                                aria-label="Gross annual salary in US dollars"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                    ) : (
                        <>
                            <label className="block space-y-2">
                                <span className="text-xs uppercase font-mono text-slate-400">Hourly rate (USD)</span>
                                <NumericInput
                                    min={0}
                                    step={0.5}
                                    emptyFallback={0}
                                    value={hourlyRate}
                                    onValueChange={setHourlyRate}
                                    aria-label="Hourly rate in US dollars"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                            <label className="block space-y-2">
                                <span className="text-xs uppercase font-mono text-slate-400">Hours per week</span>
                                <NumericInput
                                    min={1}
                                    max={168}
                                    step={1}
                                    emptyFallback={40}
                                    value={hoursPerWeek}
                                    onValueChange={setHoursPerWeek}
                                    aria-label="Hours worked per week"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                        </>
                    )}
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">State</span>
                        <select
                            value={stateCode}
                            onChange={(event) => setStateCode(event.target.value)}
                            aria-label="State of residence"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            {STATE_INCOME_TAXES.map((item) => (
                                <option key={item.code} value={item.code} className="bg-slate-950 text-white">
                                    {item.name} ({item.code}) {item.type === "none" ? "0%" : percent(item.effectiveRate)}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Pay frequency</span>
                        <select
                            value={payFrequency}
                            onChange={(event) => setPayFrequency(event.target.value as PayFrequency)}
                            aria-label="Pay frequency"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            <option value="annual" className="bg-slate-950 text-white">Annual</option>
                            <option value="monthly" className="bg-slate-950 text-white">Monthly (12/year)</option>
                            <option value="biweekly" className="bg-slate-950 text-white">Biweekly (26/year)</option>
                            <option value="weekly" className="bg-slate-950 text-white">Weekly (52/year)</option>
                        </select>
                    </label>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Pre-tax 401(k) (annual USD)</span>
                        <NumericInput
                            min={0}
                            step={500}
                            emptyFallback={0}
                            value={preTax401k}
                            onValueChange={setPreTax401k}
                            aria-label="Annual pre-tax 401(k) deferral"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Pre-tax HSA (annual USD)</span>
                        <NumericInput
                            min={0}
                            step={500}
                            emptyFallback={0}
                            value={preTaxHsa}
                            onValueChange={setPreTaxHsa}
                            aria-label="Annual pre-tax HSA contribution"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>

                <p className="text-xs text-slate-400">
                    {TAX_YEAR_LABEL} · Informational estimate only, not tax advice. 401(k) deferrals cut income tax but
                    not FICA; payroll HSA cuts both. Deductions are capped at gross pay.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net annual</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{money(result.netAnnual)}</p>
                    <p className="text-xs text-slate-400">on {money(result.grossAnnual)} gross</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net monthly</p>
                    <p className="font-display text-2xl font-bold text-white">{money2(result.netMonthly)}</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net biweekly</p>
                    <p className="font-display text-2xl font-bold text-white">{money2(result.netBiweekly)}</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net weekly</p>
                    <p className="font-display text-2xl font-bold text-white">{money2(result.netWeekly)}</p>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2" aria-live="polite">
                <div className="card-neon rounded-2xl p-5 space-y-3 tabular-nums">
                    <h2 className="font-display text-xl font-bold text-white">Where the money goes</h2>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Gross annual pay</dt>
                            <dd className="text-white">{money(result.grossAnnual)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Pre-tax 401(k)</dt>
                            <dd className="text-slate-300">-{money(result.preTax401k)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Pre-tax HSA</dt>
                            <dd className="text-slate-300">-{money(result.preTaxHsa)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Federal income tax</dt>
                            <dd className="text-white">{money2(result.federalTax)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Social Security (6.2% up to $176,100)</dt>
                            <dd className="text-white">{money2(result.socialSecurity)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Medicare (1.45%)</dt>
                            <dd className="text-white">{money2(result.medicare)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Additional Medicare (0.9%)</dt>
                            <dd className="text-white">{money2(result.additionalMedicare)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">FICA total</dt>
                            <dd className="text-white">{money2(result.ficaTotal)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">State income tax ({result.stateName})</dt>
                            <dd className="text-white">{money2(result.stateTax)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2">
                            <dt className="font-display text-white">Net take home pay</dt>
                            <dd className="font-display text-xl text-emerald-300">{money(result.netAnnual)}</dd>
                        </div>
                    </dl>
                    <p className="text-xs text-slate-400">
                        Total tax {money(result.totalTax)} · effective rate {percent(result.effectiveTaxRate)} · you
                        keep {percent(result.takeHomeRatio)} of gross · federal marginal{" "}
                        {percent(result.marginalFederalRate, 0)}
                        {result.stateType === "none"
                            ? " · no state wage tax"
                            : ` · state top ${percent(result.marginalStateRate, 0)}`}
                        .
                    </p>
                </div>

                <div className="card-neon rounded-2xl p-5 space-y-3 tabular-nums">
                    <h2 className="font-display text-xl font-bold text-white">Per-paycheck view</h2>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Paychecks per year</dt>
                            <dd className="text-white">{result.paychecksPerYear}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Gross per paycheck</dt>
                            <dd className="text-white">{money2(result.perPaycheckGross)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2">
                            <dt className="font-display text-white">Net per paycheck</dt>
                            <dd className="font-display text-xl text-[var(--neon-cyan)]">{money2(result.perPaycheckNet)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Federal taxable income</dt>
                            <dd className="text-white">{money(result.federalTaxable)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">FICA wages</dt>
                            <dd className="text-white">{money(result.ficaWages)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">State taxable income</dt>
                            <dd className="text-white">{money(result.stateTaxable)}</dd>
                        </div>
                    </dl>
                    <p className="text-xs text-slate-400">
                        Federal tax runs on gross minus pre-tax deductions and the standard deduction; FICA wages
                        exclude HSA but include 401(k).
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={() => download(TAKE_HOME_CSV_FILENAME, buildStateComparisonCsv(comparison))}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-sm"
                >
                    <Download className="w-4 h-4" />
                    Export 50-state take home table ({TAKE_HOME_CSV_FILENAME})
                </button>
                <button
                    type="button"
                    onClick={copyShareLink}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 text-white font-display font-semibold text-sm hover:border-[var(--neon-cyan)]"
                >
                    <Copy className="w-4 h-4" />
                    {copyState === "copied" ? "Link copied" : copyState === "failed" ? "Copy blocked by browser" : "Copy shareable link"}
                </button>
            </div>

            <div id="state-comparison-table" className="card-neon rounded-2xl p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                        50 States + DC take home comparison
                    </h2>
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="relative">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                            <input
                                type="search"
                                value={stateFilter}
                                onChange={(event) => setStateFilter(event.target.value)}
                                placeholder="Search state"
                                aria-label="Search the 50-state take home comparison table"
                                className="input-neon pl-8 pr-3 py-1.5 rounded-xl text-white text-xs"
                            />
                        </label>
                        <label className="text-xs text-slate-300">
                            <span className="sr-only">Sort the state comparison table</span>
                            <select
                                value={sortKey}
                                onChange={(event) => setSortKey(event.target.value as SortKey)}
                                className="input-neon px-3 py-1.5 rounded-xl text-white text-xs"
                            >
                                <option value="net-desc" className="bg-slate-950 text-white">Highest net pay first</option>
                                <option value="tax-desc" className="bg-slate-950 text-white">Highest state tax first</option>
                                <option value="name" className="bg-slate-950 text-white">State name (A–Z)</option>
                            </select>
                        </label>
                        <button
                            type="button"
                            onClick={() => setShowAllStates((value) => !value)}
                            aria-expanded={showAllStates}
                            aria-controls="state-comparison-rows"
                            className="px-3 py-1.5 rounded-xl border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] font-display text-xs font-semibold hover:bg-[var(--neon-cyan)]/10"
                        >
                            {showAllStates ? "Show summary (6 states)" : "Show all 51 states + DC"}
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/10 max-h-[28rem]">
                    <table className="w-full text-left text-xs md:text-sm tabular-nums">
                        <caption className="sr-only">
                            Net annual pay by state for the salary, filing status and deductions entered above.
                        </caption>
                        <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-300 sticky top-0">
                            <tr>
                                <th className="px-3 py-2.5">State</th>
                                <th className="px-3 py-2.5">Model</th>
                                <th className="px-3 py-2.5">State tax</th>
                                <th className="px-3 py-2.5">Net annual</th>
                                <th className="px-3 py-2.5">Net monthly</th>
                                <th className="px-3 py-2.5">vs selected</th>
                            </tr>
                        </thead>
                        <tbody id="state-comparison-rows" className="divide-y divide-white/10">
                            {visibleRows.map((row) => (
                                <tr
                                    key={row.code}
                                    className={row.selected ? "bg-[var(--neon-cyan)]/10" : "hover:bg-white/5"}
                                >
                                    <td className="px-3 py-2 text-white">
                                        {row.name} <span className="text-slate-500">({row.code})</span>
                                    </td>
                                    <td className="px-3 py-2 text-slate-400">
                                        {row.type === "none"
                                            ? "No wage tax"
                                            : `${row.type === "flat" ? "Flat" : "Progressive"} ${percent(row.topRate)}`}
                                    </td>
                                    <td className="px-3 py-2 text-amber-300">{money(row.stateTax)}</td>
                                    <td className="px-3 py-2 text-emerald-300">{money(row.netAnnual)}</td>
                                    <td className="px-3 py-2 text-slate-300">{money(row.netMonthly)}</td>
                                    <td
                                        className={`px-3 py-2 ${
                                            row.deltaVsSelected > 0
                                                ? "text-emerald-300"
                                                : row.deltaVsSelected < 0
                                                  ? "text-rose-300"
                                                  : "text-slate-500"
                                        }`}
                                    >
                                        {row.selected ? "selected" : signedMoney(row.deltaVsSelected)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Showing {visibleRows.length} of {STATE_INCOME_TAXES.length} jurisdictions. 2026 planning estimates:
                    no-tax states at zero, flat states at published rates, progressive states two-tier; local taxes
                    excluded.
                </p>
            </div>

            <p className="text-xs text-slate-500">
                2026 tax year baseline · Informational estimate only, not tax advice. Real withholding follows IRS
                Publication 15-T and your W-4; confirm with the IRS, your state revenue department or a tax
                professional.
            </p>
        </div>
    );
}
