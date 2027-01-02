/**
 * @INPUT: src/lib/militaryPay2027 纯计算模块（2026 DFAS 基准表 / 2027 情景涨幅 / 官方 2027 BAS / 税费粗估 / CSV）；src/components/NumericInput 受控数字输入组件
 * @OUTPUT: MilitaryPay2027Calculator —— 2027-01-02 核实状态口径条 + 4 情景切换器（默认 3.6% ECI） + 首屏基准表 + 2026 vs 2027 对照表 + 互动计算器 + CSV 导出
 * @POS: src/components 的 /calculator/military-pay-2027 客户端套件，按 slug 懒加载，SSR 直出首屏表格
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 scripts/guard-wave1-04-tests.mjs。
 */
"use client";

import React, { useMemo, useState } from "react";
import { Calculator as CalcIcon, Download } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import {
    BAH_2027_AVG_INCREASE_PCT,
    BAS_2026,
    BAS_2027,
    DATA_SOURCE,
    DATA_STATUS_NOTE,
    DEFAULT_RAISE_SCENARIO,
    EFFECTIVE_DATE_2027,
    GRADE_GROUPS,
    GRADE_ROWS,
    LAST_VERIFIED,
    MILITARY_PAY_CSV_FILENAME,
    RAISE_SCENARIOS,
    SERVICE_TIER_LABELS,
    applyRaise,
    buildMilitaryPayCsv,
    computeMilitaryPay,
    getRaiseScenarioMeta,
    resolveScenarioRaisePercent,
    type FilingStatus,
    type GradeGroup,
    type RaiseScenarioId,
} from "@/lib/militaryPay2027";

const GRADES = GRADE_ROWS.map((row) => row.grade);

function money(value: number, digits = 0): string {
    return `$${value.toLocaleString("en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    })}`;
}

export default function MilitaryPay2027Calculator() {
    const [scenario, setScenario] = useState<RaiseScenarioId>(DEFAULT_RAISE_SCENARIO);
    const [customRaise, setCustomRaise] = useState<number>(3.6);
    const [groupFilter, setGroupFilter] = useState<GradeGroup | "All">("All");
    const [grade, setGrade] = useState<string>("E-5");
    const [years, setYears] = useState<number>(6);
    const [withDependents, setWithDependents] = useState<boolean>(false);
    const [bahMonthly, setBahMonthly] = useState<number>(0);
    const [filingStatus, setFilingStatus] = useState<FilingStatus>("single");

    const scenarioMeta = useMemo(() => getRaiseScenarioMeta(scenario), [scenario]);
    const activeGradeRaise = useMemo(
        () => resolveScenarioRaisePercent(grade, scenario, customRaise),
        [grade, scenario, customRaise]
    );

    const visibleRows = useMemo(
        () => (groupFilter === "All" ? GRADE_ROWS : GRADE_ROWS.filter((row) => row.group === groupFilter)),
        [groupFilter]
    );

    const comparisonRow = useMemo(() => GRADE_ROWS.find((row) => row.grade === grade), [grade]);

    const result = useMemo(
        () =>
            computeMilitaryPay({
                grade,
                years,
                raisePercent: customRaise,
                withDependents,
                bahMonthly,
                filingStatus,
                scenario,
                basMode: "official-2027",
            }),
        [grade, years, customRaise, withDependents, bahMonthly, filingStatus, scenario]
    );

    function downloadCsv() {
        if (typeof window === "undefined") return;
        const blob = new Blob([buildMilitaryPayCsv({ scenario, customPercent: customRaise })], {
            type: "text/csv;charset=utf-8;",
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = MILITARY_PAY_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }

    return (
        <div className="space-y-8">
            {/* 顶部核实状态与口径条 */}
            <div className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-4 md:p-5 text-xs md:text-sm text-slate-300 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono uppercase tracking-wider text-[var(--neon-cyan)]">
                        Verified status · Effective {EFFECTIVE_DATE_2027}
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-amber-400/40 bg-amber-500/10 font-mono text-[11px] text-amber-200">
                        DFAS 2027 basic pay table pending
                    </span>
                </div>
                <p>{DATA_STATUS_NOTE}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-emerald-100">
                        <strong className="text-emerald-300">Announced 2027 BAS ({EFFECTIVE_DATE_2027}):</strong>{" "}
                        Enlisted <span className="font-mono">${BAS_2027.enlisted.toFixed(2)}/mo</span> · Officer{" "}
                        <span className="font-mono">${BAS_2027.officer.toFixed(2)}/mo</span> (+2.1% vs 2026 ${BAS_2026.enlisted.toFixed(2)} / ${BAS_2026.officer.toFixed(2)}).
                    </div>
                    <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-emerald-100">
                        <strong className="text-emerald-300">Announced 2027 BAH ({EFFECTIVE_DATE_2027}):</strong>{" "}
                        <span className="font-mono">+{BAH_2027_AVG_INCREASE_PCT.toFixed(1)}%</span> national average (DoD Dec 10, 2026 release, rate protection applies).
                    </div>
                </div>
                <p className="text-slate-400 text-xs">
                    Sources: {DATA_SOURCE} (<span className="font-mono">dfas.mil</span>), DoD 2027 BAS/BAH announcements (<span className="font-mono">defense.gov</span>),{" "}
                    37 U.S.C. § 1009, H.R. 11244, and House Document 119-189. Last verified: {LAST_VERIFIED}. Unofficial planning tool — not a DFAS or DoD publication.
                </p>
            </div>

            {/* 情景切换器（含自定义情景开关） */}
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs uppercase font-mono tracking-wider text-slate-300 mr-1">
                        2027 pay scenario
                    </span>
                    {RAISE_SCENARIOS.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setScenario(item.id)}
                            aria-pressed={scenario === item.id}
                            className={`px-3.5 py-2 rounded-xl font-mono text-xs md:text-sm font-bold transition-all cursor-pointer ${
                                scenario === item.id
                                    ? "bg-[var(--neon-cyan)] text-black"
                                    : "border border-white/15 text-white hover:border-[var(--neon-cyan)]"
                            }`}
                        >
                            {item.shortLabel}
                        </button>
                    ))}
                    {scenario === "custom" && (
                        <NumericInput
                            id="mpCustomRaise"
                            min={0}
                            max={25}
                            step={0.1}
                            emptyFallback={0}
                            value={customRaise}
                            onValueChange={setCustomRaise}
                            aria-label="Custom 2027 raise percentage"
                            className="input-neon w-28 px-3 py-2 rounded-xl text-white font-mono text-sm font-bold"
                        />
                    )}
                </div>
                <p className="text-xs text-slate-300">
                    <strong className="text-white">{scenarioMeta.label}:</strong> {scenarioMeta.description}{" "}
                    <span className="text-slate-400">Source: {scenarioMeta.source}.</span>
                </p>
                <p className="text-xs text-slate-400">
                    Currently highlighted for <span className="font-mono text-white">{grade}</span>:{" "}
                    <span className="font-mono text-[var(--neon-cyan)]">{activeGradeRaise.toFixed(1)}%</span> basic pay
                    adjustment (rounded to the nearest whole dollar from the 2026 DFAS table).
                </p>
            </div>

            {/* 首屏完整基准表 */}
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                        2027 Military Pay Chart — Monthly Basic Pay by Grade and Years of Service
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {(["All", ...GRADE_GROUPS] as const).map((group) => (
                            <button
                                key={group}
                                type="button"
                                onClick={() => setGroupFilter(group)}
                                className={`px-3 py-1.5 rounded-lg font-mono text-xs transition-all cursor-pointer ${
                                    groupFilter === group
                                        ? "bg-[var(--neon-cyan)] text-black font-bold"
                                        : "border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)]"
                                }`}
                            >
                                {group}
                            </button>
                        ))}
                    </div>
                </div>
                <p className="text-xs text-slate-400">
                    Each cell shows projected January 1, 2027 monthly basic pay under{" "}
                    <strong className="text-slate-200">{scenarioMeta.label}</strong> with the published 2026 DFAS
                    baseline underneath. Blank cells mean the grade is not payable at that longevity step.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                        <caption className="sr-only">
                            Projected 2027 monthly military basic pay by pay grade and years of service under {scenarioMeta.label}, with the 2026 DFAS baseline.
                        </caption>
                        <thead>
                            <tr className="border-b border-white/10 text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
                                <th className="py-2.5 px-3 sticky left-0 bg-slate-950">Grade</th>
                                {SERVICE_TIER_LABELS.map((label) => (
                                    <th key={label} className="py-2.5 px-3">
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {visibleRows.map((row) => {
                                const rowRate = resolveScenarioRaisePercent(row.grade, scenario, customRaise);
                                return (
                                    <tr key={row.grade} className="hover:bg-white/5">
                                        <th scope="row" className="py-2.5 px-3 font-bold text-white sticky left-0 bg-slate-950">
                                            <div>{row.grade}</div>
                                            <div className="text-[10px] font-normal text-slate-400">+{rowRate.toFixed(1)}%</div>
                                        </th>
                                        {row.pay2026.map((base, index) => (
                                            <td key={`${row.grade}-${index}`} className="py-2.5 px-3 align-top">
                                                {typeof base === "number" ? (
                                                    <>
                                                        <div className="text-[var(--neon-cyan)] font-bold">
                                                            {money(applyRaise(base, rowRate))}
                                                        </div>
                                                        <div className="text-[10px] text-slate-500">{money(base)}</div>
                                                    </>
                                                ) : (
                                                    <span className="text-slate-600">—</span>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 2026 vs 2027 对照表（当前军衔） */}
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                        2026 vs 2027 Basic Pay for {grade}
                    </h2>
                    <span className="text-xs font-mono text-slate-400">
                        {scenarioMeta.shortLabel} · +{activeGradeRaise.toFixed(1)}% applied
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm font-mono tabular-nums border-collapse">
                        <caption className="sr-only">
                            2026 DFAS baseline versus projected 2027 monthly basic pay for {grade} under {scenarioMeta.label}.
                        </caption>
                        <thead>
                            <tr className="border-b border-white/10 text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
                                <th className="py-3 px-4">Years of service</th>
                                <th className="py-3 px-4">2026 monthly</th>
                                <th className="py-3 px-4">2027 monthly</th>
                                <th className="py-3 px-4">Monthly raise</th>
                                <th className="py-3 px-4">Annual raise</th>
                                <th className="py-3 px-4">Effective %</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {comparisonRow?.pay2026.map((base, index) => {
                                if (typeof base !== "number") return null;
                                const next = applyRaise(base, activeGradeRaise);
                                const monthly = Math.max(0, next - base);
                                const percent = base > 0 ? Math.round((monthly / base) * 10000) / 100 : 0;
                                return (
                                    <tr key={`${grade}-cmp-${index}`} className="hover:bg-white/5">
                                        <td className="py-2.5 px-4 text-white">{SERVICE_TIER_LABELS[index]}</td>
                                        <td className="py-2.5 px-4 text-slate-300">{money(base)}</td>
                                        <td className="py-2.5 px-4 text-[var(--neon-cyan)] font-bold">{money(next)}</td>
                                        <td className="py-2.5 px-4 text-emerald-300">{money(monthly)}</td>
                                        <td className="py-2.5 px-4 text-emerald-300">{money(monthly * 12)}</td>
                                        <td className="py-2.5 px-4 text-slate-300">{percent.toFixed(2)}%</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 互动计算器 */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <div className="flex items-center gap-2">
                    <CalcIcon className="w-5 h-5 text-[var(--neon-cyan)]" />
                    <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                        2027 Military Pay Raise Calculator
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="mpGrade" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                            Pay grade
                        </label>
                        <select
                            id="mpGrade"
                            value={grade}
                            onChange={(event) => setGrade(event.target.value)}
                            className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                        >
                            {GRADES.map((item) => (
                                <option key={item} value={item} className="bg-slate-900 text-slate-100">
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="mpYears" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                            Years of service
                        </label>
                        <NumericInput
                            id="mpYears"
                            min={0}
                            max={40}
                            step={0.5}
                            emptyFallback={0}
                            value={years}
                            onValueChange={setYears}
                            className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                        />
                    </div>
                    <div>
                        <label htmlFor="mpFiling" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                            Federal filing status
                        </label>
                        <select
                            id="mpFiling"
                            value={filingStatus}
                            onChange={(event) => setFilingStatus(event.target.value as FilingStatus)}
                            className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                        >
                            <option value="single" className="bg-slate-900 text-slate-100">Single</option>
                            <option value="married" className="bg-slate-900 text-slate-100">Married filing jointly</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-mono text-slate-300">
                        <input
                            type="checkbox"
                            checked={withDependents}
                            onChange={(event) => setWithDependents(event.target.checked)}
                            className="accent-[var(--neon-cyan)]"
                        />
                        Include a BAH estimate (with dependents)
                    </label>
                    <div>
                        <label htmlFor="mpBah" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                            Your local monthly BAH (USD)
                        </label>
                        <NumericInput
                            id="mpBah"
                            min={0}
                            max={20000}
                            step={50}
                            emptyFallback={0}
                            value={bahMonthly}
                            onValueChange={(val) => {
                                setBahMonthly(val);
                                if (val !== bahMonthly && val > 0 && !withDependents) {
                                    setWithDependents(true);
                                }
                            }}
                            className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                        />
                        <p className="mt-1 text-[11px] text-slate-500">
                            2027 BAH averages +{BAH_2027_AVG_INCREASE_PCT.toFixed(1)}% nationwide — look up your ZIP-specific rate in the official DoD BAH calculator.
                        </p>
                    </div>
                </div>

                {result.adjusted && (
                    <p className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                        {grade} is not payable at {years} years of service. The first payable longevity step for this
                        grade is <strong className="font-mono">{result.tierLabel}</strong>, which is what the estimate
                        below uses.
                    </p>
                )}

                <div
                    aria-live="polite"
                    className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums"
                >
                    <div>
                        <div className="text-[11px] uppercase font-mono text-slate-400">2026 basic pay</div>
                        <div className="font-display text-xl font-bold text-white">{money(result.base2026Monthly)}/mo</div>
                        <div className="text-[11px] text-slate-500">{money(result.base2026Monthly * 12)}/yr</div>
                    </div>
                    <div>
                        <div className="text-[11px] uppercase font-mono text-slate-400">2027 basic pay ({result.appliedRaisePercent.toFixed(1)}%)</div>
                        <div className="font-display text-xl font-bold text-[var(--neon-cyan)]">
                            {money(result.base2027Monthly)}/mo
                        </div>
                        <div className="text-[11px] text-slate-500">{money(result.base2027Monthly * 12)}/yr</div>
                    </div>
                    <div>
                        <div className="text-[11px] uppercase font-mono text-slate-400">Annual raise</div>
                        <div className="font-display text-xl font-bold text-emerald-300">{money(result.annualIncrease)}</div>
                        <div className="text-[11px] text-slate-500">
                            {money(result.monthlyIncrease)}/mo · {result.increasePercent.toFixed(2)}%
                        </div>
                    </div>
                    <div>
                        <div className="text-[11px] uppercase font-mono text-slate-400">Longevity step</div>
                        <div className="font-display text-xl font-bold text-white">{result.tierLabel}</div>
                        <div className="text-[11px] text-slate-500">{result.group ?? "Unknown grade"}</div>
                    </div>
                    <div>
                        <div className="text-[11px] uppercase font-mono text-slate-400">BAH + BAS (2027 official)</div>
                        <div className="font-display text-xl font-bold text-white">
                            {money(result.allowancesMonthly, 2)}/mo
                        </div>
                        <div className="text-[11px] text-slate-500">
                            BAS {money(result.bas2027Monthly, 2)} · 2026 BAS {money(result.bas2026Monthly, 2)}
                        </div>
                    </div>
                    <div>
                        <div className="text-[11px] uppercase font-mono text-slate-400">Gross monthly</div>
                        <div className="font-display text-xl font-bold text-white">{money(result.grossMonthly, 2)}</div>
                        <div className="text-[11px] text-slate-500">{money(result.grossAnnual, 2)}/yr</div>
                    </div>
                    <div>
                        <div className="text-[11px] uppercase font-mono text-slate-400">Federal tax + FICA</div>
                        <div className="font-display text-xl font-bold text-[var(--neon-pink)]">
                            {money(result.federalTaxAnnual + result.ficaAnnual)}
                        </div>
                        <div className="text-[11px] text-slate-500">on basic pay only — BAH and BAS are untaxed</div>
                    </div>
                    <div>
                        <div className="text-[11px] uppercase font-mono text-slate-400">Estimated take-home</div>
                        <div className="font-display text-xl font-bold text-emerald-300">
                            {money(result.netMonthly, 2)}/mo
                        </div>
                        <div className="text-[11px] text-slate-500">{money(result.netAnnual)}/yr</div>
                    </div>
                </div>

                <p className="text-[11px] text-slate-500">
                    Tax figures use a simplified 2026 federal model (standard deduction, ordinary income brackets, 6.2%
                    Social Security up to the wage base, 1.45% Medicare) applied to basic pay only. State taxes, TSP
                    contributions, SGLI, and special pays are not modeled.
                </p>

                <button
                    type="button"
                    onClick={downloadCsv}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-sm hover:shadow-[0_0_15px_rgba(0,255,242,0.4)] transition-all cursor-pointer"
                >
                    <Download className="w-4 h-4" />
                    Download {scenarioMeta.shortLabel} table (CSV)
                </button>
            </div>
        </div>
    );
}
