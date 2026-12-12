/**
 * [INPUT]: React useState, lucide-react 图标
 * [OUTPUT]: OvertimePayCalculator 加班费与 1.5 倍/2 倍工资三模式计算器（加班拆解 / 时间减半速查表 / 固定薪资非豁免）
 * [POS]: src/components/OvertimePayCalculator.tsx 为 /calculator/overtime-pay 提供 SSR 可交互的加班薪资计算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useState } from "react";
import { Banknote, Calculator as CalcIcon } from "lucide-react";

type Mode = "breakdown" | "table" | "salaried";

const OT_HOUR_MATRIX = [1, 2, 4, 5, 8, 10, 15, 20];

function money(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

export default function OvertimePayCalculator() {
    const [mode, setMode] = useState<Mode>("breakdown");

    // Mode 1
    const [hourlyRate, setHourlyRate] = useState<number>(24);
    const [regularHours, setRegularHours] = useState<number>(40);
    const [overtimeHours, setOvertimeHours] = useState<number>(8);
    const [multiplier, setMultiplier] = useState<number>(1.5);
    const [doubleHours, setDoubleHours] = useState<number>(0);

    // Mode 2
    const [tableWage, setTableWage] = useState<number>(24);

    // Mode 3
    const [weeklySalary, setWeeklySalary] = useState<number>(1000);
    const [salaryBasis, setSalaryBasis] = useState<"weekly" | "annual">("weekly");
    const [workweekHours, setWorkweekHours] = useState<number>(40);
    const [salaryOtHours, setSalaryOtHours] = useState<number>(6);

    const rate = Math.max(0, hourlyRate || 0);
    const regHours = Math.max(0, regularHours || 0);
    const otHours = Math.max(0, overtimeHours || 0);
    const dtHours = Math.max(0, doubleHours || 0);
    const mult = Math.max(0, multiplier || 0);

    const regularPay = regHours * rate;
    const overtimeRate = rate * mult;
    const overtimePay = otHours * overtimeRate;
    const doubleRate = rate * 2;
    const doublePay = dtHours * doubleRate;
    const totalGross = regularPay + overtimePay + doublePay;
    const totalHours = regHours + otHours + dtHours;
    const blended = totalHours > 0 ? totalGross / totalHours : 0;

    // Mode 2
    const wage = Math.max(0, tableWage || 0);
    const timeAndAHalf = wage * 1.5;
    const doubleTime = wage * 2;

    // Mode 3
    const annualSalary = salaryBasis === "weekly" ? Math.max(0, weeklySalary || 0) * 52 : Math.max(0, weeklySalary || 0);
    const weeklySal = annualSalary / 52;
    const wwHours = Math.max(1, workweekHours || 40);
    const impliedRate = weeklySal / wwHours;
    const salaryOtRate = impliedRate * 1.5;
    const sOtHours = Math.max(0, salaryOtHours || 0);
    const salaryOtPay = salaryOtRate * sOtHours;
    const salaryTotal = weeklySal + salaryOtPay;

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
            {/* Mode Switcher */}
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                <button
                    type="button"
                    onClick={() => setMode("breakdown")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "breakdown"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Overtime Pay Breakdown
                </button>
                <button
                    type="button"
                    onClick={() => setMode("table")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "table"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. Time and a Half Table
                </button>
                <button
                    type="button"
                    onClick={() => setMode("salaried")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "salaried"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    3. Salaried Non-Exempt
                </button>
            </div>

            {mode === "breakdown" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div>
                            <label htmlFor="otRate" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Hourly Wage ($)
                            </label>
                            <input
                                id="otRate"
                                type="number"
                                min={0}
                                step={0.25}
                                value={hourlyRate}
                                onChange={(e) => setHourlyRate(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="otReg" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Regular Hours
                            </label>
                            <input
                                id="otReg"
                                type="number"
                                min={0}
                                max={168}
                                step={0.5}
                                value={regularHours}
                                onChange={(e) => setRegularHours(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="otHours" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Overtime Hours
                            </label>
                            <input
                                id="otHours"
                                type="number"
                                min={0}
                                max={100}
                                step={0.5}
                                value={overtimeHours}
                                onChange={(e) => setOvertimeHours(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="otMult" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Overtime Multiplier
                            </label>
                            <select
                                id="otMult"
                                value={multiplier}
                                onChange={(e) => setMultiplier(Number(e.target.value))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            >
                                <option value={1.5}>1.5× Time and a Half</option>
                                <option value={2}>2.0× Double Time</option>
                                <option value={1.25}>1.25× Premium</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="otDouble" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Double-Time Hours (2.0×)
                            </label>
                            <input
                                id="otDouble"
                                type="number"
                                min={0}
                                max={100}
                                step={0.5}
                                value={doubleHours}
                                onChange={(e) => setDoubleHours(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 space-y-4">
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Regular Pay</div>
                                <div className="text-2xl font-black font-mono text-white">{money(regularPay)}</div>
                                <div className="text-xs font-mono text-slate-400">
                                    {round2(regHours)} h × {money(rate)}
                                </div>
                            </div>
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Overtime Rate</div>
                                <div className="text-2xl font-black font-mono text-[var(--neon-cyan)]">{money(overtimeRate)}/hr</div>
                                <div className="text-xs font-mono text-slate-400">{mult}× base rate</div>
                            </div>
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Overtime Pay</div>
                                <div className="text-2xl font-black font-mono text-[var(--neon-pink)]">{money(overtimePay)}</div>
                                <div className="text-xs font-mono text-slate-400">{round2(otHours)} h overtime</div>
                            </div>
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Double-Time Pay</div>
                                <div className="text-2xl font-black font-mono text-purple-300">{money(doublePay)}</div>
                                <div className="text-xs font-mono text-slate-400">
                                    {round2(dtHours)} h × {money(doubleRate)}
                                </div>
                            </div>
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Total Gross Pay</div>
                                <div className="text-2xl font-black font-mono text-emerald-400">{money(totalGross)}</div>
                                <div className="text-xs font-mono text-slate-400">{round2(totalHours)} total hours</div>
                            </div>
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Blended Hourly Rate</div>
                                <div className="text-2xl font-black font-mono text-white">{money(blended)}/hr</div>
                                <div className="text-xs font-mono text-slate-400">gross ÷ all hours</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {mode === "table" && (
                <div className="space-y-6">
                    <div className="max-w-sm">
                        <label htmlFor="tableWage" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                            Hourly Wage ($)
                        </label>
                        <input
                            id="tableWage"
                            type="number"
                            min={0}
                            step={0.25}
                            value={tableWage}
                            onChange={(e) => setTableWage(Math.max(0, Number(e.target.value) || 0))}
                            className="input-neon w-full px-4 py-3 rounded-xl text-white font-mono text-lg font-bold"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-xl bg-slate-950/80 border border-[var(--neon-cyan)]/40 p-5">
                            <div className="text-xs font-mono uppercase text-slate-400">1.5× Time and a Half Rate</div>
                            <div className="text-3xl font-black font-mono text-[var(--neon-cyan)] mt-1">{money(timeAndAHalf)}/hr</div>
                            <div className="text-xs font-mono text-slate-400 mt-1">
                                {money(wage)} × 1.5
                            </div>
                        </div>
                        <div className="rounded-xl bg-slate-950/80 border border-[var(--neon-pink)]/40 p-5">
                            <div className="text-xs font-mono uppercase text-slate-400">2.0× Double-Time Rate</div>
                            <div className="text-3xl font-black font-mono text-[var(--neon-pink)] mt-1">{money(doubleTime)}/hr</div>
                            <div className="text-xs font-mono text-slate-400 mt-1">
                                {money(wage)} × 2.0
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-white/10">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-900/90 text-xs uppercase font-mono text-slate-200">
                                <tr>
                                    <th className="p-3 border-b border-white/10">Overtime Hours</th>
                                    <th className="p-3 border-b border-white/10">Time and a Half (1.5×)</th>
                                    <th className="p-3 border-b border-white/10">Double Time (2.0×)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10 text-slate-300 font-mono">
                                {OT_HOUR_MATRIX.map((h) => (
                                    <tr key={h} className="hover:bg-white/5">
                                        <td className="p-3 font-bold text-white">{h} h</td>
                                        <td className="p-3 text-[var(--neon-cyan)]">{money(timeAndAHalf * h)}</td>
                                        <td className="p-3 text-[var(--neon-pink)]">{money(doubleTime * h)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {mode === "salaried" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label htmlFor="salaryAmount" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Salary Amount ($)
                            </label>
                            <input
                                id="salaryAmount"
                                type="number"
                                min={0}
                                step={50}
                                value={weeklySalary}
                                onChange={(e) => setWeeklySalary(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="salaryBasis" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Salary Basis
                            </label>
                            <select
                                id="salaryBasis"
                                value={salaryBasis}
                                onChange={(e) => setSalaryBasis(e.target.value as "weekly" | "annual")}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            >
                                <option value="weekly">Weekly Salary</option>
                                <option value="annual">Annual Salary</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="workweek" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Regular Workweek Hours
                            </label>
                            <input
                                id="workweek"
                                type="number"
                                min={1}
                                max={168}
                                value={workweekHours}
                                onChange={(e) => setWorkweekHours(Math.max(1, Number(e.target.value) || 40))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="salaryOt" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Overtime Hours
                            </label>
                            <input
                                id="salaryOt"
                                type="number"
                                min={0}
                                max={100}
                                step={0.5}
                                value={salaryOtHours}
                                onChange={(e) => setSalaryOtHours(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Weekly Salary</div>
                            <div className="text-2xl font-black font-mono text-white">{money(weeklySal)}</div>
                            <div className="text-xs font-mono text-slate-400">annual {money(annualSalary)}</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Implied Regular Rate</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-cyan)]">{money(impliedRate)}/hr</div>
                            <div className="text-xs font-mono text-slate-400">salary ÷ {wwHours} h</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">1.5× Overtime Earnings</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-pink)]">{money(salaryOtPay)}</div>
                            <div className="text-xs font-mono text-slate-400">
                                {round2(sOtHours)} h × {money(salaryOtRate)}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Total Weekly Gross</div>
                            <div className="text-2xl font-black font-mono text-emerald-400">{money(salaryTotal)}</div>
                            <div className="text-xs font-mono text-slate-400">salary + overtime</div>
                        </div>
                    </div>

                    <p className="text-xs text-slate-400 flex items-center gap-2">
                        <Banknote className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                        Non-exempt salaried employees still earn 1.5× overtime on top of the fixed salary.
                    </p>
                </div>
            )}

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Gross pay only. Taxes, FICA, and benefit deductions are withheld afterward by your payroll system.
            </p>
        </div>
    );
}
