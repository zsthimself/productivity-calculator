/**
 * [INPUT]: React useState/useEffect, lucide-react 图标, src/lib/pressureWashingPricing 纯计算内核, URL 查询参数
 * [OUTPUT]: PressureWashingPricingCalculator —— 3 档典型工况一键预设 + 五类表面单价速查与报价计算器（面积/污渍/楼层/地区/最低上门费/附加项）
 * [POS]: src/components/PressureWashingPricingCalculator.tsx 为 /calculator/pressure-washing-pricing 提供高压清洗报价核算（BL-327）
 * [PROTOCOL]: 变更时更新此头部，并维持 A01 存量 <input type="number"> <= 1
 */
"use client";

import React, { useEffect, useState } from "react";
import { Calculator as CalcIcon, Link2, Check, Copy } from "lucide-react";
import {
    CHEMICAL_PER_SQFT,
    PRESSURE_WASHING_PRESETS,
    PRESSURE_WASHING_SURFACES,
    REGION_TIERS,
    SEALER_PER_SQFT,
    SOIL_LEVELS,
    STORY_LEVELS,
    computePressureWashingQuote,
    type PressureWashingJobPreset,
} from "@/lib/pressureWashingPricing";

function money(n: number): string {
    const sign = n < 0 ? "-" : "";
    return `${sign}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function rate2(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function num(n: number, digits = 2): string {
    return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function safe(n: number): number {
    return Number.isFinite(n) ? Math.max(0, n) : 0;
}

interface FieldProps {
    id: string;
    label: string;
    value: number;
    onChange: (v: number) => void;
    step?: number;
    max?: number;
    min?: number;
}

function Field({ id, label, value, onChange, step = 1, max, min = 0 }: FieldProps) {
    return (
        <div>
            <label htmlFor={id} className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                {label}
            </label>
            <input
                id={id}
                type="number"
                min={min}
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

export default function PressureWashingPricingCalculator() {
    const [activePreset, setActivePreset] = useState<string>("driveway_2000");
    const [surface, setSurface] = useState<string>("driveway");
    const [area, setArea] = useState<number>(2000);
    const [soil, setSoil] = useState<string>("light");
    const [stories, setStories] = useState<string>("1");
    const [region, setRegion] = useState<string>("us");
    const [minimum, setMinimum] = useState<number>(175);
    const [chemical, setChemical] = useState<boolean>(false);
    const [sealer, setSealer] = useState<boolean>(false);
    const [crewRate, setCrewRate] = useState<number>(60);

    const [copied, setCopied] = useState<boolean>(false);
    const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const id = window.setTimeout(() => {
            const p = new URLSearchParams(window.location.search);
            const numParam = (key: string, setter: (v: number) => void) => {
                const raw = p.get(key);
                if (raw === null) return;
                const v = Number(raw);
                if (!Number.isFinite(v)) return;
                setter(Math.max(0, v));
            };
            const s = p.get("surface");
            if (s && PRESSURE_WASHING_SURFACES.some((x) => x.value === s)) setSurface(s);
            const so = p.get("soil");
            if (so && SOIL_LEVELS.some((x) => x.value === so)) setSoil(so);
            const st = p.get("stories");
            if (st && STORY_LEVELS.some((x) => x.value === st)) setStories(st);
            const r = p.get("region");
            if (r && REGION_TIERS.some((x) => x.value === r)) setRegion(r);
            numParam("area", setArea);
            numParam("min", setMinimum);
            numParam("crew", setCrewRate);
            if (p.get("chem") === "1") setChemical(true);
            if (p.get("chem") === "0") setChemical(false);
            if (p.get("seal") === "1") setSealer(true);
            if (p.get("seal") === "0") setSealer(false);
        }, 0);
        return () => window.clearTimeout(id);
    }, []);

    function applyJobPreset(job: PressureWashingJobPreset) {
        setActivePreset(job.key);
        setSurface(job.surface);
        setArea(job.area);
        setSoil(job.soil);
        setStories(job.stories);
        setRegion(job.region);
        setMinimum(job.minimum);
        setCrewRate(job.crewRate);
        setChemical(job.chemical);
        setSealer(job.sealer);
    }

    const q = computePressureWashingQuote({
        surface,
        area,
        soil,
        stories,
        region,
        minimum,
        crewRate,
        chemical,
        sealer,
    });

    function shareUrl(): string {
        if (typeof window === "undefined") return "";
        const p = new URLSearchParams({
            surface,
            area: String(q.sqFt),
            soil,
            stories,
            region,
            min: String(q.minCharge),
            crew: String(q.laborRate),
            chem: chemical ? "1" : "0",
            seal: sealer ? "1" : "0",
        });
        return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    }

    function copyShareLink() {
        const url = shareUrl();
        if (!url) return;
        const done = () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(done).catch(() => {});
        }
    }

    function quoteSummary(): string {
        return [
            `Pressure Washing Quote — ${q.preset.label}`,
            `Area: ${q.sqFt.toLocaleString("en-US")} sq ft | Soil: ${soil} | Stories: ${stories} | Region: ${region}`,
            `Low: ${money(q.lowQuote)} (${rate2(q.perSqFtLow)}/sq ft)`,
            `Target: ${money(q.targetQuote)} (${rate2(q.perSqFtTarget)}/sq ft)`,
            `High: ${money(q.highQuote)} (${rate2(q.perSqFtHigh)}/sq ft)`,
            `Estimated time: ${num(q.estimatedHours)} hrs | Effective rate: ${money(q.effectiveHourly)}/hr`,
            q.minimumTriggered
                ? `Minimum service charge of ${money(q.minCharge)} applied.`
                : "Minimum service charge not triggered.",
        ].join("\n");
    }

    function copySummary() {
        if (typeof window === "undefined") return;
        const done = () => {
            setCopiedSummary(true);
            window.setTimeout(() => setCopiedSummary(false), 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(quoteSummary()).then(done).catch(() => {});
        }
    }

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
            {/* 三档典型工况一键预设 */}
            <div className="space-y-2 border-b border-white/10 pb-4">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Quick Job Presets (Click to Fill &amp; Recalculate)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {PRESSURE_WASHING_PRESETS.map((job) => (
                        <button
                            key={job.key}
                            type="button"
                            data-pwp-preset={job.key}
                            onClick={() => applyJobPreset(job)}
                            className={`px-3 py-2.5 rounded-xl text-left font-mono text-xs transition border ${
                                activePreset === job.key
                                    ? "border-[var(--neon-pink)] bg-[var(--neon-pink)]/15 text-white"
                                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-[var(--neon-cyan)]/50"
                            }`}
                        >
                            <span className="block font-bold">{job.label}</span>
                            <span className="block text-[11px] text-[var(--neon-cyan)]">{job.rateHint}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 border-b border-white/10 pb-4">
                {PRESSURE_WASHING_SURFACES.map((s) => (
                    <button
                        key={s.value}
                        type="button"
                        onClick={() => {
                            setActivePreset("");
                            setSurface(s.value);
                        }}
                        className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition text-left ${
                            surface === s.value
                                ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                                : "bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                    >
                        <span className="block">{s.label}</span>
                        <span className="block text-[11px] opacity-80">
                            {rate2(s.low)}–{rate2(s.high)}/sq ft
                        </span>
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <label htmlFor="pwpSurface" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Surface Type
                    </label>
                    <select
                        id="pwpSurface"
                        value={surface}
                        onChange={(e) => {
                            setActivePreset("");
                            setSurface(e.target.value);
                        }}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {PRESSURE_WASHING_SURFACES.map((s) => (
                            <option key={s.value} value={s.value} className="bg-slate-900 text-slate-100">
                                {s.label} ({rate2(s.low)}–{rate2(s.high)}/sq ft)
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="pwpSoil" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Soil / Biological Growth
                    </label>
                    <select
                        id="pwpSoil"
                        value={soil}
                        onChange={(e) => {
                            setActivePreset("");
                            setSoil(e.target.value);
                        }}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {SOIL_LEVELS.map((s) => (
                            <option key={s.value} value={s.value} className="bg-slate-900 text-slate-100">
                                {s.label} ({s.mult.toFixed(2)}x)
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="pwpStories" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Stories / Access
                    </label>
                    <select
                        id="pwpStories"
                        value={stories}
                        onChange={(e) => {
                            setActivePreset("");
                            setStories(e.target.value);
                        }}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {STORY_LEVELS.map((s) => (
                            <option key={s.value} value={s.value} className="bg-slate-900 text-slate-100">
                                {s.label} ({s.mult.toFixed(2)}x)
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="pwpRegion" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                        Regional Cost Tier
                    </label>
                    <select
                        id="pwpRegion"
                        value={region}
                        onChange={(e) => {
                            setActivePreset("");
                            setRegion(e.target.value);
                        }}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {REGION_TIERS.map((r) => (
                            <option key={r.value} value={r.value} className="bg-slate-900 text-slate-100">
                                {r.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Field
                    id="pwpArea"
                    label="Surface Area (sq ft)"
                    value={area}
                    onChange={(v) => {
                        setActivePreset("");
                        setArea(v);
                    }}
                    step={50}
                />
                <Field id="pwpMinimum" label="Minimum Service Charge ($)" value={minimum} onChange={setMinimum} step={5} max={2000} />
                <Field id="pwpCrew" label="Crew Cost per Hour ($)" value={crewRate} onChange={setCrewRate} step={5} max={2000} />
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-mono text-slate-300">
                <label className="inline-flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={chemical}
                        onChange={(e) => setChemical(e.target.checked)}
                        className="accent-[var(--neon-cyan)]"
                    />
                    Biocide / chemical treatment (+{rate2(CHEMICAL_PER_SQFT)}/sq ft)
                </label>
                <label className="inline-flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={sealer}
                        onChange={(e) => setSealer(e.target.checked)}
                        className="accent-[var(--neon-cyan)]"
                    />
                    Sealer / protective coat (+{rate2(SEALER_PER_SQFT)}/sq ft)
                </label>
            </div>

            <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Stat label="Low Quote" value={money(q.lowQuote)} note={`${rate2(q.perSqFtLow)} / sq ft`} tone="white" />
                <Stat label="Target Quote" value={money(q.targetQuote)} note={`${rate2(q.perSqFtTarget)} / sq ft`} tone="cyan" />
                <Stat label="High Quote" value={money(q.highQuote)} note={`${rate2(q.perSqFtHigh)} / sq ft`} tone="pink" />
                <Stat
                    label="Estimated Time"
                    value={`${num(q.estimatedHours)} hrs`}
                    note={`${money(q.effectiveHourly)} effective / hr`}
                    tone="green"
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-cyan)]">Method</div>
                    <div className="font-mono text-sm font-bold text-white">{q.preset.method}</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-cyan)]">Production Rate</div>
                    <div className="font-mono text-lg font-bold text-white">{q.preset.sqftPerHour} sq ft / hr</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-pink)]">Add-On Total</div>
                    <div className="font-mono text-lg font-bold text-white">{money(q.addOnTotal)}</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-pink)]">Gross Margin</div>
                    <div className="font-mono text-lg font-bold text-white">
                        {money(q.grossMargin)} ({num(q.marginPct, 1)}%)
                    </div>
                </div>
            </div>

            <div
                className={`rounded-xl border p-4 space-y-2 text-xs ${
                    q.minimumTriggered
                        ? "border-amber-400/50 bg-amber-950/30 text-amber-200"
                        : "border-[var(--neon-pink)]/30 bg-slate-950/70 text-slate-300"
                }`}
            >
                <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">
                    {q.minimumTriggered ? "Minimum Service Charge Triggered" : "Pricing Guard"}
                </div>
                <p>
                    {q.minimumTriggered
                        ? `The computed target of ${money(q.rawTarget)} is below your ${money(q.minCharge)} minimum, so the quote is floored at the minimum. Raise the area, add a chemical or sealer pass, or keep the minimum as a travel and setup fee.`
                        : `Area is clamped at zero, so a blank or negative input returns $0.00 instead of a negative quote. Soil (${q.soilMult.toFixed(2)}x), access (${q.storyMult.toFixed(2)}x), and region (${q.regionMult.toFixed(2)}x) multiply the base surface rate of ${rate2(q.preset.target)}/sq ft.`}
                </p>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={copyShareLink}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--neon-cyan)] text-slate-950 font-mono text-xs font-bold hover:opacity-90 transition"
                >
                    {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                    {copied ? "Link Copied" : "Copy Shareable Quote Link"}
                </button>
                <button
                    type="button"
                    onClick={copySummary}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white font-mono text-xs font-bold hover:bg-white/20 transition"
                >
                    {copiedSummary ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedSummary ? "Summary Copied" : "Copy Quote Summary"}
                </button>
            </div>

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Planning estimate only, not a binding quote. Real pressure washing pricing depends on surface condition,
                water access, travel distance, and local labor rates.
            </p>
        </div>
    );
}
