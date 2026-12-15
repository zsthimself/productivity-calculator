/**
 * [INPUT]: React useState, lucide-react 图标, 客户端 Blob CSV 导出与 window.print() 打印摘要
 * [OUTPUT]: PaidSickLeaveCalculator 州法定带薪病假累积计算器（州 / 雇主规模 / 工时 / 结转 / 已用）
 * [POS]: src/components/PaidSickLeaveCalculator.tsx 为 /calculator/paid-sick-leave 提供法定累积、年度上限、结转与等待期核算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useState } from "react";
import { Calculator as CalcIcon, Download, Printer } from "lucide-react";

interface StateRule {
    code: string;
    name: string;
    hoursPerSickHour: number;
    accrualCap: number;
    usageCap: number;
    carryoverCap: number;
    waitingDays: number;
    minEmployees: number;
    smallThreshold?: number;
    smallCap?: number;
    largeThreshold?: number;
    largeCap?: number;
    note: string;
}

const STATES: StateRule[] = [
    {
        code: "CA",
        name: "California",
        hoursPerSickHour: 30,
        accrualCap: 80,
        usageCap: 40,
        carryoverCap: 80,
        waitingDays: 90,
        minEmployees: 1,
        note: "Healthy Workplaces Act (SB 616): accrues from day one at 1 hr per 30 hrs; 90-day usage waiting period, 40-hour (5-day) annual usage cap, and 80-hour (10-day) total accrual cap.",
    },
    {
        code: "NY",
        name: "New York",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 0,
        minEmployees: 5,
        largeThreshold: 100,
        largeCap: 56,
        note: "NY Paid Sick Leave: employers with 100+ employees provide up to 56 hours per year; employers with 5–99 employees (or <5 with >$1M net income) provide up to 40 hours with no waiting period.",
    },
    {
        code: "NJ",
        name: "New Jersey",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 120,
        minEmployees: 1,
        note: "NJ Earned Sick Leave Law: applies to all employers regardless of size; up to 40 hours accrue and carry over per benefit year, with up to a 120-day new-hire waiting period.",
    },
    {
        code: "WA",
        name: "Washington",
        hoursPerSickHour: 40,
        accrualCap: 0,
        usageCap: 0,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 1,
        note: "WA Paid Sick Leave (RCW 49.46.210): 1 hr per 40 hrs worked with no statutory annual accrual or usage cap; employers must allow at least 40 hours of carryover and may set a 90-day waiting period.",
    },
    {
        code: "IL",
        name: "Illinois",
        hoursPerSickHour: 40,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 1,
        note: "Illinois Paid Leave for All Workers Act: 1 hr per 40 hrs worked, 40-hour annual cap, and up to a 90-day new-hire waiting period (Chicago and Cook County maintain separate ordinances).",
    },
    {
        code: "MA",
        name: "Massachusetts",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 11,
        note: "MA Earned Sick Time: paid for employers with 11+ employees (unpaid for <11); 1 hr per 30 hrs worked, 40-hour annual accrual/usage/carryover cap, and 90-day waiting period.",
    },
    {
        code: "CO",
        name: "Colorado",
        hoursPerSickHour: 30,
        accrualCap: 48,
        usageCap: 48,
        carryoverCap: 48,
        waitingDays: 0,
        minEmployees: 1,
        note: "Colorado HFWA: all employers provide 1 hr per 30 hrs worked up to 48 hours per year with immediate eligibility to use accrued hours.",
    },
    {
        code: "OR",
        name: "Oregon",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 10,
        note: "Oregon Sick Time: paid for employers with 10+ employees statewide (6+ in Portland; unpaid below threshold); 1 hr per 30 hrs worked, 40-hour annual cap, 90-day waiting period.",
    },
    {
        code: "AZ",
        name: "Arizona",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 1,
        smallThreshold: 15,
        smallCap: 24,
        note: "Arizona Fair Wages and Healthy Families Act: employers with 15+ employees provide up to 40 hours/year; employers with fewer than 15 employees cap at 24 hours/year; 90-day waiting period.",
    },
    {
        code: "MD",
        name: "Maryland",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 64,
        carryoverCap: 40,
        waitingDays: 106,
        minEmployees: 15,
        note: "Maryland Healthy Working Families Act: paid for employers with 15+ employees (unpaid for <15); 40-hour annual accrual cap, 64-hour annual usage/bank cap, 40-hour carryover, 106-day waiting period.",
    },
    {
        code: "CT",
        name: "Connecticut",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 120,
        minEmployees: 11,
        note: "Connecticut Paid Sick Leave (2026 threshold: 11+ employees): 1 hr per 30 hrs worked, 40-hour annual accrual/usage/carryover cap, and 120-calendar-day waiting period.",
    },
    {
        code: "MI",
        name: "Michigan",
        hoursPerSickHour: 30,
        accrualCap: 72,
        usageCap: 72,
        carryoverCap: 72,
        waitingDays: 120,
        minEmployees: 1,
        smallThreshold: 11,
        smallCap: 40,
        note: "Michigan Earned Sick Time Act (ESTA): 1 hr per 30 hrs worked; 72 hours/year for employers with 11+ employees and 40 hours/year for small businesses (10 or fewer); up to 120-day waiting period.",
    },
];

const TIERS = [
    { value: "small", label: "Small (1–10 employees)", headcount: 10 },
    { value: "mid-small", label: "Growing (11–14 employees)", headcount: 14 },
    { value: "medium", label: "Medium (15–99 employees)", headcount: 50 },
    { value: "large", label: "Large (100+ employees)", headcount: 150 },
];

const LOCAL_RULES = [
    { city: "New York City", rule: "Follows the New York state accrual rate with its own paid safe and sick leave notice and pay-rate rules for employees working inside the five boroughs." },
    { city: "Seattle", rule: "Washington state accrual applies, with Seattle's paid sick and safe time ordinance setting pay-rate and notice requirements for employees working in the city." },
    { city: "San Francisco", rule: "San Francisco's Paid Sick Leave Ordinance layers on top of California law for employees who work in the city, with its own accrual and pay-rate provisions." },
    { city: "Chicago", rule: "Chicago's Paid Leave and Paid Sick Leave Ordinance applies to employees who work in the city, with accrual and carryover rules separate from the Illinois baseline." },
];

function num(n: number, digits = 2): string {
    return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function safe(n: number): number {
    return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function clamp(n: number, lo: number, hi: number): number {
    if (!Number.isFinite(n)) return lo;
    return Math.min(hi, Math.max(lo, n));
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

export default function PaidSickLeaveCalculator() {
    const [stateCode, setStateCode] = useState<string>("CA");
    const [tier, setTier] = useState<string>("medium");
    const [weeklyHours, setWeeklyHours] = useState<number>(40);
    const [weeks, setWeeks] = useState<number>(52);
    const [carryover, setCarryover] = useState<number>(8);
    const [usedHours, setUsedHours] = useState<number>(16);
    const [hoursPerDay, setHoursPerDay] = useState<number>(8);
    const [customDivisor, setCustomDivisor] = useState<number>(30);
    const [customCap, setCustomCap] = useState<number>(40);
    const [frontload, setFrontload] = useState<boolean>(false);

    const isCustom = stateCode === "CUSTOM";
    const rule = STATES.find((s) => s.code === stateCode) ?? STATES[0];
    const tierInfo = TIERS.find((t) => t.value === tier) ?? TIERS[1];

    const divisor = isCustom ? clamp(customDivisor, 1, 200) : rule.hoursPerSickHour;
    const headcount = tierInfo.headcount;
    const covered = isCustom || headcount >= rule.minEmployees;
    const resolveTierCap = (baseCap: number): number => {
        if (isCustom) return clamp(customCap, 0, 400);
        if (rule.largeCap !== undefined && rule.largeThreshold !== undefined && headcount >= rule.largeThreshold) {
            return rule.largeCap;
        }
        if (rule.smallCap !== undefined && rule.smallThreshold !== undefined && headcount < rule.smallThreshold) {
            return rule.smallCap;
        }
        return baseCap;
    };
    const accrualCap = resolveTierCap(rule.accrualCap);
    const usageCap = resolveTierCap(rule.usageCap);
    const carryoverCap = isCustom
        ? clamp(customCap, 0, 400)
        : rule.code === "MD"
          ? rule.carryoverCap
          : resolveTierCap(rule.carryoverCap);
    const waitingDays = isCustom ? 0 : rule.waitingDays;

    const hoursWorked = clamp(safe(weeklyHours) * safe(weeks), 0, 5000);
    const rawAccrued = divisor > 0 ? hoursWorked / divisor : 0;
    const accruedHours = frontload
        ? accrualCap > 0
            ? accrualCap
            : rawAccrued
        : accrualCap > 0
          ? Math.min(rawAccrued, accrualCap)
          : rawAccrued;
    const cappedByAnnual = !frontload && accrualCap > 0 && rawAccrued > accrualCap;
    const carrySafe = carryoverCap > 0 ? clamp(carryover, 0, carryoverCap) : safe(carryover);
    const usedSafe = clamp(usedHours, 0, 1000);
    const available = Math.max(0, accruedHours + carrySafe - usedSafe);
    const remainingUsageCap = usageCap > 0 ? Math.max(0, usageCap - usedSafe) : available;
    const usableThisYear = usageCap > 0 ? Math.min(available, remainingUsageCap) : available;
    const daysPerDay = clamp(hoursPerDay, 1, 24);
    const accruedDays = daysPerDay > 0 ? accruedHours / daysPerDay : 0;
    const availableDays = daysPerDay > 0 ? usableThisYear / daysPerDay : 0;

    const rateLabel = `1 hr per ${divisor} hrs worked`;

    function csvSummary(): string {
        const rows = [
            ["Field", "Value"],
            ["Jurisdiction", isCustom ? "Custom Rate" : `${rule.name} (${rule.code})`],
            ["Employer Size Tier", tierInfo.label],
            ["Statutory Accrual Rate", rateLabel],
            ["Hours Worked", num(hoursWorked, 1)],
            ["Accrued Sick Hours", num(accruedHours)],
            ["Accrued Sick Days", num(accruedDays)],
            ["Annual Accrual Cap", accrualCap > 0 ? `${num(accrualCap)} hrs` : "No statutory cap"],
            ["Annual Usage Cap", usageCap > 0 ? `${num(usageCap)} hrs` : "No statutory cap"],
            ["Carryover Cap", `${num(carryoverCap)} hrs`],
            ["Carryover Balance", `${num(carrySafe)} hrs`],
            ["Already Used", `${num(usedSafe)} hrs`],
            ["Available This Year", `${num(usableThisYear)} hrs (${num(availableDays)} days)`],
            ["Waiting Period", `${waitingDays} days`],
            ["Frontloading", frontload ? "Yes" : "No"],
            ["Coverage", covered ? "Statutory rule applies" : "Below employer size threshold"],
            ["Verified as of", "2026-12-15"],
        ];
        return rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    }

    function downloadCsv() {
        if (typeof window === "undefined") return;
        const blob = new Blob([csvSummary()], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `paid-sick-leave-${isCustom ? "custom" : rule.code.toLowerCase()}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function printSummary() {
        if (typeof window === "undefined") return;
        window.print();
    }

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                    <label htmlFor="pslState" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        State / Jurisdiction
                    </label>
                    <select
                        id="pslState"
                        value={stateCode}
                        onChange={(e) => setStateCode(e.target.value)}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {STATES.map((s) => (
                            <option key={s.code} value={s.code} className="bg-slate-900 text-slate-100">
                                {s.name} ({s.code}) — 1 hr per {s.hoursPerSickHour} hrs
                            </option>
                        ))}
                        <option value="CUSTOM" className="bg-slate-900 text-slate-100">
                            Custom Rate
                        </option>
                    </select>
                </div>
                <div>
                    <label htmlFor="pslTier" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Employer Size Tier
                    </label>
                    <select
                        id="pslTier"
                        value={tier}
                        onChange={(e) => setTier(e.target.value)}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {TIERS.map((t) => (
                            <option key={t.value} value={t.value} className="bg-slate-900 text-slate-100">
                                {t.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="pslDays" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Hours per Workday
                    </label>
                    <input
                        id="pslDays"
                        type="number"
                        min={1}
                        max={24}
                        step={0.5}
                        value={hoursPerDay}
                        onChange={(e) => setHoursPerDay(clamp(Number(e.target.value), 1, 24))}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                    />
                </div>
            </div>

            {isCustom && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field id="pslDivisor" label="Hours Worked per Sick Hour" value={customDivisor} onChange={setCustomDivisor} step={1} max={200} />
                    <Field id="pslCap" label="Annual Cap (hours)" value={customCap} onChange={setCustomCap} step={1} max={400} />
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Field id="pslWeekly" label="Hours Worked per Week" value={weeklyHours} onChange={setWeeklyHours} step={1} max={168} />
                <Field id="pslWeeks" label="Weeks in Period" value={weeks} onChange={setWeeks} step={1} max={53} />
                <Field id="pslCarry" label="Carryover Balance (hrs)" value={carryover} onChange={setCarryover} step={1} max={400} />
                <Field id="pslUsed" label="Already Used (hrs)" value={usedHours} onChange={setUsedHours} step={1} max={1000} />
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-mono text-slate-300">
                <label className="inline-flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={frontload}
                        onChange={(e) => setFrontload(e.target.checked)}
                        className="accent-[var(--neon-cyan)]"
                    />
                    Frontload the full annual allotment instead of accruing
                </label>
            </div>

            <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Stat label="Statutory Accrual Rate" value={rateLabel} note={isCustom ? "custom input" : `${rule.name} baseline`} tone="white" />
                <Stat label="Accrued This Period" value={`${num(accruedHours)} hrs`} note={`${num(accruedDays)} days at ${num(daysPerDay, 1)} h/day`} tone="cyan" />
                <Stat label="Available This Year" value={`${num(usableThisYear)} hrs`} note={`${num(availableDays)} days after carryover and use`} tone="green" />
                <Stat
                    label="Annual Usage Cap"
                    value={usageCap > 0 ? `${num(usageCap)} hrs` : "No cap"}
                    note={accrualCap > 0 ? `accrual cap ${num(accrualCap)} hrs` : "no statutory accrual cap"}
                    tone="pink"
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-cyan)]">Hours Worked</div>
                    <div className="font-mono text-lg font-bold text-white">{num(hoursWorked, 1)} hrs</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-cyan)]">Carryover Rule</div>
                    <div className="font-mono text-sm font-bold text-white">
                        {frontload ? "Frontloaded (no accrual)" : `Carryover up to ${num(carryoverCap)} hrs`}
                    </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-pink)]">Waiting Period</div>
                    <div className="font-mono text-lg font-bold text-white">
                        {waitingDays > 0 ? `${waitingDays} days` : "None"}
                    </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-pink)]">Coverage</div>
                    <div className="font-mono text-sm font-bold text-white">
                        {covered ? "Statutory rule applies" : `Below ${rule.minEmployees}-employee threshold`}
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-[var(--neon-pink)]/30 bg-slate-950/70 p-4 space-y-2 text-xs text-slate-300">
                <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">Rule Notes</div>
                <p>
                    {isCustom
                        ? "Custom rate mode uses your own divisor and annual cap. Hours are clamped at zero, so a blank or negative input returns 0.00 hours instead of a negative balance."
                        : rule.note}
                </p>
                {cappedByAnnual && (
                    <p>
                        Raw accrual of {num(rawAccrued)} hours exceeds the {num(accrualCap)}-hour annual accrual cap, so the
                        balance is capped at {num(accrualCap)} hours.
                    </p>
                )}
                {!covered && (
                    <p>
                        {rule.name} generally applies to employers with {rule.minEmployees} or more employees. Treat this
                        output as a reference and confirm the headcount definition with counsel.
                    </p>
                )}
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 space-y-2">
                <div className="font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Local Ordinance Check</div>
                <ul className="space-y-1 text-xs text-slate-300">
                    {LOCAL_RULES.map((l) => (
                        <li key={l.city}>
                            <strong className="text-white">{l.city}:</strong> {l.rule}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={downloadCsv}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--neon-cyan)] text-slate-950 font-mono text-xs font-bold hover:opacity-90 transition"
                >
                    <Download className="w-4 h-4" />
                    Export CSV Summary
                </button>
                <button
                    type="button"
                    onClick={printSummary}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white font-mono text-xs font-bold hover:bg-white/20 transition"
                >
                    <Printer className="w-4 h-4" />
                    Print / Save PDF Summary
                </button>
            </div>

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Informational estimate only, not legal or HR compliance advice. Statutory rules verified as of 2026-12-15;
                confirm the current statute, local ordinance, and employer-size definition before adopting a policy.
            </p>
        </div>
    );
}
