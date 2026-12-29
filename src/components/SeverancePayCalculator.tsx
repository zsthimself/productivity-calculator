/**
 * [INPUT]: src/lib/severancePay 纯计算层；src/lib/numericInput 的 parseQueryNumber；src/components/NumericInput 受控数字输入组件；next/link（直连 /calculator/pto-payout）
 * [OUTPUT]: 导出 SeverancePayCalculator —— 年薪/时薪双口径、工龄 × 每满一年周数(1/2/自定义)、可选封顶与未休 PTO 折现联动、22%/37% 联邦补充税+州税+FICA 估算、预设、分享与 CSV 导出
 * [POS]: src/components 的 /calculator/severance-pay 客户端套件，按 slug 懒加载，严守 A01/A02/A08 零豁免门禁
 * [PROTOCOL]: 变更时更新此头部，并同步更新 IndustrySuiteCalculatorClient 映射
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    DEFAULT_SEVERANCE_INPUT,
    MAX_ADDITIONAL_WEEKS,
    MAX_ANNUAL_SALARY,
    MAX_CAP_WEEKS,
    MAX_FEDERAL_TAX_PCT,
    MAX_FICA_TAX_PCT,
    MAX_HOURLY_RATE,
    MAX_PTO_PAYOUT_ADDON,
    MAX_STATE_TAX_PCT,
    MAX_WEEKLY_HOURS,
    MAX_WEEKS_PER_YEAR_OF_SERVICE,
    MAX_YEARS_OF_SERVICE,
    SAMPLE_HOURLY_SEVERANCE_INPUT,
    SAMPLE_SENIOR_SEVERANCE_INPUT,
    SEVERANCE_PAY_CSV_FILENAME,
    buildSeverancePayCsv,
    buildSeveranceShareQuery,
    computeSeverancePay,
    type SeverancePayInput,
    type SeverancePayMode,
} from "@/lib/severancePay";

function formatCurrency(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const ZERO_SEVERANCE_INPUT: SeverancePayInput = {
    ...DEFAULT_SEVERANCE_INPUT,
    annualSalary: 0,
    hourlyRate: 0,
    yearsOfService: 0,
    additionalBaseWeeks: 0,
    unusedPtoPayoutAddon: 0,
};

export default function SeverancePayCalculator() {
    const [payMode, setPayMode] = useState<SeverancePayMode>(DEFAULT_SEVERANCE_INPUT.payMode);
    const [annualSalary, setAnnualSalary] = useState(DEFAULT_SEVERANCE_INPUT.annualSalary);
    const [hourlyRate, setHourlyRate] = useState(DEFAULT_SEVERANCE_INPUT.hourlyRate);
    const [weeklyHours, setWeeklyHours] = useState(DEFAULT_SEVERANCE_INPUT.weeklyHours);
    const [yearsOfService, setYearsOfService] = useState(DEFAULT_SEVERANCE_INPUT.yearsOfService);
    const [weeksPerYearOfService, setWeeksPerYearOfService] = useState(DEFAULT_SEVERANCE_INPUT.weeksPerYearOfService);
    const [additionalBaseWeeks, setAdditionalBaseWeeks] = useState(DEFAULT_SEVERANCE_INPUT.additionalBaseWeeks);
    const [maxWeeksCap, setMaxWeeksCap] = useState(DEFAULT_SEVERANCE_INPUT.maxWeeksCap);
    const [unusedPtoPayoutAddon, setUnusedPtoPayoutAddon] = useState(DEFAULT_SEVERANCE_INPUT.unusedPtoPayoutAddon);
    const [includeTaxEstimate, setIncludeTaxEstimate] = useState(DEFAULT_SEVERANCE_INPUT.includeTaxEstimate);
    const [federalTaxRatePct, setFederalTaxRatePct] = useState(DEFAULT_SEVERANCE_INPUT.federalTaxRatePct);
    const [stateTaxRatePct, setStateTaxRatePct] = useState(DEFAULT_SEVERANCE_INPUT.stateTaxRatePct);
    const [ficaTaxRatePct, setFicaTaxRatePct] = useState(DEFAULT_SEVERANCE_INPUT.ficaTaxRatePct);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined" || !window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const mode = params.get("mode");
            if (mode === "salary" || mode === "hourly") setPayMode(mode);
            const tax = params.get("tax");
            if (tax === "0" || tax === "1") setIncludeTaxEstimate(tax === "1");

            const salary = parseQueryNumber(params, "salary");
            if (salary !== null && salary >= 0) setAnnualSalary(salary);
            const rate = parseQueryNumber(params, "rate");
            if (rate !== null && rate >= 0) setHourlyRate(rate);
            const whrs = parseQueryNumber(params, "whrs");
            if (whrs !== null && whrs >= 0) setWeeklyHours(whrs);
            const yrs = parseQueryNumber(params, "yrs");
            if (yrs !== null && yrs >= 0) setYearsOfService(yrs);
            const wpy = parseQueryNumber(params, "wpy");
            if (wpy !== null && wpy >= 0) setWeeksPerYearOfService(wpy);
            const basew = parseQueryNumber(params, "basew");
            if (basew !== null && basew >= 0) setAdditionalBaseWeeks(basew);
            const cap = parseQueryNumber(params, "cap");
            if (cap !== null && cap >= 0) setMaxWeeksCap(cap);
            const pto = parseQueryNumber(params, "pto");
            if (pto !== null && pto >= 0) setUnusedPtoPayoutAddon(pto);
            const fed = parseQueryNumber(params, "fed");
            if (fed !== null && fed >= 0) setFederalTaxRatePct(fed);
            const state = parseQueryNumber(params, "state");
            if (state !== null && state >= 0) setStateTaxRatePct(state);
            const fica = parseQueryNumber(params, "fica");
            if (fica !== null && fica >= 0) setFicaTaxRatePct(fica);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: SeverancePayInput = useMemo(
        () => ({
            payMode,
            annualSalary,
            hourlyRate,
            weeklyHours,
            yearsOfService,
            weeksPerYearOfService,
            additionalBaseWeeks,
            maxWeeksCap,
            unusedPtoPayoutAddon,
            includeTaxEstimate,
            federalTaxRatePct,
            stateTaxRatePct,
            ficaTaxRatePct,
        }),
        [
            payMode,
            annualSalary,
            hourlyRate,
            weeklyHours,
            yearsOfService,
            weeksPerYearOfService,
            additionalBaseWeeks,
            maxWeeksCap,
            unusedPtoPayoutAddon,
            includeTaxEstimate,
            federalTaxRatePct,
            stateTaxRatePct,
            ficaTaxRatePct,
        ]
    );

    const result = useMemo(() => computeSeverancePay(input), [input]);

    const applyPreset = useCallback((preset: SeverancePayInput) => {
        setPayMode(preset.payMode);
        setAnnualSalary(preset.annualSalary);
        setHourlyRate(preset.hourlyRate);
        setWeeklyHours(preset.weeklyHours);
        setYearsOfService(preset.yearsOfService);
        setWeeksPerYearOfService(preset.weeksPerYearOfService);
        setAdditionalBaseWeeks(preset.additionalBaseWeeks);
        setMaxWeeksCap(preset.maxWeeksCap);
        setUnusedPtoPayoutAddon(preset.unusedPtoPayoutAddon);
        setIncludeTaxEstimate(preset.includeTaxEstimate);
        setFederalTaxRatePct(preset.federalTaxRatePct);
        setStateTaxRatePct(preset.stateTaxRatePct);
        setFicaTaxRatePct(preset.ficaTaxRatePct);
    }, []);

    const handleExportCsv = useCallback(() => {
        const csv = buildSeverancePayCsv(result);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = SEVERANCE_PAY_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [result]);

    const handleCopyLink = useCallback(async () => {
        if (typeof window === "undefined") return;
        const query = buildSeveranceShareQuery(input);
        const url = `${window.location.origin}${window.location.pathname}?${query}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Ignore clipboard errors in restricted environments
        }
    }, [input]);

    return (
        <div className="space-y-6">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                {/* Mode & Presets */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-xl border border-white/10 bg-slate-900/60 p-1">
                            <button
                                type="button"
                                data-sev-mode="salary"
                                onClick={() => setPayMode("salary")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                    payMode === "salary"
                                        ? "bg-[var(--neon-cyan)] text-black font-bold"
                                        : "text-slate-300 hover:text-white"
                                }`}
                            >
                                Annual Salary (÷ 52)
                            </button>
                            <button
                                type="button"
                                data-sev-mode="hourly"
                                onClick={() => setPayMode("hourly")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                    payMode === "hourly"
                                        ? "bg-[var(--neon-cyan)] text-black font-bold"
                                        : "text-slate-300 hover:text-white"
                                }`}
                            >
                                Hourly Rate
                            </button>
                        </div>

                        <div className="inline-flex rounded-xl border border-white/10 bg-slate-900/60 p-1 gap-1">
                            {[1, 2].map((w) => (
                                <button
                                    key={w}
                                    type="button"
                                    data-sev-wpy={w}
                                    onClick={() => setWeeksPerYearOfService(w)}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                        weeksPerYearOfService === w
                                            ? "bg-emerald-400 text-black font-bold"
                                            : "text-slate-300 hover:text-white"
                                    }`}
                                >
                                    {w} wk/yr
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            data-sev-preset="hourly_3y"
                            onClick={() => applyPreset(SAMPLE_HOURLY_SEVERANCE_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> $28/hr · 3 yrs
                        </button>
                        <button
                            type="button"
                            data-sev-preset="senior_10y"
                            onClick={() => applyPreset(SAMPLE_SENIOR_SEVERANCE_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> $140k · 10 yrs + PTO
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset(ZERO_SEVERANCE_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-rose-400 hover:text-rose-300"
                        >
                            <Trash2 className="w-3.5 h-3.5" /> Clear
                        </button>
                        <button
                            type="button"
                            onClick={handleCopyLink}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            {copied ? "Copied" : "Share"}
                        </button>
                        <button
                            type="button"
                            onClick={handleExportCsv}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--neon-cyan)]/50 text-xs font-mono text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/10"
                        >
                            <Download className="w-3.5 h-3.5" /> Export CSV
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset(DEFAULT_SEVERANCE_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-300 hover:border-white/40"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                    </div>
                </div>

                {/* Pay & Tenure Inputs */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {payMode === "salary" ? (
                        <label className="block space-y-1.5 sm:col-span-2">
                            <span className="text-xs uppercase font-mono text-slate-400">Annual Base Salary ($)</span>
                            <NumericInput
                                id="sev-annual-salary"
                                min={0}
                                max={MAX_ANNUAL_SALARY}
                                emptyFallback={0}
                                value={annualSalary}
                                onValueChange={setAnnualSalary}
                                aria-label="Annual base salary in US dollars"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                    ) : (
                        <>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Hourly Wage ($/hr)</span>
                                <NumericInput
                                    id="sev-hourly-rate"
                                    min={0}
                                    max={MAX_HOURLY_RATE}
                                    emptyFallback={0}
                                    value={hourlyRate}
                                    onValueChange={setHourlyRate}
                                    aria-label="Hourly wage in US dollars"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Weekly Hours</span>
                                <NumericInput
                                    id="sev-weekly-hours"
                                    min={0}
                                    max={MAX_WEEKLY_HOURS}
                                    emptyFallback={40}
                                    value={weeklyHours}
                                    onValueChange={setWeeklyHours}
                                    aria-label="Regular weekly work hours"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                        </>
                    )}

                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Years of Service</span>
                        <NumericInput
                            id="sev-years"
                            min={0}
                            max={MAX_YEARS_OF_SERVICE}
                            emptyFallback={0}
                            value={yearsOfService}
                            onValueChange={setYearsOfService}
                            aria-label="Years of service with employer"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Weeks Paid / Year</span>
                        <NumericInput
                            id="sev-weeks-per-year"
                            min={0}
                            max={MAX_WEEKS_PER_YEAR_OF_SERVICE}
                            emptyFallback={0}
                            value={weeksPerYearOfService}
                            onValueChange={setWeeksPerYearOfService}
                            aria-label="Severance weeks paid per year of service"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>

                {/* Optional Base Weeks, Cap & PTO Cash-Out Add-On */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Flat Base / Notice Weeks</span>
                        <NumericInput
                            id="sev-base-weeks"
                            min={0}
                            max={MAX_ADDITIONAL_WEEKS}
                            emptyFallback={0}
                            value={additionalBaseWeeks}
                            onValueChange={setAdditionalBaseWeeks}
                            aria-label="Additional flat base or notice weeks"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Policy Max Cap (Weeks, 0=None)</span>
                        <NumericInput
                            id="sev-max-cap"
                            min={0}
                            max={MAX_CAP_WEEKS}
                            emptyFallback={0}
                            value={maxWeeksCap}
                            onValueChange={setMaxWeeksCap}
                            aria-label="Maximum severance weeks cap"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400 flex items-center justify-between gap-2">
                            <span>Unused PTO Cash-Out ($)</span>
                            <Link
                                href="/calculator/pto-payout"
                                className="text-[11px] text-[var(--neon-cyan)] hover:underline normal-case"
                            >
                                Calculate PTO →
                            </Link>
                        </span>
                        <NumericInput
                            id="sev-pto-addon"
                            min={0}
                            max={MAX_PTO_PAYOUT_ADDON}
                            emptyFallback={0}
                            value={unusedPtoPayoutAddon}
                            onValueChange={setUnusedPtoPayoutAddon}
                            aria-label="Optional unused PTO payout add-on in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>

                {/* Optional Supplemental Tax Withholding */}
                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={includeTaxEstimate}
                                onChange={(e) => setIncludeTaxEstimate(e.target.checked)}
                                aria-label="Include estimated supplemental tax withholding"
                                className="h-4 w-4 accent-[var(--neon-cyan)] rounded"
                            />
                            <span className="text-xs sm:text-sm font-mono text-white font-semibold">
                                Estimate After-Tax Severance Package (22% Federal Supplemental Default)
                            </span>
                        </label>
                        {includeTaxEstimate ? (
                            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                                <button
                                    type="button"
                                    onClick={() => setStateTaxRatePct(0)}
                                    className="px-2 py-1 rounded border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                                >
                                    0% State
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFicaTaxRatePct(7.65)}
                                    className="px-2 py-1 rounded border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                                >
                                    7.65% Full FICA
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFicaTaxRatePct(1.45)}
                                    className="px-2 py-1 rounded border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                                >
                                    1.45% SS-Capped
                                </button>
                            </div>
                        ) : null}
                    </div>

                    {includeTaxEstimate ? (
                        <div className="grid gap-4 sm:grid-cols-3">
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Federal Supplemental (%)</span>
                                <NumericInput
                                    id="sev-fed-tax"
                                    min={0}
                                    max={MAX_FEDERAL_TAX_PCT}
                                    emptyFallback={0}
                                    value={federalTaxRatePct}
                                    onValueChange={setFederalTaxRatePct}
                                    aria-label="Federal supplemental withholding percentage"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">State Income Tax (%)</span>
                                <NumericInput
                                    id="sev-state-tax"
                                    min={0}
                                    max={MAX_STATE_TAX_PCT}
                                    emptyFallback={0}
                                    value={stateTaxRatePct}
                                    onValueChange={setStateTaxRatePct}
                                    aria-label="State income tax percentage"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">FICA (SS + Medicare) (%)</span>
                                <NumericInput
                                    id="sev-fica-tax"
                                    min={0}
                                    max={MAX_FICA_TAX_PCT}
                                    emptyFallback={0}
                                    value={ficaTaxRatePct}
                                    onValueChange={setFicaTaxRatePct}
                                    aria-label="FICA payroll tax percentage"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                        </div>
                    ) : null}
                </div>
            </div>

            {/* Primary KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Gross Severance Pay</p>
                    <p data-result="gross-severance" className="font-display text-2xl font-bold text-white">
                        {formatCurrency(result.grossSeverancePay)}
                    </p>
                    <p className="text-xs text-[var(--neon-cyan)]">
                        {result.appliedSeveranceWeeks.toFixed(2)} wks ({result.equivalentMonths.toFixed(2)} mos)
                        {result.wasCapped ? " · Capped" : ""}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-emerald-500/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Estimated Net Package</p>
                    <p data-result="net-package" className="font-display text-2xl font-bold text-emerald-300">
                        {formatCurrency(result.estimatedNetPackage)}
                    </p>
                    <p className="text-xs text-slate-400">
                        Total gross {formatCurrency(result.totalGrossPackage)}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Estimated Taxes</p>
                    <p data-result="total-taxes" className="font-display text-2xl font-bold text-amber-300">
                        {formatCurrency(result.totalEstimatedTaxes)}
                    </p>
                    <p className="text-xs text-slate-400">
                        {result.effectiveTaxRatePct.toFixed(2)}% combined withholding
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Weekly Base Pay</p>
                    <p data-result="weekly-pay" className="font-display text-2xl font-bold text-white">
                        {formatCurrency(result.weeklyPay)}/wk
                    </p>
                    <p className="text-xs text-slate-400">
                        {result.unusedPtoPayoutAddon > 0
                            ? `+ ${formatCurrency(result.unusedPtoPayoutAddon)} PTO`
                            : "No PTO add-on entered"}
                    </p>
                </div>
            </div>

            {/* Breakdown & Separation Checklist */}
            <div className="grid gap-4 md:grid-cols-2 tabular-nums">
                <div className="card-neon rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-lg font-bold text-white">Separation Package Breakdown</h2>
                    <dl className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Severance Weeks</dt>
                            <dd className="text-white">
                                {result.yearsOfService} yrs × {result.weeksPerYearOfService} wk/yr
                                {result.additionalBaseWeeks > 0 ? ` + ${result.additionalBaseWeeks} base` : ""} ={" "}
                                {result.appliedSeveranceWeeks} wks
                            </dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Gross Severance Pay</dt>
                            <dd className="text-white font-semibold">{formatCurrency(result.grossSeverancePay)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Unused PTO Cash-Out Add-On</dt>
                            <dd className="text-[var(--neon-cyan)]">+{formatCurrency(result.unusedPtoPayoutAddon)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Federal Tax ({result.includeTaxEstimate ? `${result.federalTaxRatePct}%` : "Off"})</dt>
                            <dd className="text-amber-300">-{formatCurrency(result.federalTax)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">State Tax ({result.includeTaxEstimate ? `${result.stateTaxRatePct}%` : "Off"})</dt>
                            <dd className="text-amber-300">-{formatCurrency(result.stateTax)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">FICA ({result.includeTaxEstimate ? `${result.ficaTaxRatePct}%` : "Off"})</dt>
                            <dd className="text-amber-300">-{formatCurrency(result.ficaTax)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                            <dt className="text-white">Estimated Net Take-Home</dt>
                            <dd className="text-emerald-300">{formatCurrency(result.estimatedNetPackage)}</dd>
                        </div>
                    </dl>
                </div>

                <div className="card-neon rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                        <h2 className="font-display text-lg font-bold text-white">PTO, COBRA &amp; Legal Checklist</h2>
                        <ul className="space-y-2 text-xs text-[var(--text-secondary)] font-body leading-relaxed">
                            <li>
                                • <strong className="text-white">Add Unused Vacation Separately:</strong> Run your
                                accrued hours in our{" "}
                                <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                                    PTO payout calculator
                                </Link>{" "}
                                first, then paste the gross dollar amount into the PTO add-on field.
                            </li>
                            <li>
                                • <strong className="text-white">Lump Sum vs. Salary Continuation:</strong> Lump-sum
                                severance is commonly withheld at 22% federal supplemental tax; salary continuation
                                follows regular paycheck W-4 withholding and may extend benefits coverage.
                            </li>
                            <li>
                                • <strong className="text-white">OWBPA Review Window:</strong> Workers age 40+ asked
                                to sign a release generally get 21 days (or 45 days in a group layoff) to review before
                                signing.
                            </li>
                        </ul>
                    </div>
                    <p className="text-[11px] text-slate-400 border-t border-white/10 pt-3">
                        Planning estimate only — not legal, HR, or tax advice. Federal law does not mandate severance
                        pay; review your written separation agreement with an employment attorney or CPA.
                    </p>
                </div>
            </div>
        </div>
    );
}
