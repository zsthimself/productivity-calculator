/**
 * [INPUT]: src/lib/biweeklyPayroll 纯计算层；src/components/NumericInput 受控数字输入组件
 * [OUTPUT]: 导出 BiweeklyPayrollCalculator —— 年薪/时薪双模式、26/27 期、2026 联邦预扣/FICA/州税、员工实发与雇主总成本明细卡、样例/重置与 CSV 导出
 * [POS]: src/components 的 /calculator/biweekly-payroll 客户端套件，按 slug 懒加载，严守 A01/A02/A08 零豁免门禁
 * [PROTOCOL]: 变更时更新此头部，并同步更新 IndustrySuiteCalculatorClient 映射
 */
"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Download, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import type { FilingStatus } from "@/lib/takeHomePay";
import {
    BIWEEKLY_PAYROLL_CSV_FILENAME,
    DEFAULT_SALARY_PAYROLL_INPUT,
    LEAP_BIWEEKLY_PERIODS,
    MAX_ANNUAL_SALARY,
    MAX_HOURLY_RATE,
    MAX_OT_MULTIPLIER,
    MAX_PERIOD_DEDUCTION,
    MAX_STATE_TAX_PCT,
    MAX_WEEK_HOURS,
    SAMPLE_HOURLY_PAYROLL_INPUT,
    STANDARD_BIWEEKLY_PERIODS,
    buildBiweeklyPayrollCsv,
    computeBiweeklyPayroll,
    type BiweeklyPayMode,
    type BiweeklyPayPeriods,
    type BiweeklyPayrollInput,
} from "@/lib/biweeklyPayroll";

function formatCurrency(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const ZERO_PAYROLL_INPUT: BiweeklyPayrollInput = {
    ...DEFAULT_SALARY_PAYROLL_INPUT,
    annualSalary: 0,
    hourlyRate: 0,
    week1Hours: 0,
    week2Hours: 0,
    preTax401kPerPeriod: 0,
    preTaxHealthPerPeriod: 0,
    stateTaxRatePct: 0,
};

export default function BiweeklyPayrollCalculator() {
    const [mode, setMode] = useState<BiweeklyPayMode>(DEFAULT_SALARY_PAYROLL_INPUT.mode);
    const [payPeriodsPerYear, setPayPeriodsPerYear] = useState<BiweeklyPayPeriods>(
        DEFAULT_SALARY_PAYROLL_INPUT.payPeriodsPerYear
    );
    const [annualSalary, setAnnualSalary] = useState(DEFAULT_SALARY_PAYROLL_INPUT.annualSalary);
    const [hourlyRate, setHourlyRate] = useState(DEFAULT_SALARY_PAYROLL_INPUT.hourlyRate);
    const [week1Hours, setWeek1Hours] = useState(DEFAULT_SALARY_PAYROLL_INPUT.week1Hours);
    const [week2Hours, setWeek2Hours] = useState(DEFAULT_SALARY_PAYROLL_INPUT.week2Hours);
    const [overtimeMultiplier, setOvertimeMultiplier] = useState(DEFAULT_SALARY_PAYROLL_INPUT.overtimeMultiplier);
    const [filingStatus, setFilingStatus] = useState<FilingStatus>(DEFAULT_SALARY_PAYROLL_INPUT.filingStatus);
    const [preTax401k, setPreTax401k] = useState(DEFAULT_SALARY_PAYROLL_INPUT.preTax401kPerPeriod);
    const [preTaxHealth, setPreTaxHealth] = useState(DEFAULT_SALARY_PAYROLL_INPUT.preTaxHealthPerPeriod);
    const [stateTaxRatePct, setStateTaxRatePct] = useState(DEFAULT_SALARY_PAYROLL_INPUT.stateTaxRatePct);

    const input: BiweeklyPayrollInput = useMemo(
        () => ({
            mode,
            payPeriodsPerYear,
            annualSalary,
            hourlyRate,
            week1Hours,
            week2Hours,
            overtimeMultiplier,
            filingStatus,
            preTax401kPerPeriod: preTax401k,
            preTaxHealthPerPeriod: preTaxHealth,
            stateTaxRatePct,
        }),
        [
            mode,
            payPeriodsPerYear,
            annualSalary,
            hourlyRate,
            week1Hours,
            week2Hours,
            overtimeMultiplier,
            filingStatus,
            preTax401k,
            preTaxHealth,
            stateTaxRatePct,
        ]
    );

    const result = useMemo(() => computeBiweeklyPayroll(input), [input]);

    const applyPreset = useCallback((preset: BiweeklyPayrollInput) => {
        setMode(preset.mode);
        setPayPeriodsPerYear(preset.payPeriodsPerYear);
        setAnnualSalary(preset.annualSalary);
        setHourlyRate(preset.hourlyRate);
        setWeek1Hours(preset.week1Hours);
        setWeek2Hours(preset.week2Hours);
        setOvertimeMultiplier(preset.overtimeMultiplier);
        setFilingStatus(preset.filingStatus);
        setPreTax401k(preset.preTax401kPerPeriod);
        setPreTaxHealth(preset.preTaxHealthPerPeriod);
        setStateTaxRatePct(preset.stateTaxRatePct);
    }, []);

    const handleExportCsv = useCallback(() => {
        const csv = buildBiweeklyPayrollCsv(result);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = BIWEEKLY_PAYROLL_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [result]);

    return (
        <div className="space-y-6">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex rounded-xl border border-white/10 bg-slate-900/60 p-1">
                        <button
                            type="button"
                            onClick={() => setMode("salary")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                mode === "salary"
                                    ? "bg-[var(--neon-cyan)] text-black font-bold"
                                    : "text-slate-300 hover:text-white"
                            }`}
                        >
                            Annual Salary
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("hourly")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                                mode === "hourly"
                                    ? "bg-[var(--neon-cyan)] text-black font-bold"
                                    : "text-slate-300 hover:text-white"
                            }`}
                        >
                            Hourly (FLSA)
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => applyPreset(SAMPLE_HOURLY_PAYROLL_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                        >
                            <Sparkles className="w-3.5 h-3.5" /> Hourly 44h / 38h Sample
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset(ZERO_PAYROLL_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-200 hover:border-rose-400 hover:text-rose-300"
                        >
                            <Trash2 className="w-3.5 h-3.5" /> Clear
                        </button>
                        <button
                            type="button"
                            onClick={handleExportCsv}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--neon-cyan)]/50 text-xs font-mono text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/10"
                        >
                            <Download className="w-3.5 h-3.5" /> Export CSV
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset(DEFAULT_SALARY_PAYROLL_INPUT)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-slate-300 hover:border-white/40"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                    </div>
                </div>

                {mode === "salary" ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">Annual Salary ($)</span>
                            <NumericInput
                                min={0}
                                max={MAX_ANNUAL_SALARY}
                                emptyFallback={0}
                                value={annualSalary}
                                onValueChange={setAnnualSalary}
                                aria-label="Annual salary in US dollars"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">Pay Periods / Year</span>
                            <select
                                value={payPeriodsPerYear}
                                onChange={(e) =>
                                    setPayPeriodsPerYear(
                                        Number(e.target.value) === LEAP_BIWEEKLY_PERIODS
                                            ? LEAP_BIWEEKLY_PERIODS
                                            : STANDARD_BIWEEKLY_PERIODS
                                    )
                                }
                                aria-label="Biweekly pay periods per year"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm bg-slate-900"
                            >
                                <option value={STANDARD_BIWEEKLY_PERIODS}>26 periods (standard year)</option>
                                <option value={LEAP_BIWEEKLY_PERIODS}>27 periods (leap-alignment year)</option>
                            </select>
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">2026 Filing Status</span>
                            <select
                                value={filingStatus}
                                onChange={(e) => setFilingStatus(e.target.value as FilingStatus)}
                                aria-label="Federal tax filing status"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm bg-slate-900"
                            >
                                <option value="single">Single</option>
                                <option value="married">Married Filing Jointly</option>
                                <option value="hoh">Head of Household</option>
                            </select>
                        </label>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">Hourly Rate ($/hr)</span>
                            <NumericInput
                                min={0}
                                max={MAX_HOURLY_RATE}
                                emptyFallback={0}
                                value={hourlyRate}
                                onValueChange={setHourlyRate}
                                aria-label="Hourly pay rate"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">Week 1 Hours</span>
                            <NumericInput
                                min={0}
                                max={MAX_WEEK_HOURS}
                                emptyFallback={0}
                                value={week1Hours}
                                onValueChange={setWeek1Hours}
                                aria-label="Week 1 total hours worked"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">Week 2 Hours</span>
                            <NumericInput
                                min={0}
                                max={MAX_WEEK_HOURS}
                                emptyFallback={0}
                                value={week2Hours}
                                onValueChange={setWeek2Hours}
                                aria-label="Week 2 total hours worked"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">OT Multiplier (x)</span>
                            <NumericInput
                                min={1}
                                max={MAX_OT_MULTIPLIER}
                                emptyFallback={1.5}
                                value={overtimeMultiplier}
                                onValueChange={setOvertimeMultiplier}
                                aria-label="Overtime pay multiplier"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs uppercase font-mono text-slate-400">2026 Filing Status</span>
                            <select
                                value={filingStatus}
                                onChange={(e) => setFilingStatus(e.target.value as FilingStatus)}
                                aria-label="Federal tax filing status"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm bg-slate-900"
                            >
                                <option value="single">Single</option>
                                <option value="married">Married Filing Jointly</option>
                                <option value="hoh">Head of Household</option>
                            </select>
                        </label>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Pre-Tax 401(k) / Period ($)</span>
                        <NumericInput
                            min={0}
                            max={MAX_PERIOD_DEDUCTION}
                            emptyFallback={0}
                            value={preTax401k}
                            onValueChange={setPreTax401k}
                            aria-label="Pre-tax 401k deferral per biweekly paycheck"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Pre-Tax Health / Period ($)</span>
                        <NumericInput
                            min={0}
                            max={MAX_PERIOD_DEDUCTION}
                            emptyFallback={0}
                            value={preTaxHealth}
                            onValueChange={setPreTaxHealth}
                            aria-label="Pre-tax Section 125 health insurance per biweekly paycheck"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-xs uppercase font-mono text-slate-400">Custom State Tax (%)</span>
                        <NumericInput
                            min={0}
                            max={MAX_STATE_TAX_PCT}
                            emptyFallback={0}
                            value={stateTaxRatePct}
                            onValueChange={setStateTaxRatePct}
                            aria-label="Custom state income tax percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
            </div>

            {/* Primary KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Biweekly Net Pay</p>
                    <p className="font-display text-2xl font-bold text-white">{formatCurrency(result.netPay)}</p>
                    <p className="text-xs text-[var(--neon-cyan)]">Employee take-home paycheck</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Biweekly Gross Pay</p>
                    <p className="font-display text-2xl font-bold text-white">{formatCurrency(result.grossPay)}</p>
                    <p className="text-xs text-slate-400">
                        {mode === "hourly"
                            ? `${result.regularHours.toFixed(1)}h reg + ${result.overtimeHours.toFixed(1)}h OT`
                            : `Annualized ÷ ${result.payPeriodsPerYear}`}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Employee Taxes</p>
                    <p className="font-display text-2xl font-bold text-amber-300">{formatCurrency(result.totalEmployeeTaxes)}</p>
                    <p className="text-xs text-slate-400">{result.effectiveTaxRatePct.toFixed(1)}% effective tax rate</p>
                </div>
                <div className="result-glow rounded-2xl border border-emerald-500/40 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Employer True Cost</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{formatCurrency(result.employerTotalCost)}</p>
                    <p className="text-xs text-slate-400">+{formatCurrency(result.employerTotalTaxes)} FICA/FUTA</p>
                </div>
            </div>

            {/* Dual Breakdown Cards */}
            <div className="grid gap-4 md:grid-cols-2 tabular-nums">
                <div className="card-neon rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-lg font-bold text-white">Employee Paycheck Breakdown</h2>
                    <dl className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Gross Pay</dt>
                            <dd className="text-white">{formatCurrency(result.grossPay)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Pre-Tax 401(k) (fed/state exempt)</dt>
                            <dd className="text-slate-300">-{formatCurrency(result.preTax401k)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Pre-Tax Health Sec. 125 (all exempt)</dt>
                            <dd className="text-slate-300">-{formatCurrency(result.preTaxHealth)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">2026 Federal Withholding</dt>
                            <dd className="text-amber-300">-{formatCurrency(result.federalTax)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">
                                Social Security (6.2%{result.ssWageBaseCapped ? ", $176.1k cap" : ""})
                            </dt>
                            <dd className="text-amber-300">-{formatCurrency(result.employeeSocialSecurity)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Medicare (1.45%)</dt>
                            <dd className="text-amber-300">-{formatCurrency(result.employeeMedicare)}</dd>
                        </div>
                        {result.employeeAdditionalMedicare > 0 ? (
                            <div className="flex justify-between">
                                <dt className="text-slate-400">Additional Medicare (0.9%)</dt>
                                <dd className="text-amber-300">-{formatCurrency(result.employeeAdditionalMedicare)}</dd>
                            </div>
                        ) : null}
                        <div className="flex justify-between">
                            <dt className="text-slate-400">State Income Tax ({result.stateTaxRatePct}%)</dt>
                            <dd className="text-amber-300">-{formatCurrency(result.stateTax)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                            <dt className="text-white">Net Take-Home Pay</dt>
                            <dd className="text-[var(--neon-cyan)]">{formatCurrency(result.netPay)}</dd>
                        </div>
                    </dl>
                </div>

                <div className="card-neon rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-lg font-bold text-white">Employer True Biweekly Cost</h2>
                    <dl className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Biweekly Gross Wages</dt>
                            <dd className="text-white">{formatCurrency(result.grossPay)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Employer Social Security (6.2%)</dt>
                            <dd className="text-emerald-300">+{formatCurrency(result.employerSocialSecurity)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Employer Medicare (1.45%)</dt>
                            <dd className="text-emerald-300">+{formatCurrency(result.employerMedicare)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-400">Employer FUTA (0.6%, first $7,000)</dt>
                            <dd className="text-emerald-300">+{formatCurrency(result.employerFuta)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                            <dt className="text-white">Total Biweekly Employer Cost</dt>
                            <dd className="text-emerald-300">{formatCurrency(result.employerTotalCost)}</dd>
                        </div>
                        <div className="flex justify-between text-slate-400">
                            <dt>Annualized Employer Cost (×{result.payPeriodsPerYear})</dt>
                            <dd>{formatCurrency(result.annualizedEmployerCost)}</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
}
