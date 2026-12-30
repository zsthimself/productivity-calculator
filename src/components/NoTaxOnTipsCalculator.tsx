/**
 * [INPUT]: React useState/useEffect, lucide-react 图标, src/lib/noTaxOnTips 纯法定计算内核
 * [OUTPUT]: NoTaxOnTipsCalculator 双标签计算器（3 职业一键预设 + 小费税前扣除与工资单节税 / 小费最低工资与 tip credit 核验）
 * [POS]: src/components/NoTaxOnTipsCalculator.tsx 为 /calculator/no-tax-on-tips 提供 OBBBA IRC §224 小费扣除与小费工资合规估算（BL-327）
 * [PROTOCOL]: 变更时更新此头部，并维持 A01 存量 <input type="number"> <= 1
 */
"use client";

import React, { useEffect, useState } from "react";
import { Calculator as CalcIcon, Link2, Check, AlertTriangle } from "lucide-react";
import {
    TIP_OCCUPATION_PRESETS,
    computeTipTaxDeduction,
    computeTippedWageCompliance,
    type TipFilingStatus,
    type TipOccupationPreset,
} from "@/lib/noTaxOnTips";

type Tab = "deduction" | "wage";

const FREQUENCIES = [
    { label: "Weekly (52)", value: 52 },
    { label: "Biweekly (26)", value: 26 },
    { label: "Semi-Monthly (24)", value: 24 },
    { label: "Monthly (12)", value: 12 },
];

const STATUSES: { label: string; value: TipFilingStatus }[] = [
    { label: "Single", value: "single" },
    { label: "Head of Household", value: "hoh" },
    { label: "Married Filing Jointly", value: "mfj" },
    { label: "Married Filing Separately", value: "mfs" },
];

const BRACKETS = [10, 12, 22, 24, 32, 35, 37];

interface WagePreset {
    key: string;
    label: string;
    cashWage: number;
    stateMin: number;
}

const WAGE_PRESETS: WagePreset[] = [
    { key: "federal", label: "Federal FLSA: $2.13 cash / $7.25 min", cashWage: 2.13, stateMin: 7.25 },
    { key: "california", label: "California: $16.50 / $0 credit", cashWage: 16.5, stateMin: 16.5 },
    { key: "newyork", label: "New York: $10.00 / $15.00+", cashWage: 10.0, stateMin: 15.0 },
    { key: "florida", label: "Florida (2026): $11.98 / $15.00", cashWage: 11.98, stateMin: 15.0 },
    { key: "texas", label: "Texas: $2.13 / $7.25", cashWage: 2.13, stateMin: 7.25 },
    { key: "illinois", label: "Illinois: $9.00 / $15.00", cashWage: 9.0, stateMin: 15.0 },
    { key: "washington", label: "Washington: $16.66 / $0 credit", cashWage: 16.66, stateMin: 16.66 },
    { key: "custom", label: "Custom", cashWage: 2.13, stateMin: 7.25 },
];

function money(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function safe(n: number): number {
    return Number.isFinite(n) ? Math.max(0, n) : 0;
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
            <input
                id={id}
                type="number"
                min={0}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(safe(Number(e.target.value)))}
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

export default function NoTaxOnTipsCalculator() {
    const [tab, setTab] = useState<Tab>("deduction");
    const [occupationKey, setOccupationKey] = useState<string>("server");
    const [tipsPerPeriod, setTipsPerPeriod] = useState<number>(500);
    const [periods, setPeriods] = useState<number>(26);
    const [status, setStatus] = useState<TipFilingStatus>("single");
    const [magi, setMagi] = useState<number>(48000);
    const [bracket, setBracket] = useState<number>(12);
    const [selfEmployed, setSelfEmployed] = useState<boolean>(false);
    const [netBizIncome, setNetBizIncome] = useState<number>(25000);
    const [copied, setCopied] = useState<boolean>(false);

    const [presetKey, setPresetKey] = useState<string>("federal");
    const [cashWage, setCashWage] = useState<number>(2.13);
    const [stateMin, setStateMin] = useState<number>(7.25);
    const [shiftHours, setShiftHours] = useState<number>(6);
    const [shiftTips, setShiftTips] = useState<number>(90);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const id = window.setTimeout(() => {
            const p = new URLSearchParams(window.location.search);
            const num = (key: string, setter: (v: number) => void, allowed?: number[]) => {
                const raw = p.get(key);
                if (raw === null) return;
                const v = Number(raw);
                if (!Number.isFinite(v)) return;
                if (allowed && !allowed.includes(v)) return;
                setter(Math.max(0, v));
            };
            num("tips", setTipsPerPeriod);
            num("freq", setPeriods, FREQUENCIES.map((f) => f.value));
            num("magi", setMagi);
            num("bracket", setBracket, BRACKETS);
            num("netbiz", setNetBizIncome);
            const st = p.get("status");
            if (st && STATUSES.some((s) => s.value === st)) setStatus(st as TipFilingStatus);
            if (p.get("se") === "1") setSelfEmployed(true);
        }, 0);
        return () => window.clearTimeout(id);
    }, []);

    function applyOccupationPreset(preset: TipOccupationPreset) {
        setOccupationKey(preset.key);
        setTipsPerPeriod(preset.tipsPerPeriod);
        setPeriods(preset.periods);
        setStatus(preset.status);
        setMagi(preset.magi);
        setBracket(preset.bracket);
        setSelfEmployed(preset.selfEmployed);
        setNetBizIncome(preset.netBizIncome);
    }

    const deduction = computeTipTaxDeduction({
        tipsPerPeriod,
        periods,
        status,
        magi,
        bracket,
        selfEmployed,
        netBizIncome,
    });

    const wage = computeTippedWageCompliance({
        cashWage,
        stateMin,
        shiftHours,
        shiftTips,
    });

    function applyPreset(key: string) {
        setPresetKey(key);
        const preset = WAGE_PRESETS.find((p) => p.key === key);
        if (preset && key !== "custom") {
            setCashWage(preset.cashWage);
            setStateMin(preset.stateMin);
        }
    }

    function copyShareLink() {
        if (typeof window === "undefined") return;
        const p = new URLSearchParams({
            tips: String(safe(tipsPerPeriod)),
            freq: String(deduction.periodsPerYear),
            status,
            magi: String(safe(magi)),
            bracket: String(bracket),
            se: selfEmployed ? "1" : "0",
            netbiz: String(safe(netBizIncome)),
        });
        const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
        const done = () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(done).catch(() => {});
        }
    }

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                <button
                    type="button"
                    onClick={() => setTab("deduction")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        tab === "deduction"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Tip Tax Deduction &amp; Paycheck Savings
                </button>
                <button
                    type="button"
                    onClick={() => setTab("wage")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        tab === "wage"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. Tipped Minimum Wage &amp; Tip Credit Checker
                </button>
            </div>

            {tab === "deduction" && (
                <div className="space-y-5">
                    {/* 三职业一键预设 */}
                    <div className="space-y-2 border-b border-white/10 pb-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                            <span className="uppercase tracking-wider text-slate-400">
                                Quick Occupation Presets (2026–2027)
                            </span>
                            <span className="text-amber-300">
                                Estimate only — not tax advice
                            </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {TIP_OCCUPATION_PRESETS.map((preset) => (
                                <button
                                    key={preset.key}
                                    type="button"
                                    data-ntt-preset={preset.key}
                                    onClick={() => applyOccupationPreset(preset)}
                                    className={`px-3 py-2.5 rounded-xl text-left font-mono text-xs transition border ${
                                        occupationKey === preset.key
                                            ? "border-[var(--neon-pink)] bg-[var(--neon-pink)]/15 text-white"
                                            : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-[var(--neon-cyan)]/50"
                                    }`}
                                >
                                    <span className="block font-bold">{preset.label}</span>
                                    <span className="block text-[11px] text-[var(--neon-cyan)]">{preset.note}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field
                            id="nttTips"
                            label="Voluntary Reported Tips per Pay Period ($)"
                            value={tipsPerPeriod}
                            onChange={(v) => {
                                setOccupationKey("");
                                setTipsPerPeriod(v);
                            }}
                            step={10}
                        />
                        <Field
                            id="nttMagi"
                            label="Estimated Annual MAGI ($)"
                            value={magi}
                            onChange={(v) => {
                                setOccupationKey("");
                                setMagi(v);
                            }}
                            step={1000}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="nttFreq" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Pay Frequency
                            </label>
                            <select
                                id="nttFreq"
                                value={periods}
                                onChange={(e) => {
                                    setOccupationKey("");
                                    setPeriods(Number(e.target.value) || 26);
                                }}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                            >
                                {FREQUENCIES.map((f) => (
                                    <option key={f.value} value={f.value} className="bg-slate-950 text-white">
                                        {f.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="nttStatus" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Filing Status
                            </label>
                            <select
                                id="nttStatus"
                                value={status}
                                onChange={(e) => {
                                    setOccupationKey("");
                                    setStatus(e.target.value as TipFilingStatus);
                                }}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                            >
                                {STATUSES.map((s) => (
                                    <option key={s.value} value={s.value} className="bg-slate-950 text-white">
                                        {s.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="nttBracket" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Federal Marginal Bracket
                            </label>
                            <select
                                id="nttBracket"
                                value={bracket}
                                onChange={(e) => {
                                    setOccupationKey("");
                                    setBracket(Number(e.target.value) || 12);
                                }}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                            >
                                {BRACKETS.map((b) => (
                                    <option key={b} value={b} className="bg-slate-950 text-white">
                                        {b}%
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="flex items-center gap-3 text-xs font-mono text-slate-300">
                            <input
                                id="nttSe"
                                type="checkbox"
                                checked={selfEmployed}
                                onChange={(e) => {
                                    setOccupationKey("");
                                    setSelfEmployed(e.target.checked);
                                }}
                                className="h-4 w-4 rounded border-white/20 bg-slate-900"
                            />
                            Self-employed: also cap the deduction at net income from the tipped trade
                        </label>
                        {selfEmployed && (
                            <div className="max-w-sm">
                                <Field
                                    id="nttNetBiz"
                                    label="Net Tipped Business Income ($)"
                                    value={netBizIncome}
                                    onChange={(v) => {
                                        setOccupationKey("");
                                        setNetBizIncome(v);
                                    }}
                                    step={500}
                                />
                            </div>
                        )}
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat label="Annual Reported Tips" value={money(deduction.annualTips)} note={`${deduction.periodsPerYear} pay periods`} tone="white" />
                        <Stat label="Allowable Deduction" value={money(deduction.allowableDeduction)} note={`cap ${money(deduction.phasedCap)}`} tone="cyan" />
                        <Stat label="Annual Federal Tax Savings" value={money(deduction.annualSavings)} note={`${bracket}% bracket`} tone="green" />
                        <Stat label="Per-Paycheck Equivalent" value={money(deduction.perPaycheckSavings)} note="annual / periods" tone="pink" />
                    </div>

                    <div className="rounded-xl border border-[var(--neon-pink)]/30 bg-slate-950/70 p-4 space-y-2 text-xs text-slate-300">
                        <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">
                            Schedule 1-A Mechanics (2026–2027)
                        </div>
                        <p>
                            Annual cap <span className="font-mono text-white">$25,000</span> per return for Single, Head of
                            Household, and Married Filing Jointly; <span className="font-mono text-white">$0</span> for
                            Married Filing Separately. MAGI phaseout removes{" "}
                            <span className="font-mono text-white">$100</span> for each full{" "}
                            <span className="font-mono text-white">$1,000</span> above{" "}
                            <span className="font-mono text-white">{money(deduction.threshold)}</span>. FICA at{" "}
                            <span className="font-mono text-white">7.65%</span> is still due on all tips.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={copyShareLink}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--neon-cyan)] text-slate-950 font-mono text-xs font-bold hover:opacity-90 transition"
                    >
                        {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                        {copied ? "Link Copied" : "Copy Shareable Result Link"}
                    </button>
                </div>
            )}

            {tab === "wage" && (
                <div className="space-y-5">
                    <div>
                        <label htmlFor="nttPreset" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                            State Tipped Wage Preset
                        </label>
                        <select
                            id="nttPreset"
                            value={presetKey}
                            onChange={(e) => applyPreset(e.target.value)}
                            className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                        >
                            {WAGE_PRESETS.map((p) => (
                                <option key={p.key} value={p.key} className="bg-slate-950 text-white">
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="nttHours" label="Shift Hours Worked" value={shiftHours} onChange={setShiftHours} step={0.5} max={24} />
                        <Field
                            id="nttCash"
                            label="Direct Cash Wage ($/hr)"
                            value={cashWage}
                            onChange={(v) => {
                                setCashWage(v);
                                setPresetKey("custom");
                            }}
                            step={0.01}
                        />
                        <Field id="nttShiftTips" label="Reported Tips ($)" value={shiftTips} onChange={setShiftTips} step={5} />
                        <Field
                            id="nttStateMin"
                            label="State Minimum Wage ($/hr)"
                            value={stateMin}
                            onChange={(v) => {
                                setStateMin(v);
                                setPresetKey("custom");
                            }}
                            step={0.01}
                        />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat label="Effective Hourly Rate" value={`${money(wage.effectiveHourly)}/hr`} note="cash + tips / hours" tone="cyan" />
                        <Stat label="Tip Credit Applied" value={`${money(wage.creditApplied)}/hr`} note={`max ${money(wage.maxCreditPerHour)}/hr`} tone="pink" />
                        <Stat label="Total Shift Compensation" value={money(wage.totalComp)} note={`required ${money(wage.requiredComp)}`} tone="white" />
                        <Stat
                            label="Employer Make-Up Pay"
                            value={money(wage.makeUpPay)}
                            note={wage.compliant ? "no shortfall" : "employer owes"}
                            tone={wage.compliant ? "green" : "pink"}
                        />
                    </div>

                    {!wage.compliant && (
                        <div className="flex items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>
                                Cash wage plus tips falls below the applicable minimum. The employer must pay make-up
                                wages of {money(wage.makeUpPay)} for this shift to reach {money(safe(stateMin))} per hour.
                            </span>
                        </div>
                    )}
                </div>
            )}

            {deduction.ineligible && tab === "deduction" && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                    Married Filing Separately returns are ineligible for the qualified tips deduction under IRS Schedule
                    1-A, so the allowable deduction is $0.00.
                </div>
            )}

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Informational estimate only, not legal or tax advice. Mandatory service charges and automatic gratuities
                are excluded; verify with IRS Schedule 1-A instructions or a CPA.
            </p>
        </div>
    );
}
