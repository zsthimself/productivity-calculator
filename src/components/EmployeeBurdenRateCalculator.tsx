/**
 * @INPUT: src/lib/employeeBurdenRate 纯计算模块（间接负担明细 / Burden Rate % / Fully Loaded 年度成本 / Multiplier / Fully Loaded 时薪 / 行业基准对比 / CSV / 分享参数）
 * @OUTPUT: EmployeeBurdenRateCalculator —— 直接年薪与负担项输入区 + Burden Rate / Fully Loaded 成本 / Multiplier / Fully Loaded 时薪四卡 + 成本拆解表 + 行业基准对比表 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/employee-burden-rate 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import {
    DEFAULT_PAYROLL_TAX_PCT,
    DEFAULT_WORKERS_COMP_PCT,
    EMPLOYEE_BURDEN_CSV_FILENAME,
    buildEmployeeBurdenCsv,
    buildShareQuery,
    computeEmployeeBurden,
    type EmployeeBurdenInput,
} from "@/lib/employeeBurdenRate";

function money(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function money2(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function pct(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

export default function EmployeeBurdenRateCalculator() {
    const [annualSalary, setAnnualSalary] = useState(100000);
    const [payrollTaxPct, setPayrollTaxPct] = useState(DEFAULT_PAYROLL_TAX_PCT);
    const [workersCompPct, setWorkersCompPct] = useState(DEFAULT_WORKERS_COMP_PCT);
    const [healthInsurance, setHealthInsurance] = useState(7200);
    const [otherBenefits, setOtherBenefits] = useState(3000);
    const [ptoDays, setPtoDays] = useState(15);
    const [trainingTools, setTrainingTools] = useState(1500);
    const [hoursPerWeek, setHoursPerWeek] = useState(40);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const salary = Number(params.get("salary"));
            if (Number.isFinite(salary) && salary >= 0) setAnnualSalary(salary);
            const tax = Number(params.get("tax"));
            if (Number.isFinite(tax) && tax >= 0 && tax <= 40) setPayrollTaxPct(tax);
            const wc = Number(params.get("wc"));
            if (Number.isFinite(wc) && wc >= 0 && wc <= 40) setWorkersCompPct(wc);
            const health = Number(params.get("health"));
            if (Number.isFinite(health) && health >= 0) setHealthInsurance(health);
            const benefits = Number(params.get("benefits"));
            if (Number.isFinite(benefits) && benefits >= 0) setOtherBenefits(benefits);
            const pto = Number(params.get("pto"));
            if (Number.isFinite(pto) && pto >= 0 && pto <= 60) setPtoDays(pto);
            const training = Number(params.get("training"));
            if (Number.isFinite(training) && training >= 0) setTrainingTools(training);
            const hours = Number(params.get("hours"));
            if (Number.isFinite(hours) && hours > 0 && hours <= 168) setHoursPerWeek(hours);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: EmployeeBurdenInput = useMemo(
        () => ({
            annualSalary,
            payrollTaxPct,
            workersCompPct,
            healthInsurance,
            otherBenefits,
            ptoDays,
            trainingTools,
            hoursPerWeek,
        }),
        [annualSalary, payrollTaxPct, workersCompPct, healthInsurance, otherBenefits, ptoDays, trainingTools, hoursPerWeek]
    );
    const result = useMemo(() => computeEmployeeBurden(input), [input]);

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

    const costLines: { label: string; value: number; note: string }[] = [
        { label: "Payroll taxes", value: result.payrollTaxes, note: `${pct(payrollTaxPct, 2)} of salary (employer FICA)` },
        { label: "Workers comp", value: result.workersComp, note: `${pct(workersCompPct, 2)} of salary` },
        { label: "Health insurance", value: result.healthInsurance, note: "Annual employer premium share" },
        { label: "Other benefits", value: result.otherBenefits, note: "401(k) match, dental, life, vision" },
        { label: "Paid leave (PTO)", value: result.paidLeave, note: `${ptoDays} days × daily salary (÷ 260 workdays)` },
        { label: "Training & tools", value: result.trainingTools, note: "Courses, certifications, software, tools" },
    ];

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Direct annual salary (USD)</span>
                        <input
                            type="number"
                            min={0}
                            step={1000}
                            value={annualSalary}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setAnnualSalary(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="Direct annual salary in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Payroll taxes (%)</span>
                        <input
                            type="number"
                            min={0}
                            max={40}
                            step={0.05}
                            value={payrollTaxPct}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setPayrollTaxPct(Number.isFinite(raw) && raw >= 0 ? Math.min(raw, 40) : 0);
                            }}
                            aria-label="Employer payroll tax percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Workers comp (%)</span>
                        <input
                            type="number"
                            min={0}
                            max={40}
                            step={0.1}
                            value={workersCompPct}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setWorkersCompPct(Number.isFinite(raw) && raw >= 0 ? Math.min(raw, 40) : 0);
                            }}
                            aria-label="Workers compensation insurance percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Health insurance (USD/yr)</span>
                        <input
                            type="number"
                            min={0}
                            step={100}
                            value={healthInsurance}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setHealthInsurance(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="Annual employer health insurance cost"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Other benefits (USD/yr)</span>
                        <input
                            type="number"
                            min={0}
                            step={100}
                            value={otherBenefits}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setOtherBenefits(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="Annual other benefits cost"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Paid leave days</span>
                        <input
                            type="number"
                            min={0}
                            max={60}
                            step={1}
                            value={ptoDays}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setPtoDays(Number.isFinite(raw) && raw >= 0 ? Math.min(raw, 60) : 0);
                            }}
                            aria-label="Paid leave days per year"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Training & tools (USD/yr)</span>
                        <input
                            type="number"
                            min={0}
                            step={100}
                            value={trainingTools}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setTrainingTools(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="Annual training and tools cost"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Hours per week</span>
                        <input
                            type="number"
                            min={1}
                            max={168}
                            step={1}
                            value={hoursPerWeek}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setHoursPerWeek(Number.isFinite(raw) && raw > 0 ? Math.min(raw, 168) : 40);
                            }}
                            aria-label="Scheduled hours per week"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => download(EMPLOYEE_BURDEN_CSV_FILENAME, buildEmployeeBurdenCsv(result))}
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
                    Burden rate = total indirect costs ÷ direct wages. The multiplier always includes the 1.0x base
                    wage, so a 32% burden rate is a 1.32x multiplier. Paid leave is priced at daily salary (annual
                    salary ÷ 260 workdays) times paid days off.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Burden rate</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{pct(result.burdenRatePct)}</p>
                    <p className="text-xs text-slate-400">{money2(result.indirectTotal)} indirect costs</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Fully loaded annual cost</p>
                    <p className="font-display text-2xl font-bold text-white">{money(result.fullyLoadedCost)}</p>
                    <p className="text-xs text-slate-400">{money(result.monthlyLoadedCost)} per month</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Burden multiplier</p>
                    <p className="font-display text-2xl font-bold text-white">{result.multiplier.toFixed(2)}x</p>
                    <p className="text-xs text-slate-400">includes 1.0x base wage</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Fully loaded hourly cost</p>
                    <p className="font-display text-2xl font-bold text-white">{money2(result.fullyLoadedHourly)}</p>
                    <p className="text-xs text-slate-400">
                        base {money2(result.baseHourly)} + {money2(result.burdenPerHour)} burden
                    </p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <h2 className="font-display text-xl font-bold text-white">Indirect burden breakdown</h2>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Cost line</th>
                                <th className="p-3">Annual cost</th>
                                <th className="p-3">% of wages</th>
                                <th className="p-3">Basis</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {costLines.map((line) => (
                                <tr key={line.label} className="hover:bg-muted/20">
                                    <td className="p-3 font-semibold text-white">{line.label}</td>
                                    <td className="p-3 font-mono">{money2(line.value)}</td>
                                    <td className="p-3 font-mono">
                                        {result.annualSalary > 0 ? pct((line.value / result.annualSalary) * 100, 2) : "0.00%"}
                                    </td>
                                    <td className="p-3 text-slate-400">{line.note}</td>
                                </tr>
                            ))}
                            <tr className="bg-[var(--neon-cyan)]/10">
                                <td className="p-3 font-bold text-white">Total indirect burden</td>
                                <td className="p-3 font-mono font-bold text-emerald-300">{money2(result.indirectTotal)}</td>
                                <td className="p-3 font-mono font-bold text-emerald-300">{pct(result.burdenRatePct)}</td>
                                <td className="p-3 text-slate-300">Direct wages {money2(result.annualSalary)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Industry burden rate benchmarks</h2>
                    <span className="text-xs font-mono text-slate-400">
                        Your burden rate: {pct(result.burdenRatePct)} ({result.multiplier.toFixed(2)}x)
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Industry</th>
                                <th className="p-3">Typical burden range</th>
                                <th className="p-3">Midpoint</th>
                                <th className="p-3">Typical multiplier</th>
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
                                    <td className="p-3 font-mono">{row.typicalMultiplier.toFixed(2)}x</td>
                                    <td className="p-3 font-mono">
                                        <span
                                            className={
                                                row.status === "within"
                                                    ? "text-emerald-300"
                                                    : row.status === "above"
                                                      ? "text-rose-300"
                                                      : "text-[var(--neon-cyan)]"
                                            }
                                        >
                                            {row.status === "within"
                                                ? "Within range"
                                                : row.status === "above"
                                                  ? "Above range"
                                                  : "Below range"}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Benchmarks are planning ranges for fully loaded labor cost, not statutory rules. Use them to sanity
                    check your burden rate before pricing a bid, building a budget or comparing a contractor quote.
                </p>
            </div>
        </div>
    );
}
