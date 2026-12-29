/**
 * [INPUT]: src/lib/bonusTax 纯计算层；src/lib/numericInput 的 parseQueryNumber；src/components/NumericInput 受控数字输入组件
 * [OUTPUT]: 导出 BonusTaxCalculator —— IRS Pub. 15 Percentage (22%/37% 超 $1M) vs Aggregate 双方法并排对比、401(k) 扣减、2026 FICA ($184,500 社保封顶 + $200k 附加医保)、州税、预设、分享与 CSV 导出
 * [POS]: src/components 的 /calculator/bonus-tax 客户端套件，按 slug 懒加载，严守 A01/A02/A08 零豁免门禁
 * [PROTOCOL]: 变更时更新此头部，并同步更新 IndustrySuiteCalculatorClient 映射
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import { parseQueryNumber } from "@/lib/numericInput";
import type { FilingStatus } from "@/lib/takeHomePay";
import {
    BONUS_TAX_CSV_FILENAME,
    DEFAULT_BONUS_TAX_INPUT,
    MAX_BONUS_AMOUNT,
    MAX_PRIOR_YTD_SUPPLEMENTAL,
    MAX_REGULAR_ANNUAL_SALARY,
    MAX_RETIREMENT_401K_PCT,
    MAX_STATE_TAX_PCT,
    MAX_YTD_REGULAR_WAGES,
    SAMPLE_EXECUTIVE_BONUS_INPUT,
    SAMPLE_TECH_BONUS_INPUT,
    SS_WAGE_BASE_2026,
    buildBonusTaxCsv,
    buildBonusTaxShareQuery,
    computeBonusTax,
    type BonusPayFrequency,
    type BonusTaxInput,
} from "@/lib/bonusTax";

function formatCurrency(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const ZERO_BONUS_INPUT: BonusTaxInput = {
    ...DEFAULT_BONUS_TAX_INPUT,
    bonusAmount: 0,
    priorYtdSupplemental: 0,
    retirement401kPct: 0,
};

export default function BonusTaxCalculator() {
    const [bonusAmount, setBonusAmount] = useState(DEFAULT_BONUS_TAX_INPUT.bonusAmount);
    const [priorYtdSupplemental, setPriorYtdSupplemental] = useState(DEFAULT_BONUS_TAX_INPUT.priorYtdSupplemental);
    const [regularAnnualSalary, setRegularAnnualSalary] = useState(DEFAULT_BONUS_TAX_INPUT.regularAnnualSalary);
    const [payFrequency, setPayFrequency] = useState<BonusPayFrequency>(DEFAULT_BONUS_TAX_INPUT.payFrequency);
    const [filingStatus, setFilingStatus] = useState<FilingStatus>(DEFAULT_BONUS_TAX_INPUT.filingStatus);
    const [ytdRegularWages, setYtdRegularWages] = useState(DEFAULT_BONUS_TAX_INPUT.ytdRegularWages);
    const [retirement401kPct, setRetirement401kPct] = useState(DEFAULT_BONUS_TAX_INPUT.retirement401kPct);
    const [stateTaxRatePct, setStateTaxRatePct] = useState(DEFAULT_BONUS_TAX_INPUT.stateTaxRatePct);
    const [includeFica, setIncludeFica] = useState(DEFAULT_BONUS_TAX_INPUT.includeFica);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined" || !window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const freq = params.get("freq");
            if (freq === "weekly" || freq === "biweekly" || freq === "semimonthly" || freq === "monthly") {
                setPayFrequency(freq);
            }
            const status = params.get("status");
            if (status === "single" || status === "married" || status === "hoh") {
                setFilingStatus(status);
            }
            const ficaParam = params.get("fica");
            if (ficaParam === "0" || ficaParam === "1") {
                setIncludeFica(ficaParam === "1");
            }
            const bonus = parseQueryNumber(params, "bonus");
            if (bonus !== null && bonus >= 0) setBonusAmount(bonus);
            const ytdsup = parseQueryNumber(params, "ytdsup");
            if (ytdsup !== null && ytdsup >= 0) setPriorYtdSupplemental(ytdsup);
            const salary = parseQueryNumber(params, "salary");
            if (salary !== null && salary >= 0) setRegularAnnualSalary(salary);
            const ytdw = parseQueryNumber(params, "ytdw");
            if (ytdw !== null && ytdw >= 0) setYtdRegularWages(ytdw);
            const k401 = parseQueryNumber(params, "k401");
            if (k401 !== null && k401 >= 0) setRetirement401kPct(k401);
            const state = parseQueryNumber(params, "state");
            if (state !== null && state >= 0) setStateTaxRatePct(state);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: BonusTaxInput = useMemo(
        () => ({
            bonusAmount,
            priorYtdSupplemental,
            regularAnnualSalary,
            payFrequency,
            filingStatus,
            ytdRegularWages,
            retirement401kPct,
            stateTaxRatePct,
            includeFica,
        }),
        [
            bonusAmount,
            priorYtdSupplemental,
            regularAnnualSalary,
            payFrequency,
            filingStatus,
            ytdRegularWages,
            retirement401kPct,
            stateTaxRatePct,
            includeFica,
        ]
    );

    const result = useMemo(() => computeBonusTax(input), [input]);

    const applyPreset = useCallback((preset: BonusTaxInput) => {
        setBonusAmount(preset.bonusAmount);
        setPriorYtdSupplemental(preset.priorYtdSupplemental);
        setRegularAnnualSalary(preset.regularAnnualSalary);
        setPayFrequency(preset.payFrequency);
        setFilingStatus(preset.filingStatus);
        setYtdRegularWages(preset.ytdRegularWages);
        setRetirement401kPct(preset.retirement401kPct);
        setStateTaxRatePct(preset.stateTaxRatePct);
        setIncludeFica(preset.includeFica);
    }, []);

    const handleExportCsv = useCallback(() => {
        const csv = buildBonusTaxCsv(result);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = BONUS_TAX_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [result]);

    const handleCopyLink = useCallback(async () => {
        if (typeof window === "undefined") return;
        const query = buildBonusTaxShareQuery(input);
        const url = `${window.location.origin}${window.location.pathname}?${query}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Ignore clipboard errors in restricted environments
        }
    }, [input]);

    const pct = result.percentageMethod;
    const agg = result.aggregateMethod;

    return (
        <div className="space-y-6">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                {/* Presets & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            data-bonus-preset="default_10k"
                            onClick={() => applyPreset(DEFAULT_BONUS_TAX_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> $10k Year-End
                        </button>
                        <button
                            type="button"
                            data-bonus-preset="tech_25k"
                            onClick={() => applyPreset(SAMPLE_TECH_BONUS_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> $25k + 6% 401(k)
                        </button>
                        <button
                            type="button"
                            data-bonus-preset="exec_1200k"
                            onClick={() => applyPreset(SAMPLE_EXECUTIVE_BONUS_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> $1.2M (37% Tier)
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => applyPreset(ZERO_BONUS_INPUT)}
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
                            onClick={() => applyPreset(DEFAULT_BONUS_TAX_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-300 hover:border-white/40"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                    </div>
                </div>

                {/* Primary Inputs */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Gross Bonus Amount ($)</span>
                        <NumericInput
                            id="bonus-amount"
                            min={0}
                            max={MAX_BONUS_AMOUNT}
                            emptyFallback={0}
                            value={bonusAmount}
                            onValueChange={setBonusAmount}
                            aria-label="Gross bonus amount in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Prior YTD Bonuses ($)</span>
                        <NumericInput
                            id="bonus-prior-ytd"
                            min={0}
                            max={MAX_PRIOR_YTD_SUPPLEMENTAL}
                            emptyFallback={0}
                            value={priorYtdSupplemental}
                            onValueChange={setPriorYtdSupplemental}
                            aria-label="Prior year-to-date supplemental wages in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Regular Annual Salary ($)</span>
                        <NumericInput
                            id="bonus-regular-salary"
                            min={0}
                            max={MAX_REGULAR_ANNUAL_SALARY}
                            emptyFallback={0}
                            value={regularAnnualSalary}
                            onValueChange={setRegularAnnualSalary}
                            aria-label="Regular annual salary for aggregate comparison"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">YTD Regular Wages ($)</span>
                        <NumericInput
                            id="bonus-ytd-regular"
                            min={0}
                            max={MAX_YTD_REGULAR_WAGES}
                            emptyFallback={0}
                            value={ytdRegularWages}
                            onValueChange={setYtdRegularWages}
                            aria-label="Year-to-date regular wages for Social Security cap and Additional Medicare"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>

                {/* Filing, Frequency, 401k, State & FICA */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Pay Frequency (Aggregate)</span>
                        <select
                            id="bonus-pay-frequency"
                            value={payFrequency}
                            onChange={(e) => setPayFrequency(e.target.value as BonusPayFrequency)}
                            aria-label="Regular pay frequency"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm bg-slate-950"
                        >
                            <option value="weekly">Weekly (52/yr)</option>
                            <option value="biweekly">Biweekly (26/yr)</option>
                            <option value="semimonthly">Semi-Monthly (24/yr)</option>
                            <option value="monthly">Monthly (12/yr)</option>
                        </select>
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Filing Status (Aggregate)</span>
                        <select
                            id="bonus-filing-status"
                            value={filingStatus}
                            onChange={(e) => setFilingStatus(e.target.value as FilingStatus)}
                            aria-label="Federal tax filing status"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm bg-slate-950"
                        >
                            <option value="single">Single</option>
                            <option value="married">Married Filing Jointly</option>
                            <option value="hoh">Head of Household</option>
                        </select>
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Pre-Tax 401(k) on Bonus (%)</span>
                        <NumericInput
                            id="bonus-401k-pct"
                            min={0}
                            max={MAX_RETIREMENT_401K_PCT}
                            emptyFallback={0}
                            value={retirement401kPct}
                            onValueChange={setRetirement401kPct}
                            aria-label="Traditional 401(k) deferral percentage on bonus"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">State Tax Rate (%)</span>
                        <NumericInput
                            id="bonus-state-tax"
                            min={0}
                            max={MAX_STATE_TAX_PCT}
                            emptyFallback={0}
                            value={stateTaxRatePct}
                            onValueChange={setStateTaxRatePct}
                            aria-label="State income tax rate percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>

                {/* FICA & Quick State Toggles */}
                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={includeFica}
                            onChange={(e) => setIncludeFica(e.target.checked)}
                            aria-label="Include FICA Social Security and Medicare withholding"
                            className="h-4 w-4 accent-[var(--neon-cyan)] rounded"
                        />
                        <span className="text-xs font-mono text-white">
                            Include FICA (6.2% SS up to ${SS_WAGE_BASE_2026.toLocaleString()} + 1.45% Med + 0.9% &gt;$200k)
                        </span>
                    </label>
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                        <button
                            type="button"
                            onClick={() => setStateTaxRatePct(0)}
                            className="px-2 py-1 rounded border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            0% (TX/FL/WA)
                        </button>
                        <button
                            type="button"
                            onClick={() => setStateTaxRatePct(10.23)}
                            className="px-2 py-1 rounded border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            10.23% (CA Supp.)
                        </button>
                        <button
                            type="button"
                            onClick={() => setStateTaxRatePct(11.7)}
                            className="px-2 py-1 rounded border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            11.7% (NY Supp.)
                        </button>
                    </div>
                </div>
            </div>

            {/* Primary KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-emerald-500/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net Bonus (22%/37% Flat)</p>
                    <p data-result="pct-net-bonus" className="font-display text-2xl font-bold text-emerald-300">
                        {formatCurrency(pct.netBonus)}
                    </p>
                    <p className="text-xs text-slate-400">
                        {pct.effectiveTaxRatePct.toFixed(2)}% tax withheld
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/50 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net Bonus (Aggregate)</p>
                    <p data-result="agg-net-bonus" className="font-display text-2xl font-bold text-[var(--neon-cyan)]">
                        {formatCurrency(agg.netBonus)}
                    </p>
                    <p className="text-xs text-slate-400">
                        {agg.effectiveTaxRatePct.toFixed(2)}% tax withheld
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Federal Tax (Flat vs Agg.)</p>
                    <p data-result="pct-federal-tax" className="font-display text-2xl font-bold text-amber-300">
                        {formatCurrency(pct.federalTax)}
                    </p>
                    <p className="text-xs text-slate-400">
                        Aggregate est.: {formatCurrency(agg.federalTax)}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Total FICA + State Tax</p>
                    <p data-result="fica-state-total" className="font-display text-2xl font-bold text-white">
                        {formatCurrency(pct.totalFicaTax + pct.stateTax)}
                    </p>
                    <p className="text-xs text-slate-400">
                        FICA {formatCurrency(pct.totalFicaTax)} · State {formatCurrency(pct.stateTax)}
                    </p>
                </div>
            </div>

            {/* Side-by-Side Comparison Table */}
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-white">
                        Percentage Method vs. Aggregate Method Breakdown
                    </h2>
                    <span className="text-xs font-mono text-slate-400">
                        401(k) lowers federal/state tax only, not FICA
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm font-mono">
                        <thead className="bg-slate-900/90 text-xs uppercase text-white">
                            <tr>
                                <th className="px-4 py-3">Withholding Line</th>
                                <th className="px-4 py-3 text-right">Percentage Method (22%/37%)</th>
                                <th className="px-4 py-3 text-right">Aggregate Method (Combined)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            <tr>
                                <td className="px-4 py-2.5 text-slate-300">Gross Bonus</td>
                                <td className="px-4 py-2.5 text-right text-white">{formatCurrency(result.bonusAmount)}</td>
                                <td className="px-4 py-2.5 text-right text-white">{formatCurrency(result.bonusAmount)}</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2.5 text-slate-300">
                                    Pre-Tax 401(k) ({result.retirement401kPct}%)
                                </td>
                                <td className="px-4 py-2.5 text-right text-sky-300">-{formatCurrency(pct.retirement401kAmount)}</td>
                                <td className="px-4 py-2.5 text-right text-sky-300">-{formatCurrency(agg.retirement401kAmount)}</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2.5 text-slate-300">
                                    Federal Withholding
                                    {result.supplementalHighTierAmount > 0 ? " (22% + 37% over $1M)" : ""}
                                </td>
                                <td className="px-4 py-2.5 text-right text-amber-300">-{formatCurrency(pct.federalTax)}</td>
                                <td className="px-4 py-2.5 text-right text-amber-300">-{formatCurrency(agg.federalTax)}</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2.5 text-slate-300">State Tax ({result.stateTaxRatePct}%)</td>
                                <td className="px-4 py-2.5 text-right text-amber-300">-{formatCurrency(pct.stateTax)}</td>
                                <td className="px-4 py-2.5 text-right text-amber-300">-{formatCurrency(agg.stateTax)}</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2.5 text-slate-300">Social Security (6.2%, 2026 Cap $184,500)</td>
                                <td className="px-4 py-2.5 text-right text-amber-300">-{formatCurrency(pct.socialSecurityTax)}</td>
                                <td className="px-4 py-2.5 text-right text-amber-300">-{formatCurrency(agg.socialSecurityTax)}</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2.5 text-slate-300">Medicare (1.45%) + Addl. Medicare (0.9% &gt;$200k)</td>
                                <td className="px-4 py-2.5 text-right text-amber-300">
                                    -{formatCurrency(pct.medicareTax + pct.additionalMedicareTax)}
                                </td>
                                <td className="px-4 py-2.5 text-right text-amber-300">
                                    -{formatCurrency(agg.medicareTax + agg.additionalMedicareTax)}
                                </td>
                            </tr>
                            <tr className="bg-slate-900/70 font-bold">
                                <td className="px-4 py-3 text-white">Estimated Net Take-Home Bonus</td>
                                <td className="px-4 py-3 text-right text-emerald-300">{formatCurrency(pct.netBonus)}</td>
                                <td className="px-4 py-3 text-right text-[var(--neon-cyan)]">{formatCurrency(agg.netBonus)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="text-[11px] text-slate-400">
                    Planning estimate only — not tax, payroll, or legal advice. Both withholding methods reconcile to the
                    exact same annual federal tax liability on Form 1040. Additional Medicare 0.9% threshold is $200,000
                    for employer withholding ($250,000 MFJ / $125,000 MFS on Form 8959).
                </p>
            </div>
        </div>
    );
}
