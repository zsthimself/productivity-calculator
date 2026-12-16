/**
 * @INPUT: src/lib/exemptStatus 纯计算模块（三步 FLSA 判定 / 联邦与州薪资门槛 / 六大类别职责清单 / 加班敞口 / CSV / 分享参数）
 * @OUTPUT: ExemptStatusCalculator —— 首屏判定卡片（三行结论）+ 三关通过灯 + 薪资门槛对比条 + 职责核对清单 + 州门槛速查表 + CSV 导出 + 可分享链接
 * @POS: src/components 的 /calculator/exempt-vs-non-exempt 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Copy, Download, XCircle } from "lucide-react";
import {
    CATEGORY_LABELS,
    DUTY_CHECKLISTS,
    EXEMPT_CSV_FILENAME,
    FEDERAL_SALARY_THRESHOLD_ANNUAL,
    FEDERAL_SALARY_THRESHOLD_WEEK,
    HCE_THRESHOLD_ANNUAL,
    STANDARD_WORK_WEEK,
    STATE_SALARY_THRESHOLDS,
    THRESHOLD_BASELINE_LABEL,
    buildExemptSummaryCsv,
    buildShareQuery,
    dutiesForCategory,
    evaluateExemptStatus,
    type ExemptInput,
    type ExemptionCategory,
    type PayBasis,
} from "@/lib/exemptStatus";

const CATEGORY_ORDER: ExemptionCategory[] = [
    "executive",
    "administrative",
    "learned-professional",
    "creative-professional",
    "computer-employee",
    "outside-sales",
];

function money(value: number): string {
    return `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function percent(value: number): string {
    return `${Math.round(value * 100)}%`;
}

export default function ExemptStatusCalculator() {
    const [payBasis, setPayBasis] = useState<PayBasis>("salary");
    const [annualSalary, setAnnualSalary] = useState(60000);
    const [hourlyRate, setHourlyRate] = useState(20);
    const [hoursPerWeek, setHoursPerWeek] = useState(40);
    const [hoursWorkedPerWeek, setHoursWorkedPerWeek] = useState(45);
    const [stateCode, setStateCode] = useState("");
    const [category, setCategory] = useState<ExemptionCategory>("administrative");
    const [checkedDuties, setCheckedDuties] = useState<string[]>([]);
    const [hceAcknowledged, setHceAcknowledged] = useState(false);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const basis = params.get("basis");
            if (basis === "hourly" || basis === "salary" || basis === "fee") setPayBasis(basis);
            const salary = Number(params.get("salary"));
            if (Number.isFinite(salary) && salary >= 0) setAnnualSalary(salary);
            const rate = Number(params.get("rate"));
            if (Number.isFinite(rate) && rate >= 0) setHourlyRate(rate);
            const hours = Number(params.get("hours"));
            if (Number.isFinite(hours) && hours > 0 && hours <= 168) setHoursPerWeek(hours);
            const worked = Number(params.get("worked"));
            if (Number.isFinite(worked) && worked > 0 && worked <= 168) setHoursWorkedPerWeek(worked);
            const state = params.get("state");
            if (state && STATE_SALARY_THRESHOLDS.some((item) => item.code === state.toUpperCase())) {
                setStateCode(state.toUpperCase());
            }
            const cat = params.get("category");
            if (cat && (CATEGORY_ORDER as string[]).includes(cat)) setCategory(cat as ExemptionCategory);
            if (params.get("hce") === "1") setHceAcknowledged(true);
            const duties = params.get("duties");
            if (duties) {
                const list = duties.split(",").filter((id) => id.length > 0);
                const valid = new Set(Object.values(DUTY_CHECKLISTS).flat().map((item) => item.id));
                setCheckedDuties(list.filter((id) => valid.has(id)));
            }
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: ExemptInput = useMemo(
        () => ({
            payBasis,
            annualSalary,
            hourlyRate,
            hoursPerWeek,
            hoursWorkedPerWeek,
            stateCode,
            category,
            checkedDuties,
            hceAcknowledged,
        }),
        [payBasis, annualSalary, hourlyRate, hoursPerWeek, hoursWorkedPerWeek, stateCode, category, checkedDuties, hceAcknowledged]
    );

    const evaluation = useMemo(() => evaluateExemptStatus(input), [input]);
    const duties = useMemo(() => dutiesForCategory(category), [category]);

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

    function toggleDuty(id: string) {
        setCheckedDuties((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    }

    function selectCategory(next: ExemptionCategory) {
        setCategory(next);
        const allowed = new Set((DUTY_CHECKLISTS[next] ?? []).map((item) => item.id));
        setCheckedDuties((current) => current.filter((id) => allowed.has(id)));
    }

    const verdictTone =
        evaluation.verdict === "potentially-exempt"
            ? "border-emerald-400/60 text-emerald-300"
            : evaluation.verdict === "borderline"
              ? "border-amber-400/60 text-amber-300"
              : "border-rose-400/60 text-rose-300";

    const federalBar = Math.min(100, Math.round((evaluation.weeklySalaryEquivalent / FEDERAL_SALARY_THRESHOLD_WEEK) * 100));
    const stateBar =
        evaluation.stateThresholdWeekly && evaluation.stateThresholdWeekly > 0
            ? Math.min(100, Math.round((evaluation.weeklySalaryEquivalent / evaluation.stateThresholdWeekly) * 100))
            : null;

    const stepList = [evaluation.steps.salaryBasis, evaluation.steps.salaryLevel, evaluation.steps.duties];

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">How are they paid?</span>
                        <div className="flex flex-wrap gap-2">
                            {(["salary", "hourly", "fee"] as PayBasis[]).map((basis) => (
                                <button
                                    key={basis}
                                    type="button"
                                    onClick={() => setPayBasis(basis)}
                                    className={`px-3.5 py-2 rounded-xl border font-display text-xs font-semibold ${
                                        payBasis === basis
                                            ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)]"
                                            : "border-white/15 text-slate-300"
                                    }`}
                                >
                                    {basis === "salary" ? "Salary" : basis === "hourly" ? "Hourly" : "Fee basis"}
                                </button>
                            ))}
                        </div>
                    </div>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">State where they work</span>
                        <select
                            value={stateCode}
                            onChange={(event) => setStateCode(event.target.value)}
                            aria-label="State where the employee works"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            <option value="" className="bg-slate-950 text-white">
                                Federal baseline only (no higher state threshold)
                            </option>
                            {STATE_SALARY_THRESHOLDS.map((state) => (
                                <option key={state.code} value={state.code} className="bg-slate-950 text-white">
                                    {state.name} ({state.code}) — {money(state.weekly)}/week
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {payBasis === "salary" ? (
                        <label className="block space-y-2">
                            <span className="text-xs uppercase font-mono text-slate-400">Annual salary (USD)</span>
                            <input
                                type="number"
                                min={0}
                                step={1000}
                                value={annualSalary}
                                onChange={(event) => {
                                    const raw = Number.parseFloat(event.target.value);
                                    setAnnualSalary(Number.isFinite(raw) && raw > 0 ? raw : 0);
                                }}
                                aria-label="Annual salary in US dollars"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                    ) : (
                        <>
                            <label className="block space-y-2">
                                <span className="text-xs uppercase font-mono text-slate-400">Hourly rate (USD)</span>
                                <input
                                    type="number"
                                    min={0}
                                    step={0.5}
                                    value={hourlyRate}
                                    onChange={(event) => {
                                        const raw = Number.parseFloat(event.target.value);
                                        setHourlyRate(Number.isFinite(raw) && raw > 0 ? raw : 0);
                                    }}
                                    aria-label="Hourly rate in US dollars"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                            <label className="block space-y-2">
                                <span className="text-xs uppercase font-mono text-slate-400">Scheduled hours per week</span>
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
                        </>
                    )}
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Actual hours worked per week</span>
                        <input
                            type="number"
                            min={1}
                            max={168}
                            step={1}
                            value={hoursWorkedPerWeek}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setHoursWorkedPerWeek(Number.isFinite(raw) && raw > 0 ? Math.min(raw, 168) : STANDARD_WORK_WEEK);
                            }}
                            aria-label="Actual hours worked per week"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>

                <div className="space-y-3">
                    <span className="text-xs uppercase font-mono text-slate-400">Exemption category (duties test)</span>
                    <div className="flex flex-wrap gap-2">
                        {CATEGORY_ORDER.map((item) => (
                            <button
                                key={item}
                                type="button"
                                onClick={() => selectCategory(item)}
                                className={`px-3.5 py-2 rounded-xl border font-display text-xs font-semibold ${
                                    category === item
                                        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)]"
                                        : "border-white/15 text-slate-300"
                                }`}
                            >
                                {CATEGORY_LABELS[item]}
                            </button>
                        ))}
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/50 p-4 space-y-2">
                        <p className="text-xs text-slate-400">
                            Tick every duty the role actually performs. All required duties for {CATEGORY_LABELS[category]}{" "}
                            must be confirmed — a partial match fails the duties test.
                        </p>
                        {duties.map((duty) => (
                            <label key={duty.id} className="flex items-start gap-2 text-sm text-slate-200 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={checkedDuties.includes(duty.id)}
                                    onChange={() => toggleDuty(duty.id)}
                                    className="mt-1 accent-[var(--neon-cyan)]"
                                />
                                <span>{duty.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <label className="flex items-start gap-2 text-xs text-slate-300">
                    <input
                        type="checkbox"
                        checked={hceAcknowledged}
                        onChange={(event) => setHceAcknowledged(event.target.checked)}
                        className="mt-0.5 accent-[var(--neon-cyan)]"
                    />
                    <span>
                        Highly compensated employee track: total annual compensation is at least{" "}
                        {money(HCE_THRESHOLD_ANNUAL)} and the employee customarily performs at least one exempt duty.
                    </span>
                </label>

                <p className="text-xs text-slate-400">
                    {THRESHOLD_BASELINE_LABEL}. Informational screening aid only, not legal advice.
                </p>
            </div>

            <div className={`rounded-2xl border p-5 md:p-6 space-y-4 tabular-nums ${verdictTone}`} aria-live="polite">
                <div className="space-y-2">
                    <p className="text-xs uppercase font-mono text-slate-400">Screening result</p>
                    <p className="font-display text-2xl md:text-3xl font-bold text-white">{evaluation.verdictLabel}</p>
                </div>
                <div className="grid gap-3 md:grid-cols-3 text-sm">
                    <div className="rounded-xl border border-white/10 bg-slate-900/40 p-3 space-y-1">
                        <p className="text-xs uppercase font-mono text-slate-400">Salary level</p>
                        <p className="text-white">
                            {money(evaluation.weeklySalaryEquivalent)}/week · {money(evaluation.annualSalary)}/year
                        </p>
                        <p className="text-xs text-slate-400">
                            {evaluation.meetsFederal
                                ? `Clears the federal ${money(FEDERAL_SALARY_THRESHOLD_WEEK)}/week floor`
                                : `${money(evaluation.federalShortfallWeekly)}/week short of the federal floor`}
                        </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/40 p-3 space-y-1">
                        <p className="text-xs uppercase font-mono text-slate-400">State threshold</p>
                        <p className="text-white">
                            {evaluation.stateName
                                ? `${evaluation.stateName}: ${money(evaluation.stateThresholdWeekly ?? 0)}/week`
                                : "Federal baseline only"}
                        </p>
                        <p className="text-xs text-slate-400">
                            {evaluation.stateName === null
                                ? "No higher state salary threshold applied"
                                : evaluation.meetsState
                                  ? "At or above the state threshold"
                                  : `${money(evaluation.stateShortfallWeekly ?? 0)}/week short of the state threshold`}
                        </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/40 p-3 space-y-1">
                        <p className="text-xs uppercase font-mono text-slate-400">Duties test</p>
                        <p className="text-white">
                            {evaluation.dutiesChecked} of {evaluation.dutiesRequired} duties confirmed
                        </p>
                        <p className="text-xs text-slate-400">
                            {evaluation.steps.duties.passed
                                ? "Every required duty for the selected category is met"
                                : "Every required duty must be confirmed to rely on this exemption"}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2" aria-live="polite">
                <div className="card-neon rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-xl font-bold text-white">Three-step FLSA gate</h2>
                    <ul className="space-y-3">
                        {stepList.map((step) => (
                            <li key={step.step} className="flex items-start gap-3 rounded-xl border border-white/10 bg-slate-900/40 p-3">
                                {step.passed ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                                ) : (
                                    <XCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                                )}
                                <div className="space-y-1 text-sm">
                                    <p className="font-display font-bold text-white">
                                        {step.title}{" "}
                                        <span className={step.passed ? "text-emerald-300" : "text-rose-300"}>
                                            {step.passed ? "PASS" : "FAIL"}
                                        </span>
                                    </p>
                                    <p className="text-xs text-slate-400">{step.detail}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                    <h2 className="font-display text-xl font-bold text-white">Salary vs threshold</h2>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs text-slate-400">
                            <span>Federal floor {money(FEDERAL_SALARY_THRESHOLD_WEEK)}/week</span>
                            <span>{percent(federalBar / 100)}</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                            <div
                                className={`h-full ${evaluation.meetsFederal ? "bg-emerald-400" : "bg-rose-400"}`}
                                style={{ width: `${federalBar}%` }}
                            />
                        </div>
                    </div>
                    {evaluation.stateThresholdWeekly !== null ? (
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs text-slate-400">
                                <span>
                                    {evaluation.stateName} {money(evaluation.stateThresholdWeekly)}/week
                                </span>
                                <span>{percent((stateBar ?? 0) / 100)}</span>
                            </div>
                            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                <div
                                    className={`h-full ${evaluation.meetsState ? "bg-emerald-400" : "bg-amber-400"}`}
                                    style={{ width: `${stateBar ?? 0}%` }}
                                />
                            </div>
                        </div>
                    ) : (
                        <p className="text-xs text-slate-400">
                            No higher state salary threshold selected, so the federal {money(FEDERAL_SALARY_THRESHOLD_WEEK)}
                            /week floor is the only salary-level test.
                        </p>
                    )}
                    <div className="rounded-xl border border-white/10 bg-slate-900/40 p-3 space-y-1 text-sm">
                        <p className="text-xs uppercase font-mono text-slate-400">Estimated overtime exposure if misclassified</p>
                        <p className="text-white">
                            {money(evaluation.overtimeExposureWeekly)} per week · {money(evaluation.overtimeExposureAnnual)} per year
                        </p>
                        <p className="text-xs text-slate-400">
                            Based on {evaluation.overtimeHoursPerWeek} overtime hours per week at a regular rate of{" "}
                            {money(evaluation.regularRate)}. Salaried non-exempt employees are owed a 0.5x half-time
                            premium on hours over 40; hourly workers are owed the full 1.5x rate.
                        </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/40 p-3 space-y-1 text-sm">
                        <p className="text-xs uppercase font-mono text-slate-400">HCE fast track</p>
                        <p className="text-white">
                            {evaluation.hceApplies ? "Applies" : `Not met (requires ${money(HCE_THRESHOLD_ANNUAL)}/year)`}
                        </p>
                        <p className="text-xs text-slate-400">
                            The standard federal floor is {money(FEDERAL_SALARY_THRESHOLD_WEEK)}/week, about{" "}
                            {money(FEDERAL_SALARY_THRESHOLD_ANNUAL)}/year.
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={() => download(EXEMPT_CSV_FILENAME, buildExemptSummaryCsv(evaluation))}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-sm"
                >
                    <Download className="w-4 h-4" />
                    Export screening summary ({EXEMPT_CSV_FILENAME})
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

            <div id="state-threshold-table" className="card-neon rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                    State salary threshold quick reference (2026 baseline)
                </h2>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm tabular-nums">
                        <caption className="sr-only">
                            Federal and state FLSA salary thresholds compared with the salary entered above.
                        </caption>
                        <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-300">
                            <tr>
                                <th className="px-3 py-2.5">Jurisdiction</th>
                                <th className="px-3 py-2.5">Weekly threshold</th>
                                <th className="px-3 py-2.5">Annual threshold</th>
                                <th className="px-3 py-2.5">Your salary</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="px-3 py-2.5">Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            <tr className={stateCode === "" ? "bg-[var(--neon-cyan)]/10" : "hover:bg-white/5"}>
                                <td className="px-3 py-2 text-white">Federal (FLSA)</td>
                                <td className="px-3 py-2 text-slate-300">{money(FEDERAL_SALARY_THRESHOLD_WEEK)}</td>
                                <td className="px-3 py-2 text-slate-300">{money(FEDERAL_SALARY_THRESHOLD_ANNUAL)}</td>
                                <td className="px-3 py-2 text-white">{money(evaluation.weeklySalaryEquivalent)}/wk</td>
                                <td className={`px-3 py-2 ${evaluation.meetsFederal ? "text-emerald-300" : "text-rose-300"}`}>
                                    {evaluation.meetsFederal ? "Meets floor" : `${money(evaluation.federalShortfallWeekly)} short`}
                                </td>
                                <td className="px-3 py-2 text-slate-400">HCE track at {money(HCE_THRESHOLD_ANNUAL)}/year</td>
                            </tr>
                            {STATE_SALARY_THRESHOLDS.map((state) => {
                                const meets = evaluation.weeklySalaryEquivalent >= state.weekly;
                                const short = Math.max(0, Math.round((state.weekly - evaluation.weeklySalaryEquivalent) * 100) / 100);
                                return (
                                    <tr key={state.code} className={stateCode === state.code ? "bg-[var(--neon-cyan)]/10" : "hover:bg-white/5"}>
                                        <td className="px-3 py-2 text-white">
                                            {state.name} <span className="text-slate-500">({state.code})</span>
                                        </td>
                                        <td className="px-3 py-2 text-slate-300">{money(state.weekly)}</td>
                                        <td className="px-3 py-2 text-slate-300">{money(state.annual)}</td>
                                        <td className="px-3 py-2 text-white">{money(evaluation.weeklySalaryEquivalent)}/wk</td>
                                        <td className={`px-3 py-2 ${meets ? "text-emerald-300" : "text-amber-300"}`}>
                                            {meets ? "Meets threshold" : `${money(short)} short`}
                                        </td>
                                        <td className="px-3 py-2 text-slate-400">
                                            {state.note} · {state.asOf}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    {THRESHOLD_BASELINE_LABEL}. Thresholds marked &quot;baseline&quot; or &quot;schedule&quot; are planning
                    figures for 2026 and change on published state schedules — confirm with the U.S. Department of Labor
                    and the state labor agency before you reclassify anyone.
                </p>
            </div>

            <div className="rounded-2xl border border-amber-400/50 bg-amber-950/40 p-5 text-amber-100 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1 text-sm">
                    <p className="font-display font-bold text-white">Why the three tests run in order</p>
                    <p>{evaluation.reasons.join(" ")}</p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-3">
                <h2 className="font-display text-xl font-bold text-white">What to check next</h2>
                <ul className="space-y-2 text-sm">
                    <li>
                        <a href="#state-threshold-table" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            Compare the federal floor with state thresholds
                        </a>{" "}
                        — California, New York, Washington, Colorado, Alaska and Maine all sit above $684/week.
                    </li>
                    <li>
                        <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            Overtime Pay Calculator
                        </Link>{" "}
                        turns the exposure estimate above into 1.5x and double-time paycheck math.
                    </li>
                    <li>
                        <Link href="/calculator/paid-sick-leave" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            Paid Sick Leave Calculator
                        </Link>{" "}
                        covers the state accrual rules that apply to exempt and non-exempt staff differently.
                    </li>
                    <li>
                        <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            Take-Home Pay Calculator
                        </Link>{" "}
                        shows what the salary above actually nets after federal tax, FICA and state tax in all 50 states.
                    </li>
                </ul>
            </div>

            <p className="text-xs text-slate-500">
                Informational screening aid only, not legal advice · 2026–2027 FLSA &amp; state threshold baseline. The
                Fair Labor Standards Act exemption analysis turns on the duties actually performed, the state where the
                employee works, permitted salary-basis deductions and collective bargaining rules. Federal and state
                thresholds change. Confirm the classification with an employment attorney or a qualified HR compliance
                professional before you change payroll.
            </p>
        </div>
    );
}
