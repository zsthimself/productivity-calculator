/**
 * @INPUT: src/lib/dimensionalWeight 纯计算模块（单位换算 / 除数预设 / 体积重 / 计费重 / 多包裹汇总 / CSV）
 * @OUTPUT: DimensionalWeightCalculator —— 首屏输入区 + 除数切换 + 多包裹批量列表 + 计费重结果 + 常用箱型速查 + CSV 导出
 * @POS: src/components 的 /calculator/dimensional-weight 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Download, Package, Plus, Trash2 } from "lucide-react";
import {
    BOX_PRESETS,
    DIMENSIONAL_WEIGHT_CSV_FILENAME,
    DIM_DIVISOR_PRESETS,
    buildShipmentCsv,
    computeShipment,
    createEmptyPackage,
    resolveDivisor,
    type LengthUnit,
    type PackageInput,
    type WeightUnit,
} from "@/lib/dimensionalWeight";

function weight(value: number, unit: WeightUnit): string {
    return `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${unit}`;
}

export default function DimensionalWeightCalculator() {
    const [packages, setPackages] = useState<PackageInput[]>(() => [createEmptyPackage("row-1")]);
    const [divisorId, setDivisorId] = useState("ups-domestic");
    const [customDivisor, setCustomDivisor] = useState(139);

    const spec = useMemo(() => {
        const preset = resolveDivisor(divisorId);
        if (divisorId !== "custom") return preset;
        const divisor = Number.isFinite(customDivisor) && customDivisor > 0 ? customDivisor : 139;
        return { ...preset, divisor };
    }, [divisorId, customDivisor]);

    const shipment = useMemo(() => computeShipment(packages, spec), [packages, spec]);

    const updatePackage = useCallback((id: string, patch: Partial<PackageInput>) => {
        setPackages((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    }, []);

    function addPackage() {
        setPackages((current) => [...current, createEmptyPackage(`row-${Date.now()}-${current.length + 1}`)]);
    }

    function removePackage(id: string) {
        setPackages((current) => (current.length <= 1 ? current : current.filter((item) => item.id !== id)));
    }

    function downloadCsv() {
        if (typeof window === "undefined") return;
        const blob = new Blob([buildShipmentCsv(shipment, spec)], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = DIMENSIONAL_WEIGHT_CSV_FILENAME;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }

    const roundingLabel = spec.rounding === "ceil-half-kg" ? "rounded up to the next 0.5 kg" : "rounded up to the next whole pound";

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-[var(--neon-cyan)]" />
                        <h2 className="font-display text-xl md:text-2xl font-bold text-white">Packages in this shipment</h2>
                    </div>
                    <button
                        type="button"
                        onClick={addPackage}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--neon-cyan)] text-black font-display text-xs font-bold"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add package
                    </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Carrier divisor</span>
                        <select
                            value={divisorId}
                            onChange={(event) => setDivisorId(event.target.value)}
                            aria-label="Carrier dimensional weight divisor"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white text-sm"
                        >
                            {DIM_DIVISOR_PRESETS.map((preset) => (
                                <option key={preset.id} value={preset.id} className="bg-slate-950 text-white">
                                    {preset.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    {divisorId === "custom" ? (
                        <label className="block space-y-2">
                            <span className="text-xs uppercase font-mono text-slate-400">Custom divisor (in³/lb)</span>
                            <input
                                type="number"
                                min={1}
                                step={1}
                                value={customDivisor}
                                onChange={(event) => {
                                    const raw = Number.parseFloat(event.target.value);
                                    setCustomDivisor(Number.isFinite(raw) && raw > 0 ? raw : 139);
                                }}
                                aria-label="Custom dimensional weight divisor"
                                className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                            />
                        </label>
                    ) : (
                        <div className="space-y-2">
                            <span className="text-xs uppercase font-mono text-slate-400">Rounding rule</span>
                            <p className="text-sm text-slate-300">
                                Divisor {spec.divisor} {spec.divisorUnit === "cm3-kg" ? "cm³/kg" : "in³/lb"}, weights{" "}
                                {roundingLabel}.
                            </p>
                        </div>
                    )}
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                        <caption className="sr-only">
                            Package dimensions and actual weight with the resulting dimensional and billable weight.
                        </caption>
                        <thead>
                            <tr className="border-b border-white/10 text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
                                <th className="py-2.5 px-3">Label</th>
                                <th className="py-2.5 px-3">Length</th>
                                <th className="py-2.5 px-3">Width</th>
                                <th className="py-2.5 px-3">Height</th>
                                <th className="py-2.5 px-3">Unit</th>
                                <th className="py-2.5 px-3">Actual weight</th>
                                <th className="py-2.5 px-3">DIM</th>
                                <th className="py-2.5 px-3">Billable</th>
                                <th className="py-2.5 px-3"><span className="sr-only">Remove</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {packages.map((item, index) => {
                                const row = shipment.rows[index];
                                return (
                                    <tr key={item.id} className="hover:bg-white/5 align-top">
                                        <td className="py-2 px-3">
                                            <input
                                                type="text"
                                                value={item.label}
                                                placeholder={`Box ${index + 1}`}
                                                onChange={(event) => updatePackage(item.id, { label: event.target.value })}
                                                aria-label={`Label for package ${index + 1}`}
                                                className="input-neon w-28 px-2 py-1.5 rounded-lg text-white text-xs"
                                            />
                                        </td>
                                        {(["length", "width", "height"] as const).map((field) => (
                                            <td key={field} className="py-2 px-3">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    step={0.1}
                                                    value={item[field]}
                                                    onChange={(event) => {
                                                        const raw = Number.parseFloat(event.target.value);
                                                        updatePackage(item.id, { [field]: Number.isFinite(raw) && raw > 0 ? raw : 0 });
                                                    }}
                                                    aria-label={`${field} for package ${index + 1}`}
                                                    className="input-neon w-20 px-2 py-1.5 rounded-lg text-white text-xs"
                                                />
                                            </td>
                                        ))}
                                        <td className="py-2 px-3">
                                            <select
                                                value={item.lengthUnit}
                                                onChange={(event) => updatePackage(item.id, { lengthUnit: event.target.value as LengthUnit })}
                                                aria-label={`Length unit for package ${index + 1}`}
                                                className="input-neon px-2 py-1.5 rounded-lg text-white text-xs"
                                            >
                                                <option value="in" className="bg-slate-950 text-white">in</option>
                                                <option value="cm" className="bg-slate-950 text-white">cm</option>
                                            </select>
                                        </td>
                                        <td className="py-2 px-3">
                                            <div className="flex items-center gap-1">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    step={0.1}
                                                    value={item.actualWeight}
                                                    onChange={(event) => {
                                                        const raw = Number.parseFloat(event.target.value);
                                                        updatePackage(item.id, {
                                                            actualWeight: Number.isFinite(raw) && raw > 0 ? raw : 0,
                                                        });
                                                    }}
                                                    aria-label={`Actual weight for package ${index + 1}`}
                                                    className="input-neon w-20 px-2 py-1.5 rounded-lg text-white text-xs"
                                                />
                                                <select
                                                    value={item.weightUnit}
                                                    onChange={(event) => updatePackage(item.id, { weightUnit: event.target.value as WeightUnit })}
                                                    aria-label={`Weight unit for package ${index + 1}`}
                                                    className="input-neon px-2 py-1.5 rounded-lg text-white text-xs"
                                                >
                                                    <option value="lb" className="bg-slate-950 text-white">lb</option>
                                                    <option value="kg" className="bg-slate-950 text-white">kg</option>
                                                </select>
                                            </div>
                                        </td>
                                        <td className="py-2 px-3 text-white">
                                            {row ? weight(row.dimWeightLb, "lb") : "—"}
                                        </td>
                                        <td className="py-2 px-3">
                                            {row ? (
                                                <div>
                                                    <div className="text-emerald-300">{weight(row.billableWeightLb, "lb")}</div>
                                                    {row.dimTriggered ? (
                                                        <div className="text-[10px] text-amber-300">
                                                            +{row.extraLb} lb DIM surcharge
                                                        </div>
                                                    ) : (
                                                        <div className="text-[10px] text-slate-500">actual weight billed</div>
                                                    )}
                                                </div>
                                            ) : null}
                                        </td>
                                        <td className="py-2 px-3">
                                            <button
                                                type="button"
                                                onClick={() => removePackage(item.id)}
                                                disabled={packages.length <= 1}
                                                aria-label={`Remove package ${index + 1}`}
                                                className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-[var(--neon-pink)] disabled:opacity-40"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <p className="text-xs text-slate-400">
                    Billable weight is the greater of actual weight and dimensional weight. Both are {roundingLabel},
                    the same way carriers bill them.
                </p>
            </div>

            <div
                aria-live="polite"
                className="result-glow rounded-2xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums"
            >
                <div>
                    <div className="text-[11px] uppercase font-mono text-slate-400">Total billable</div>
                    <div className="font-display text-2xl font-bold text-[var(--neon-cyan)]">
                        {weight(shipment.totalBillableLb, "lb")}
                    </div>
                    <div className="text-[11px] text-slate-500">{shipment.totalBillableKg} kg</div>
                </div>
                <div>
                    <div className="text-[11px] uppercase font-mono text-slate-400">Total actual</div>
                    <div className="font-display text-2xl font-bold text-white">{weight(shipment.totalActualLb, "lb")}</div>
                    <div className="text-[11px] text-slate-500">{shipment.packageCount} packages</div>
                </div>
                <div>
                    <div className="text-[11px] uppercase font-mono text-slate-400">Total DIM</div>
                    <div className="font-display text-2xl font-bold text-white">{weight(shipment.totalDimLb, "lb")}</div>
                    <div className="text-[11px] text-slate-500">divisor {spec.divisor}</div>
                </div>
                <div>
                    <div className="text-[11px] uppercase font-mono text-slate-400">DIM surcharge</div>
                    <div className="font-display text-2xl font-bold text-amber-300">+{shipment.totalExtraLb} lb</div>
                    <div className="text-[11px] text-slate-500">
                        {shipment.dimTriggeredCount} of {shipment.packageCount} packages
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={downloadCsv}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-sm hover:shadow-[0_0_15px_rgba(0,255,242,0.4)] transition-all"
                >
                    <Download className="w-4 h-4" />
                    Export shipment ({DIMENSIONAL_WEIGHT_CSV_FILENAME})
                </button>
            </div>

            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-display text-xl md:text-2xl font-bold text-white">Common box sizes</h2>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm font-mono tabular-nums">
                        <caption className="sr-only">
                            Common carton sizes with cubic inches and dimensional weight at the 139 divisor.
                        </caption>
                        <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-300">
                            <tr>
                                <th className="px-3 py-2.5">Box</th>
                                <th className="px-3 py-2.5">Dimensions (in)</th>
                                <th className="px-3 py-2.5">Cubic inches</th>
                                <th className="px-3 py-2.5">DIM weight @139</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {BOX_PRESETS.map((box) => (
                                <tr key={box.name} className="hover:bg-white/5">
                                    <td className="px-3 py-2.5 text-white">{box.name}</td>
                                    <td className="px-3 py-2.5 text-slate-300">
                                        {box.lengthIn} × {box.widthIn} × {box.heightIn}
                                    </td>
                                    <td className="px-3 py-2.5 text-slate-300">{box.cubicInches}</td>
                                    <td className="px-3 py-2.5 text-[var(--neon-cyan)]">{box.dimWeightLbAt139} lb</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    A box only bills at its dimensional weight when that number beats the scale weight. Shrinking the
                    carton is usually cheaper than shaving weight.
                </p>
            </div>

            <p className="text-xs text-slate-500">
                Planning estimate only, not a carrier quote. Divisors, rounding, and service rules change; confirm the
                current rule with your carrier or shipping platform before printing a label.
            </p>
        </div>
    );
}
