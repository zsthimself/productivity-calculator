/**
 * [INPUT]: React useState/useEffect, lucide-react 图标, src/lib/numericInput (parseQueryNumber)
 * [OUTPUT]: NoTaxOnOvertimeCalculator 双标签计算器（工资单与年度节税 / Schedule 1-A 上限与 MAGI 递减表）
 * [POS]: src/components/NoTaxOnOvertimeCalculator.tsx 为 /calculator/no-tax-on-overtime 提供 OBBBA IRC §225 加班税前扣除估算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useEffect, useState } from "react";
import { Calculator as CalcIcon, Link2, Check } from "lucide-react";
import { parseQueryNumber } from "@/lib/numericInput";

type Tab = "savings" | "cap";
type FilingStatus = "single" | "hoh" | "mfj" | "mfs";

const FREQUENCIES = [
    { label: "Weekly (52)", value: 52 },
    { label: "Biweekly (26)", value: 26 },
    { label: "Semi-Monthly (24)", value: 24 },
    { label: "Monthly (12)", value: 12 },
];

const MULTIPLIERS = [
    { label: "1.5x FLSA Time-and-a-Half", value: 1.5 },
    { label: "2.0x Double Time", value: 2.0 },
];

const STATUSES: { label: string; value: FilingStatus }[] = [
    { label: "Single", value: "single" },
    { label: "Head of Household", value: "hoh" },
    { label: "Married Filing Jointly", value: "mfj" },
    { label: "Married Filing Separately", value: "mfs" },
];

const BRACKETS = [10, 12, 22, 24, 32, 35, 37];

function money(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

function safe(n: number): number {
    return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function baseCapFor(status: FilingStatus): number {
    if (status === "mfj") return 25000;
    if (status === "mfs") return 0;
    return 12500;
}

function thresholdFor(status: FilingStatus): number {
    return status === "mfj" ? 300000 : 150000;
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

export default function NoTaxOnOvertimeCalculator() {
    const [tab, setTab] = useState<Tab>("savings");
    const [rate, setRate] = useState<number>(28);
    const [otHours, setOtHours] = useState<number>(8);
    const [periods, setPeriods] = useState<number>(26);
    const [multiplier, setMultiplier] = useState<number>(1.5);
    const [status, setStatus] = useState<FilingStatus>("single");
    const [magi, setMagi] = useState<number>(85000);
    const [bracket, setBracket] = useState<number>(22);
    const [copied, setCopied] = useState<boolean>(false);

    useEffect(() => {
        if (typeof window === "undefined" || !window.location.search) return;
        const id = window.setTimeout(() => {
            const p = new URLSearchParams(window.location.search);
            const num = (key: string, setter: (v: number) => void, allowed?: number[]) => {
                const v = parseQueryNumber(p, key);
                if (v === null) return;
                if (allowed && !allowed.includes(v)) return;
                setter(Math.max(0, v));
            };
            num("rate", setRate);
            num("ot", setOtHours);
            num("freq", setPeriods, FREQUENCIES.map((f) => f.value));
            num("magi", setMagi);
            num("bracket", setBracket, BRACKETS);
            const st = p.get("status");
            if (st && STATUSES.some((s) => s.value === st)) setStatus(st as FilingStatus);
            const mt = parseQueryNumber(p, "mult");
            if (mt !== null && MULTIPLIERS.some((m) => m.value === mt)) setMultiplier(mt);
        }, 0);
        return () => window.clearTimeout(id);
    }, []);

    const hourly = safe(rate);
    const hours = safe(otHours);
    const periodsPerYear = Math.max(1, periods || 1);
    const mult = Math.max(1, multiplier || 1);
    const magiValue = safe(magi);
    const bracketRate = Math.min(0.37, Math.max(0, (bracket || 0) / 100));

    // Gross overtime pay at the employer multiplier (1.5x or 2.0x)
    const grossOvertimePerPeriod = hours * hourly * mult;
    // IRS Schedule 1-A / IRC § 225: only the FLSA-required half-time (0.5x) premium qualifies
    const qualifyingPremiumPerPeriod = hours * hourly * 0.5;
    const annualQualifyingPremium = qualifyingPremiumPerPeriod * periodsPerYear;
    const annualGrossOvertime = grossOvertimePerPeriod * periodsPerYear;

    const baseCap = baseCapFor(status);
    const threshold = thresholdFor(status);
    const reduction = magiValue > threshold ? Math.floor((magiValue - threshold) / 1000) * 100 : 0;
    const phasedCap = Math.max(0, baseCap - reduction);
    const allowableDeduction = Math.min(annualQualifyingPremium, phasedCap);
    const annualSavings = allowableDeduction * bracketRate;
    const perPaycheckSavings = annualSavings / periodsPerYear;
    const ineligible = status === "mfs";

    function copyShareLink() {
        if (typeof window === "undefined") return;
        const p = new URLSearchParams({
            rate: String(hourly),
            ot: String(hours),
            freq: String(periodsPerYear),
            mult: String(mult),
            status,
            magi: String(magiValue),
            bracket: String(bracket),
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
                    onClick={() => setTab("savings")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        tab === "savings"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Paycheck &amp; Annual Tax Savings
                </button>
                <button
                    type="button"
                    onClick={() => setTab("cap")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        tab === "cap"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. Schedule 1-A Cap &amp; MAGI Phaseout Table
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Field id="ntoRate" label="Regular Hourly Wage ($)" value={rate} onChange={setRate} step={0.25} />
                <Field id="ntoOt" label="Overtime Hours per Pay Period" value={otHours} onChange={setOtHours} step={0.5} max={120} />
                <Field id="ntoMagi" label="Estimated Annual MAGI ($)" value={magi} onChange={setMagi} step={1000} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <label htmlFor="ntoFreq" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Pay Frequency
                    </label>
                    <select
                        id="ntoFreq"
                        value={periods}
                        onChange={(e) => setPeriods(Number(e.target.value) || 26)}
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
                    <label htmlFor="ntoMult" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Overtime Multiplier
                    </label>
                    <select
                        id="ntoMult"
                        value={multiplier}
                        onChange={(e) => setMultiplier(Number(e.target.value) || 1.5)}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {MULTIPLIERS.map((m) => (
                            <option key={m.value} value={m.value} className="bg-slate-950 text-white">
                                {m.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="ntoStatus" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Filing Status
                    </label>
                    <select
                        id="ntoStatus"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as FilingStatus)}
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
                    <label htmlFor="ntoBracket" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Federal Marginal Bracket
                    </label>
                    <select
                        id="ntoBracket"
                        value={bracket}
                        onChange={(e) => setBracket(Number(e.target.value) || 22)}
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

            {tab === "savings" && (
                <div className="space-y-5">
                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat
                            label="Gross Overtime Pay"
                            value={money(grossOvertimePerPeriod)}
                            note={`${round2(hours)} h x ${money(hourly)} x ${mult}`}
                            tone="white"
                        />
                        <Stat
                            label="FLSA-Qualifying 0.5x Premium"
                            value={money(qualifyingPremiumPerPeriod)}
                            note="only the half-time premium counts"
                            tone="cyan"
                        />
                        <Stat
                            label="Annual Federal Tax Savings"
                            value={money(annualSavings)}
                            note={`${bracket}% bracket on ${money(allowableDeduction)}`}
                            tone="green"
                        />
                        <Stat
                            label="Per-Paycheck Equivalent"
                            value={money(perPaycheckSavings)}
                            note={`${periodsPerYear} pay periods / year`}
                            tone="pink"
                        />
                    </div>

                    <div className="rounded-xl border border-[var(--neon-pink)]/30 bg-slate-950/70 p-4 space-y-2 text-xs text-slate-300">
                        <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">
                            Statutory Math Guard
                        </div>
                        <p>
                            Under OBBBA / IRC § 225 and IRS Schedule 1-A, only the FLSA-required overtime premium — the
                            extra <span className="font-mono text-white">0.5x</span> half-time portion — qualifies for the
                            deduction. Paying {mult}x voluntarily does not raise the qualifying amount above{" "}
                            <span className="font-mono text-white">{money(qualifyingPremiumPerPeriod)}</span> per pay
                            period.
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

            {tab === "cap" && (
                <div className="space-y-5">
                    <div className="overflow-x-auto rounded-xl border border-white/10">
                        <table className="w-full text-left text-xs md:text-sm">
                            <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                                <tr>
                                    <th className="px-4 py-3">Step</th>
                                    <th className="px-4 py-3">Formula</th>
                                    <th className="px-4 py-3">Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                                <tr>
                                    <td className="px-4 py-3 text-white">Annual qualifying 0.5x premium</td>
                                    <td className="px-4 py-3 font-mono text-slate-300">
                                        {money(qualifyingPremiumPerPeriod)} x {periodsPerYear}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">
                                        {money(annualQualifyingPremium)}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="px-4 py-3 text-white">Base annual cap</td>
                                    <td className="px-4 py-3 font-mono text-slate-300">
                                        {status === "mfj" ? "$25,000 (MFJ)" : status === "mfs" ? "$0 (MFS ineligible)" : "$12,500 (Single / HoH)"}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-white">{money(baseCap)}</td>
                                </tr>
                                <tr>
                                    <td className="px-4 py-3 text-white">MAGI threshold</td>
                                    <td className="px-4 py-3 font-mono text-slate-300">
                                        {ineligible ? "N/A (MFS ineligible)" : status === "mfj" ? "$300,000" : "$150,000"}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-white">
                                        {ineligible ? "N/A" : money(threshold)}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="px-4 py-3 text-white">Phaseout reduction</td>
                                    <td className="px-4 py-3 font-mono text-slate-300">
                                        {ineligible
                                            ? "MFS ineligible ($0 cap)"
                                            : magiValue > threshold
                                              ? `floor((${magiValue.toLocaleString("en-US")} - ${threshold.toLocaleString("en-US")}) / 1,000) x $100`
                                              : "MAGI <= threshold ($0 reduction)"}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-pink)]">
                                        {ineligible ? "$0.00" : `-${money(reduction)}`}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="px-4 py-3 text-white">Phased cap</td>
                                    <td className="px-4 py-3 font-mono text-slate-300">max(0, base cap - reduction)</td>
                                    <td className="px-4 py-3 font-mono text-white">{money(phasedCap)}</td>
                                </tr>
                                <tr>
                                    <td className="px-4 py-3 text-white">Allowable deduction</td>
                                    <td className="px-4 py-3 font-mono text-slate-300">
                                        min(annual premium, phased cap)
                                    </td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">
                                        {money(allowableDeduction)}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="px-4 py-3 text-white">Estimated federal income tax savings</td>
                                    <td className="px-4 py-3 font-mono text-slate-300">
                                        {money(allowableDeduction)} x {bracket}%
                                    </td>
                                    <td className="px-4 py-3 font-mono text-emerald-400">{money(annualSavings)}</td>
                                </tr>
                                <tr>
                                    <td className="px-4 py-3 text-white">Per-paycheck equivalent</td>
                                    <td className="px-4 py-3 font-mono text-slate-300">
                                        {money(annualSavings)} / {periodsPerYear}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-pink)]">
                                        {money(perPaycheckSavings)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1.5">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Filing Status Caps</div>
                            <p className="text-slate-300">
                                Single / Head of Household: <span className="font-mono text-white">$12,500</span>. Married
                                Filing Jointly: <span className="font-mono text-white">$25,000</span>. Married Filing
                                Separately: <span className="font-mono text-white">$0</span> — ineligible under IRS
                                Schedule 1-A.
                            </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1.5">
                            <div className="font-mono uppercase text-[var(--neon-pink)]">Payroll Tax Reminder</div>
                            <p className="text-slate-300">
                                FICA still applies: <span className="font-mono text-white">7.65%</span> Social Security +
                                Medicare is due on all overtime pay. State income tax treatment depends on state
                                conformity to the federal deduction.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {ineligible && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                    Married Filing Separately returns are ineligible for the overtime deduction under IRS Schedule 1-A, so
                    the allowable deduction is $0.00 regardless of MAGI.
                </div>
            )}

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Informational estimate only, not legal or tax advice. Gross overtime across the year is{" "}
                {money(annualGrossOvertime)}; verify against IRS Schedule 1-A instructions or a CPA.
            </p>
        </div>
    );
}
