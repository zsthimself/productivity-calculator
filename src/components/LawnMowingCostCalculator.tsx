/**
 * @INPUT: src/lib/lawnMowingCost 纯计算模块（面积换算 / 难度系数 / 附加项 / 作业时长 / 成本拆解 / 报价区间 / 频次折扣 / 季节合同折扣表 / CSV / 分享参数）；src/lib/numericInput（parseQueryNumber）
 * @OUTPUT: LawnMowingCostCalculator —— sq ft ↔ acres 双向切换 + 草高 / 坡度 / 障碍物 + 修边 / 吹扫 / 装袋 + 频次 + 成本与毛利输入区
 *         + 报价区间 / 作业时长 / 单次成本 / 净毛利率四卡 + 成本拆解表 + 季节合同折扣表 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/lawn-mowing-cost 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import LawnMowingComparisonReport from "@/components/LawnMowingComparisonReport";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    GRASS_HEIGHT_OPTIONS,
    MOWING_ADD_ONS,
    MOWING_FREQUENCIES,
    OBSTACLE_OPTIONS,
    SLOPE_OPTIONS,
    LAWN_MOWING_CSV_FILENAME,
    buildLawnMowingCsv,
    buildShareQuery,
    computeLawnMowingCost,
    convertArea,
    type AreaUnit,
    type GrassHeightId,
    type LawnMowingInput,
    type MowingAddOnId,
    type MowingFrequencyId,
    type ObstacleId,
    type SlopeId,
} from "@/lib/lawnMowingCost";

function money(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function money0(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function pct(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

export default function LawnMowingCostCalculator() {
    const [area, setArea] = useState(10890);
    const [unit, setUnit] = useState<AreaUnit>("sqft");
    const [grassHeight, setGrassHeight] = useState<GrassHeightId>("short");
    const [slope, setSlope] = useState<SlopeId>("flat");
    const [obstacles, setObstacles] = useState<ObstacleId>("none");
    const [addOns, setAddOns] = useState<MowingAddOnId[]>(["trim", "blow"]);
    const [frequency, setFrequency] = useState<MowingFrequencyId>("weekly");
    const [laborRate, setLaborRate] = useState(25);
    const [fuelPerHour, setFuelPerHour] = useState(3.5);
    const [equipmentPerHour, setEquipmentPerHour] = useState(4);
    const [suppliesPerVisit, setSuppliesPerVisit] = useState(2.5);
    const [driveMinutes, setDriveMinutes] = useState(15);
    const [targetMargin, setTargetMargin] = useState(35);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const rawUnit = params.get("unit");
            const parsedUnit: AreaUnit = rawUnit === "acres" ? "acres" : "sqft";
            const rawArea = parseQueryNumber(params, "area");
            if (rawArea !== null && rawArea >= 0) {
                setArea(parsedUnit === "acres" ? Math.min(rawArea, 100) : Math.min(rawArea, 2000000));
            }
            if (rawUnit === "acres" || rawUnit === "sqft") setUnit(rawUnit);
            const grass = params.get("grass");
            if (grass === "short" || grass === "medium" || grass === "tall") setGrassHeight(grass);
            const slopeParam = params.get("slope");
            if (slopeParam === "flat" || slopeParam === "moderate" || slopeParam === "steep") setSlope(slopeParam);
            const obstacleParam = params.get("obstacles");
            if (obstacleParam === "none" || obstacleParam === "some" || obstacleParam === "many") setObstacles(obstacleParam);
            const addOnParam = params.get("addons");
            if (addOnParam !== null) {
                const valid = addOnParam
                    .split(",")
                    .map((item) => item.trim())
                    .filter((item): item is MowingAddOnId => item === "trim" || item === "blow" || item === "bag");
                setAddOns(valid);
            }
            const freq = params.get("freq");
            if (freq === "single" || freq === "weekly" || freq === "biweekly") setFrequency(freq);
            const labor = parseQueryNumber(params, "labor");
            if (labor !== null && labor >= 0) setLaborRate(labor);
            const fuel = parseQueryNumber(params, "fuel");
            if (fuel !== null && fuel >= 0) setFuelPerHour(fuel);
            const equip = parseQueryNumber(params, "equip");
            if (equip !== null && equip >= 0) setEquipmentPerHour(equip);
            const supplies = parseQueryNumber(params, "supplies");
            if (supplies !== null && supplies >= 0) setSuppliesPerVisit(supplies);
            const drive = parseQueryNumber(params, "drive");
            if (drive !== null && drive >= 0) setDriveMinutes(Math.min(drive, 240));
            const margin = parseQueryNumber(params, "margin");
            if (margin !== null && margin >= 0) setTargetMargin(Math.min(margin, 90));
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: LawnMowingInput = useMemo(
        () => ({
            area,
            unit,
            grassHeight,
            slope,
            obstacles,
            addOns,
            frequency,
            laborRatePerHour: laborRate,
            fuelPerHour,
            equipmentPerHour,
            suppliesPerVisit,
            driveMinutes,
            targetMarginPct: targetMargin,
        }),
        [
            area,
            unit,
            grassHeight,
            slope,
            obstacles,
            addOns,
            frequency,
            laborRate,
            fuelPerHour,
            equipmentPerHour,
            suppliesPerVisit,
            driveMinutes,
            targetMargin,
        ]
    );
    const result = useMemo(() => computeLawnMowingCost(input), [input]);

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

    function switchUnit(nextUnit: AreaUnit) {
        if (nextUnit === unit) return;
        setArea(convertArea(area, unit, nextUnit));
        setUnit(nextUnit);
    }

    function toggleAddOn(id: MowingAddOnId) {
        setAddOns((current) =>
            current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
        );
    }

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">
                            Lawn area ({unit === "acres" ? "acres" : "sq ft"})
                        </span>
                        <input
                            type="number"
                            min={0}
                            max={unit === "acres" ? 100 : 2000000}
                            step={unit === "acres" ? 0.01 : 100}
                            value={area}
                            onChange={updateNumber(setArea, unit === "acres" ? 100 : 2000000)}
                            aria-label="Lawn area"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Area unit</span>
                        <select
                            value={unit}
                            onChange={(event) => switchUnit(event.target.value === "acres" ? "acres" : "sqft")}
                            aria-label="Lawn area unit"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            <option value="sqft" className="bg-slate-950 text-white">
                                Square feet
                            </option>
                            <option value="acres" className="bg-slate-950 text-white">
                                Acres
                            </option>
                        </select>
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Grass height</span>
                        <select
                            value={grassHeight}
                            onChange={(event) => setGrassHeight(event.target.value as GrassHeightId)}
                            aria-label="Grass height difficulty"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            {GRASS_HEIGHT_OPTIONS.map((item) => (
                                <option key={item.id} value={item.id} className="bg-slate-950 text-white">
                                    {item.label} (×{item.multiplier})
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Slope</span>
                        <select
                            value={slope}
                            onChange={(event) => setSlope(event.target.value as SlopeId)}
                            aria-label="Lawn slope difficulty"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            {SLOPE_OPTIONS.map((item) => (
                                <option key={item.id} value={item.id} className="bg-slate-950 text-white">
                                    {item.label} (×{item.multiplier})
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Obstacles</span>
                        <select
                            value={obstacles}
                            onChange={(event) => setObstacles(event.target.value as ObstacleId)}
                            aria-label="Obstacle difficulty"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            {OBSTACLE_OPTIONS.map((item) => (
                                <option key={item.id} value={item.id} className="bg-slate-950 text-white">
                                    {item.label} (×{item.multiplier})
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Service frequency</span>
                        <select
                            value={frequency}
                            onChange={(event) => setFrequency(event.target.value as MowingFrequencyId)}
                            aria-label="Mowing service frequency"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            {MOWING_FREQUENCIES.map((item) => (
                                <option key={item.id} value={item.id} className="bg-slate-950 text-white">
                                    {item.label} · {item.discountPct}% off
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Labor rate (USD/hr)</span>
                        <input
                            type="number"
                            min={0}
                            max={500}
                            step={1}
                            value={laborRate}
                            onChange={updateNumber(setLaborRate, 500)}
                            aria-label="Crew labor rate per hour"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Target net margin (%)</span>
                        <input
                            type="number"
                            min={0}
                            max={90}
                            step={1}
                            value={targetMargin}
                            onChange={updateNumber(setTargetMargin, 90)}
                            aria-label="Target net margin percentage"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <fieldset className="space-y-2">
                    <legend className="text-xs uppercase font-mono text-slate-400">Add-ons</legend>
                    <div className="flex flex-wrap gap-2">
                        {MOWING_ADD_ONS.map((item) => {
                            const active = addOns.includes(item.id);
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => toggleAddOn(item.id)}
                                    aria-pressed={active}
                                    className={`px-3.5 py-2 rounded-xl border text-xs font-mono ${
                                        active
                                            ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[var(--neon-cyan)]/10"
                                            : "border-white/15 text-slate-300 hover:border-white/30"
                                    }`}
                                >
                                    {item.label} · +{item.minutes} min · +${item.priceUsd}
                                </button>
                            );
                        })}
                    </div>
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Fuel (USD/hr)</span>
                        <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.5}
                            value={fuelPerHour}
                            onChange={updateNumber(setFuelPerHour, 100)}
                            aria-label="Fuel cost per mowing hour"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Equipment (USD/hr)</span>
                        <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.5}
                            value={equipmentPerHour}
                            onChange={updateNumber(setEquipmentPerHour, 100)}
                            aria-label="Equipment depreciation per hour"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Supplies / visit (USD)</span>
                        <input
                            type="number"
                            min={0}
                            max={1000}
                            step={0.5}
                            value={suppliesPerVisit}
                            onChange={updateNumber(setSuppliesPerVisit, 1000)}
                            aria-label="Supplies cost per visit"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Drive time (minutes)</span>
                        <input
                            type="number"
                            min={0}
                            max={240}
                            step={5}
                            value={driveMinutes}
                            onChange={updateNumber(setDriveMinutes, 240)}
                            aria-label="Round-trip drive time in minutes"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => download(LAWN_MOWING_CSV_FILENAME, buildLawnMowingCsv(result))}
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
                    {result.areaSqFt.toLocaleString("en-US")} sq ft ({result.areaAcres.toFixed(4)} acres) · difficulty ×
                    {result.difficultyMultiplier.toFixed(3)} · effective rate{" "}
                    {Math.round(result.effectiveSqFtPerHour).toLocaleString("en-US")} sq ft/hr. Switching the area unit
                    converts the number both ways (1 acre = 43,560 sq ft).
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Quote per visit</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{money0(result.quoteMid)}</p>
                    <p className="text-xs text-slate-400">
                        Range {money0(result.quoteLow)} – {money0(result.quoteHigh)}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Job time</p>
                    <p className="font-display text-2xl font-bold text-white">{result.jobHours.toFixed(2)} h</p>
                    <p className="text-xs text-slate-400">
                        {Math.round(result.mowMinutes)} mow + {result.addOnMinutes} add-on + {result.driveMinutes} drive min
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Total cost per visit</p>
                    <p className="font-display text-2xl font-bold text-white">{money(result.totalCost)}</p>
                    <p className="text-xs text-slate-400">
                        Labor {money(result.laborCost)} · fuel {money(result.fuelCost)}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net margin</p>
                    <p className="font-display text-2xl font-bold text-white">{pct(result.perVisitMarginPct)}</p>
                    <p className="text-xs text-slate-400">
                        {money(result.perVisitProfit)} profit after {result.discountPct}% frequency discount
                    </p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Cost breakdown and unit pricing</h2>
                    <span className="text-xs font-mono text-slate-400">
                        {money(result.pricePer1000SqFt)} / 1,000 sq ft · {money(result.pricePerAcre)} / acre
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Line item</th>
                                <th className="p-3">Minutes / hours</th>
                                <th className="p-3">Cost per visit</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Mowing</td>
                                <td className="p-3 font-mono">{result.mowMinutes.toFixed(1)} min</td>
                                <td className="p-3 font-mono">{money(result.fuelCost)} fuel</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Add-ons</td>
                                <td className="p-3 font-mono">{result.addOnMinutes} min</td>
                                <td className="p-3 font-mono">{money(result.addOnPriceTotal)} retail</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Drive time</td>
                                <td className="p-3 font-mono">{result.driveMinutes} min</td>
                                <td className="p-3 font-mono">included in labor</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Labor</td>
                                <td className="p-3 font-mono">{result.jobHours.toFixed(2)} h</td>
                                <td className="p-3 font-mono">{money(result.laborCost)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Equipment depreciation</td>
                                <td className="p-3 font-mono">{result.jobHours.toFixed(2)} h</td>
                                <td className="p-3 font-mono">{money(result.equipmentCost)}</td>
                            </tr>
                            <tr className="hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Supplies &amp; disposal</td>
                                <td className="p-3 font-mono">per visit</td>
                                <td className="p-3 font-mono">{money(result.suppliesCost)}</td>
                            </tr>
                            <tr className="bg-[var(--neon-cyan)]/5 hover:bg-muted/20">
                                <td className="p-3 font-semibold text-white">Total cost</td>
                                <td className="p-3 font-mono">{result.jobHours.toFixed(2)} h</td>
                                <td className="p-3 font-mono">{money(result.totalCost)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Pre-discount quote</p>
                        <p className="font-mono text-lg text-white">
                            {money0(result.priceLow)} – {money0(result.priceHigh)}
                        </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Season revenue ({result.visitsPerSeason} visits)</p>
                        <p className="font-mono text-lg text-white">{money0(result.seasonRevenue)}</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Season net profit</p>
                        <p className="font-mono text-lg text-white">
                            {money0(result.seasonProfit)} ({pct(result.seasonMarginPct)})
                        </p>
                    </div>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Season contract discount table</h2>
                    <span className="text-xs font-mono text-slate-400">
                        Active: {result.frequency.label} · {result.discountPct}% off
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Contract tier</th>
                                <th className="p-3">Discount</th>
                                <th className="p-3">Per-visit price</th>
                                <th className="p-3">Season total ({result.visitsPerSeason} visits)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {result.seasonContractRows.map((row) => (
                                <tr
                                    key={row.label}
                                    className={
                                        row.discountPct === result.discountPct ? "bg-[var(--neon-cyan)]/10" : "hover:bg-muted/20"
                                    }
                                >
                                    <td className="p-3 font-semibold text-white">{row.label}</td>
                                    <td className="p-3 font-mono">{row.discountPct}%</td>
                                    <td className="p-3 font-mono">{money(row.perVisitPrice)}</td>
                                    <td className="p-3 font-mono">{money0(row.seasonTotal)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    The pre-discount quote solves for your target margin after labor, fuel, equipment depreciation,
                    supplies and disposal. Frequency discounts are applied to the quote range, and the table shows what each
                    contract tier would charge for a full season.
                </p>
            </div>

            <LawnMowingComparisonReport activeInput={input} activeResult={result} />
        </div>
    );
}
