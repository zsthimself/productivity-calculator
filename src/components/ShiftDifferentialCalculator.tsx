/**
 * [INPUT]: React useState, lucide-react 图标, src/components/NumericInput, src/lib/shiftDifferential
 * [OUTPUT]: ShiftDifferentialCalculator 三模式计算器 + Compare 2 Shift Offers 双班次年薪差额对比一键预设（Day vs 2nd/3rd/Weekend/RN Night）
 * [POS]: src/components/ShiftDifferentialCalculator.tsx 为 /calculator/shift-differential 提供 SSR 可交互的班次津贴计算与报价对比（BL-327）
 * [PROTOCOL]: 变更时更新此头部，并维持 A01/A02 全组件零违规（全部数值输入走 <NumericInput />）
 */
"use client";

import React, { useState } from "react";
import { Calculator as CalcIcon, Moon } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import {
    SHIFT_OFFER_PRESETS,
    computeShiftOfferComparison,
    type PremiumType,
    type ShiftOfferPreset,
} from "@/lib/shiftDifferential";

type Mode = "percent" | "flat" | "split";

const DIFF_PRESETS = [
    { label: "+10% Evening", value: 10 },
    { label: "+15% Night", value: 15 },
    { label: "+20% Weekend", value: 20 },
];

function money(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

interface FieldProps {
    id: string;
    label: string;
    value: number;
    onChange: (v: number) => void;
    step?: number;
    max?: number;
}

function Field({ id, label, value, onChange, step = 1, max }: FieldProps) {
    return (
        <div>
            <label htmlFor={id} className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                {label}
            </label>
            <NumericInput
                id={id}
                min={0}
                max={max}
                step={step}
                value={value}
                onValueChange={onChange}
                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
            />
        </div>
    );
}

interface StatProps {
    label: string;
    value: string;
    note: string;
    tone?: "white" | "cyan" | "pink" | "green";
}

function Stat({ label, value, note, tone = "white" }: StatProps) {
    const toneClass =
        tone === "cyan"
            ? "text-[var(--neon-cyan)]"
            : tone === "pink"
              ? "text-[var(--neon-pink)]"
              : tone === "green"
                ? "text-emerald-400"
                : "text-white";
    return (
        <div>
            <div className="text-[11px] font-mono uppercase text-slate-400">{label}</div>
            <div className={`text-2xl font-black font-mono ${toneClass}`}>{value}</div>
            <div className="text-xs font-mono text-slate-400">{note}</div>
        </div>
    );
}

export default function ShiftDifferentialCalculator() {
    const [mode, setMode] = useState<Mode>("percent");

    // Mode 1
    const [baseRate, setBaseRate] = useState<number>(24);
    const [diffPct, setDiffPct] = useState<number>(15);
    const [diffHours, setDiffHours] = useState<number>(24);
    const [baseHours, setBaseHours] = useState<number>(16);

    // Mode 2
    const [flatBaseRate, setFlatBaseRate] = useState<number>(24);
    const [flatPremium, setFlatPremium] = useState<number>(2.5);
    const [shiftHours, setShiftHours] = useState<number>(40);

    // Mode 3
    const [splitBaseRate, setSplitBaseRate] = useState<number>(24);
    const [dayHours, setDayHours] = useState<number>(24);
    const [nightHours, setNightHours] = useState<number>(20);
    const [nightPremium, setNightPremium] = useState<number>(3.6);

    // Compare 2 Shift Offers (BL-327)
    const [offerPresetKey, setOfferPresetKey] = useState<string>("day_vs_3rd");
    const [offerBaseRate, setOfferBaseRate] = useState<number>(24);
    const [offerWeeklyHours, setOfferWeeklyHours] = useState<number>(40);
    const [offerWeeksPerYear, setOfferWeeksPerYear] = useState<number>(52);
    const [offerPremiumType, setOfferPremiumType] = useState<PremiumType>("percent");
    const [offerPremiumValue, setOfferPremiumValue] = useState<number>(15);
    const [offerLabel, setOfferLabel] = useState<string>("3rd Shift (Night)");

    const rate = Math.max(0, baseRate || 0);
    const premiumPerHour = (rate * Math.max(0, diffPct || 0)) / 100;
    const effectiveShiftRate = rate + premiumPerHour;
    const dHours = Math.max(0, diffHours || 0);
    const bHours = Math.max(0, baseHours || 0);
    const bonusPay = premiumPerHour * dHours;
    const weeklyGross = bHours * rate + dHours * effectiveShiftRate;

    const fRate = Math.max(0, flatBaseRate || 0);
    const fPremium = Math.max(0, flatPremium || 0);
    const sHours = Math.max(0, shiftHours || 0);
    const flatEffective = fRate + fPremium;
    const flatWeeklyBonus = fPremium * sHours;
    const flatWeeklyGross = flatEffective * sHours;
    const flatAnnual = flatWeeklyBonus * 52;

    const sRate = Math.max(0, splitBaseRate || 0);
    const dH = Math.max(0, dayHours || 0);
    const nH = Math.max(0, nightHours || 0);
    const nPremium = Math.max(0, nightPremium || 0);
    const totalHours = dH + nH;
    const straightTime = dH * sRate + nH * (sRate + nPremium);
    const weightedRate = totalHours > 0 ? straightTime / totalHours : 0;
    const otHours = Math.max(0, totalHours - 40);
    const otPay = 0.5 * weightedRate * otHours;
    const splitTotal = straightTime + otPay;

    function applyOfferPreset(preset: ShiftOfferPreset) {
        setOfferPresetKey(preset.key);
        setOfferBaseRate(preset.baseHourlyRate);
        setOfferWeeklyHours(preset.weeklyHours);
        setOfferWeeksPerYear(preset.weeksPerYear);
        setOfferPremiumType(preset.premiumType);
        setOfferPremiumValue(preset.premiumValue);
        setOfferLabel(preset.offerLabel);
    }

    const comparison = computeShiftOfferComparison({
        baseHourlyRate: offerBaseRate,
        weeklyHours: offerWeeklyHours,
        weeksPerYear: offerWeeksPerYear,
        premiumType: offerPremiumType,
        premiumValue: offerPremiumValue,
    });

    return (
        <div className="space-y-6">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                    <button
                        type="button"
                        onClick={() => setMode("percent")}
                        className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                            mode === "percent"
                                ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                                : "bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                    >
                        1. Percentage Differential
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("flat")}
                        className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                            mode === "flat"
                                ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                                : "bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                    >
                        2. Flat Dollar Differential
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("split")}
                        className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                            mode === "split"
                                ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                                : "bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                    >
                        3. Split-Shift &amp; FLSA Overtime
                    </button>
                </div>

                {mode === "percent" && (
                    <div className="space-y-6">
                        <div className="flex flex-wrap gap-2">
                            {DIFF_PRESETS.map((p) => (
                                <button
                                    key={p.label}
                                    type="button"
                                    onClick={() => setDiffPct(p.value)}
                                    className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition ${
                                        diffPct === p.value
                                            ? "bg-[var(--neon-pink)] text-slate-950"
                                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Field id="sdBase" label="Base Hourly Rate ($)" value={baseRate} onChange={setBaseRate} step={0.25} />
                            <Field id="sdPct" label="Differential (%)" value={diffPct} onChange={setDiffPct} step={0.5} max={200} />
                            <Field id="sdDiffHours" label="Differential Hours / Week" value={diffHours} onChange={setDiffHours} step={0.5} max={168} />
                            <Field id="sdBaseHours" label="Base Hours / Week" value={baseHours} onChange={setBaseHours} step={0.5} max={168} />
                        </div>

                        <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <Stat label="Premium $/hr" value={`${money(premiumPerHour)}/hr`} note={`${diffPct}% of ${money(rate)}`} tone="pink" />
                            <Stat label="Effective Shift Rate" value={`${money(effectiveShiftRate)}/hr`} note="base + premium" tone="cyan" />
                            <Stat label="Differential Bonus Pay" value={money(bonusPay)} note={`${round2(dHours)} differential hours`} />
                            <Stat label="Weekly Gross Pay" value={money(weeklyGross)} note={`${round2(bHours + dHours)} total hours`} tone="green" />
                        </div>
                    </div>
                )}

                {mode === "flat" && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <Field id="sdFlatBase" label="Base Hourly Rate ($)" value={flatBaseRate} onChange={setFlatBaseRate} step={0.25} />
                            <Field id="sdFlatPremium" label="Flat Premium ($/hr)" value={flatPremium} onChange={setFlatPremium} step={0.25} />
                            <Field id="sdShiftHours" label="Shift Hours" value={shiftHours} onChange={setShiftHours} step={0.5} max={168} />
                        </div>

                        <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <Stat label="Effective Rate" value={`${money(flatEffective)}/hr`} note={`${money(fRate)} + ${money(fPremium)}`} tone="cyan" />
                            <Stat label="Weekly Bonus" value={money(flatWeeklyBonus)} note={`${round2(sHours)} shift hours`} tone="pink" />
                            <Stat label="Weekly Gross Pay" value={money(flatWeeklyGross)} note="effective rate x hours" tone="green" />
                            <Stat label="Annualized Differential Impact" value={money(flatAnnual)} note="52 weeks" />
                        </div>
                    </div>
                )}

                {mode === "split" && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Field id="sdSplitBase" label="Base Hourly Rate ($)" value={splitBaseRate} onChange={setSplitBaseRate} step={0.25} />
                            <Field id="sdDayHours" label="Day Hours @ Base Rate" value={dayHours} onChange={setDayHours} step={0.5} max={168} />
                            <Field id="sdNightHours" label="Night Hours @ Base + Premium" value={nightHours} onChange={setNightHours} step={0.5} max={168} />
                            <Field id="sdNightPremium" label="Night Premium ($/hr)" value={nightPremium} onChange={setNightPremium} step={0.25} />
                        </div>

                        <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <Stat label="Total Straight-Time Earnings" value={money(straightTime)} note={`${round2(totalHours)} hours worked`} />
                            <Stat label="Weighted Regular Rate" value={`${money(weightedRate)}/hr`} note="straight-time / total hours" tone="cyan" />
                            <Stat label="FLSA Overtime Premium" value={money(otPay)} note={`0.5 x rate x ${round2(otHours)} OT h`} tone="pink" />
                            <Stat label="Total Weekly Gross" value={money(splitTotal)} note="straight-time + OT premium" tone="green" />
                        </div>

                        <p className="text-xs text-slate-400 flex items-center gap-2">
                            <Moon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                            Shift premiums are part of the regular rate, so overtime uses the weighted average of base and premium earnings rather than the base rate alone.
                        </p>
                    </div>
                )}

                <p className="text-xs text-slate-500 flex items-center gap-2">
                    <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                    Gross wages only. Taxes, FICA, and benefit deductions are withheld afterward by your payroll system.
                </p>
            </div>

            {/* 双班次年薪差额对比（BL-327） */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5" aria-label="Compare 2 shift offers">
                <div className="space-y-1">
                    <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                        Compare 2 Shift Offers (Annual Pay Difference)
                    </h2>
                    <p className="text-xs md:text-sm text-slate-400">
                        Select a shift preset to compare annual gross pay (including FLSA 1.5x overtime above 40 hrs/wk) between a standard Day Shift and a differential offer.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {SHIFT_OFFER_PRESETS.map((preset) => (
                        <button
                            key={preset.key}
                            type="button"
                            data-sd-compare-preset={preset.key}
                            onClick={() => applyOfferPreset(preset)}
                            className={`px-3 py-2 rounded-xl text-left font-mono text-xs transition border ${
                                offerPresetKey === preset.key
                                    ? "border-[var(--neon-pink)] bg-[var(--neon-pink)]/15 text-white font-bold"
                                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-[var(--neon-cyan)]/50"
                            }`}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Field
                        id="sdCmpBase"
                        label="Day Shift Base Rate ($/hr)"
                        value={offerBaseRate}
                        onChange={(v) => {
                            setOfferPresetKey("");
                            setOfferBaseRate(v);
                        }}
                        step={0.25}
                    />
                    <Field
                        id="sdCmpHours"
                        label="Hours per Week"
                        value={offerWeeklyHours}
                        onChange={(v) => {
                            setOfferPresetKey("");
                            setOfferWeeklyHours(v);
                        }}
                        step={1}
                        max={168}
                    />
                    <Field
                        id="sdCmpPremium"
                        label={offerPremiumType === "percent" ? "Offer B Premium (%)" : "Offer B Premium ($/hr)"}
                        value={offerPremiumValue}
                        onChange={(v) => {
                            setOfferPresetKey("");
                            setOfferPremiumValue(v);
                        }}
                        step={offerPremiumType === "percent" ? 0.5 : 0.25}
                        max={200}
                    />
                    <div>
                        <label htmlFor="sdCmpType" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                            Differential Type
                        </label>
                        <select
                            id="sdCmpType"
                            value={offerPremiumType}
                            onChange={(e) => {
                                setOfferPresetKey("");
                                setOfferPremiumType(e.target.value as PremiumType);
                            }}
                            className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                        >
                            <option value="percent" className="bg-slate-900 text-slate-100">Percentage (%)</option>
                            <option value="flat" className="bg-slate-900 text-slate-100">Flat Dollar ($/hr)</option>
                        </select>
                    </div>
                </div>

                <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Stat
                        label="Day Shift Annual"
                        value={money(comparison.dayAnnualGross)}
                        note={`${money(comparison.dayRate)}/hr × ${offerWeeksPerYear} wks`}
                    />
                    <Stat
                        label={`${offerLabel} Annual`}
                        value={money(comparison.offerAnnualGross)}
                        note={`${money(comparison.offerRate)}/hr (+${money(comparison.premiumPerHour)}/hr)`}
                        tone="cyan"
                    />
                    <Stat
                        label="Annual Pay Difference"
                        value={`+${money(comparison.annualDifference)}`}
                        note={`+${money(comparison.weeklyDifference)} / week`}
                        tone="green"
                    />
                    <Stat
                        label="Total Pay Lift"
                        value={`+${comparison.annualLiftPct.toFixed(1)}%`}
                        note={`${comparison.weeklyHours} hrs/wk incl. FLSA OT`}
                        tone="pink"
                    />
                </div>
            </div>
        </div>
    );
}
