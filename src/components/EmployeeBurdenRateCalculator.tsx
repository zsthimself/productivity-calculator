/**
 * @INPUT: src/lib/employeeBurdenRate 纯计算模块（间接负担明细 / Burden Rate % / Fully Loaded 年度成本 / Multiplier / Fully Loaded 时薪 / 行业基准对比 / CSV / 分享参数）；src/lib/numericInput（parseQueryNumber）；src/components/NumericInput 受控数字输入组件
 * @OUTPUT: EmployeeBurdenRateCalculator —— 3 个行业一键预设（$25/hr Construction / $35/hr Office Staff / $45/hr Healthcare）+ 直接年薪与负担项输入区 + Burden Rate / Fully Loaded 成本 / Multiplier / Fully Loaded 时薪四卡 + 成本拆解表 + 行业基准对比表 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/employee-burden-rate 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import { parseQueryNumber } from "@/lib/numericInput";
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

interface IndustryPreset {
    key: string;
    label: string;
    annualSalary: number;
    payrollTaxPct: number;
    workersCompPct: number;
    healthInsurance: number;
    otherBenefits: number;
    ptoDays: number;
    trainingTools: number;
    hoursPerWeek: number;
}

/** Hourly presets convert to annual salary at 2,080 hours (40 hrs × 52 weeks). */
const INDUSTRY_PRESETS: IndustryPreset[] = [
    {
        key: "construction_25",
        label: "$25/hr Construction",
        annualSalary: 52000,
        payrollTaxPct: 9.5,
        workersCompPct: 8.5,
        healthInsurance: 6200,
        otherBenefits: 1800,
        ptoDays: 10,
        trainingTools: 1200,
        hoursPerWeek: 40,
    },
    {
        key: "office_35",
        label: "$35/hr Office Staff",
        annualSalary: 72800,
        payrollTaxPct: 8.9,
        workersCompPct: 1.2,
        healthInsurance: 7800,
        otherBenefits: 3200,
        ptoDays: 15,
        trainingTools: 1500,
        hoursPerWeek: 40,
    },
    {
        key: "healthcare_45",
        label: "$45/hr Healthcare",
        annualSalary: 93600,
        payrollTaxPct: 8.8,
        workersCompPct: 2.8,
        healthInsurance: 9200,
        otherBenefits: 3800,
        ptoDays: 18,
        trainingTools: 2400,
        hoursPerWeek: 40,
    },
];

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
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const salary = parseQueryNumber(params, "salary");
            if (salary !== null && salary >= 0) setAnnualSalary(salary);
            const tax = parseQueryNumber(params, "tax");
            if (tax !== null && tax >= 0 && tax <= 40) setPayrollTaxPct(tax);
            const wc = parseQueryNumber(params, "wc");
            if (wc !== null && wc >= 0 && wc <= 40) setWorkersCompPct(wc);
            const health = parseQueryNumber(params, "health");
            if (health !== null && health >= 0) setHealthInsurance(health);
            const benefits = parseQueryNumber(params, "benefits");
            if (benefits !== null && benefits >= 0) setOtherBenefits(benefits);
            const pto = parseQueryNumber(params, "pto");
            if (pto !== null && pto >= 0 && pto <= 60) setPtoDays(pto);
            const training = parseQueryNumber(params, "training");
            if (training !== null && training >= 0) setTrainingTools(training);
            const hours = parseQueryNumber(params, "hours");
            if (hours !== null && hours > 0 && hours <= 168) setHoursPerWeek(hours);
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

    const applyIndustryPreset = (preset: IndustryPreset) => {
        setAnnualSalary(preset.annualSalary);
        setPayrollTaxPct(preset.payrollTaxPct);
        setWorkersCompPct(preset.workersCompPct);
        setHealthInsurance(preset.healthInsurance);
        setOtherBenefits(preset.otherBenefits);
        setPtoDays(preset.ptoDays);
        setTrainingTools(preset.trainingTools);
        setHoursPerWeek(preset.hoursPerWeek);
    };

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
                <div className="space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                        Industry Presets
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {INDUSTRY_PRESETS.map((preset) => (
                            <button
                                key={preset.key}
                                type="button"
                                data-ebr-preset={preset.key}
                                onClick={() => applyIndustryPreset(preset)}
                                className="px-3 py-1.5 rounded-lg text-xs font-mono bg-[var(--bg-elevated)] border border-[var(--border)] text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)] transition-colors cursor-pointer"
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-slate-400">
                        Hourly presets convert to annual salary at 2,080 hours (40 hrs × 52 weeks) and prefill payroll
                        tax, workers comp and benefit lines.
                    </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Direct annual salary (USD)</span>
                        <NumericInput
                            min={0}
                            step={1000}
                            emptyFallback={0}
                            value={annualSalary}
                            onValueChange={setAnnualSalary}
                            aria-label="Direct annual salary in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Payroll taxes (%)</span>
                        <NumericInput
                            min={0}
                            max={40}
                            step={0.05}
                            emptyFallback={0}
                            value={payrollTaxPct}
                            onValueChange={setPayrollTaxPct}
                            aria-label="Employer payroll tax percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Workers comp (%)</span>
                        <NumericInput
                            min={0}
                            max={40}
                            step={0.1}
                            emptyFallback={0}
                            value={workersCompPct}
                            onValueChange={setWorkersCompPct}
                            aria-label="Workers compensation insurance percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Health insurance (USD/yr)</span>
                        <NumericInput
                            min={0}
                            step={100}
                            emptyFallback={0}
                            value={healthInsurance}
                            onValueChange={setHealthInsurance}
                            aria-label="Annual employer health insurance cost"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Other benefits (USD/yr)</span>
                        <NumericInput
                            min={0}
                            step={100}
                            emptyFallback={0}
                            value={otherBenefits}
                            onValueChange={setOtherBenefits}
                            aria-label="Annual other benefits cost"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Paid leave days</span>
                        <NumericInput
                            min={0}
                            max={60}
                            step={1}
                            emptyFallback={0}
                            value={ptoDays}
                            onValueChange={setPtoDays}
                            aria-label="Paid leave days per year"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Training & tools (USD/yr)</span>
                        <NumericInput
                            min={0}
                            step={100}
                            emptyFallback={0}
                            value={trainingTools}
                            onValueChange={setTrainingTools}
                            aria-label="Annual training and tools cost"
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
