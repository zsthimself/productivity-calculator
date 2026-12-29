/**
 * [INPUT]: src/lib/mileageReimbursement 纯计算层；src/lib/numericInput 的 parseQueryNumber；src/components/NumericInput 受控数字输入组件
 * [OUTPUT]: 导出 MileageReimbursementCalculator —— 2025/2026 H1/2026 H2/2027 官方 IRS 标准里程费率切换、商业/医疗/慈善场景、往返程开关、自定义费率与免税安全港/超额应税拆分、预设、分享与 CSV 导出
 * [POS]: src/components 的 /calculator/mileage-reimbursement 客户端套件，按 slug 懒加载，严守 A01/A02/A08 零豁免门禁
 * [PROTOCOL]: 变更时更新此头部，并同步更新 IndustrySuiteCalculatorClient 映射
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    DEFAULT_MILEAGE_INPUT,
    IRS_MILEAGE_RATES,
    MAX_CUSTOM_RATE,
    MAX_ONE_WAY_MILES,
    MAX_TOLLS_AND_PARKING,
    MAX_TRIPS,
    MILEAGE_REIMBURSEMENT_CSV_FILENAME,
    SAMPLE_2027_FIELD_INPUT,
    SAMPLE_MEDICAL_CHARITY_INPUT,
    buildMileageReimbursementCsv,
    buildMileageShareQuery,
    computeMileageReimbursement,
    type MileagePurpose,
    type MileageRateMode,
    type MileageReimbursementInput,
    type MileageTaxPeriod,
} from "@/lib/mileageReimbursement";

function formatCurrency(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const ZERO_MILEAGE_INPUT: MileageReimbursementInput = {
    ...DEFAULT_MILEAGE_INPUT,
    milesPerLeg: 0,
    numberOfTrips: 1,
    tollsAndParking: 0,
};

const PERIOD_LIST: MileageTaxPeriod[] = ["2026_h2", "2027", "2026_h1", "2025"];

export default function MileageReimbursementCalculator() {
    const [taxPeriod, setTaxPeriod] = useState<MileageTaxPeriod>(DEFAULT_MILEAGE_INPUT.taxPeriod);
    const [purpose, setPurpose] = useState<MileagePurpose>(DEFAULT_MILEAGE_INPUT.purpose);
    const [rateMode, setRateMode] = useState<MileageRateMode>(DEFAULT_MILEAGE_INPUT.rateMode);
    const [customRatePerMile, setCustomRatePerMile] = useState(DEFAULT_MILEAGE_INPUT.customRatePerMile);
    const [milesPerLeg, setMilesPerLeg] = useState(DEFAULT_MILEAGE_INPUT.milesPerLeg);
    const [roundTrip, setRoundTrip] = useState(DEFAULT_MILEAGE_INPUT.roundTrip);
    const [numberOfTrips, setNumberOfTrips] = useState(DEFAULT_MILEAGE_INPUT.numberOfTrips);
    const [tollsAndParking, setTollsAndParking] = useState(DEFAULT_MILEAGE_INPUT.tollsAndParking);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined" || !window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const period = params.get("period");
            if (period === "2026_h2" || period === "2027" || period === "2026_h1" || period === "2025") {
                setTaxPeriod(period);
            }
            const p = params.get("purpose");
            if (p === "business" || p === "medical" || p === "charity") {
                setPurpose(p);
            }
            const rmode = params.get("rmode");
            if (rmode === "irs" || rmode === "custom") {
                setRateMode(rmode);
            }
            const rt = params.get("rt");
            if (rt === "0" || rt === "1") {
                setRoundTrip(rt === "1");
            }
            const crate = parseQueryNumber(params, "crate");
            if (crate !== null && crate >= 0) setCustomRatePerMile(crate);
            const miles = parseQueryNumber(params, "miles");
            if (miles !== null && miles >= 0) setMilesPerLeg(miles);
            const trips = parseQueryNumber(params, "trips");
            if (trips !== null && trips >= 0) setNumberOfTrips(Math.floor(trips));
            const tolls = parseQueryNumber(params, "tolls");
            if (tolls !== null && tolls >= 0) setTollsAndParking(tolls);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: MileageReimbursementInput = useMemo(
        () => ({
            taxPeriod,
            purpose,
            rateMode,
            customRatePerMile,
            milesPerLeg,
            roundTrip,
            numberOfTrips,
            tollsAndParking,
        }),
        [taxPeriod, purpose, rateMode, customRatePerMile, milesPerLeg, roundTrip, numberOfTrips, tollsAndParking]
    );

    const result = useMemo(() => computeMileageReimbursement(input), [input]);

    const applyPreset = useCallback((preset: MileageReimbursementInput) => {
        setTaxPeriod(preset.taxPeriod);
        setPurpose(preset.purpose);
        setRateMode(preset.rateMode);
        setCustomRatePerMile(preset.customRatePerMile);
        setMilesPerLeg(preset.milesPerLeg);
        setRoundTrip(preset.roundTrip);
        setNumberOfTrips(preset.numberOfTrips);
        setTollsAndParking(preset.tollsAndParking);
    }, []);

    const handleExportCsv = useCallback(() => {
        const csv = buildMileageReimbursementCsv(result);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = MILEAGE_REIMBURSEMENT_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [result]);

    const handleCopyLink = useCallback(async () => {
        if (typeof window === "undefined") return;
        const query = buildMileageShareQuery(input);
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
                {/* Tax Year / Period Selector & Presets */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                        {PERIOD_LIST.map((pid) => {
                            const meta = IRS_MILEAGE_RATES[pid];
                            return (
                                <button
                                    key={pid}
                                    type="button"
                                    data-mileage-period={pid}
                                    onClick={() => {
                                        setTaxPeriod(pid);
                                        setRateMode("irs");
                                    }}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                        taxPeriod === pid && rateMode === "irs"
                                            ? "bg-[var(--neon-cyan)] text-black font-bold"
                                            : "border border-white/15 text-slate-300 hover:border-[var(--neon-cyan)]"
                                    }`}
                                >
                                    {meta.label}
                                </button>
                            );
                        })}
                        <button
                            type="button"
                            data-mileage-mode="custom"
                            onClick={() => {
                                setRateMode("custom");
                                setCustomRatePerMile(result.irsBenchmarkRate);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                rateMode === "custom"
                                    ? "bg-amber-400 text-black font-bold"
                                    : "border border-white/15 text-slate-300 hover:border-amber-400"
                            }`}
                        >
                            Custom $/mi
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            data-mileage-preset="field_2027"
                            onClick={() => applyPreset(SAMPLE_2027_FIELD_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> 2027 Field (500 mi)
                        </button>
                        <button
                            type="button"
                            data-mileage-preset="medical"
                            onClick={() => applyPreset(SAMPLE_MEDICAL_CHARITY_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> Medical Trips
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset(ZERO_MILEAGE_INPUT)}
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
                            onClick={() => applyPreset(DEFAULT_MILEAGE_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-300 hover:border-white/40"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                    </div>
                </div>

                {/* Purpose Switcher & Round-Trip Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex flex-wrap rounded-xl border border-white/10 bg-slate-900/60 p-1 gap-1">
                        {(
                            [
                                ["business", "Business"],
                                ["medical", "Medical / Military Moving"],
                                ["charity", "Charity (14¢)"],
                            ] as const
                        ).map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                data-mileage-purpose={key}
                                onClick={() => setPurpose(key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                    purpose === key
                                        ? "bg-emerald-400 text-black font-bold"
                                        : "text-slate-300 hover:text-white"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <label className="inline-flex items-center gap-2.5 cursor-pointer rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2">
                        <input
                            id="mileage-round-trip"
                            type="checkbox"
                            checked={roundTrip}
                            onChange={(e) => setRoundTrip(e.target.checked)}
                            aria-label="Round-trip toggle doubles one-way distance"
                            className="h-4 w-4 accent-[var(--neon-cyan)] rounded"
                        />
                        <span className="text-xs font-mono text-white font-semibold">
                            Round Trip (× 2 Distance)
                        </span>
                    </label>
                </div>

                {/* Numeric Inputs */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">
                            {roundTrip ? "One-Way Distance (Miles)" : "Trip Distance (Miles)"}
                        </span>
                        <NumericInput
                            id="mileage-miles"
                            min={0}
                            max={MAX_ONE_WAY_MILES}
                            emptyFallback={0}
                            value={milesPerLeg}
                            onValueChange={setMilesPerLeg}
                            aria-label="Distance in miles"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Number of Trips</span>
                        <NumericInput
                            id="mileage-trips"
                            min={0}
                            max={MAX_TRIPS}
                            emptyFallback={1}
                            value={numberOfTrips}
                            onValueChange={(v) => setNumberOfTrips(Math.floor(v))}
                            aria-label="Number of trips"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">
                            {rateMode === "custom" ? "Custom Rate ($/Mile)" : "Active IRS Rate ($/Mile)"}
                        </span>
                        {rateMode === "custom" ? (
                            <NumericInput
                                id="mileage-custom-rate"
                                min={0}
                                max={MAX_CUSTOM_RATE}
                                emptyFallback={0}
                                value={customRatePerMile}
                                onValueChange={setCustomRatePerMile}
                                aria-label="Custom reimbursement rate in dollars per mile"
                                className="input-neon w-full px-3 py-2 rounded-xl text-amber-300 font-mono text-sm"
                            />
                        ) : (
                            <div className="input-neon w-full px-3 py-2 rounded-xl text-[var(--neon-cyan)] font-mono text-sm bg-slate-950/70">
                                ${result.irsBenchmarkRate.toFixed(3)}/mi ({result.periodMeta.irsCitation})
                            </div>
                        )}
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Tolls &amp; Parking ($)</span>
                        <NumericInput
                            id="mileage-tolls"
                            min={0}
                            max={MAX_TOLLS_AND_PARKING}
                            emptyFallback={0}
                            value={tollsAndParking}
                            onValueChange={setTollsAndParking}
                            aria-label="Reimbursable tolls and parking in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
            </div>

            {/* Primary KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-emerald-500/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Total Expense Claim</p>
                    <p data-result="total-claim" className="font-display text-2xl font-bold text-emerald-300">
                        {formatCurrency(result.totalExpenseClaim)}
                    </p>
                    <p className="text-xs text-slate-400">
                        {formatCurrency(result.reimbursementPerTrip)} avg per trip
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/50 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Mileage Reimbursement</p>
                    <p data-result="mileage-amount" className="font-display text-2xl font-bold text-white">
                        {formatCurrency(result.mileageReimbursement)}
                    </p>
                    <p className="text-xs text-[var(--neon-cyan)]">
                        {result.totalMiles.toLocaleString("en-US")} mi × ${result.appliedRatePerMile.toFixed(3)}/mi
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Tax-Free IRS Safe Harbor</p>
                    <p data-result="tax-free-amount" className="font-display text-2xl font-bold text-emerald-300">
                        {formatCurrency(result.taxFreeSafeHarbor)}
                    </p>
                    <p className="text-xs text-slate-400">
                        Benchmark: ${result.irsBenchmarkRate.toFixed(3)}/mi
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Taxable Excess (If Over IRS)</p>
                    <p
                        data-result="taxable-excess"
                        className={`font-display text-2xl font-bold ${
                            result.rateExceedsIrsLimit ? "text-amber-300" : "text-slate-300"
                        }`}
                    >
                        {formatCurrency(result.taxableExcessAmount)}
                    </p>
                    <p className="text-xs text-slate-400">
                        {result.rateExceedsIrsLimit
                            ? "Above IRS rate: report excess as W-2 wages"
                            : "Within IRS tax-free safe harbor"}
                    </p>
                </div>
            </div>

            {/* Summary & Compliance Box */}
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-white">
                    Tax-Free Accountable Plan &amp; Period Summary
                </h2>
                <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">
                    Selected IRS benchmark: <strong className="text-white">{result.periodMeta.label}</strong> (
                    {result.periodMeta.effectiveWindow}, {result.periodMeta.irsCitation}) —{" "}
                    <strong className="text-[var(--neon-cyan)]">
                        ${result.irsBenchmarkRate.toFixed(3)}/mile
                    </strong>{" "}
                    for {result.purpose}. Under an IRS Accountable Plan, employer mileage reimbursements at or below the
                    active IRS business rate are excluded from employee W-2 taxable income. Reimbursable business tolls
                    and non-commuting parking ({formatCurrency(result.tollsAndParking)}) are added separately.
                </p>
                <p className="text-[11px] text-slate-400 border-t border-white/10 pt-3">
                    Planning estimate only — not tax or legal advice. Daily commuting between home and a regular
                    workplace is not reimbursable tax-free. Verify substantiation logs and state rules (e.g., CA Labor
                    Code § 2802) with your employer or CPA.
                </p>
            </div>
        </div>
    );
}
