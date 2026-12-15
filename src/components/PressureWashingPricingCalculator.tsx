/**
 * [INPUT]: React useState/useEffect, lucide-react 图标, URL 查询参数（可分享报价）
 * [OUTPUT]: PressureWashingPricingCalculator 四类表面单价速查与报价计算器（面积 / 表面 / 污渍 / 楼层 / 最低上门费 / 附加项 / 地区乘数）
 * [POS]: src/components/PressureWashingPricingCalculator.tsx 为 /calculator/pressure-washing-pricing 提供高压清洗报价核算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useEffect, useState } from "react";
import { Calculator as CalcIcon, Link2, Check, Copy } from "lucide-react";

interface SurfacePreset {
    value: string;
    label: string;
    low: number;
    target: number;
    high: number;
    sqftPerHour: number;
    method: string;
}

const SURFACES: SurfacePreset[] = [
    {
        value: "driveway",
        label: "Driveway / Concrete",
        low: 0.2,
        target: 0.28,
        high: 0.4,
        sqftPerHour: 350,
        method: "Surface cleaner, 3,000–4,000 PSI",
    },
    {
        value: "siding",
        label: "House Siding (Soft Wash)",
        low: 0.3,
        target: 0.42,
        high: 0.6,
        sqftPerHour: 250,
        method: "Soft wash under 500 PSI + biocide",
    },
    {
        value: "deck",
        label: "Wood / Composite Deck & Fence",
        low: 0.35,
        target: 0.5,
        high: 0.7,
        sqftPerHour: 200,
        method: "Low pressure, wood-safe nozzle",
    },
    {
        value: "roof",
        label: "Roof Soft Wash",
        low: 0.35,
        target: 0.52,
        high: 0.75,
        sqftPerHour: 180,
        method: "Soft wash only, no surface cleaner",
    },
];

const SOIL_LEVELS = [
    { value: "light", label: "Light (dust, pollen)", mult: 1.0 },
    { value: "moderate", label: "Moderate (visible mildew)", mult: 1.2 },
    { value: "heavy", label: "Heavy (algae, oil, neglect)", mult: 1.45 },
];

const STORIES = [
    { value: "1", label: "1-Story", mult: 1.0 },
    { value: "2", label: "2-Story", mult: 1.18 },
    { value: "3", label: "3-Story+", mult: 1.35 },
];

const REGIONS = [
    { value: "low", label: "Low Cost Metro (0.88x)", mult: 0.88 },
    { value: "us", label: "US Average (1.00x)", mult: 1.0 },
    { value: "high", label: "High-Cost Metro (1.25x)", mult: 1.25 },
];

const CHEMICAL_PER_SQFT = 0.05;
const SEALER_PER_SQFT = 0.18;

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
    const [surface, setSurface] = useState<string>("driveway");
    const [area, setArea] = useState<number>(600);
    const [soil, setSoil] = useState<string>("moderate");
    const [stories, setStories] = useState<string>("1");
    const [region, setRegion] = useState<string>("us");
    const [minimum, setMinimum] = useState<number>(175);
    const [chemical, setChemical] = useState<boolean>(true);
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
            if (s && SURFACES.some((x) => x.value === s)) setSurface(s);
            const so = p.get("soil");
            if (so && SOIL_LEVELS.some((x) => x.value === so)) setSoil(so);
            const st = p.get("stories");
            if (st && STORIES.some((x) => x.value === st)) setStories(st);
            const r = p.get("region");
            if (r && REGIONS.some((x) => x.value === r)) setRegion(r);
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

    const preset = SURFACES.find((s) => s.value === surface) ?? SURFACES[0];
    const soilMult = (SOIL_LEVELS.find((s) => s.value === soil) ?? SOIL_LEVELS[0]).mult;
    const storyMult = (STORIES.find((s) => s.value === stories) ?? STORIES[0]).mult;
    const regionMult = (REGIONS.find((r) => r.value === region) ?? REGIONS[1]).mult;

    const sqFt = safe(area);
    const minCharge = clamp(minimum, 0, 2000);
    const laborRate = clamp(crewRate, 0, 2000);

    const multiplier = soilMult * storyMult * regionMult;
    const addOnPerSqFt = (chemical ? CHEMICAL_PER_SQFT : 0) + (sealer ? SEALER_PER_SQFT : 0);
    const addOnTotal = sqFt * addOnPerSqFt;

    const rawLow = sqFt * preset.low * multiplier + addOnTotal;
    const rawTarget = sqFt * preset.target * multiplier + addOnTotal;
    const rawHigh = sqFt * preset.high * multiplier + addOnTotal;

    const lowQuote = sqFt > 0 ? Math.max(rawLow, minCharge) : 0;
    const targetQuote = sqFt > 0 ? Math.max(rawTarget, minCharge) : 0;
    const highQuote = sqFt > 0 ? Math.max(rawHigh, minCharge) : 0;
    const minimumTriggered = sqFt > 0 && rawTarget < minCharge;

    const perSqFtTarget = sqFt > 0 ? targetQuote / sqFt : 0;
    const perSqFtLow = sqFt > 0 ? lowQuote / sqFt : 0;
    const perSqFtHigh = sqFt > 0 ? highQuote / sqFt : 0;

    // Production time: base rate slowed by soil and story access, never below a 0.25 hr floor.
    const paceFactor = soilMult * (storyMult > 1 ? storyMult : 1);
    const estimatedHours = sqFt > 0 ? Math.max(0.25, (sqFt / preset.sqftPerHour) * paceFactor) : 0;
    const effectiveHourly = estimatedHours > 0 ? targetQuote / estimatedHours : 0;
    const crewCost = estimatedHours * laborRate;
    const grossMargin = targetQuote - crewCost - addOnTotal;
    const marginPct = targetQuote > 0 ? (grossMargin / targetQuote) * 100 : 0;

    function shareUrl(): string {
        if (typeof window === "undefined") return "";
        const p = new URLSearchParams({
            surface,
            area: String(sqFt),
            soil,
            stories,
            region,
            min: String(minCharge),
            crew: String(laborRate),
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
            `Pressure Washing Quote — ${preset.label}`,
            `Area: ${sqFt.toLocaleString("en-US")} sq ft | Soil: ${soil} | Stories: ${stories} | Region: ${region}`,
            `Low: ${money(lowQuote)} (${rate2(perSqFtLow)}/sq ft)`,
            `Target: ${money(targetQuote)} (${rate2(perSqFtTarget)}/sq ft)`,
            `High: ${money(highQuote)} (${rate2(perSqFtHigh)}/sq ft)`,
            `Estimated time: ${num(estimatedHours)} hrs | Effective rate: ${money(effectiveHourly)}/hr`,
            minimumTriggered ? `Minimum service charge of ${money(minCharge)} applied.` : "Minimum service charge not triggered.",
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 border-b border-white/10 pb-4">
                {SURFACES.map((s) => (
                    <button
                        key={s.value}
                        type="button"
                        onClick={() => setSurface(s.value)}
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
                        onChange={(e) => setSurface(e.target.value)}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {SURFACES.map((s) => (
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
                        onChange={(e) => setSoil(e.target.value)}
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
                        onChange={(e) => setStories(e.target.value)}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {STORIES.map((s) => (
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
                        onChange={(e) => setRegion(e.target.value)}
                        className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                    >
                        {REGIONS.map((r) => (
                            <option key={r.value} value={r.value} className="bg-slate-900 text-slate-100">
                                {r.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Field id="pwpArea" label="Surface Area (sq ft)" value={area} onChange={setArea} step={50} />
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
                <Stat label="Low Quote" value={money(lowQuote)} note={`${rate2(perSqFtLow)} / sq ft`} tone="white" />
                <Stat label="Target Quote" value={money(targetQuote)} note={`${rate2(perSqFtTarget)} / sq ft`} tone="cyan" />
                <Stat label="High Quote" value={money(highQuote)} note={`${rate2(perSqFtHigh)} / sq ft`} tone="pink" />
                <Stat
                    label="Estimated Time"
                    value={`${num(estimatedHours)} hrs`}
                    note={`${money(effectiveHourly)} effective / hr`}
                    tone="green"
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-cyan)]">Method</div>
                    <div className="font-mono text-sm font-bold text-white">{preset.method}</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-cyan)]">Production Rate</div>
                    <div className="font-mono text-lg font-bold text-white">{preset.sqftPerHour} sq ft / hr</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-pink)]">Add-On Total</div>
                    <div className="font-mono text-lg font-bold text-white">{money(addOnTotal)}</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                    <div className="font-mono uppercase text-[var(--neon-pink)]">Gross Margin</div>
                    <div className="font-mono text-lg font-bold text-white">
                        {money(grossMargin)} ({num(marginPct, 1)}%)
                    </div>
                </div>
            </div>

            <div
                className={`rounded-xl border p-4 space-y-2 text-xs ${
                    minimumTriggered
                        ? "border-amber-400/50 bg-amber-950/30 text-amber-200"
                        : "border-[var(--neon-pink)]/30 bg-slate-950/70 text-slate-300"
                }`}
            >
                <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">
                    {minimumTriggered ? "Minimum Service Charge Triggered" : "Pricing Guard"}
                </div>
                <p>
                    {minimumTriggered
                        ? `The computed target of ${money(rawTarget)} is below your ${money(minCharge)} minimum, so the quote is floored at the minimum. Raise the area, add a chemical or sealer pass, or keep the minimum as a travel and setup fee.`
                        : `Area is clamped at zero, so a blank or negative input returns $0.00 instead of a negative quote. Soil (${soilMult.toFixed(2)}x), access (${storyMult.toFixed(2)}x), and region (${regionMult.toFixed(2)}x) multiply the base surface rate of ${rate2(preset.target)}/sq ft.`}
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
