/**
 * @INPUT: src/lib/workEfficiency 纯计算模块（标准 vs 实际工时 / 返工与停机损耗 / 总效率 / 一次通过净效率 / 隐性人力成本 / 批次对比 / CSV / 分享参数）；src/lib/numericInput（parseQueryNumber）
 * @OUTPUT: WorkEfficiencyCalculator —— 标准定额工时 / 实际投入工时 / 返工 / 停机 / 小时人力成本 / 月批次数输入区 + 总效率 / 一次通过净效率 / 浪费工时 / 隐性成本四卡
 *         + 成本拆解 + 可增删的多任务批次效率对比表 + CSV 导出 + 分享链接
 * @POS: src/components 的 /calculator/work-efficiency 客户端套件，按 slug 懒加载，SSR 直出首屏表单
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download, Plus, Trash2 } from "lucide-react";
import { parseQueryNumber } from "@/lib/numericInput";
import {
    DEFAULT_BATCHES_PER_MONTH,
    DEFAULT_HOURLY_LABOR_COST,
    WORK_EFFICIENCY_CSV_FILENAME,
    buildShareQuery,
    buildWorkEfficiencyCsv,
    computeWorkEfficiency,
    type WorkBatchInput,
    type WorkEfficiencyInput,
} from "@/lib/workEfficiency";

function money(value: number): string {
    return `$${Math.round(value).toLocaleString("en-US")}`;
}

function money2(value: number): string {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function pct(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

function hours(value: number): string {
    return `${value.toFixed(2)} h`;
}

interface BatchDraft extends WorkBatchInput {
    id: number;
}

const INITIAL_BATCHES: BatchDraft[] = [
    { id: 1, name: "Install batch", standardHours: 8, actualHours: 9.5, reworkHours: 1, downtimeHours: 0.5 },
    { id: 2, name: "Finish batch", standardHours: 6, actualHours: 8, reworkHours: 2, downtimeHours: 1 },
];

const STATUS_STYLES: Record<string, string> = {
    above: "text-emerald-300",
    near: "text-[var(--neon-cyan)]",
    below: "text-amber-300",
};

export default function WorkEfficiencyCalculator() {
    const [standardHours, setStandardHours] = useState(8);
    const [actualHours, setActualHours] = useState(10);
    const [reworkHours, setReworkHours] = useState(1.5);
    const [downtimeHours, setDowntimeHours] = useState(1);
    const [hourlyCost, setHourlyCost] = useState(DEFAULT_HOURLY_LABOR_COST);
    const [batchesPerMonth, setBatchesPerMonth] = useState(DEFAULT_BATCHES_PER_MONTH);
    const [batches, setBatches] = useState<BatchDraft[]>(INITIAL_BATCHES);
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (!window.location.search) return;
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const std = parseQueryNumber(params, "std");
            if (std !== null && std >= 0) setStandardHours(std);
            const actual = parseQueryNumber(params, "actual");
            if (actual !== null && actual >= 0) setActualHours(actual);
            const rework = parseQueryNumber(params, "rework");
            if (rework !== null && rework >= 0) setReworkHours(rework);
            const downtime = parseQueryNumber(params, "downtime");
            if (downtime !== null && downtime >= 0) setDowntimeHours(downtime);
            const cost = parseQueryNumber(params, "cost");
            if (cost !== null && cost >= 0) setHourlyCost(cost);
            const batchCount = parseQueryNumber(params, "batches");
            if (batchCount !== null && batchCount >= 0) setBatchesPerMonth(Math.min(batchCount, 1000));
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const input: WorkEfficiencyInput = useMemo(
        () => ({
            standardHours,
            actualHours,
            reworkHours,
            downtimeHours,
            hourlyLaborCost: hourlyCost,
            batchesPerMonth,
        }),
        [standardHours, actualHours, reworkHours, downtimeHours, hourlyCost, batchesPerMonth]
    );
    const result = useMemo(() => computeWorkEfficiency(input, batches), [input, batches]);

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

    function updateBatch(id: number, field: keyof Omit<WorkBatchInput, "name">, raw: string) {
        const parsed = Number.parseFloat(raw);
        const value = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 10000) : 0;
        setBatches((rows) => rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
    }

    function updateBatchName(id: number, name: string) {
        setBatches((rows) => rows.map((row) => (row.id === id ? { ...row, name } : row)));
    }

    function addBatch() {
        setBatches((rows) => {
            const nextId = rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
            return [
                ...rows,
                { id: nextId, name: `Batch ${nextId}`, standardHours: 8, actualHours: 8, reworkHours: 0, downtimeHours: 0 },
            ];
        });
    }

    function removeBatch(id: number) {
        setBatches((rows) => rows.filter((row) => row.id !== id));
    }

    return (
        <div className="space-y-8">
            <div className="card-neon rounded-2xl p-5 md:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Standard hours allowed</span>
                        <input
                            type="number"
                            min={0}
                            max={10000}
                            step={0.25}
                            value={standardHours}
                            onChange={updateNumber(setStandardHours, 10000)}
                            aria-label="Standard hours allowed for the batch"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Actual hours worked</span>
                        <input
                            type="number"
                            min={0}
                            max={10000}
                            step={0.25}
                            value={actualHours}
                            onChange={updateNumber(setActualHours, 10000)}
                            aria-label="Actual hours worked including rework and downtime"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Rework hours</span>
                        <input
                            type="number"
                            min={0}
                            max={10000}
                            step={0.25}
                            value={reworkHours}
                            onChange={updateNumber(setReworkHours, 10000)}
                            aria-label="Rework hours inside actual hours"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Downtime hours</span>
                        <input
                            type="number"
                            min={0}
                            max={10000}
                            step={0.25}
                            value={downtimeHours}
                            onChange={updateNumber(setDowntimeHours, 10000)}
                            aria-label="Downtime hours inside actual hours"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Hourly labor cost (USD)</span>
                        <input
                            type="number"
                            min={0}
                            max={1000}
                            step={1}
                            value={hourlyCost}
                            onChange={updateNumber(setHourlyCost, 1000)}
                            aria-label="Loaded hourly labor cost in US dollars"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-xs uppercase font-mono text-slate-400">Batches per month</span>
                        <input
                            type="number"
                            min={0}
                            max={1000}
                            step={1}
                            value={batchesPerMonth}
                            onChange={updateNumber(setBatchesPerMonth, 1000)}
                            aria-label="Number of batches run per month"
                            className="input-neon w-full px-3 py-2 rounded-xl text-white font-mono text-sm"
                        />
                    </label>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => download(WORK_EFFICIENCY_CSV_FILENAME, buildWorkEfficiencyCsv(result))}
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
                    Rework and downtime are counted inside actual hours worked and clamped so first-pass hours never go
                    negative. Gross efficiency = standard hours ÷ actual hours; net first-pass efficiency discounts it by
                    the share of actual hours that produced first-pass work.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
                <div className="result-glow rounded-2xl border border-[var(--neon-cyan)]/60 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Gross efficiency</p>
                    <p className="font-display text-2xl font-bold text-emerald-300">{pct(result.grossEfficiencyPct)}</p>
                    <p className="text-xs text-slate-400">
                        {hours(result.standardHours)} standard vs {hours(result.actualHours)} actual
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Net first-pass efficiency</p>
                    <p className="font-display text-2xl font-bold text-white">{pct(result.netFirstPassEfficiencyPct)}</p>
                    <p className="text-xs text-slate-400">
                        {hours(result.firstPassHours)} first-pass of {hours(result.actualHours)}
                    </p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Wasted hours per batch</p>
                    <p className="font-display text-2xl font-bold text-white">{hours(result.wastedHours)}</p>
                    <p className="text-xs text-slate-400">{pct(result.wastedSharePct)} of actual hours</p>
                </div>
                <div className="result-glow rounded-2xl border border-white/10 p-4 space-y-1 tabular-nums">
                    <p className="text-xs uppercase font-mono text-slate-400">Hidden labor cost / year</p>
                    <p className="font-display text-2xl font-bold text-white">{money(result.hiddenLaborCostAnnual)}</p>
                    <p className="text-xs text-slate-400">{money2(result.hiddenLaborCostPerBatch)} per batch</p>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Cost and variance breakdown</h2>
                    <span className="text-xs font-mono text-slate-400">{result.statusLabel}</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Variance vs standard</p>
                        <p className="font-mono text-lg text-white">{hours(result.varianceHours)}</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Labor cost per batch</p>
                        <p className="font-mono text-lg text-white">{money2(result.totalLaborCostPerBatch)}</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Effective cost per standard hour</p>
                        <p className="font-mono text-lg text-white">{money2(result.effectiveCostPerStandardHour)}</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Hidden cost per month</p>
                        <p className="font-mono text-lg text-white">{money2(result.hiddenLaborCostMonthly)}</p>
                    </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">Rework cost per year</p>
                        <p className="font-mono text-lg text-white">{money(result.reworkCostAnnual)}</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="text-xs uppercase font-mono text-slate-400">First-pass share of actual hours</p>
                        <p className="font-mono text-lg text-white">{pct(result.firstPassSharePct)}</p>
                    </div>
                </div>
                <p className="text-xs text-slate-400">
                    Effective cost per standard hour divides the batch labor cost by the standard hours earned. When it
                    climbs above your posted labor rate, the allowance is being under-earned and flat-rate quotes built on
                    the standard will leak margin.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-5 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-white">Multi-batch efficiency comparison</h2>
                    <button
                        type="button"
                        onClick={addBatch}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 text-xs font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                        <Plus className="w-3.5 h-3.5" /> Add batch
                    </button>
                </div>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-2">Batch</th>
                                <th className="p-2">Standard h</th>
                                <th className="p-2">Actual h</th>
                                <th className="p-2">Rework h</th>
                                <th className="p-2">Downtime h</th>
                                <th className="p-2">Gross</th>
                                <th className="p-2">Net first-pass</th>
                                <th className="p-2">Wasted h</th>
                                <th className="p-2">Hidden cost</th>
                                <th className="p-2" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {result.batchRows.map((row, index) => {
                                const draft = batches[index];
                                return (
                                    <tr key={draft ? draft.id : row.name} className="hover:bg-muted/20">
                                        <td className="p-2">
                                            <input
                                                type="text"
                                                value={draft ? draft.name : row.name}
                                                onChange={(event) => draft && updateBatchName(draft.id, event.target.value)}
                                                aria-label="Batch name"
                                                className="input-neon w-28 px-2 py-1 rounded-lg text-white text-xs"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <input
                                                type="number"
                                                min={0}
                                                step={0.25}
                                                value={draft ? draft.standardHours : row.standardHours}
                                                onChange={(event) => draft && updateBatch(draft.id, "standardHours", event.target.value)}
                                                aria-label="Batch standard hours"
                                                className="input-neon w-16 px-2 py-1 rounded-lg text-white font-mono text-xs"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <input
                                                type="number"
                                                min={0}
                                                step={0.25}
                                                value={draft ? draft.actualHours : row.actualHours}
                                                onChange={(event) => draft && updateBatch(draft.id, "actualHours", event.target.value)}
                                                aria-label="Batch actual hours"
                                                className="input-neon w-16 px-2 py-1 rounded-lg text-white font-mono text-xs"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <input
                                                type="number"
                                                min={0}
                                                step={0.25}
                                                value={draft ? draft.reworkHours : row.reworkHours}
                                                onChange={(event) => draft && updateBatch(draft.id, "reworkHours", event.target.value)}
                                                aria-label="Batch rework hours"
                                                className="input-neon w-16 px-2 py-1 rounded-lg text-white font-mono text-xs"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <input
                                                type="number"
                                                min={0}
                                                step={0.25}
                                                value={draft ? draft.downtimeHours : row.downtimeHours}
                                                onChange={(event) => draft && updateBatch(draft.id, "downtimeHours", event.target.value)}
                                                aria-label="Batch downtime hours"
                                                className="input-neon w-16 px-2 py-1 rounded-lg text-white font-mono text-xs"
                                            />
                                        </td>
                                        <td className="p-2 font-mono">{pct(row.grossEfficiencyPct)}</td>
                                        <td className={`p-2 font-mono ${STATUS_STYLES[row.status]}`}>{pct(row.netFirstPassEfficiencyPct)}</td>
                                        <td className="p-2 font-mono">{hours(row.wastedHours)}</td>
                                        <td className="p-2 font-mono">{money2(row.hiddenLaborCost)}</td>
                                        <td className="p-2">
                                            <button
                                                type="button"
                                                onClick={() => draft && removeBatch(draft.id)}
                                                aria-label={`Remove ${row.name}`}
                                                className="p-1 rounded-lg text-slate-400 hover:text-rose-300"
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
                    Every batch uses the same hourly labor cost as the main form. Edit any row to compare jobs side by side;
                    the CSV export carries the full batch table.
                </p>
            </div>
        </div>
    );
}
