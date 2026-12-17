/**
 * [INPUT]: React useState, lucide-react 图标, src/components/NumericInput
 * [OUTPUT]: HolidayPayCalculator 三模式计算器（假日工作薪酬 / 带薪假日价值 / 含假日工时的 FLSA 周薪）
 * [POS]: src/components/HolidayPayCalculator.tsx 为 /calculator/holiday-pay 提供 SSR 可交互的假日薪酬计算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useState } from "react";
import { Calculator as CalcIcon, Calendar } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";

type Mode = "worked" | "dayoff" | "weekly";

const MULTIPLIER_PRESETS = [
    { label: "1.5x", value: 1.5 },
    { label: "2.0x", value: 2.0 },
    { label: "2.5x", value: 2.5 },
];

const HOLIDAY_COUNTS = [6, 8, 11];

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

export default function HolidayPayCalculator() {
    const [mode, setMode] = useState<Mode>("worked");

    // Mode 1
    const [baseRate, setBaseRate] = useState<number>(24);
    const [workedHours, setWorkedHours] = useState<number>(8);
    const [multiplier, setMultiplier] = useState<number>(1.5);
    const [unworkedHours, setUnworkedHours] = useState<number>(0);

    // Mode 2
    const [payType, setPayType] = useState<"hourly" | "salary">("hourly");
    const [hourlyRate, setHourlyRate] = useState<number>(24);
    const [salary, setSalary] = useState<number>(65000);
    const [dayHours, setDayHours] = useState<number>(8);

    // Mode 3
    const [weekRate, setWeekRate] = useState<number>(24);
    const [regularWorked, setRegularWorked] = useState<number>(32);
    const [weekUnworked, setWeekUnworked] = useState<number>(8);
    const [weekHolidayWorked, setWeekHolidayWorked] = useState<number>(8);
    const [weekMultiplier, setWeekMultiplier] = useState<number>(1.5);

    const rate = Math.max(0, baseRate || 0);
    const wHours = Math.max(0, workedHours || 0);
    const uHours = Math.max(0, unworkedHours || 0);
    const mult = Math.max(0, multiplier || 0);
    const holidayRate = rate * mult;
    const holidayEarnings = wHours * holidayRate;
    const unworkedPay = uHours * rate;
    const totalDayPay = holidayEarnings + unworkedPay;

    const dHours = Math.max(1, dayHours || 8);
    const impliedHourly = payType === "hourly" ? Math.max(0, hourlyRate || 0) : Math.max(0, salary || 0) / 2080;
    const dayValue = impliedHourly * dHours;

    const wkRate = Math.max(0, weekRate || 0);
    const rWorked = Math.max(0, regularWorked || 0);
    const wkUnworked = Math.max(0, weekUnworked || 0);
    const hWorked = Math.max(0, weekHolidayWorked || 0);
    const wMult = Math.max(1, weekMultiplier || 1);
    const workedTotal = rWorked + hWorked;
    const regularPay = workedTotal * wkRate;
    const holidayPremium = hWorked * wkRate * (wMult - 1);
    const unworkedHolidayPay = wkUnworked * wkRate;
    const holidayPayTotal = holidayPremium + unworkedHolidayPay;
    const otHours = Math.max(0, workedTotal - 40);
    // FLSA 29 U.S.C. § 207(e)(6) & (h)(2): >=1.5x holiday premium is excluded from regular rate and creditable against weekly OT
    const isFlSaCreditable = wMult >= 1.5;
    const weightedRate = workedTotal > 0 ? (regularPay + holidayPremium) / workedTotal : 0;
    const otPay = isFlSaCreditable
        ? Math.max(0, 0.5 * wkRate * otHours - holidayPremium)
        : 0.5 * weightedRate * otHours;
    const weekTotal = regularPay + holidayPayTotal + otPay;

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                <button
                    type="button"
                    onClick={() => setMode("worked")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "worked"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Worked Holiday Pay
                </button>
                <button
                    type="button"
                    onClick={() => setMode("dayoff")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "dayoff"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. Paid Holiday Day Off Value
                </button>
                <button
                    type="button"
                    onClick={() => setMode("weekly")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "weekly"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    3. Weekly Paycheck with Holiday Hours
                </button>
            </div>

            {mode === "worked" && (
                <div className="space-y-6">
                    <div className="flex flex-wrap gap-2">
                        {MULTIPLIER_PRESETS.map((p) => (
                            <button
                                key={p.label}
                                type="button"
                                onClick={() => setMultiplier(p.value)}
                                className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition ${
                                    multiplier === p.value
                                        ? "bg-[var(--neon-pink)] text-slate-950"
                                        : "bg-white/5 text-slate-300 hover:bg-white/10"
                                }`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="hpRate" label="Base Hourly Rate ($)" value={baseRate} onChange={setBaseRate} step={0.25} />
                        <Field id="hpWorked" label="Worked Holiday Hours" value={workedHours} onChange={setWorkedHours} step={0.5} max={24} />
                        <Field id="hpMult" label="Holiday Multiplier" value={multiplier} onChange={setMultiplier} step={0.25} max={5} />
                        <Field id="hpUnworked" label="Unworked Paid Holiday Hours" value={unworkedHours} onChange={setUnworkedHours} step={0.5} max={24} />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat label="Effective Holiday Rate" value={`${money(holidayRate)}/hr`} note={`${money(rate)} x ${mult}`} tone="cyan" />
                        <Stat label="Holiday Earnings" value={money(holidayEarnings)} note={`${round2(wHours)} worked hours`} tone="pink" />
                        <Stat label="Unworked Holiday Pay" value={money(unworkedPay)} note={`${round2(uHours)} h at 1.0x`} />
                        <Stat label="Total Day Pay" value={money(totalDayPay)} note="worked + unworked" tone="green" />
                    </div>
                </div>
            )}

            {mode === "dayoff" && (
                <div className="space-y-6">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setPayType("hourly")}
                            className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition ${
                                payType === "hourly"
                                    ? "bg-[var(--neon-pink)] text-slate-950"
                                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                            }`}
                        >
                            Hourly Rate
                        </button>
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
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {payType === "hourly" ? (
                            <Field id="hpHourly" label="Hourly Rate ($)" value={hourlyRate} onChange={setHourlyRate} step={0.25} />
                        ) : (
                            <Field id="hpSalary" label="Annual Salary ($)" value={salary} onChange={setSalary} step={500} />
                        )}
                        <Field id="hpDayHours" label="Holiday Hours per Day" value={dayHours} onChange={setDayHours} step={0.5} max={24} />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat label="Implied Hourly Rate" value={`${money(impliedHourly)}/hr`} note={payType === "hourly" ? "entered rate" : "salary / 2,080 h"} tone="cyan" />
                        <Stat label="One Paid Holiday Value" value={money(dayValue)} note={`${round2(dHours)} hours`} tone="green" />
                        {HOLIDAY_COUNTS.map((c) => (
                            <Stat key={c} label={`${c} Paid Holidays / Yr`} value={money(dayValue * c)} note={`${round2(dHours * c)} paid hours`} tone="pink" />
                        ))}
                    </div>
                </div>
            )}

            {mode === "weekly" && (
                <div className="space-y-6">
                    <div className="flex flex-wrap gap-2">
                        {MULTIPLIER_PRESETS.map((p) => (
                            <button
                                key={p.label}
                                type="button"
                                onClick={() => setWeekMultiplier(p.value)}
                                className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition ${
                                    weekMultiplier === p.value
                                        ? "bg-[var(--neon-pink)] text-slate-950"
                                        : "bg-white/5 text-slate-300 hover:bg-white/10"
                                }`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        <Field id="hpWeekRate" label="Base Rate ($)" value={weekRate} onChange={setWeekRate} step={0.25} />
                        <Field id="hpRegWorked" label="Worked Regular Hours" value={regularWorked} onChange={setRegularWorked} step={0.5} max={168} />
                        <Field id="hpWeekUnworked" label="Unworked Paid Holiday Hours" value={weekUnworked} onChange={setWeekUnworked} step={0.5} max={24} />
                        <Field id="hpHolidayWorked" label="Worked Holiday Hours" value={weekHolidayWorked} onChange={setWeekHolidayWorked} step={0.5} max={24} />
                        <Field id="hpWeekMult" label="Holiday Multiplier" value={weekMultiplier} onChange={setWeekMultiplier} step={0.25} max={5} />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat label="Regular Pay" value={money(regularPay)} note={`${round2(workedTotal)} hours actually worked`} />
                        <Stat label="Holiday Pay" value={money(holidayPayTotal)} note="premium + unworked 1.0x" tone="pink" />
                        <Stat label="Weekly OT Pay" value={money(otPay)} note={isFlSaCreditable ? `FLSA §207(e)(6) credit (${round2(otHours)} h >40)` : `0.5 x ${money(weightedRate)} x ${round2(otHours)} h`} tone="cyan" />
                        <Stat label="Total Gross" value={money(weekTotal)} note="regular + holiday + OT" tone="green" />
                    </div>

                    <p className="text-xs text-slate-400 flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                        Only hours actually worked count toward the 40-hour overtime threshold. Unworked paid holiday hours are paid at 1.0x and never trigger the 1.5x weekly overtime premium.
                    </p>
                </div>
            )}

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Gross pay only. Holiday premiums depend on employer policy, union contract, or state law, not on the FLSA.
            </p>
        </div>
    );
}
