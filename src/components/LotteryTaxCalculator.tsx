/**
 * @INPUT: src/lib/lotteryTax 纯计算模块（一次性 vs 30 年年金 / 24% 预扣 / 州税 / 梯度表 / CSV / 分享参数）；src/lib/numericInput（parseQueryNumber）
 * @OUTPUT: LotteryTaxCalculator —— 首屏输入区 + 24% 预扣警示条 + 一次性 vs 年金双栏对比 + 金额梯度表 + 可搜索 50 州表 + 两张 CSV + 可分享链接
 * @POS: src/components 的 /calculator/lottery-tax 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Copy, Download, Search } from "lucide-react";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    DEFAULT_CASH_RATIO,
    LOTTERY_ANNUITY_CSV_FILENAME,
    LOTTERY_PRESETS,
    LOTTERY_STATE_CSV_FILENAME,
    STATE_LOTTERY_TAXES,
    buildAmountLadder,
    buildAnnuityCsv,
    buildShareQuery,
    buildStateTaxCsv,
    comparePayouts,
    type FilingStatus,
    type LotteryInput,
    type PayoutMode,
} from "@/lib/lotteryTax";

const DEFAULT_JACKPOT = 100_000_000;

function money(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function percent(value: number, digits = 2): string {
    return `${(value * 100).toFixed(digits)}%`;
}

export default function LotteryTaxCalculator() {
    const [jackpot, setJackpot] = useState(DEFAULT_JACKPOT);
    const [stateCode, setStateCode] = useState("TX");
    const [filingStatus, setFilingStatus] = useState<FilingStatus>("single");
    const [cashRatio, setCashRatio] = useState(DEFAULT_CASH_RATIO);
    const [mode, setMode] = useState<PayoutMode>("lump-sum");
    const [stateFilter, setStateFilter] = useState("");
    const [onlyTaxed, setOnlyTaxed] = useState(false);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const amount = parseQueryNumber(params, "amount");
            if (amount !== null && amount > 0) setJackpot(amount);
            const state = params.get("state");
            if (state && STATE_LOTTERY_TAXES.some((item) => item.code === state.toUpperCase())) {
                setStateCode(state.toUpperCase());
            }
            if (params.get("status") === "married") setFilingStatus("married");
            const cash = parseQueryNumber(params, "cash");
            if (cash !== null && cash > 0 && cash <= 1) setCashRatio(cash);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: LotteryInput = useMemo(
        () => ({ jackpot, cashRatio, stateCode, filingStatus }),
        [jackpot, cashRatio, stateCode, filingStatus]
    );

    const comparison = useMemo(() => comparePayouts(input), [input]);
    const ladder = useMemo(() => buildAmountLadder(input), [input]);

    const filteredStates = useMemo(() => {
        const needle = stateFilter.trim().toLowerCase();
        return STATE_LOTTERY_TAXES.filter((state) => {
            if (onlyTaxed && state.rate === 0) return false;
            if (!needle) return true;
            return state.name.toLowerCase().includes(needle) || state.code.toLowerCase().includes(needle);
        });
    }, [stateFilter, onlyTaxed]);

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

    const { lump, annuity, state } = comparison;

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Advertised jackpot (USD)</span>
                        <input
                            type="number"
                            min={0}
                            step={1000000}
                            value={jackpot}
                            onChange={(event) => {
                                const raw = Number.parseFloat(event.target.value);
                                setJackpot(Number.isFinite(raw) && raw > 0 ? raw : 0);
                            }}
                            aria-label="Advertised jackpot in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">State where you claim the prize</span>
                        <select
                            value={stateCode}
                            onChange={(event) => setStateCode(event.target.value)}
                            aria-label="State where the prize is claimed"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            {STATE_LOTTERY_TAXES.map((item) => (
                                <option key={item.code} value={item.code} className="bg-slate-950 text-white">
                                    {item.name} ({item.code}) — {item.rate === 0 ? "no lottery tax" : percent(item.rate)}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="flex flex-wrap gap-2">
                    {LOTTERY_PRESETS.map((preset) => (
                        <button
                            key={preset}
                            type="button"
                            onClick={() => setJackpot(preset)}
                            className={`px-3 py-1.5 rounded-xl border font-mono text-xs ${
                                jackpot === preset
                                    ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)]"
                                    : "border-white/15 text-slate-300 hover:border-[var(--neon-cyan)]"
                            }`}
                        >
                            {preset >= 1_000_000_000 ? `$${preset / 1_000_000_000}B` : `$${preset / 1_000_000}M`}
                        </button>
                    ))}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Filing status</span>
                        <div className="flex gap-2">
                            {(["single", "married"] as FilingStatus[]).map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => setFilingStatus(status)}
                                    className={`px-3.5 py-2 rounded-xl border font-display text-xs font-semibold ${
                                        filingStatus === status
                                            ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)]"
                                            : "border-white/15 text-slate-300"
                                    }`}
                                >
                                    {status === "single" ? "Single" : "Married Filing Jointly"}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Payout mode</span>
                        <div className="flex gap-2">
                            {(["lump-sum", "annuity"] as PayoutMode[]).map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setMode(item)}
                                    className={`px-3.5 py-2 rounded-xl border font-display text-xs font-semibold ${
                                        mode === item
                                            ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)]"
                                            : "border-white/15 text-slate-300"
                                    }`}
                                >
                                    {item === "lump-sum" ? "Lump sum" : "30-year annuity"}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <label className="block space-y-2">
                    <span className="text-xs uppercase font-mono text-slate-400">
                        Cash option ratio: {percent(cashRatio, 0)} of the advertised jackpot
                    </span>
                    <input
                        type="range"
                        min={0.3}
                        max={0.7}
                        step={0.01}
                        value={cashRatio}
                        onChange={(event) => setCashRatio(Number.parseFloat(event.target.value))}
                        aria-label="Cash option ratio of the advertised jackpot"
                        className="w-full accent-[var(--neon-cyan)]"
                    />
                </label>
            </div>

            <div
                role="alert"
                className="rounded-2xl border border-amber-400/50 bg-amber-950/40 p-5 text-amber-100 flex items-start gap-3"
            >
                <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1 text-sm">
                    <p className="font-display font-bold text-white">
                        24% federal withholding is not your final tax bill.
                    </p>
                    <p>
                        The IRS withholds 24% at payout, but a prize this size is taxed at the top federal marginal
                        rate of 37%. On this jackpot the estimated federal tax is {money(lump.federalTaxActual)}{" "}
                        against {money(lump.federalWithholding)} withheld — a shortfall of{" "}
                        <strong className="text-white">{money(lump.federalShortfall)}</strong> due at filing time.
                    </p>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2" aria-live="polite">
                <div
                    className={`result-glow rounded-2xl border p-5 space-y-3 tabular-nums ${
                        mode === "lump-sum" ? "border-[var(--neon-cyan)]/60" : "border-white/10"
                    }`}
                >
                    <h2 className="font-display text-xl font-bold text-white">Lump sum (cash option)</h2>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between"><dt className="text-slate-400">Cash option</dt><dd className="text-white">{money(lump.cashOption)}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-400">Federal withholding (24%)</dt><dd className="text-white">{money(lump.federalWithholding)}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-400">Estimated federal tax</dt><dd className="text-white">{money(lump.federalTaxActual)}</dd></div>
                        <div className="flex justify-between"><dt className="text-amber-300">Shortfall due at filing</dt><dd className="text-amber-300">{money(lump.federalShortfall)}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-400">State tax ({state.code})</dt><dd className="text-white">{money(lump.stateTax)}</dd></div>
                        <div className="flex justify-between border-t border-white/10 pt-2"><dt className="font-display text-white">Net cash</dt><dd className="font-display text-xl text-emerald-300">{money(lump.netCash)}</dd></div>
                    </dl>
                    <p className="text-xs text-slate-400">
                        Effective tax rate on the cash option: {percent(lump.effectiveTaxRate)}. Top federal marginal
                        rate reached: {percent(lump.federalMarginalRate, 0)}.
                    </p>
                </div>

                <div
                    className={`result-glow rounded-2xl border p-5 space-y-3 tabular-nums ${
                        mode === "annuity" ? "border-[var(--neon-cyan)]/60" : "border-white/10"
                    }`}
                >
                    <h2 className="font-display text-xl font-bold text-white">30-year graduated annuity</h2>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between"><dt className="text-slate-400">First payment</dt><dd className="text-white">{money(annuity.firstPayment)}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-400">Federal withholding (24%)</dt><dd className="text-white">{money(annuity.federalWithholdingTotal)}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-400">Estimated federal tax</dt><dd className="text-white">{money(annuity.federalTaxTotal)}</dd></div>
                        <div className="flex justify-between"><dt className="text-amber-300">Shortfall due at filing</dt><dd className="text-amber-300">{money(annuity.federalShortfallTotal)}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-400">State tax ({state.code})</dt><dd className="text-white">{money(annuity.stateTaxTotal)}</dd></div>
                        <div className="flex justify-between border-t border-white/10 pt-2"><dt className="font-display text-white">Net over 30 years</dt><dd className="font-display text-xl text-emerald-300">{money(annuity.netTotal)}</dd></div>
                    </dl>
                    <p className="text-xs text-slate-400">
                        Payments rise {percent(annuity.growth, 0)} per year and add up to exactly the advertised
                        jackpot of {money(annuity.jackpot)}.
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={() => download(LOTTERY_STATE_CSV_FILENAME, buildStateTaxCsv())}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-sm"
                >
                    <Download className="w-4 h-4" />
                    Export 50-state tax table ({LOTTERY_STATE_CSV_FILENAME})
                </button>
                <button
                    type="button"
                    onClick={() => download(LOTTERY_ANNUITY_CSV_FILENAME, buildAnnuityCsv(annuity))}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 text-white font-display font-semibold text-sm hover:border-[var(--neon-cyan)]"
                >
                    <Download className="w-4 h-4" />
                    Export 30-year annuity schedule ({LOTTERY_ANNUITY_CSV_FILENAME})
                </button>
                <button
                    type="button"
                    onClick={copyShareLink}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 text-white font-display font-semibold text-sm hover:border-[var(--neon-cyan)]"
                >
                    <Copy className="w-4 h-4" />
                    {copyState === "copied" ? "Link copied" : copyState === "failed" ? "Copy blocked by browser" : "Copy shareable link"}
                </button>
            </div>

            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-display text-xl md:text-2xl font-bold text-white">Jackpot size quick reference</h2>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm font-mono tabular-nums">
                        <caption className="sr-only">
                            Net cash by jackpot size for {state.name} and the selected filing status.
                        </caption>
                        <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-300">
                            <tr>
                                <th className="px-3 py-2.5">Jackpot</th>
                                <th className="px-3 py-2.5">Cash option</th>
                                <th className="px-3 py-2.5">Lump sum net</th>
                                <th className="px-3 py-2.5">Annuity net (30 yr)</th>
                                <th className="px-3 py-2.5">Federal shortfall</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {ladder.map((row) => (
                                <tr key={row.jackpot} className="hover:bg-white/5">
                                    <td className="px-3 py-2.5 text-white">{money(row.jackpot)}</td>
                                    <td className="px-3 py-2.5 text-slate-300">{money(row.cashOption)}</td>
                                    <td className="px-3 py-2.5 text-emerald-300">{money(row.lumpNet)}</td>
                                    <td className="px-3 py-2.5 text-[var(--neon-cyan)]">{money(row.annuityNetTotal)}</td>
                                    <td className="px-3 py-2.5 text-amber-300">{money(row.lumpFederalShortfall)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div id="state-tax-table" className="card-neon rounded-2xl p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                        Lottery tax rate by state (50 states + DC)
                    </h2>
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="relative">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                            <input
                                type="search"
                                value={stateFilter}
                                onChange={(event) => setStateFilter(event.target.value)}
                                placeholder="Search state"
                                aria-label="Search state lottery tax table"
                                className="input-neon pl-8 pr-3 py-1.5 rounded-xl text-white text-xs"
                            />
                        </label>
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                            <input
                                type="checkbox"
                                checked={onlyTaxed}
                                onChange={(event) => setOnlyTaxed(event.target.checked)}
                                className="accent-[var(--neon-cyan)]"
                            />
                            Only states that tax prizes
                        </label>
                    </div>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/10 max-h-96">
                    <table className="w-full text-left text-xs md:text-sm tabular-nums">
                        <caption className="sr-only">Top marginal state tax rate applied to lottery winnings.</caption>
                        <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-300 sticky top-0">
                            <tr>
                                <th className="px-3 py-2.5">State</th>
                                <th className="px-3 py-2.5">Rate</th>
                                <th className="px-3 py-2.5">Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {filteredStates.map((item) => (
                                <tr key={item.code} className={item.code === stateCode ? "bg-[var(--neon-cyan)]/10" : "hover:bg-white/5"}>
                                    <td className="px-3 py-2 text-white">
                                        {item.name} <span className="text-slate-500">({item.code})</span>
                                    </td>
                                    <td className="px-3 py-2 text-[var(--neon-cyan)]">{percent(item.rate)}</td>
                                    <td className="px-3 py-2 text-slate-400">
                                        {item.noIncomeTax
                                            ? "No state income tax"
                                            : item.lotteryExempt
                                              ? "Lottery winnings exempt"
                                              : "Top marginal rate"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Showing {filteredStates.length} of {STATE_LOTTERY_TAXES.length} jurisdictions. Rates are top
                    marginal state rates used for planning and can change; confirm with your state department of
                    revenue.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-3">
                <h2 className="font-display text-xl font-bold text-white">What to do next</h2>
                <ul className="space-y-2 text-sm">
                    <li>
                        <a href="#state-tax-table" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            Check your state&apos;s lottery tax rate
                        </a>{" "}
                        — nine states have no income tax and California and Delaware exempt lottery prizes.
                    </li>
                    <li>
                        <a href="#annuity-math" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            See how the 30-year annuity is calculated
                        </a>{" "}
                        — payments grow {percent(annuity.growth, 0)} per year and still add up to the advertised jackpot.
                    </li>
                    <li>
                        <Link href="/calculator/no-tax-on-overtime" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            No Tax on Overtime Calculator
                        </Link>{" "}
                        and{" "}
                        <Link href="/calculator/no-tax-on-tips" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            No Tax on Tips Calculator
                        </Link>{" "}
                        cover the other 2026 federal tax rules that change what you keep.
                    </li>
                </ul>
            </div>

            <p className="text-xs text-slate-500">
                Informational estimate only, not tax, legal, or financial advice. Federal figures use a simplified 2026
                bracket table and state figures use published top marginal rates; both change. Confirm current federal
                and state rules with the IRS, your state department of revenue, and a qualified tax professional
                before claiming a prize.
            </p>
        </div>
    );
}
