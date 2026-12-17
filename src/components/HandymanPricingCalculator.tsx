/**
 * @INPUT: src/lib/handymanPricing 纯计算模块（目标时薪 / 最低起步费 / 工时 / 帮工 / 材料加价 / 里程 / 运营摊销 / 一口价报价 / 净利 / 10 类工种参考 / CSV / 分享参数）；src/lib/numericInput（parseQueryNumber）
 * @OUTPUT: HandymanPricingCalculator —— 目标时薪 / 最低起步费 / 预计工时 / 帮工 / 材料与加价 / 里程与油费 / 运营摊销输入区（BL-131 结果区说明含 handyman pricing calculator 主词）
 *         + 一口价报价 / 单小时有效净利 / 有效计费时薪 / 毛利率四卡 + 报价拆解表 + 最低起步费保底提示 + 10 类维修工种参考工时表 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/handyman-pricing 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    DEFAULT_HELPER_HOURLY_RATE,
    DEFAULT_MATERIAL_MARKUP_PCT,
    DEFAULT_MILEAGE_RATE,
    DEFAULT_MINIMUM_SERVICE_CALL_FEE,
    DEFAULT_OVERHEAD_PCT,
    DEFAULT_TARGET_HOURLY_RATE,
    HANDYMAN_PRICING_CSV_FILENAME,
    buildHandymanPricingCsv,
    buildShareQuery,
    computeHandymanPricing,
    type HandymanPricingInput,
} from "@/lib/handymanPricing";

function money(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function money0(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function pct(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

export default function HandymanPricingCalculator() {
    const [targetRate, setTargetRate] = useState(DEFAULT_TARGET_HOURLY_RATE);
    const [minimumFee, setMinimumFee] = useState(DEFAULT_MINIMUM_SERVICE_CALL_FEE);
    const [estimatedHours, setEstimatedHours] = useState(2.5);
    const [helpers, setHelpers] = useState(0);
    const [helperRate, setHelperRate] = useState(DEFAULT_HELPER_HOURLY_RATE);
    const [materialsCost, setMaterialsCost] = useState(85);
    const [materialMarkup, setMaterialMarkup] = useState(DEFAULT_MATERIAL_MARKUP_PCT);
    const [roundTripMiles, setRoundTripMiles] = useState(20);
    const [mileageRate, setMileageRate] = useState(DEFAULT_MILEAGE_RATE);
    const [overheadPct, setOverheadPct] = useState(DEFAULT_OVERHEAD_PCT);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const rate = parseQueryNumber(params, "rate");
            if (rate !== null && rate >= 0) setTargetRate(rate);
            const min = parseQueryNumber(params, "min");
            if (min !== null && min >= 0) setMinimumFee(min);
            const hours = parseQueryNumber(params, "hours");
            if (hours !== null && hours >= 0) setEstimatedHours(Math.min(hours, 500));
            const helperCount = parseQueryNumber(params, "helpers");
            if (helperCount !== null && helperCount >= 0) setHelpers(Math.min(helperCount, 20));
            const helper = parseQueryNumber(params, "helper");
            if (helper !== null && helper >= 0) setHelperRate(helper);
            const materials = parseQueryNumber(params, "materials");
            if (materials !== null && materials >= 0) setMaterialsCost(materials);
            const markup = parseQueryNumber(params, "markup");
            if (markup !== null && markup >= 0) setMaterialMarkup(markup);
            const miles = parseQueryNumber(params, "miles");
            if (miles !== null && miles >= 0) setRoundTripMiles(miles);
            const mileage = parseQueryNumber(params, "mileage");
            if (mileage !== null && mileage >= 0) setMileageRate(mileage);
            const overhead = parseQueryNumber(params, "overhead");
            if (overhead !== null && overhead >= 0) setOverheadPct(overhead);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: HandymanPricingInput = useMemo(
        () => ({
            targetHourlyRate: targetRate,
            minimumServiceCallFee: minimumFee,
            estimatedHours,
            helpers,
            helperHourlyRate: helperRate,
            materialsCost,
            materialMarkupPct: materialMarkup,
            roundTripMiles,
            mileageRate,
            overheadPct,
        }),
        [
            targetRate,
            minimumFee,
            estimatedHours,
            helpers,
            helperRate,
            materialsCost,
            materialMarkup,
            roundTripMiles,
            mileageRate,
            overheadPct,
        ]
    );
    const result = useMemo(() => computeHandymanPricing(input), [input]);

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

    function updateNumber(setter: (value: number) => void, max: number) {
        return (event: React.ChangeEvent<HTMLInputElement>) => {
            const raw = Number.parseFloat(event.target.value);
            setter(Number.isFinite(raw) && raw > 0 ? Math.min(raw, max) : 0);
        };
    }

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Target hourly rate (USD)</span>
                        <input
                            type="number"
                            min={0}
                            max={1000}
                            step={5}
                            value={targetRate}
                            onChange={updateNumber(setTargetRate, 1000)}
                            aria-label="Target hourly rate in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Minimum service call fee (USD)</span>
                        <input
                            type="number"
                            min={0}
                            max={5000}
                            step={5}
                            value={minimumFee}
                            onChange={updateNumber(setMinimumFee, 5000)}
                            aria-label="Minimum service call fee in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Estimated hours</span>
                        <input
                            type="number"
                            min={0}
                            max={500}
                            step={0.25}
                            value={estimatedHours}
                            onChange={updateNumber(setEstimatedHours, 500)}
                            aria-label="Estimated hours on site"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Helpers</span>
                        <input
                            type="number"
                            min={0}
                            max={20}
                            step={1}
                            value={helpers}
                            onChange={updateNumber(setHelpers, 20)}
                            aria-label="Number of helpers on the job"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Helper rate (USD/hr)</span>
                        <input
                            type="number"
                            min={0}
                            max={500}
                            step={1}
                            value={helperRate}
                            onChange={updateNumber(setHelperRate, 500)}
                            aria-label="Helper hourly wage in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Materials cost (USD)</span>
                        <input
                            type="number"
                            min={0}
                            max={1000000}
                            step={5}
                            value={materialsCost}
                            onChange={updateNumber(setMaterialsCost, 1000000)}
                            aria-label="Materials cost in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Material markup (%)</span>
                        <input
                            type="number"
                            min={0}
                            max={500}
                            step={5}
                            value={materialMarkup}
                            onChange={updateNumber(setMaterialMarkup, 500)}
                            aria-label="Material markup percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Round-trip miles</span>
                        <input
                            type="number"
                            min={0}
                            max={2000}
                            step={1}
                            value={roundTripMiles}
                            onChange={updateNumber(setRoundTripMiles, 2000)}
                            aria-label="Round-trip drive miles"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Mileage rate (USD/mile)</span>
                        <input
                            type="number"
                            min={0}
                            max={5}
                            step={0.05}
                            value={mileageRate}
                            onChange={updateNumber(setMileageRate, 5)}
                            aria-label="Mileage rate per mile in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Overhead (%)</span>
                        <input
                            type="number"
                            min={0}
                            max={200}
                            step={1}
                            value={overheadPct}
                            onChange={updateNumber(setOverheadPct, 200)}
                            aria-label="Fixed overhead percentage applied to labor"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => download(HANDYMAN_PRICING_CSV_FILENAME, buildHandymanPricingCsv(result))}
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
                    This handyman pricing calculator builds the quote as flat rate = max(minimum service call fee, labor
                    + helpers + overhead + materials with markup + travel). Overhead is applied to labor only, and the
                    final quote is compared with the minimum fee so short jobs still cover the truck roll.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Flat rate quote</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{money0(result.flatRateQuote)}</p>
                    <p className="text-xs text-slate-400">
                        {result.minimumApplied
                            ? `Minimum fee applied (+${money(result.minimumFloorGap)})`
                            : "Cost-based quote above minimum"}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net profit per hour</p>
                    <p className="font-display text-2xl font-bold text-white">{money(result.effectiveHourlyProfit)}</p>
                    <p className="text-xs text-slate-400">Target {money(result.targetHourlyRate)} / hr</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Effective billable hourly rate</p>
                    <p className="font-display text-2xl font-bold text-white">{money(result.effectiveBillableHourlyRate)}</p>
                    <p className="text-xs text-slate-400">{money(result.revenuePerLaborHour)} per labor hour</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net margin</p>
                    <p className="font-display text-2xl font-bold text-white">{pct(result.marginPct)}</p>
                    <p className="text-xs text-slate-400">{money(result.netProfit)} profit on this job</p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Quote breakdown</h2>
                    <span
                        className={`text-xs font-mono ${
                            result.belowTargetHourly ? "text-amber-300" : "text-emerald-300"
                        }`}
                    >
                        {result.belowTargetHourly ? "Below target hourly profit" : "Meets target hourly profit"}
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Line item</th>
                                <th className="p-3">Basis</th>
                                <th className="p-3">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Owner labor</td>
                                <td className="p-3 font-mono">
                                    {result.estimatedHours} h × {money0(result.targetHourlyRate)}
                                </td>
                                <td className="p-3 font-mono">{money(result.laborBase)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Helper labor</td>
                                <td className="p-3 font-mono">
                                    {result.helpers} × {result.estimatedHours} h × {money0(result.helperHourlyRate)}
                                </td>
                                <td className="p-3 font-mono">{money(result.helperLabor)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Overhead allocation</td>
                                <td className="p-3 font-mono">{result.overheadPct}% of labor</td>
                                <td className="p-3 font-mono">{money(result.overheadCost)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Materials billed</td>
                                <td className="p-3 font-mono">
                                    {money(result.materialsCost)} + {result.materialMarkupPct}% markup
                                </td>
                                <td className="p-3 font-mono">{money(result.materialBilled)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Travel / mileage</td>
                                <td className="p-3 font-mono">
                                    {result.roundTripMiles} mi × {money(result.mileageRate)}
                                </td>
                                <td className="p-3 font-mono">{money(result.travelCost)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Unfloored quote</td>
                                <td className="p-3 font-mono">before minimum fee</td>
                                <td className="p-3 font-mono">{money(result.rawQuote)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Minimum service call fee</td>
                                <td className="p-3 font-mono">
                                    {result.minimumApplied ? `floor applied (+${money(result.minimumFloorGap)})` : "not binding"}
                                </td>
                                <td className="p-3 font-mono">{money(result.minimumServiceCallFee)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Cost excluding owner pay</td>
                                <td className="p-3 font-mono">helpers + overhead + materials + travel</td>
                                <td className="p-3 font-mono">{money(result.totalCost)}</td>
                            </tr>
                            <tr className="bg-[var(--neon-cyan)]/5 hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Flat rate quote</td>
                                <td className="p-3 font-mono">{money(result.netProfit)} net to owner</td>
                                <td className="p-3 font-mono">{money(result.flatRateQuote)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Material markup profit: {money(result.materialProfit)}. The owner&apos;s target hourly rate is a profit
                    goal, not a cost line: net profit to owner = flat-rate quote minus helper labor, overhead, material cost
                    and travel, and net profit per hour compares that against your target rate.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">10 common handyman jobs: typical hours &amp; flat rates</h2>
                    <span className="text-xs font-mono text-slate-400">Click a row to load its typical hours</span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Job</th>
                                <th className="p-3">Typical hours</th>
                                <th className="p-3">Common flat-rate range</th>
                                <th className="p-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {result.tradeReferences.map((ref) => (
                                <tr key={ref.id} className="hover:bg-muted/20">
                                    <td className="p-3 font-semibold text-white">{ref.trade}</td>
                                    <td className="p-3 font-mono">{ref.typicalHours} h</td>
                                    <td className="p-3 font-mono">
                                        ${ref.flatRateLow} – ${ref.flatRateHigh}
                                    </td>
                                    <td className="p-3">
                                        <button
                                            type="button"
                                            onClick={() => setEstimatedHours(ref.typicalHours)}
                                            className="px-2.5 py-1 rounded-lg border border-white/15 text-[11px] font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                                        >
                                            Use {ref.typicalHours} h
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Ranges reflect common US residential handyman pricing in 2026 and assume materials are billed separately
                    with markup. Use them as a sanity check against your own quote, not as a price list.
                </p>
            </div>
        </div>
    );
}
