/**
 * [INPUT]: React useState, lucide-react 图标
 * [OUTPUT]: TimeCardWithLunchCalculator 周时间卡与单班次工时计算器（含未付午休扣减、加班拆分与周薪计算）
 * [POS]: src/components/TimeCardWithLunchCalculator.tsx 为 /calculator/time-card-with-lunch 提供 SSR 可交互的考勤打卡与薪资计算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useState } from "react";
import { Clock, Copy, RotateCcw, Check } from "lucide-react";

type Mode = "weekly" | "shift";

interface DayRow {
    id: string;
    day: string;
    enabled: boolean;
    start: string;
    end: string;
    lunch: number;
}

const DEFAULT_DAYS: DayRow[] = [
    { id: "mon", day: "Monday", enabled: true, start: "08:00", end: "17:00", lunch: 30 },
    { id: "tue", day: "Tuesday", enabled: true, start: "08:00", end: "17:00", lunch: 30 },
    { id: "wed", day: "Wednesday", enabled: true, start: "08:00", end: "17:00", lunch: 30 },
    { id: "thu", day: "Thursday", enabled: true, start: "08:00", end: "17:00", lunch: 30 },
    { id: "fri", day: "Friday", enabled: true, start: "08:00", end: "17:00", lunch: 30 },
    { id: "sat", day: "Saturday", enabled: false, start: "08:00", end: "12:00", lunch: 0 },
    { id: "sun", day: "Sunday", enabled: false, start: "08:00", end: "12:00", lunch: 0 },
];

const LUNCH_PRESETS = [0, 30, 45, 60];

function parseMinutes(time: string): number {
    const [h, m] = time.split(":").map((v) => Number(v) || 0);
    return h * 60 + m;
}

/** 跨午夜班次自动 +24h */
function grossMinutes(start: string, end: string): number {
    const s = parseMinutes(start);
    let e = parseMinutes(end);
    if (e <= s) e += 24 * 60;
    return e - s;
}

function netMinutes(start: string, end: string, lunch: number): number {
    return Math.max(0, grossMinutes(start, end) - Math.max(0, lunch || 0));
}

function toDecimal(mins: number): number {
    return Math.round((mins / 60) * 100) / 100;
}

function toHHMM(mins: number): string {
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    return `${h}:${String(m).padStart(2, "0")}`;
}

function money(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function TimeCardWithLunchCalculator() {
    const [mode, setMode] = useState<Mode>("weekly");
    const [days, setDays] = useState<DayRow[]>(DEFAULT_DAYS);
    const [hourlyRate, setHourlyRate] = useState<number>(24);
    const [otThreshold, setOtThreshold] = useState<number>(40);
    const [otMultiplier, setOtMultiplier] = useState<number>(1.5);

    const [shiftStart, setShiftStart] = useState<string>("08:00");
    const [shiftEnd, setShiftEnd] = useState<string>("17:00");
    const [shiftLunch, setShiftLunch] = useState<number>(30);

    const [copied, setCopied] = useState<boolean>(false);

    const updateDay = (id: string, patch: Partial<DayRow>) => {
        setDays((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
    };

    const applyLunchToAll = (minutes: number) => {
        setDays((prev) => prev.map((d) => (d.enabled ? { ...d, lunch: minutes } : d)));
    };

    const resetAll = () => {
        setDays(DEFAULT_DAYS);
        setHourlyRate(24);
        setOtThreshold(40);
        setOtMultiplier(1.5);
        setShiftStart("08:00");
        setShiftEnd("17:00");
        setShiftLunch(30);
    };

    // --- Weekly aggregation ---
    const dayMinutes = days.map((d) => (d.enabled ? netMinutes(d.start, d.end, d.lunch) : 0));
    const totalMinutes = dayMinutes.reduce((a, b) => a + b, 0);
    const totalHours = totalMinutes / 60;
    const regularHours = Math.min(totalHours, Math.max(0, otThreshold));
    const overtimeHours = Math.max(0, totalHours - Math.max(0, otThreshold));
    const rate = Math.max(0, hourlyRate || 0);
    const otRate = rate * Math.max(0, otMultiplier || 0);
    const regularPay = regularHours * rate;
    const overtimePay = overtimeHours * otRate;
    const grossPay = regularPay + overtimePay;

    // --- Single shift ---
    const shiftNet = netMinutes(shiftStart, shiftEnd, shiftLunch);
    const shiftGross = grossMinutes(shiftStart, shiftEnd);
    const shiftPay = (shiftNet / 60) * rate;

    const copySummary = async () => {
        const lines = days
            .filter((d) => d.enabled)
            .map((d) => `${d.day}: ${d.start} - ${d.end} (lunch ${d.lunch}m) = ${toDecimal(netMinutes(d.start, d.end, d.lunch))} h`);
        const summary = [
            "Time Card Summary",
            ...lines,
            `Net Hours: ${toDecimal(totalMinutes)} h (${toHHMM(totalMinutes)})`,
            `Regular Hours: ${toDecimal(regularHours * 60)} h @ ${money(rate)}`,
            `Overtime Hours: ${toDecimal(overtimeHours * 60)} h @ ${money(otRate)}`,
            `Gross Pay: ${money(grossPay)}`,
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
            {/* Mode Switcher */}
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                <button
                    type="button"
                    onClick={() => setMode("weekly")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "weekly"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Weekly Time Card (Mon–Sun)
                </button>
                <button
                    type="button"
                    onClick={() => setMode("shift")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "shift"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. Single Shift Hours
                </button>
            </div>

            {/* Global rate settings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                    <label htmlFor="tcRate" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Hourly Pay Rate ($)
                    </label>
                    <input
                        id="tcRate"
                        type="number"
                        min={0}
                        step={0.25}
                        value={hourlyRate}
                        onChange={(e) => setHourlyRate(Math.max(0, Number(e.target.value) || 0))}
                        className="input-neon w-full px-4 py-3 rounded-xl text-white font-mono text-lg font-bold"
                    />
                </div>
                <div>
                    <label htmlFor="tcThreshold" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Overtime Threshold (hrs/week)
                    </label>
                    <input
                        id="tcThreshold"
                        type="number"
                        min={0}
                        max={168}
                        value={otThreshold}
                        onChange={(e) => setOtThreshold(Math.max(0, Number(e.target.value) || 0))}
                        className="input-neon w-full px-4 py-3 rounded-xl text-white font-mono text-lg font-bold"
                    />
                </div>
                <div>
                    <label htmlFor="tcMultiplier" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Overtime Multiplier (×)
                    </label>
                    <select
                        id="tcMultiplier"
                        value={otMultiplier}
                        onChange={(e) => setOtMultiplier(Number(e.target.value))}
                        className="input-neon w-full px-4 py-3 rounded-xl text-white font-mono text-lg font-bold"
                    >
                        <option value={1.5}>1.5× Time and a Half</option>
                        <option value={2}>2.0× Double Time</option>
                        <option value={1}>1.0× Straight Rate</option>
                    </select>
                </div>
            </div>

            {mode === "weekly" ? (
                <div className="space-y-6">
                    {/* 7-day punch table */}
                    <div className="space-y-2">
                        <div className="hidden md:grid md:grid-cols-12 gap-3 text-[11px] uppercase font-mono tracking-wider text-slate-400 px-3">
                            <div className="col-span-3">Day</div>
                            <div className="col-span-2">Clock In</div>
                            <div className="col-span-2">Clock Out</div>
                            <div className="col-span-2">Unpaid Lunch (min)</div>
                            <div className="col-span-3 text-right">Net Hours</div>
                        </div>
                        {days.map((d, idx) => (
                            <div
                                key={d.id}
                                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-slate-950/70 border border-white/10 rounded-xl p-3"
                            >
                                <label className="md:col-span-3 flex items-center gap-2 text-sm font-semibold text-white">
                                    <input
                                        type="checkbox"
                                        checked={d.enabled}
                                        onChange={(e) => updateDay(d.id, { enabled: e.target.checked })}
                                        className="h-4 w-4 accent-[var(--neon-cyan)]"
                                    />
                                    <span>{d.day}</span>
                                </label>
                                <div className="md:col-span-2">
                                    <input
                                        type="time"
                                        aria-label={`${d.day} clock in`}
                                        value={d.start}
                                        disabled={!d.enabled}
                                        onChange={(e) => updateDay(d.id, { start: e.target.value })}
                                        className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs font-mono text-white disabled:opacity-40"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <input
                                        type="time"
                                        aria-label={`${d.day} clock out`}
                                        value={d.end}
                                        disabled={!d.enabled}
                                        onChange={(e) => updateDay(d.id, { end: e.target.value })}
                                        className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs font-mono text-white disabled:opacity-40"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <input
                                        type="number"
                                        min={0}
                                        max={240}
                                        aria-label={`${d.day} unpaid lunch minutes`}
                                        value={d.lunch}
                                        disabled={!d.enabled}
                                        onChange={(e) => updateDay(d.id, { lunch: Math.max(0, Number(e.target.value) || 0) })}
                                        className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-white/15 text-xs font-mono text-white font-bold disabled:opacity-40"
                                    />
                                </div>
                                <div className="md:col-span-3 text-left md:text-right font-mono text-sm">
                                    <span className="text-[var(--neon-cyan)] font-bold">{toDecimal(dayMinutes[idx])} h</span>
                                    <span className="text-slate-500 ml-2">({toHHMM(dayMinutes[idx])})</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Lunch presets */}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                            Apply lunch to all worked days:
                        </span>
                        {LUNCH_PRESETS.map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => applyLunchToAll(m)}
                                className="px-3 py-1.5 rounded-lg text-xs font-mono border border-white/10 bg-white/5 text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)] transition"
                            >
                                {m}m
                            </button>
                        ))}
                    </div>

                    {/* Totals */}
                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 space-y-4">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Net Hours</div>
                                <div className="text-2xl md:text-3xl font-black font-mono text-white">
                                    {toDecimal(totalMinutes)} h
                                </div>
                                <div className="text-xs font-mono text-slate-400">{toHHMM(totalMinutes)} HH:MM</div>
                            </div>
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Regular Hours</div>
                                <div className="text-2xl md:text-3xl font-black font-mono text-emerald-400">
                                    {toDecimal(regularHours * 60)} h
                                </div>
                                <div className="text-xs font-mono text-slate-400">@ {money(rate)}/hr</div>
                            </div>
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Overtime Hours</div>
                                <div className="text-2xl md:text-3xl font-black font-mono text-[var(--neon-pink)]">
                                    {toDecimal(overtimeHours * 60)} h
                                </div>
                                <div className="text-xs font-mono text-slate-400">@ {money(otRate)}/hr</div>
                            </div>
                            <div>
                                <div className="text-[11px] font-mono uppercase text-slate-400">Gross Pay</div>
                                <div className="text-2xl md:text-3xl font-black font-mono text-[var(--neon-cyan)]">
                                    {money(grossPay)}
                                </div>
                                <div className="text-xs font-mono text-slate-400">
                                    Reg {money(regularPay)} + OT {money(overtimePay)}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/10">
                            <button type="button" onClick={copySummary} className="btn-neon px-4 py-2 rounded-lg text-xs font-mono font-bold">
                                <span className="inline-flex items-center gap-1.5">
                                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                    {copied ? "Copied" : "Copy Summary"}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={resetAll}
                                className="btn-ghost px-4 py-2 rounded-lg text-xs font-mono font-bold inline-flex items-center gap-1.5"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Reset
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="shiftStart" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Clock In
                            </label>
                            <input
                                id="shiftStart"
                                type="time"
                                value={shiftStart}
                                onChange={(e) => setShiftStart(e.target.value)}
                                className="input-neon w-full px-4 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="shiftEnd" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Clock Out
                            </label>
                            <input
                                id="shiftEnd"
                                type="time"
                                value={shiftEnd}
                                onChange={(e) => setShiftEnd(e.target.value)}
                                className="input-neon w-full px-4 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label htmlFor="shiftLunch" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Unpaid Break (minutes)
                            </label>
                            <input
                                id="shiftLunch"
                                type="number"
                                min={0}
                                max={240}
                                value={shiftLunch}
                                onChange={(e) => setShiftLunch(Math.max(0, Number(e.target.value) || 0))}
                                className="input-neon w-full px-4 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {LUNCH_PRESETS.map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => setShiftLunch(m)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                                    shiftLunch === m
                                        ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)] font-bold"
                                        : "border-white/10 bg-white/5 text-slate-300 hover:border-white/30"
                                }`}
                            >
                                {m}m break
                            </button>
                        ))}
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Gross Shift</div>
                            <div className="text-2xl font-black font-mono text-white">{toDecimal(shiftGross)} h</div>
                            <div className="text-xs font-mono text-slate-400">{toHHMM(shiftGross)} HH:MM</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Net Shift Hours</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-cyan)]">{toDecimal(shiftNet)} h</div>
                            <div className="text-xs font-mono text-slate-400">{toHHMM(shiftNet)} HH:MM</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Unpaid Break</div>
                            <div className="text-2xl font-black font-mono text-[var(--neon-pink)]">
                                {toDecimal(Math.max(0, shiftLunch))} h
                            </div>
                            <div className="text-xs font-mono text-slate-400">{shiftLunch} minutes</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-mono uppercase text-slate-400">Shift Gross Pay</div>
                            <div className="text-2xl font-black font-mono text-emerald-400">{money(shiftPay)}</div>
                            <div className="text-xs font-mono text-slate-400">@ {money(rate)}/hr</div>
                        </div>
                    </div>

                    <p className="text-xs text-slate-400 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                        Clock-out times earlier than clock-in are treated as overnight shifts crossing midnight.
                    </p>
                </div>
            )}
        </div>
    );
}
