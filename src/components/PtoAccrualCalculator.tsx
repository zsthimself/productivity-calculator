/**
 * [INPUT]: React useState, lucide-react 图标
 * [OUTPUT]: PtoAccrualCalculator 带薪休假三模式计算器（按薪资周期累积与余额 / 按工时累积 / 未休假折现）
 * [POS]: src/components/PtoAccrualCalculator.tsx 为 /calculator/pto-accrual 提供 SSR 可交互的 PTO 累积与兑现计算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useState } from "react";
import { CalendarCheck, Coins } from "lucide-react";

type Mode = "period" | "hours" | "payout";

const PAY_FREQUENCIES = [
    { label: "Weekly (52)", periods: 52 },
    { label: "Biweekly (26)", periods: 26 },
    { label: "Semi-Monthly (24)", periods: 24 },
    { label: "Monthly (12)", periods: 12 },
];

const RATIO_PRESETS = [
    { label: "1:20", earned: 1, worked: 20 },
    { label: "1:30", earned: 1, worked: 30 },
    { label: "1:40", earned: 1, worked: 40 },
];

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

function money(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function PtoAccrualCalculator() {
    const [mode, setMode] = useState<Mode>("period");

    // Mode 1
    const [unit, setUnit] = useState<"days" | "hours">("days");
    const [annualDays, setAnnualDays] = useState<number>(15);
    const [annualHoursInput, setAnnualHoursInput] = useState<number>(120);
    const [hoursPerDay, setHoursPerDay] = useState<number>(8);
    const [periods, setPeriods] = useState<number>(26);
    const [completedPeriods, setCompletedPeriods] = useState<number>(10);
    const [carryover, setCarryover] = useState<number>(0);
    const [used, setUsed] = useState<number>(16);
    const [rolloverCap, setRolloverCap] = useState<number>(0);

    // Mode 2
    const [earnedPerRatio, setEarnedPerRatio] = useState<number>(1);
    const [workedPerRatio, setWorkedPerRatio] = useState<number>(30);
    const [hoursWorked, setHoursWorked] = useState<number>(480);

    // Mode 3
    const [unusedHours, setUnusedHours] = useState<number>(32);
    const [payoutRate, setPayoutRate] = useState<number>(31.25);
    const [annualSalary, setAnnualSalary] = useState<number>(65000);

    const hpd = Math.max(1, hoursPerDay || 8);
    const annualHours = unit === "days" ? Math.max(0, annualDays || 0) * hpd : Math.max(0, annualHoursInput || 0);
    const perPeriod = annualHours / Math.max(1, periods);
    const earnedYtd = perPeriod * Math.max(0, completedPeriods || 0);
    const rawBalance = Math.max(0, earnedYtd + Math.max(0, carryover || 0) - Math.max(0, used || 0));
    const cap = Math.max(0, rolloverCap || 0);
    const balance = cap > 0 ? Math.min(rawBalance, cap) : rawBalance;
    const projectedRaw = Math.max(0, annualHours + Math.max(0, carryover || 0) - Math.max(0, used || 0));
    const projected = cap > 0 ? Math.min(projectedRaw, cap) : projectedRaw;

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
                            <input
                                id="ptoAnnual"
                                type="number"
                                min={0}
                                step={0.5}
                                value={unit === "days" ? annualDays : annualHoursInput}
                                onChange={(e) => {
                                    const v = Math.max(0, Number(e.target.value) || 0);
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
                            <input
                                id="ptoHpd"
                                type="number"
                                min={1}
                                max={24}
                                step={0.5}
                                value={hoursPerDay}
                                onChange={(e) => setHoursPerDay(Math.max(1, Number(e.target.value) || 8))}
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
                                onChange={(e) => setPeriods(Number(e.target.value))}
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label htmlFor="ptoCompleted" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Completed Pay Periods
                            </label>
                            <input
                                id="ptoCompleted"
                                type="number"
                                min={0}
                                max={periods}
                                value={completedPeriods}
                                onChange={(e) => setCompletedPeriods(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoCarry" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Carryover Hours
                            </label>
                            <input
                                id="ptoCarry"
                                type="number"
                                min={0}
                                step={0.5}
                                value={carryover}
                                onChange={(e) => setCarryover(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoUsed" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                PTO Already Used (hours)
                            </label>
                            <input
                                id="ptoUsed"
                                type="number"
                                min={0}
                                step={0.5}
                                value={used}
                                onChange={(e) => setUsed(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ptoCap" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Rollover Cap (0 = none)
                            </label>
                            <input
                                id="ptoCap"
                                type="number"
                                min={0}
                                step={1}
                                value={rolloverCap}
                                onChange={(e) => setRolloverCap(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Accrued Per Pay Period</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-cyan)]">{round2(perPeriod)} h</div>
                            <div className="text-xs font-mono text-slate-400">{round2(perPeriod / hpd)} days</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Earned YTD</div>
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
                            <div className="text-xs font-mono text-slate-400">{round2(projected / hpd)} days</div>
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
                            <input
                                id="ratioEarned"
                                type="number"
                                min={0}
                                step={0.1}
                                value={earnedPerRatio}
                                onChange={(e) => setEarnedPerRatio(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="ratioWorked" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Per Hours Worked
                            </label>
                            <input
                                id="ratioWorked"
                                type="number"
                                min={1}
                                step={1}
                                value={workedPerRatio}
                                onChange={(e) => setWorkedPerRatio(Math.max(1, Number(e.target.value) || 1))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="hoursWorked" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Hours Worked
                            </label>
                            <input
                                id="hoursWorked"
                                type="number"
                                min={0}
                                step={1}
                                value={hoursWorked}
                                onChange={(e) => setHoursWorked(Math.max(0, Number(e.target.value) || 0))}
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
                            <input
                                id="unusedHours"
                                type="number"
                                min={0}
                                step={0.5}
                                value={unusedHours}
                                onChange={(e) => setUnusedHours(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="payoutRate" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Hourly Rate ($)
                            </label>
                            <input
                                id="payoutRate"
                                type="number"
                                min={0}
                                step={0.25}
                                value={payoutRate}
                                onChange={(e) => setPayoutRate(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="annualSal" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Or Annual Salary (÷ 2,080)
                            </label>
                            <input
                                id="annualSal"
                                type="number"
                                min={0}
                                step={500}
                                value={annualSalary}
                                onChange={(e) => setAnnualSalary(Math.max(0, Number(e.target.value) || 0))}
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
