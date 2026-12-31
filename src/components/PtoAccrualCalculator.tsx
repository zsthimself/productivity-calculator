/**
 * [INPUT]: React useState, lucide-react 图标, src/components/NumericInput, src/lib/ptoAccrual
 * [OUTPUT]: PtoAccrualCalculator 带薪休假三模式计算器（按薪资周期累积与 Accrual/Lump-Sum/Hybrid 对比预设 / 按工时累积 / 未休假折现）
 * [POS]: src/components/PtoAccrualCalculator.tsx 为 /calculator/pto-accrual 提供 SSR 可交互的 PTO 累积、等待期、年中折算与兑现计算
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/ptoAccrual.ts 及 scripts/guard-bl336-tests.mjs 同步
 */
"use client";

import React, { useState } from "react";
import { CalendarCheck, Coins } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import {
    DEFAULT_PTO_POLICY_INPUT,
    PAY_FREQUENCIES,
    PTO_ACCRUAL_PRESETS,
    RATIO_PRESETS,
    computePtoPolicyComparison,
    type PtoPolicyInput,
    type PtoPolicyMode,
} from "@/lib/ptoAccrual";

type Mode = "period" | "hours" | "payout";

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

function money(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function PtoAccrualCalculator() {
    const [mode, setMode] = useState<Mode>("period");
    const [policyMode, setPolicyMode] = useState<PtoPolicyMode>("accrual");
    const [activePreset, setActivePreset] = useState<string>("");

    // Mode 1
    const [unit, setUnit] = useState<"days" | "hours">(DEFAULT_PTO_POLICY_INPUT.unit);
    const [annualDays, setAnnualDays] = useState<number>(DEFAULT_PTO_POLICY_INPUT.annualDays);
    const [annualHoursInput, setAnnualHoursInput] = useState<number>(DEFAULT_PTO_POLICY_INPUT.annualHoursInput);
    const [hoursPerDay, setHoursPerDay] = useState<number>(DEFAULT_PTO_POLICY_INPUT.hoursPerDay);
    const [periods, setPeriods] = useState<number>(DEFAULT_PTO_POLICY_INPUT.periods);
    const [completedPeriods, setCompletedPeriods] = useState<number>(DEFAULT_PTO_POLICY_INPUT.completedPeriods);
    const [waitingPeriodDays, setWaitingPeriodDays] = useState<number>(DEFAULT_PTO_POLICY_INPUT.waitingPeriodDays);
    const [activePeriodsInYear, setActivePeriodsInYear] = useState<number>(DEFAULT_PTO_POLICY_INPUT.activePeriodsInYear);
    const [carryover, setCarryover] = useState<number>(DEFAULT_PTO_POLICY_INPUT.carryover);
    const [used, setUsed] = useState<number>(DEFAULT_PTO_POLICY_INPUT.used);
    const [rolloverCap, setRolloverCap] = useState<number>(DEFAULT_PTO_POLICY_INPUT.rolloverCap);

    // Mode 2
    const [earnedPerRatio, setEarnedPerRatio] = useState<number>(1);
    const [workedPerRatio, setWorkedPerRatio] = useState<number>(30);
    const [hoursWorked, setHoursWorked] = useState<number>(480);

    // Mode 3
    const [unusedHours, setUnusedHours] = useState<number>(32);
    const [payoutRate, setPayoutRate] = useState<number>(31.25);
    const [annualSalary, setAnnualSalary] = useState<number>(65000);

    function applyScenarioPreset(key: string, input: PtoPolicyInput) {
        setActivePreset(key);
        setMode("period");
        setUnit(input.unit);
        setAnnualDays(input.annualDays);
        setAnnualHoursInput(input.annualHoursInput);
        setHoursPerDay(input.hoursPerDay);
        setPeriods(input.periods);
        setCompletedPeriods(input.completedPeriods);
        setWaitingPeriodDays(input.waitingPeriodDays);
        setActivePeriodsInYear(input.activePeriodsInYear);
        setCarryover(input.carryover);
        setUsed(input.used);
        setRolloverCap(input.rolloverCap);
    }

    const comparison = computePtoPolicyComparison({
        unit,
        annualDays,
        annualHoursInput,
        hoursPerDay,
        periods,
        completedPeriods,
        waitingPeriodDays,
        activePeriodsInYear,
        carryover,
        used,
        rolloverCap,
    });
    const hpd = comparison.hoursPerDay;
    const selectedPolicy = comparison.policies[policyMode];
    const perPeriod = selectedPolicy.perPeriodHours;
    const earnedYtd = selectedPolicy.earnedYtdHours;
    const balance = selectedPolicy.availableBalanceHours;
    const projected = selectedPolicy.yearEndProjectedHours;

    // Mode 2
    const ratio = Math.max(0, earnedPerRatio || 0) / Math.max(1, workedPerRatio || 1);
    const earnedHours = ratio * Math.max(0, hoursWorked || 0);
    const earnedDays = earnedHours / hpd;
    const annualAt2080 = ratio * 2080;
    const annualDaysAt2080 = annualAt2080 / hpd;

    // Mode 3
    const effectiveRate = payoutRate > 0 ? payoutRate : Math.max(0, annualSalary || 0) / 2080;
    const payout = Math.max(0, unusedHours || 0) * effectiveRate;

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
            {/* Mode Switcher */}
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                <button
                    type="button"
                    onClick={() => setMode("period")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "period"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Pay Period Accrual &amp; Balance
                </button>
                <button
                    type="button"
                    onClick={() => setMode("hours")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "hours"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. Hours-Worked Accrual
                </button>
                <button
                    type="button"
                    onClick={() => setMode("payout")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "payout"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    3. Unused PTO Cash-Out
                </button>
            </div>

            {mode === "period" && (
                <div className="space-y-6">
                    {/* 3 One-Click Scenario Presets */}
                    <div className="space-y-2">
                        <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                            Quick Scenario Presets
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {PTO_ACCRUAL_PRESETS.map((preset) => (
                                <button
                                    key={preset.key}
                                    type="button"
                                    data-pto-preset={preset.key}
                                    onClick={() => applyScenarioPreset(preset.key, preset.input)}
                                    title={preset.summary}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                                        activePreset === preset.key
                                            ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] font-bold"
                                            : "border-white/15 bg-white/5 text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                                    }`}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <span className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Annual Allowance Unit
                            </span>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setUnit("days")}
                                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-mono border transition ${
                                        unit === "days"
                                            ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)] font-bold"
                                            : "border-white/10 bg-white/5 text-slate-300"
                                    }`}
                                >
                                    Days
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setUnit("hours")}
                                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-mono border transition ${
                                        unit === "hours"
                                            ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)] font-bold"
                                            : "border-white/10 bg-white/5 text-slate-300"
                                    }`}
                                >
                                    Hours
                                </button>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="ptoAnnual" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Annual PTO ({unit === "days" ? "days" : "hours"})
                            </label>
                            <NumericInput
                                id="ptoAnnual"
                                min={0}
                                step={0.5}
                                value={unit === "days" ? annualDays : annualHoursInput}
                                onValueChange={(v) => {
                                    if (unit === "days") setAnnualDays(v);
                                    else setAnnualHoursInput(v);
                                }}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoHpd" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Hours per Workday
                            </label>
                            <NumericInput
                                id="ptoHpd"
                                min={1}
                                max={24}
                                step={0.5}
                                emptyFallback={8}
                                value={hoursPerDay}
                                onValueChange={setHoursPerDay}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoFreq" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Pay Frequency
                            </label>
                            <select
                                id="ptoFreq"
                                value={periods}
                                onChange={(e) => {
                                    const next = Number(e.target.value);
                                    setPeriods(next);
                                    setActivePeriodsInYear(next);
                                }}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            >
                                {PAY_FREQUENCIES.map((f) => (
                                    <option key={f.periods} value={f.periods}>
                                        {f.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="ptoCompleted" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Completed Pay Periods
                            </label>
                            <NumericInput
                                id="ptoCompleted"
                                min={0}
                                max={periods}
                                value={completedPeriods}
                                onValueChange={setCompletedPeriods}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoWaitDays" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Waiting Period (days)
                            </label>
                            <NumericInput
                                id="ptoWaitDays"
                                min={0}
                                max={365}
                                value={waitingPeriodDays}
                                onValueChange={setWaitingPeriodDays}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoActivePeriods" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Active Periods in Year
                            </label>
                            <NumericInput
                                id="ptoActivePeriods"
                                min={1}
                                max={periods}
                                emptyFallback={periods}
                                value={activePeriodsInYear}
                                onValueChange={setActivePeriodsInYear}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoCarry" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Carryover Hours
                            </label>
                            <NumericInput
                                id="ptoCarry"
                                min={0}
                                step={0.5}
                                value={carryover}
                                onValueChange={setCarryover}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoUsed" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                PTO Already Used (hours)
                            </label>
                            <NumericInput
                                id="ptoUsed"
                                min={0}
                                step={0.5}
                                value={used}
                                onValueChange={setUsed}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoCap" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Rollover Cap (0 = none)
                            </label>
                            <NumericInput
                                id="ptoCap"
                                min={0}
                                step={1}
                                value={rolloverCap}
                                onValueChange={setRolloverCap}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                    </div>

                    {/* 3-Policy Comparison Switcher Card (Accrual / Lump-Sum / Hybrid) */}
                    <div
                        data-pto-policy-compare="true"
                        className="rounded-xl border border-white/10 bg-slate-900/65 p-4 space-y-3"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)] font-bold">
                                Compare Policy Model (Accrual / Lump-Sum / Hybrid)
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                                Prorated allowance: {comparison.proratedAnnualHours} h ({comparison.activePeriodsInYear}/{comparison.periods} periods) · Wait: {comparison.waitingPeriods} periods
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {(["accrual", "lump_sum", "hybrid"] as const).map((key) => {
                                const item = comparison.policies[key];
                                const active = policyMode === key;
                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        data-pto-policy-card={key}
                                        onClick={() => setPolicyMode(key)}
                                        aria-pressed={active}
                                        className={`text-left rounded-xl p-4 border transition space-y-1.5 ${
                                            active
                                                ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/10 shadow-lg"
                                                : "border-white/10 bg-slate-950/60 hover:border-white/30"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-display text-sm font-bold text-white">{item.label}</span>
                                            <span className="text-[10px] font-mono uppercase text-[var(--neon-cyan)]">
                                                {item.shortTag}
                                            </span>
                                        </div>
                                        <div className="font-mono text-xl font-black text-emerald-400">
                                            {item.availableBalanceHours} h
                                        </div>
                                        <div className="text-[11px] font-mono text-slate-400">
                                            Earned YTD: {item.earnedYtdHours} h · Year-End: {item.yearEndProjectedHours} h
                                        </div>
                                        {item.forfeitedAtYearEndHours > 0 ? (
                                            <div className="text-[10px] font-mono text-amber-300">
                                                {item.forfeitedAtYearEndHours} h above rollover cap
                                            </div>
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">
                                {policyMode === "lump_sum" ? "Front-Loaded Grant" : "Accrued Per Pay Period"}
                            </div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-cyan)]">
                                {policyMode === "lump_sum" ? `${selectedPolicy.frontLoadHours} h` : `${round2(perPeriod)} h`}
                            </div>
                            <div className="text-xs font-mono text-slate-400">
                                {policyMode === "lump_sum"
                                    ? `${round2(selectedPolicy.frontLoadHours / hpd)} days upfront`
                                    : `${round2(perPeriod / hpd)} days`}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Earned YTD ({selectedPolicy.label})</div>
                            <div className="text-2xl font-black font-mono text-white">{round2(earnedYtd)} h</div>
                            <div className="text-xs font-mono text-slate-400">{round2(earnedYtd / hpd)} days</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Available Balance</div>
                            <div className="text-2xl font-black font-mono text-emerald-400">{round2(balance)} h</div>
                            <div className="text-xs font-mono text-slate-400">{round2(balance / hpd)} days</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Year-End Projected</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-pink)]">{round2(projected)} h</div>
                            <div className="text-xs font-mono text-slate-400">
                                {selectedPolicy.forfeitedAtYearEndHours > 0
                                    ? `${selectedPolicy.forfeitedAtYearEndHours} h capped out`
                                    : `${round2(projected / hpd)} days`}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {mode === "hours" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="ratioEarned" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                PTO Hours Earned
                            </label>
                            <NumericInput
                                id="ratioEarned"
                                min={0}
                                step={0.1}
                                value={earnedPerRatio}
                                onValueChange={setEarnedPerRatio}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ratioWorked" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Per Hours Worked
                            </label>
                            <NumericInput
                                id="ratioWorked"
                                min={1}
                                step={1}
                                emptyFallback={1}
                                value={workedPerRatio}
                                onValueChange={setWorkedPerRatio}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="hoursWorked" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Hours Worked
                            </label>
                            <NumericInput
                                id="hoursWorked"
                                min={0}
                                step={1}
                                value={hoursWorked}
                                onValueChange={setHoursWorked}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {RATIO_PRESETS.map((p) => (
                            <button
                                key={p.label}
                                type="button"
                                onClick={() => {
                                    setEarnedPerRatio(p.earned);
                                    setWorkedPerRatio(p.worked);
                                }}
                                className="px-3 py-1.5 rounded-lg text-xs font-mono border border-white/10 bg-white/5 text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)] transition"
                            >
                                {p.label} ratio
                            </button>
                        ))}
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Earned PTO Hours</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-cyan)]">{round2(earnedHours)} h</div>
                            <div className="text-xs font-mono text-slate-400">
                                {earnedPerRatio}h per {workedPerRatio}h worked
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Earned PTO Days</div>
                            <div className="text-2xl font-black font-mono text-emerald-400">{round2(earnedDays)} days</div>
                            <div className="text-xs font-mono text-slate-400">at {hpd} h/day</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Annual at 2,080 Hours</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-pink)]">
                                {round2(annualDaysAt2080)} days
                            </div>
                            <div className="text-xs font-mono text-slate-400">{round2(annualAt2080)} hours/year</div>
                        </div>
                    </div>
                </div>
            )}

            {mode === "payout" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="unusedHours" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Unused PTO Hours
                            </label>
                            <NumericInput
                                id="unusedHours"
                                min={0}
                                step={0.5}
                                value={unusedHours}
                                onValueChange={setUnusedHours}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="payoutRate" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Hourly Rate ($)
                            </label>
                            <NumericInput
                                id="payoutRate"
                                min={0}
                                step={0.25}
                                value={payoutRate}
                                onValueChange={setPayoutRate}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="annualSal" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Or Annual Salary (÷ 2,080)
                            </label>
                            <NumericInput
                                id="annualSal"
                                min={0}
                                step={500}
                                value={annualSalary}
                                onValueChange={setAnnualSalary}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Effective Hourly Rate</div>
                            <div className="text-2xl font-black font-mono text-white">{money(effectiveRate)}/hr</div>
                            <div className="text-xs font-mono text-slate-400">salary ÷ 2,080 fallback</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Unused PTO Days</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-cyan)]">
                                {round2(Math.max(0, unusedHours || 0) / hpd)} days
                            </div>
                            <div className="text-xs font-mono text-slate-400">at {hpd} h/day</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Estimated Gross Payout</div>
                            <div className="text-2xl font-black font-mono text-emerald-400">{money(payout)}</div>
                            <div className="text-xs font-mono text-slate-400">taxable wages</div>
                        </div>
                    </div>

                    <p className="text-xs text-slate-400 flex items-center gap-2">
                        <Coins className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                        Payout rules vary by state and employer policy; check whether accrued vacation is forfeitable where you work.
                    </p>
                </div>
            )}

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalendarCheck className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                All figures are gross estimates. Confirm accrual rates, caps, and payout rules in your written policy.
            </p>
        </div>
    );
}
