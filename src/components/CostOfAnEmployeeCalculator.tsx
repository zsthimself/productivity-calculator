/**
 * [INPUT]: React useState, lucide-react 图标, src/components/NumericInput
 * [OUTPUT]: CostOfAnEmployeeCalculator 双模式计算器（雇主全成本负担 / W-2 与 1099 对比）
 * [POS]: src/components/CostOfAnEmployeeCalculator.tsx 为 /calculator/cost-of-an-employee 提供 SSR 可交互的全成本测算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useState } from "react";
import { Briefcase, Calculator as CalcIcon, Check, Copy } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";

type Mode = "burden" | "compare";

function money(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

function pct(n: number): string {
    return `${round2(n).toFixed(2)}%`;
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

export default function CostOfAnEmployeeCalculator() {
    const [mode, setMode] = useState<Mode>("burden");
    const [copied, setCopied] = useState(false);

    // Mode 1
    const [payType, setPayType] = useState<"salary" | "hourly">("salary");
    const [annualSalary, setAnnualSalary] = useState<number>(65000);
    const [hourlyWage, setHourlyWage] = useState<number>(31.25);
    const [weeklyHours, setWeeklyHours] = useState<number>(40);
    const [weeksPerYear, setWeeksPerYear] = useState<number>(52);
    const [ficaPct, setFicaPct] = useState<number>(7.65);
    const [futaSutaPct, setFutaSutaPct] = useState<number>(1.2);
    const [workersCompPct, setWorkersCompPct] = useState<number>(1.0);
    const [healthInsurance, setHealthInsurance] = useState<number>(7200);
    const [matchPct, setMatchPct] = useState<number>(4.0);
    const [overhead, setOverhead] = useState<number>(3600);

    // Mode 2
    const [w2Salary, setW2Salary] = useState<number>(65000);
    const [w2BurdenPct, setW2BurdenPct] = useState<number>(32);
    const [contractorRate, setContractorRate] = useState<number>(55);
    const [contractorHours, setContractorHours] = useState<number>(1800);

    const hours = Math.max(1, weeklyHours || 40);
    const weeks = Math.max(1, weeksPerYear || 52);
    const annualHours = hours * weeks;
    const basePay = payType === "salary" ? Math.max(0, annualSalary || 0) : Math.max(0, hourlyWage || 0) * annualHours;

    const ficaCost = (basePay * Math.max(0, ficaPct || 0)) / 100;
    const futaCost = (basePay * Math.max(0, futaSutaPct || 0)) / 100;
    const wcCost = (basePay * Math.max(0, workersCompPct || 0)) / 100;
    const matchCost = (basePay * Math.max(0, matchPct || 0)) / 100;
    const health = Math.max(0, healthInsurance || 0);
    const overheadCost = Math.max(0, overhead || 0);

    const burdenTotal = ficaCost + futaCost + wcCost + matchCost + health + overheadCost;
    const totalCost = basePay + burdenTotal;
    const monthlyCost = totalCost / 12;
    const burdenedHourly = totalCost / annualHours;
    const multiplier = basePay > 0 ? totalCost / basePay : 0;

    const share = (v: number) => (totalCost > 0 ? (v / totalCost) * 100 : 0);

    const costRows = [
        { label: "Base Pay", value: basePay },
        { label: "FICA (SS + Medicare)", value: ficaCost },
        { label: "FUTA + SUTA", value: futaCost },
        { label: "Workers Comp", value: wcCost },
        { label: "401(k) / Retirement Match", value: matchCost },
        { label: "Health Insurance", value: health },
        { label: "Overhead / Equipment / Software", value: overheadCost },
    ];

    // Mode 2
    const w2Base = Math.max(0, w2Salary || 0);
    const w2Total = w2Base * (1 + Math.max(0, w2BurdenPct || 0) / 100);
    const w2Hourly = w2Total / 2080;
    const cRate = Math.max(0, contractorRate || 0);
    const cHours = Math.max(0, contractorHours || 0);
    const cTotal = cRate * cHours;
    const cHourly = cRate;
    const diff = cTotal - w2Total;
    const cheaper = diff > 0 ? "W-2 employee" : "1099 contractor";

    const handleCopy = async () => {
        const summary = [
            "Cost of an Employee Summary",
            `Base Pay: ${money(basePay)} (${payType === "salary" ? "annual salary" : `${money(hourlyWage || 0)}/hr x ${annualHours} h`})`,
            `FICA (${ficaPct}%): ${money(ficaCost)}`,
            `FUTA + SUTA (${futaSutaPct}%): ${money(futaCost)}`,
            `Workers Comp (${workersCompPct}%): ${money(wcCost)}`,
            `Retirement Match (${matchPct}%): ${money(matchCost)}`,
            `Health Insurance: ${money(health)}`,
            `Overhead: ${money(overheadCost)}`,
            `Total Mandatory Taxes + Benefits + Overhead: ${money(burdenTotal)}`,
            `Total Annual Employee Cost: ${money(totalCost)}`,
            `Monthly Cost: ${money(monthlyCost)}`,
            `Burdened Hourly Rate: ${money(burdenedHourly)}/hr`,
            `Employer Burden Multiplier: ${multiplier.toFixed(2)}x`,
        ].join("\n");
        try {
            await navigator.clipboard.writeText(summary);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                <button
                    type="button"
                    onClick={() => setMode("burden")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "burden"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Employer Burdened Cost
                </button>
                <button
                    type="button"
                    onClick={() => setMode("compare")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "compare"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. W-2 Employee vs 1099 Contractor
                </button>
            </div>

            {mode === "burden" && (
                <div className="space-y-6">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setPayType("salary")}
                            className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition ${
                                payType === "salary"
                                    ? "bg-[var(--neon-pink)] text-slate-950"
                                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                            }`}
                        >
                            Annual Salary
                        </button>
                        <button
                            type="button"
                            onClick={() => setPayType("hourly")}
                            className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition ${
                                payType === "hourly"
                                    ? "bg-[var(--neon-pink)] text-slate-950"
                                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                            }`}
                        >
                            Hourly Wage
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {payType === "salary" ? (
                            <Field id="coeSalary" label="Annual Salary ($)" value={annualSalary} onChange={setAnnualSalary} step={500} />
                        ) : (
                            <Field id="coeWage" label="Hourly Wage ($)" value={hourlyWage} onChange={setHourlyWage} step={0.25} />
                        )}
                        <Field id="coeHours" label="Weekly Hours" value={weeklyHours} onChange={setWeeklyHours} step={1} max={168} />
                        <Field id="coeWeeks" label="Weeks / Year" value={weeksPerYear} onChange={setWeeksPerYear} step={1} max={53} />
                        <Field id="coeFica" label="FICA (SS + Medicare %)" value={ficaPct} onChange={setFicaPct} step={0.05} />
                        <Field id="coeFuta" label="FUTA + SUTA (%)" value={futaSutaPct} onChange={setFutaSutaPct} step={0.1} />
                        <Field id="coeWc" label="Workers Comp (%)" value={workersCompPct} onChange={setWorkersCompPct} step={0.1} />
                        <Field id="coeHealth" label="Health Insurance ($/yr)" value={healthInsurance} onChange={setHealthInsurance} step={100} />
                        <Field id="coeMatch" label="401(k) / Retirement Match (%)" value={matchPct} onChange={setMatchPct} step={0.5} />
                        <Field id="coeOverhead" label="Overhead / Equipment / Software ($/yr)" value={overhead} onChange={setOverhead} step={100} />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 space-y-4">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <Stat label="Total Annual Employee Cost" value={money(totalCost)} note={`${round2(annualHours)} paid hours`} tone="green" />
                            <Stat label="Monthly Cost" value={money(monthlyCost)} note="annual / 12" />
                            <Stat label="Burdened Hourly Rate" value={`${money(burdenedHourly)}/hr`} note="total / paid hours" tone="cyan" />
                            <Stat label="Employer Burden Multiplier" value={`${multiplier.toFixed(2)}x`} note="total / base pay" tone="pink" />
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-white/10">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-900/90 text-xs uppercase font-mono text-slate-200">
                                    <tr>
                                        <th className="p-3 border-b border-white/10">Cost Item</th>
                                        <th className="p-3 border-b border-white/10">Annual Amount</th>
                                        <th className="p-3 border-b border-white/10">Share of Total Cost</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10 text-slate-300 font-mono">
                                    {costRows.map((r) => (
                                        <tr key={r.label} className="hover:bg-white/5">
                                            <td className="p-3 font-bold text-white">{r.label}</td>
                                            <td className="p-3 text-[var(--neon-cyan)]">{money(r.value)}</td>
                                            <td className="p-3 text-slate-400">{pct(share(r.value))}</td>
                                        </tr>
                                    ))}
                                    <tr className="bg-white/5">
                                        <td className="p-3 font-bold text-white">Taxes + Benefits + Overhead</td>
                                        <td className="p-3 font-bold text-[var(--neon-pink)]">{money(burdenTotal)}</td>
                                        <td className="p-3 font-bold text-[var(--neon-pink)]">{pct(share(burdenTotal))}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono font-bold text-slate-200 transition"
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />}
                            <span>{copied ? "Copied Summary" : "Copy Summary"}</span>
                        </button>
                    </div>
                </div>
            )}

            {mode === "compare" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="coeW2Salary" label="W-2 Base Salary ($)" value={w2Salary} onChange={setW2Salary} step={500} />
                        <Field id="coeW2Burden" label="W-2 Burden (%)" value={w2BurdenPct} onChange={setW2BurdenPct} step={1} />
                        <Field id="coe1099Rate" label="1099 Hourly Rate ($)" value={contractorRate} onChange={setContractorRate} step={1} />
                        <Field id="coe1099Hours" label="Billable Hours / Yr" value={contractorHours} onChange={setContractorHours} step={10} max={3000} />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <Stat label="W-2 Total Annual Cost" value={money(w2Total)} note={`salary + ${w2BurdenPct}% burden`} />
                        <Stat label="W-2 Effective Hourly Cost" value={`${money(w2Hourly)}/hr`} note="over 2,080 hours" tone="cyan" />
                        <Stat label="1099 Total Annual Cost" value={money(cTotal)} note={`${round2(cHours)} billable hours`} />
                        <Stat label="1099 Effective Hourly Cost" value={`${money(cHourly)}/hr`} note="invoice rate" tone="pink" />
                        <Stat label="Annual Difference" value={money(Math.abs(diff))} note={`${cheaper} is cheaper`} tone="green" />
                        <Stat label="Break-Even 1099 Rate" value={`${money(w2Hourly)}/hr`} note="matches loaded W-2 cost" />
                    </div>

                    <p className="text-xs text-slate-400 flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                        {diff > 0
                            ? "The contractor costs more per year at this billable volume, but the employer avoids payroll administration, benefits, and equipment."
                            : "The contractor costs less per year at this billable volume, but the employer gives up schedule control, continuity, and direct supervision."}
                    </p>
                </div>
            )}

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Employer cost only. Employee income tax withholding and employee benefit contributions are deducted from gross pay and are not part of this total.
            </p>
        </div>
    );
}
