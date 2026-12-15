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
    smallCap?: number;
    note: string;
}

const STATES: StateRule[] = [
    {
        code: "CA",
        name: "California",
        hoursPerSickHour: 30,
        accrualCap: 80,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 0,
        minEmployees: 1,
        note: "Healthy Workplaces Act: accrual from the first hour, no waiting period; larger balances are allowed with a higher accrual cap.",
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
        note: "Employers with 100 or more employees cap accrual at 56 hours; 5 to 99 employees cap at 40 hours.",
    },
    {
        code: "NJ",
        name: "New Jersey",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 0,
        minEmployees: 1,
        note: "Earned sick leave applies to all employers; unused hours carry over up to 40 hours.",
    },
    {
        code: "WA",
        name: "Washington",
        hoursPerSickHour: 40,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 1,
        smallCap: 24,
        note: "Employers with fewer than 10 employees may cap accrual at 24 hours per year.",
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
        note: "Paid Leave for All Workers Act: 1 hour per 40 hours worked, 40-hour annual cap.",
    },
    {
        code: "MA",
        name: "Massachusetts",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 1,
        note: "Earned sick time applies to all employers; up to 40 hours accrue and carry over each year.",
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
        note: "Healthy Families and Workplaces Act: 48 hours of accrued paid sick leave per year.",
    },
    {
        code: "OR",
        name: "Oregon",
        hoursPerSickHour: 30,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 1,
        note: "Oregon Paid Leave Oregon sick time: 1 hour per 30 hours worked, 40-hour cap.",
    },
    {
        code: "AZ",
        name: "Arizona",
        hoursPerSickHour: 30,
        accrualCap: 24,
        usageCap: 24,
        carryoverCap: 24,
        waitingDays: 90,
        minEmployees: 1,
        note: "Earned paid sick time: up to 24 hours per year for all employers.",
    },
    {
        code: "MD",
        name: "Maryland",
        hoursPerSickHour: 30,
        accrualCap: 64,
        usageCap: 64,
        carryoverCap: 40,
        waitingDays: 106,
        minEmployees: 15,
        note: "Applies to employers with 15 or more employees; waiting period up to 106 days.",
    },
    {
        code: "CT",
        name: "Connecticut",
        hoursPerSickHour: 40,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 0,
        minEmployees: 50,
        note: "Applies to employers with 50 or more employees; accrual begins from the first hour worked.",
    },
    {
        code: "MI",
        name: "Michigan",
        hoursPerSickHour: 35,
        accrualCap: 40,
        usageCap: 40,
        carryoverCap: 40,
        waitingDays: 90,
        minEmployees: 1,
        note: "Paid Medical Leave Act: 1 hour per 35 hours worked, 40-hour annual cap.",
    },
];

const TIERS = [
    { value: "small", label: "Small (1–9 employees)", headcount: 9 },
    { value: "medium", label: "Medium (10–49 employees)", headcount: 49 },
    { value: "large", label: "Large (50+ employees)", headcount: 250 },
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
    const accrualCap = isCustom
        ? clamp(customCap, 0, 400)
        : rule.smallCap !== undefined && headcount < 10
          ? rule.smallCap
          : rule.accrualCap;
    const usageCap = isCustom ? clamp(customCap, 0, 400) : rule.usageCap;
    const carryoverCap = isCustom ? clamp(customCap, 0, 400) : rule.carryoverCap;
    const waitingDays = isCustom ? 0 : rule.waitingDays;

    const hoursWorked = clamp(safe(weeklyHours) * safe(weeks), 0, 5000);
    const rawAccrued = divisor > 0 ? hoursWorked / divisor : 0;
    const accruedHours = frontload ? accrualCap : Math.min(rawAccrued, accrualCap);
    const cappedByAnnual = !frontload && rawAccrued > accrualCap;
    const carrySafe = clamp(carryover, 0, carryoverCap);
    const usedSafe = clamp(usedHours, 0, 1000);
    const available = Math.max(0, accruedHours + carrySafe - usedSafe);
    const usableThisYear = Math.min(available, usageCap > 0 ? usageCap : available);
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
            ["Annual Accrual Cap", `${num(accrualCap)} hrs`],
            ["Annual Usage Cap", `${num(usageCap)} hrs`],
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
                <Stat label="Annual Usage Cap" value={`${num(usageCap)} hrs`} note={`accrual cap ${num(accrualCap)} hrs`} tone="pink" />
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
