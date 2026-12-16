/**
 * @INPUT: src/lib/contractorVsEmployee 纯计算模块（2026 雇主 FICA 7.65% + $176,100 社保上限 / FUTA / SUTA / 医保 / 401(k) / PTO / 设备 vs 1099 报价 / 盈亏平衡倍数 / CSV / 分享参数）
 * @OUTPUT: ContractorVsEmployeeCalculator —— W-2 成本项与 1099 报价输入区 + 真总雇佣成本 / 真实时薪 / 1099 年成本 / 盈亏平衡时薪四卡 + 成本拆解表 + 对比结论 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/contractor-vs-employee-cost 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import {
    CONTRACTOR_VS_EMPLOYEE_CSV_FILENAME,
    DEFAULT_SUTA_RATE_PCT,
    buildContractorVsEmployeeCsv,
    buildShareQuery,
    computeContractorVsEmployee,
    type ContractorVsEmployeeInput,
} from "@/lib/contractorVsEmployee";

function money(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function money2(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function pct(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

export default function ContractorVsEmployeeCalculator() {
    const [w2Salary, setW2Salary] = useState(100000);
    const [healthInsurance, setHealthInsurance] = useState(7200);
    const [retirementMatchPct, setRetirementMatchPct] = useState(4);
    const [ptoDays, setPtoDays] = useState(15);
    const [equipmentSoftware, setEquipmentSoftware] = useState(1200);
    const [sutaRatePct, setSutaRatePct] = useState(DEFAULT_SUTA_RATE_PCT);
    const [contractorHourlyRate, setContractorHourlyRate] = useState(60);
    const [contractorHoursPerYear, setContractorHoursPerYear] = useState(2080);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const salary = Number(params.get("salary"));
            if (Number.isFinite(salary) && salary >= 0) setW2Salary(salary);
            const health = Number(params.get("health"));
            if (Number.isFinite(health) && health >= 0) setHealthInsurance(health);
            const match = Number(params.get("match"));
            if (Number.isFinite(match) && match >= 0 && match <= 25) setRetirementMatchPct(match);
            const pto = Number(params.get("pto"));
            if (Number.isFinite(pto) && pto >= 0 && pto <= 60) setPtoDays(pto);
            const equip = Number(params.get("equip"));
            if (Number.isFinite(equip) && equip >= 0) setEquipmentSoftware(equip);
            const suta = Number(params.get("suta"));
            if (Number.isFinite(suta) && suta >= 0 && suta <= 20) setSutaRatePct(suta);
            const rate = Number(params.get("rate"));
            if (Number.isFinite(rate) && rate >= 0) setContractorHourlyRate(rate);
            const hours = Number(params.get("hours"));
            if (Number.isFinite(hours) && hours > 0 && hours <= 3660) setContractorHoursPerYear(hours);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: ContractorVsEmployeeInput = useMemo(
        () => ({
            w2Salary,
            healthInsurance,
            retirementMatchPct,
            ptoDays,
            equipmentSoftware,
            sutaRatePct,
            contractorHourlyRate,
            contractorHoursPerYear,
        }),
        [
            w2Salary,
            healthInsurance,
            retirementMatchPct,
            ptoDays,
            equipmentSoftware,
            sutaRatePct,
            contractorHourlyRate,
            contractorHoursPerYear,
        ]
    );
    const result = useMemo(() => computeContractorVsEmployee(input), [input]);

    const download = useCallback((filename: string, content: string) => {
        const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, []);

    async function copyShareLink() {
        const query = buildShareQuery(input);
        const url = `${window.location.origin}${window.location.pathname}?${query}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopyState("copied");
        } catch {
            setCopyState("failed");
        }
        window.setTimeout(() => setCopyState("idle"), 2500);
    }

    const cheaperLabel =
        result.cheaperOption === "w2"
            ? "W-2 employee is cheaper"
            : result.cheaperOption === "contractor"
              ? "1099 contractor is cheaper"
              : "Break-even";

    const costLines: { label: string; value: number; note: string }[] = [
        { label: "Base salary", value: result.w2Salary, note: "Direct wages" },
        {
            label: "Employer FICA 7.65%",
            value: result.ficaTotal,
            note: `Social Security ${money2(result.socialSecurity)} (cap $176,100) + Medicare ${money2(result.medicare)}`,
        },
        { label: "FUTA 0.6%", value: result.futa, note: "First $7,000 of wages" },
        { label: "SUTA", value: result.suta, note: `State unemployment on first $7,000` },
        { label: "Health insurance", value: result.healthInsurance, note: "Annual employer premium share" },
        { label: "401(k) match", value: result.retirementMatch, note: `${pct(retirementMatchPct)} of salary` },
        { label: "PTO cost", value: result.ptoCost, note: `${ptoDays} paid days × daily salary` },
        { label: "Equipment & software", value: result.equipmentSoftware, note: "Laptop, licenses, tools" },
    ];

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">W-2 base salary (USD)</span>
                        <input
                            type="number"
                            min={0}
                            step={1000}
                            value={w2Salary}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setW2Salary(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="W-2 base annual salary in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Health insurance (USD/yr)</span>
                        <input
                            type="number"
                            min={0}
                            step={100}
                            value={healthInsurance}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setHealthInsurance(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="Annual employer health insurance cost"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">401(k) match (%)</span>
                        <input
                            type="number"
                            min={0}
                            max={25}
                            step={0.5}
                            value={retirementMatchPct}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setRetirementMatchPct(Number.isFinite(raw) && raw >= 0 ? Math.min(raw, 25) : 0);
                            }}
                            aria-label="Employer 401(k) match percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">PTO days</span>
                        <input
                            type="number"
                            min={0}
                            max={60}
                            step={1}
                            value={ptoDays}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setPtoDays(Number.isFinite(raw) && raw >= 0 ? Math.min(raw, 60) : 0);
                            }}
                            aria-label="Paid time off days per year"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Equipment & software (USD/yr)</span>
                        <input
                            type="number"
                            min={0}
                            step={100}
                            value={equipmentSoftware}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setEquipmentSoftware(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="Annual equipment and software cost"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">SUTA rate (%)</span>
                        <input
                            type="number"
                            min={0}
                            max={20}
                            step={0.1}
                            value={sutaRatePct}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setSutaRatePct(Number.isFinite(raw) && raw >= 0 ? Math.min(raw, 20) : 0);
                            }}
                            aria-label="State unemployment tax rate percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">1099 hourly rate (USD)</span>
                        <input
                            type="number"
                            min={0}
                            step={1}
                            value={contractorHourlyRate}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setContractorHourlyRate(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="1099 contractor hourly rate in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">1099 hours per year</span>
                        <input
                            type="number"
                            min={0}
                            max={3660}
                            step={10}
                            value={contractorHoursPerYear}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setContractorHoursPerYear(Number.isFinite(raw) && raw >= 0 ? Math.min(raw, 3660) : 0);
                            }}
                            aria-label="1099 contractor hours per year"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => download(CONTRACTOR_VS_EMPLOYEE_CSV_FILENAME, buildContractorVsEmployeeCsv(result))}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                    <button
                        type="button"
                        onClick={copyShareLink}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                        <Copy className="w-4 h-4" /> {copyState === "copied" ? "Copied" : "Copy share link"}
                    </button>
                </div>
                <p className="text-xs text-slate-400">
                    2026 baseline · Informational estimate only, not tax or legal advice. Employer FICA is 6.2% Social
                    Security up to the $176,100 wage base plus 1.45% Medicare on all wages. Worker classification depends
                    on IRS and state control tests, not on cost. Confirm current rules with the IRS and a qualified tax
                    professional.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">True W-2 employer cost</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{money(result.totalEmployerCost)}</p>
                    <p className="text-xs text-slate-400">{pct(result.burdenRatePct)} burden · {result.multiplier.toFixed(2)}x</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">True hourly cost</p>
                    <p className="font-display text-2xl font-bold text-white">{money2(result.trueHourlyCost)}</p>
                    <p className="text-xs text-slate-400">
                        base {money2(result.baseHourly)} · productive {money2(result.productiveHourlyCost)}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">1099 annual cost</p>
                    <p className="font-display text-2xl font-bold text-white">{money(result.contractorAnnualCost)}</p>
                    <p className="text-xs text-slate-400">
                        {result.contractorHoursPerYear.toLocaleString("en-US")} hrs × {money2(result.contractorHourlyRate)}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Breakeven 1099 rate</p>
                    <p className="font-display text-2xl font-bold text-white">{money2(result.breakevenContractorRate)}</p>
                    <p className="text-xs text-slate-400">
                        {result.breakevenMultiplier.toFixed(2)}x base wage
                        {result.withinTypicalMultiplier ? " · within 1.25x–1.40x" : ""}
                    </p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">W-2 vs 1099 cost comparison</h2>
                    <span
                        className={`px-3 py-1 rounded-full border text-xs font-mono ${
                            result.cheaperOption === "w2"
                                ? "text-emerald-300 border-emerald-400/50"
                                : result.cheaperOption === "contractor"
                                  ? "text-[var(--neon-cyan)] border-[var(--neon-cyan)]/50"
                                  : "text-slate-300 border-white/20"
                        }`}
                    >
                        {cheaperLabel}
                    </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Cost difference (1099 − W-2)</p>
                        <p className="font-mono text-lg text-white">
                            {result.costDifference > 0 ? "+" : result.costDifference < 0 ? "-" : ""}
                            {money2(Math.abs(result.costDifference))}
                        </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Contractor rate vs breakeven</p>
                        <p className="font-mono text-lg text-white">
                            {result.rateGapPerHour > 0 ? "+" : ""}
                            {money2(result.rateGapPerHour)} / hr
                        </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Productive hours (after PTO)</p>
                        <p className="font-mono text-lg text-white">{result.productiveHours.toLocaleString("en-US")} hrs</p>
                    </div>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">W-2 cost line</th>
                                <th className="p-3">Annual cost</th>
                                <th className="p-3">Basis</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {costLines.map((line) => (
                                <tr key={line.label} className="hover:bg-muted/20">
                                    <td className="p-3 font-semibold text-white">{line.label}</td>
                                    <td className="p-3 font-mono">{money2(line.value)}</td>
                                    <td className="p-3 text-slate-400">{line.note}</td>
                                </tr>
                            ))}
                            <tr className="bg-[var(--neon-cyan)]/10">
                                <td className="p-3 font-bold text-white">Total W-2 employer cost</td>
                                <td className="p-3 font-mono font-bold text-emerald-300">{money2(result.totalEmployerCost)}</td>
                                <td className="p-3 text-slate-300">{result.multiplier.toFixed(3)}x base salary</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    The breakeven multiplier compares the fully loaded W-2 hourly cost with the base wage. Typical
                    employer burdens land between 1.25x and 1.40x once FICA, FUTA/SUTA, health insurance, 401(k) match,
                    PTO and equipment are counted — a 1099 contractor quoting below that multiplier costs less, but also
                    pays self-employment tax and buys their own benefits.
                </p>
            </div>
        </div>
    );
}
