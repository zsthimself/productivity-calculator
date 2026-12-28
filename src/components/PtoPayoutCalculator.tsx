/**
 * [INPUT]: src/lib/ptoPayout 纯计算层；src/lib/numericInput 的 parseQueryNumber；src/components/NumericInput 受控数字输入组件
 * [OUTPUT]: 导出 PtoPayoutCalculator —— 时薪/年薪(÷2,080)双模式、小时/天数切换、可选联邦补充税(默认22%)+州税+FICA估算、Gross/Net实时结果卡、预设、分享链接与CSV导出
 * [POS]: src/components 的 /calculator/pto-payout 客户端套件，按 slug 懒加载，严守 A01/A02/A08 零豁免门禁
 * [PROTOCOL]: 变更时更新此头部，并同步更新 IndustrySuiteCalculatorClient 映射
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    DEFAULT_PTO_PAYOUT_INPUT,
    MAX_ANNUAL_HOURS,
    MAX_ANNUAL_SALARY,
    MAX_FEDERAL_TAX_PCT,
    MAX_FICA_TAX_PCT,
    MAX_HOURLY_RATE,
    MAX_HOURS_PER_DAY,
    MAX_PTO_DAYS,
    MAX_PTO_HOURS,
    MAX_STATE_TAX_PCT,
    PTO_PAYOUT_CSV_FILENAME,
    SAMPLE_HOURLY_PTO_INPUT,
    SAMPLE_SENIOR_PTO_INPUT,
    buildPtoPayoutCsv,
    buildPtoPayoutShareQuery,
    computePtoPayout,
    type PtoBalanceUnit,
    type PtoPayMode,
    type PtoPayoutInput,
} from "@/lib/ptoPayout";

function formatCurrency(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const ZERO_PTO_INPUT: PtoPayoutInput = {
    ...DEFAULT_PTO_PAYOUT_INPUT,
    hourlyRate: 0,
    annualSalary: 0,
    ptoHours: 0,
    ptoDays: 0,
};

export default function PtoPayoutCalculator() {
    const [payMode, setPayMode] = useState<PtoPayMode>(DEFAULT_PTO_PAYOUT_INPUT.payMode);
    const [hourlyRate, setHourlyRate] = useState(DEFAULT_PTO_PAYOUT_INPUT.hourlyRate);
    const [annualSalary, setAnnualSalary] = useState(DEFAULT_PTO_PAYOUT_INPUT.annualSalary);
    const [annualWorkHours, setAnnualWorkHours] = useState(DEFAULT_PTO_PAYOUT_INPUT.annualWorkHours);
    const [balanceUnit, setBalanceUnit] = useState<PtoBalanceUnit>(DEFAULT_PTO_PAYOUT_INPUT.balanceUnit);
    const [ptoHours, setPtoHours] = useState(DEFAULT_PTO_PAYOUT_INPUT.ptoHours);
    const [ptoDays, setPtoDays] = useState(DEFAULT_PTO_PAYOUT_INPUT.ptoDays);
    const [hoursPerDay, setHoursPerDay] = useState(DEFAULT_PTO_PAYOUT_INPUT.hoursPerDay);
    const [includeTaxEstimate, setIncludeTaxEstimate] = useState(DEFAULT_PTO_PAYOUT_INPUT.includeTaxEstimate);
    const [federalTaxRatePct, setFederalTaxRatePct] = useState(DEFAULT_PTO_PAYOUT_INPUT.federalTaxRatePct);
    const [stateTaxRatePct, setStateTaxRatePct] = useState(DEFAULT_PTO_PAYOUT_INPUT.stateTaxRatePct);
    const [ficaTaxRatePct, setFicaTaxRatePct] = useState(DEFAULT_PTO_PAYOUT_INPUT.ficaTaxRatePct);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined" || !window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const modeParam = params.get("mode");
            if (modeParam === "hourly" || modeParam === "salary") setPayMode(modeParam);
            const unitParam = params.get("unit");
            if (unitParam === "hours" || unitParam === "days") setBalanceUnit(unitParam);
            const taxParam = params.get("tax");
            if (taxParam === "0" || taxParam === "1") setIncludeTaxEstimate(taxParam === "1");

            const rate = parseQueryNumber(params, "rate");
            if (rate !== null && rate >= 0) setHourlyRate(rate);
            const salary = parseQueryNumber(params, "salary");
            if (salary !== null && salary >= 0) setAnnualSalary(salary);
            const annual = parseQueryNumber(params, "annual");
            if (annual !== null && annual > 0) setAnnualWorkHours(annual);
            const hours = parseQueryNumber(params, "hours");
            if (hours !== null && hours >= 0) setPtoHours(hours);
            const days = parseQueryNumber(params, "days");
            if (days !== null && days >= 0) setPtoDays(days);
            const hpd = parseQueryNumber(params, "hpd");
            if (hpd !== null && hpd > 0) setHoursPerDay(hpd);
            const fed = parseQueryNumber(params, "fed");
            if (fed !== null && fed >= 0) setFederalTaxRatePct(fed);
            const state = parseQueryNumber(params, "state");
            if (state !== null && state >= 0) setStateTaxRatePct(state);
            const fica = parseQueryNumber(params, "fica");
            if (fica !== null && fica >= 0) setFicaTaxRatePct(fica);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: PtoPayoutInput = useMemo(
        () => ({
            payMode,
            hourlyRate,
            annualSalary,
            annualWorkHours,
            balanceUnit,
            ptoHours,
            ptoDays,
            hoursPerDay,
            includeTaxEstimate,
            federalTaxRatePct,
            stateTaxRatePct,
            ficaTaxRatePct,
        }),
        [
            payMode,
            hourlyRate,
            annualSalary,
            annualWorkHours,
            balanceUnit,
            ptoHours,
            ptoDays,
            hoursPerDay,
            includeTaxEstimate,
            federalTaxRatePct,
            stateTaxRatePct,
            ficaTaxRatePct,
        ]
    );

    const result = useMemo(() => computePtoPayout(input), [input]);

    const applyPreset = useCallback((preset: PtoPayoutInput) => {
        setPayMode(preset.payMode);
        setHourlyRate(preset.hourlyRate);
        setAnnualSalary(preset.annualSalary);
        setAnnualWorkHours(preset.annualWorkHours);
        setBalanceUnit(preset.balanceUnit);
        setPtoHours(preset.ptoHours);
        setPtoDays(preset.ptoDays);
        setHoursPerDay(preset.hoursPerDay);
        setIncludeTaxEstimate(preset.includeTaxEstimate);
        setFederalTaxRatePct(preset.federalTaxRatePct);
        setStateTaxRatePct(preset.stateTaxRatePct);
        setFicaTaxRatePct(preset.ficaTaxRatePct);
    }, []);

    const handleExportCsv = useCallback(() => {
        const csv = buildPtoPayoutCsv(result);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = PTO_PAYOUT_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [result]);

    const handleCopyLink = useCallback(async () => {
        if (typeof window === "undefined") return;
        const query = buildPtoPayoutShareQuery(input);
        const url = `${window.location.origin}${window.location.pathname}?${query}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback silently if clipboard permission is unavailable
        }
    }, [input]);

    return (
        <div className="space-y-6">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                {/* Mode Toggles & Presets */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-xl border border-white/10 bg-slate-900/60 p-1">
                            <button
                                type="button"
                                data-pay-mode="salary"
                                onClick={() => setPayMode("salary")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                    payMode === "salary"
                                        ? "bg-[var(--neon-cyan)] text-black font-bold"
                                        : "text-slate-300 hover:text-white"
                                }`}
                            >
                                Annual Salary (÷ 2,080)
                            </button>
                            <button
                                type="button"
                                data-pay-mode="hourly"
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

                        <div className="inline-flex rounded-xl border border-white/10 bg-slate-900/60 p-1">
                            <button
                                type="button"
                                data-balance-unit="hours"
                                onClick={() => setBalanceUnit("hours")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                    balanceUnit === "hours"
                                        ? "bg-emerald-400 text-black font-bold"
                                        : "text-slate-300 hover:text-white"
                                }`}
                            >
                                PTO Hours
                            </button>
                            <button
                                type="button"
                                data-balance-unit="days"
                                onClick={() => setBalanceUnit("days")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                    balanceUnit === "days"
                                        ? "bg-emerald-400 text-black font-bold"
                                        : "text-slate-300 hover:text-white"
                                }`}
                            >
                                PTO Days
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            data-pto-preset="hourly_48"
                            onClick={() => applyPreset(SAMPLE_HOURLY_PTO_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> $32/hr · 48h
                        </button>
                        <button
                            type="button"
                            data-pto-preset="senior_120"
                            onClick={() => applyPreset(SAMPLE_SENIOR_PTO_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> $124.8k · 15d
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset(ZERO_PTO_INPUT)}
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
                            onClick={() => applyPreset(DEFAULT_PTO_PAYOUT_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-300 hover:border-white/40"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                    </div>
                </div>

                {/* Pay Rate & PTO Balance Inputs */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {payMode === "salary" ? (
                        <>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Annual Salary ($)</span>
                                <NumericInput
                                    id="pto-annual-salary"
                                    min={0}
                                    max={MAX_ANNUAL_SALARY}
                                    emptyFallback={0}
                                    value={annualSalary}
                                    onValueChange={setAnnualSalary}
                                    aria-label="Annual salary in US dollars"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Annual Hours Divisor</span>
                                <NumericInput
                                    id="pto-annual-hours"
                                    min={1}
                                    max={MAX_ANNUAL_HOURS}
                                    emptyFallback={2080}
                                    value={annualWorkHours}
                                    onValueChange={setAnnualWorkHours}
                                    aria-label="Annual work hours divisor (default 2080)"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                        </>
                    ) : (
                        <label className="block space-y-1.5 sm:col-span-2">
                            <span className="text-xs uppercase font-mono text-slate-400">Hourly Wage ($/hr)</span>
                            <NumericInput
                                id="pto-hourly-rate"
                                min={0}
                                max={MAX_HOURLY_RATE}
                                emptyFallback={0}
                                value={hourlyRate}
                                onValueChange={setHourlyRate}
                                aria-label="Hourly wage in US dollars"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                    )}

                    {balanceUnit === "hours" ? (
                        <>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Unused Accrued PTO (Hours)</span>
                                <NumericInput
                                    id="pto-unused-hours"
                                    min={0}
                                    max={MAX_PTO_HOURS}
                                    emptyFallback={0}
                                    value={ptoHours}
                                    onValueChange={setPtoHours}
                                    aria-label="Unused accrued PTO hours"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Workday Length (Hrs/Day)</span>
                                <NumericInput
                                    id="pto-hours-per-day"
                                    min={1}
                                    max={MAX_HOURS_PER_DAY}
                                    emptyFallback={8}
                                    value={hoursPerDay}
                                    onValueChange={setHoursPerDay}
                                    aria-label="Standard workday length in hours"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                        </>
                    ) : (
                        <>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Unused Accrued PTO (Days)</span>
                                <NumericInput
                                    id="pto-unused-days"
                                    min={0}
                                    max={MAX_PTO_DAYS}
                                    emptyFallback={0}
                                    value={ptoDays}
                                    onValueChange={setPtoDays}
                                    aria-label="Unused accrued PTO days"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs uppercase font-mono text-slate-400">Hours per PTO Day</span>
                                <NumericInput
                                    id="pto-hours-per-day"
                                    min={1}
                                    max={MAX_HOURS_PER_DAY}
                                    emptyFallback={8}
                                    value={hoursPerDay}
                                    onValueChange={setHoursPerDay}
                                    aria-label="Hours per PTO day"
                                    className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                                />
                            </label>
                        </>
                    )}
                </div>

                {/* Optional Tax Withholding Section */}
                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={includeTaxEstimate}
                                onChange={(e) => setIncludeTaxEstimate(e.target.checked)}
                                aria-label="Include optional tax withholding estimate"
                                className="h-4 w-4 accent-[var(--neon-cyan)] rounded"
                            />
                            <span className="text-xs sm:text-sm font-mono text-white font-semibold">
                                Estimate After-Tax Net Payout (Optional Withholding)
                            </span>
                        </label>
                        {includeTaxEstimate ? (
                            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                                <button
                                    type="button"
                                    onClick={() => setStateTaxRatePct(0)}
                                    className="px-2 py-1 rounded border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                                >
                                    0% State (TX/FL/WA)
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
                                <span className="text-xs uppercase font-mono text-slate-400">
                                    Federal Supplemental Tax (%)
                                </span>
                                <NumericInput
                                    id="pto-fed-tax"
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
                                <span className="text-xs uppercase font-mono text-slate-400">
                                    State Income Tax (%)
                                </span>
                                <NumericInput
                                    id="pto-state-tax"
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
                                <span className="text-xs uppercase font-mono text-slate-400">
                                    FICA (SS 6.2% + Med 1.45%) (%)
                                </span>
                                <NumericInput
                                    id="pto-fica-tax"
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
                    <p className="text-xs uppercase font-mono text-slate-400">Gross PTO Payout</p>
                    <p data-result="gross-payout" className="font-display text-2xl font-bold text-white">
                        {formatCurrency(result.grossPayout)}
                    </p>
                    <p className="text-xs text-[var(--neon-cyan)]">
                        {result.unusedPtoHours.toFixed(2)} hrs ({result.equivalentDays.toFixed(2)} days)
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-emerald-500/50 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Estimated Net Payout</p>
                    <p data-result="net-payout" className="font-display text-2xl font-bold text-emerald-300">
                        {formatCurrency(result.netPayout)}
                    </p>
                    <p className="text-xs text-slate-400">
                        {result.includeTaxEstimate ? "After estimated withholding" : "Tax estimate toggled off"}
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
                    <p className="text-xs uppercase font-mono text-slate-400">Effective Hourly Rate</p>
                    <p data-result="hourly-rate" className="font-display text-2xl font-bold text-white">
                        {formatCurrency(result.effectiveHourlyRate)}/hr
                    </p>
                    <p className="text-xs text-slate-400">{formatCurrency(result.dailyRate)} per {result.hoursPerDay}h day</p>
                </div>
            </div>

            {/* Itemized Breakdown & Compliance Notice */}
            <div className="grid gap-4 md:grid-cols-2 tabular-nums">
                <div className="card-neon rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-lg font-bold text-white">PTO Payout Breakdown</h2>
                    <dl className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Pay Conversion</dt>
                            <dd className="text-white">
                                {result.payMode === "salary"
                                    ? `${formatCurrency(annualSalary)} ÷ ${result.annualWorkHours}h = ${formatCurrency(result.effectiveHourlyRate)}/hr`
                                    : `${formatCurrency(result.effectiveHourlyRate)}/hr direct`}
                            </dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Gross PTO Payout</dt>
                            <dd className="text-white font-semibold">{formatCurrency(result.grossPayout)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">
                                Federal Supplemental ({result.includeTaxEstimate ? `${result.federalTaxRatePct}%` : "Off"})
                            </dt>
                            <dd className="text-amber-300">-{formatCurrency(result.federalTax)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">
                                State Income Tax ({result.includeTaxEstimate ? `${result.stateTaxRatePct}%` : "Off"})
                            </dt>
                            <dd className="text-amber-300">-{formatCurrency(result.stateTax)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">
                                FICA ({result.includeTaxEstimate ? `${result.ficaTaxRatePct}%` : "Off"})
                            </dt>
                            <dd className="text-amber-300">-{formatCurrency(result.ficaTax)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                            <dt className="text-white">Estimated Net Payout</dt>
                            <dd className="text-emerald-300">{formatCurrency(result.netPayout)}</dd>
                        </div>
                    </dl>
                </div>

                <div className="card-neon rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                        <h2 className="font-display text-lg font-bold text-white">Withholding &amp; Policy Checklist</h2>
                        <ul className="space-y-2 text-xs text-[var(--text-secondary)] font-body leading-relaxed">
                            <li>
                                • <strong className="text-white">Supplemental vs. Aggregate:</strong> Many US payroll
                                providers withhold 22% federal tax on lump-sum PTO checks; others combine PTO with your
                                final paycheck and withhold using W-4 brackets.
                            </li>
                            <li>
                                • <strong className="text-white">Accrued vs. Front-Loaded:</strong> Only earned,
                                unused PTO is typically eligible for payout. Unearned front-loaded balances are often
                                prorated to your separation date.
                            </li>
                            <li>
                                • <strong className="text-white">Local &amp; Benefit Deductions:</strong> City taxes,
                                401(k) elections, or final health-premium adjustments may reduce actual net pay.
                            </li>
                        </ul>
                    </div>
                    <p className="text-[11px] text-slate-400 border-t border-white/10 pt-3">
                        Planning estimate only — not legal, payroll, or tax advice. Confirm payout eligibility and exact
                        withholding with your HR department and state labor agency.
                    </p>
                </div>
            </div>
        </div>
    );
}
