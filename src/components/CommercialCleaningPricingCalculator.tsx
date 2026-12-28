/**
 * [INPUT]: React useState/useEffect, lucide-react 图标
 * [OUTPUT]: CommercialCleaningPricingCalculator 三模式计算器（按平方英尺月合同报价 / 班组工时与负担人工投标 / ISSA 612 投标审计）及 3 个行业一键预设（BL-319）
 * [POS]: src/components/CommercialCleaningPricingCalculator.tsx 为 /calculator/commercial-cleaning-pricing 提供商业保洁报价与投标核算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useEffect, useState } from "react";
import { Calculator as CalcIcon, Link2, Check } from "lucide-react";

type Mode = "sqft" | "labor" | "audit";
type RateBasis = "monthly" | "visit";

const WEEKS_PER_MONTH = 4.333;

interface BuildingPreset {
    value: string;
    label: string;
    low: number;
    high: number;
    defMonthly: number;
    defVisit: number;
}

const BUILDINGS: BuildingPreset[] = [
    { value: "office", label: "General Office", low: 0.1, high: 0.22, defMonthly: 0.18, defVisit: 0.12 },
    { value: "medical", label: "Medical Clinic", low: 0.22, high: 0.4, defMonthly: 0.3, defVisit: 0.25 },
    { value: "retail", label: "Retail Store", low: 0.12, high: 0.24, defMonthly: 0.18, defVisit: 0.14 },
    { value: "school", label: "School / Daycare", low: 0.15, high: 0.28, defMonthly: 0.2, defVisit: 0.17 },
    { value: "warehouse", label: "Warehouse / Industrial", low: 0.06, high: 0.12, defMonthly: 0.08, defVisit: 0.07 },
    { value: "restaurant", label: "Restaurant / Kitchen", low: 0.25, high: 0.45, defMonthly: 0.35, defVisit: 0.3 },
];

const INDUSTRY_PRESETS = [
    {
        key: "office_2500",
        label: "2,500 sq ft Office",
        building: "office",
        sqFt: 2500,
        visitsPerWeek: 3,
        rate: 0.18,
        supplyPct: 6,
        marginPct: 30,
    },
    {
        key: "medical_5000",
        label: "5,000 sq ft Medical",
        building: "medical",
        sqFt: 5000,
        visitsPerWeek: 5,
        rate: 0.3,
        supplyPct: 8,
        marginPct: 35,
    },
    {
        key: "retail_10000",
        label: "10,000 sq ft Retail",
        building: "retail",
        sqFt: 10000,
        visitsPerWeek: 5,
        rate: 0.18,
        supplyPct: 6,
        marginPct: 28,
    },
] as const;

const RATE_BASES: { value: RateBasis; label: string }[] = [
    { value: "monthly", label: "Monthly Contract Rate ($/sq ft/mo, 3x/wk base)" },
    { value: "visit", label: "Per-Visit / One-Time Rate ($/sq ft/visit)" },
];

const FREQ_SCALE: Record<number, number> = {
    1: 0.55,
    2: 0.8,
    3: 1.0,
    4: 1.22,
    5: 1.45,
    6: 1.68,
    7: 1.9,
};

const REGIONS = [
    { value: "low", label: "Low Cost Metro (0.90x)", mult: 0.9 },
    { value: "national", label: "National Average (1.00x)", mult: 1.0 },
    { value: "high", label: "High Cost Metro (1.20x)", mult: 1.2 },
];

const ISSA_LOW = 2500;
const ISSA_HIGH = 4500;

function money(n: number): string {
    const sign = n < 0 ? "-" : "";
    return `${sign}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function rate4(n: number): string {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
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

export default function CommercialCleaningPricingCalculator() {
    const [mode, setMode] = useState<Mode>("sqft");

    // Mode 1 — per square foot & monthly contract
    const [building, setBuilding] = useState<string>("office");
    const [rateBasis, setRateBasis] = useState<RateBasis>("monthly");
    const [region, setRegion] = useState<string>("national");
    const [sqFt, setSqFt] = useState<number>(5000);
    const [visitsPerWeek, setVisitsPerWeek] = useState<number>(3);
    const [supplyPct, setSupplyPct] = useState<number>(6);
    const [marginPct, setMarginPct] = useState<number>(30);
    const [customRate, setCustomRate] = useState<boolean>(false);
    const [rate, setRate] = useState<number>(0.18);

    // Mode 2 — crew hours & burdened labor bid
    const [cleaners, setCleaners] = useState<number>(2);
    const [hoursPerCleaner, setHoursPerCleaner] = useState<number>(3);
    const [wage, setWage] = useState<number>(20);
    const [burdenPct, setBurdenPct] = useState<number>(22);
    const [suppliesPerVisit, setSuppliesPerVisit] = useState<number>(18);
    const [overheadPct, setOverheadPct] = useState<number>(18);
    const [profitPct, setProfitPct] = useState<number>(25);
    const [laborVisits, setLaborVisits] = useState<number>(3);

    // Mode 3 — bid audit vs ISSA 612
    const [auditSqFt, setAuditSqFt] = useState<number>(5000);
    const [quotedPrice, setQuotedPrice] = useState<number>(480);
    const [totalHours, setTotalHours] = useState<number>(3.5);

    const [copied, setCopied] = useState<boolean>(false);
    const [activePreset, setActivePreset] = useState<string | null>(null);

    function applyIndustryPreset(presetKey: (typeof INDUSTRY_PRESETS)[number]["key"]) {
        const chosen = INDUSTRY_PRESETS.find((item) => item.key === presetKey);
        if (!chosen) return;
        setActivePreset(chosen.key);
        setMode("sqft");
        setRateBasis("monthly");
        setRegion("national");
        setCustomRate(false);
        setBuilding(chosen.building);
        setSqFt(chosen.sqFt);
        setAuditSqFt(chosen.sqFt);
        setVisitsPerWeek(chosen.visitsPerWeek);
        setRate(chosen.rate);
        setSupplyPct(chosen.supplyPct);
        setMarginPct(chosen.marginPct);
    }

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
            const m = p.get("mode");
            if (m === "sqft" || m === "labor" || m === "audit") setMode(m);
            const rb = p.get("basis");
            const validBasis: RateBasis = rb === "visit" ? "visit" : "monthly";
            if (rb === "monthly" || rb === "visit") setRateBasis(rb);
            const b = p.get("btype");
            const matchedBuilding = b ? BUILDINGS.find((x) => x.value === b) : undefined;
            if (matchedBuilding) {
                setBuilding(matchedBuilding.value);
                setRate(validBasis === "visit" ? matchedBuilding.defVisit : matchedBuilding.defMonthly);
            } else if (rb === "visit") {
                setRate(BUILDINGS[0].defVisit);
            }
            const r = p.get("region");
            if (r && REGIONS.some((x) => x.value === r)) setRegion(r);
            numParam("sqft", setSqFt);
            numParam("vpw", setVisitsPerWeek);
            numParam("sup", setSupplyPct);
            numParam("mar", setMarginPct);
            numParam("rate", setRate);
            if (p.get("custom") === "1") setCustomRate(true);
            numParam("crew", setCleaners);
            numParam("hpc", setHoursPerCleaner);
            numParam("wage", setWage);
            numParam("burden", setBurdenPct);
            numParam("supv", setSuppliesPerVisit);
            numParam("ovh", setOverheadPct);
            numParam("pm", setProfitPct);
            numParam("lvisits", setLaborVisits);
            numParam("asqft", setAuditSqFt);
            numParam("quote", setQuotedPrice);
            numParam("hours", setTotalHours);
        }, 0);
        return () => window.clearTimeout(id);
    }, []);

    // ---------- Mode 1 math ----------
    const preset = BUILDINGS.find((b) => b.value === building) ?? BUILDINGS[0];
    const regionMult = (REGIONS.find((r) => r.value === region) ?? REGIONS[1]).mult;
    const area = safe(sqFt);
    const visits = safe(visitsPerWeek);
    const defaultRate = rateBasis === "visit" ? preset.defVisit : preset.defMonthly;
    const baseRate = clamp(customRate ? rate : defaultRate, 0, 5);
    const effectiveRate = baseRate * regionMult;
    const supply = clamp(supplyPct, 0, 15);
    const margin = clamp(marginPct, 0, 80);
    // Revenue share left for crew labor and overhead after supplies and target gross margin.
    const laborOverheadShare = Math.max(0.05, 1 - (supply + margin) / 100);
    const monthlyVisits = visits * WEEKS_PER_MONTH;
    const roundedVisits = visits > 0 ? Math.min(7, Math.max(1, Math.round(visits))) : 0;
    const freqScale = roundedVisits > 0 ? (FREQ_SCALE[roundedVisits] ?? 1.0) : 0;

    let monthlyPrice = 0;
    let pricePerVisit = 0;
    if (area > 0 && visits > 0 && effectiveRate > 0) {
        if (rateBasis === "monthly") {
            monthlyPrice = area * effectiveRate * freqScale;
            pricePerVisit = monthlyVisits > 0 ? monthlyPrice / monthlyVisits : 0;
        } else {
            pricePerVisit = area * effectiveRate;
            monthlyPrice = pricePerVisit * monthlyVisits;
        }
    }
    const annualPrice = monthlyPrice * 12;
    const supplyCostMonth = monthlyPrice * (supply / 100);
    const grossProfitMonth = monthlyPrice * (margin / 100);
    const laborBudgetMonth = monthlyPrice * laborOverheadShare;
    const effPerSqFtVisit = area > 0 ? pricePerVisit / area : 0;
    const effPerSqFtMonth = area > 0 ? monthlyPrice / area : 0;

    // ---------- Mode 2 math ----------
    const crew = Math.max(1, safe(cleaners));
    const hpc = safe(hoursPerCleaner);
    const crewHours = crew * hpc;
    const wageSafe = safe(wage);
    const burden = clamp(burdenPct, 0, 100);
    const loadedHourly = wageSafe * (1 + burden / 100);
    const laborCostPerVisit = crewHours * loadedHourly;
    const directPerVisit = laborCostPerVisit + safe(suppliesPerVisit);
    const overhead = clamp(overheadPct, 0, 200);
    const breakEvenPrice = directPerVisit * (1 + overhead / 100);
    const profit = clamp(profitPct, 0, 80);
    const profitDivisor = Math.max(0.05, 1 - profit / 100);
    const recommendedQuote = breakEvenPrice > 0 ? breakEvenPrice / profitDivisor : 0;
    const billRate = crewHours > 0 ? recommendedQuote / crewHours : 0;
    const grossProfitVisit = recommendedQuote - breakEvenPrice;
    const laborVisitsSafe = safe(laborVisits);
    const monthlyQuote = recommendedQuote * laborVisitsSafe * WEEKS_PER_MONTH;

    // ---------- Mode 3 math ----------
    const auditArea = safe(auditSqFt);
    const quoteSafe = safe(quotedPrice);
    const hoursSafe = safe(totalHours);
    const productionRate = auditArea > 0 && hoursSafe > 0 ? auditArea / hoursSafe : 0;
    const auditPerSqFt = auditArea > 0 ? quoteSafe / auditArea : 0;
    const auditPerLaborHour = hoursSafe > 0 ? quoteSafe / hoursSafe : 0;
    const auditVerdict =
        productionRate <= 0
            ? "Enter area and labor hours"
            : productionRate < ISSA_LOW
              ? "Below Benchmark / Under-Paced"
              : productionRate <= ISSA_HIGH
                ? "In Line with ISSA 612"
                : "High Speed / Verify Scope";
    const auditAdvice =
        productionRate <= 0
            ? "Both facility area and total crew labor hours must be greater than zero before the production rate can be compared with the ISSA 612 band."
            : productionRate < ISSA_LOW
              ? `At ${Math.round(productionRate).toLocaleString("en-US")} sq ft per labor hour the crew is slower than the ${ISSA_LOW.toLocaleString("en-US")} floor. Either the scope is heavier than priced, the building has heavy fixture density, or the bid is under-priced for the hours it will really take.`
              : productionRate <= ISSA_HIGH
                ? `At ${Math.round(productionRate).toLocaleString("en-US")} sq ft per labor hour the bid sits inside the ${ISSA_LOW.toLocaleString("en-US")}–${ISSA_HIGH.toLocaleString("en-US")} office band. Hold the price and document the task list.`
                : `At ${Math.round(productionRate).toLocaleString("en-US")} sq ft per labor hour the crew is faster than the ${ISSA_HIGH.toLocaleString("en-US")} ceiling. Confirm the scope with the client before signing, or raise the price to match the quality the crew will actually deliver.`;

    function copyShareLink() {
        if (typeof window === "undefined") return;
        const p = new URLSearchParams({
            mode,
            btype: building,
            basis: rateBasis,
            region,
            sqft: String(area),
            vpw: String(visits),
            sup: String(supply),
            mar: String(margin),
            rate: String(baseRate),
            custom: customRate ? "1" : "0",
            crew: String(crew),
            hpc: String(hpc),
            wage: String(wageSafe),
            burden: String(burden),
            supv: String(safe(suppliesPerVisit)),
            ovh: String(overhead),
            pm: String(profit),
            lvisits: String(laborVisitsSafe),
            asqft: String(auditArea),
            quote: String(quoteSafe),
            hours: String(hoursSafe),
        });
        const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
        const done = () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(done).catch(() => {});
        }
    }

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                <button
                    type="button"
                    onClick={() => setMode("sqft")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "sqft"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Per-Sq-Ft &amp; Monthly Contract Quote
                </button>
                <button
                    type="button"
                    onClick={() => setMode("labor")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "labor"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. Crew Hours &amp; Burdened Labor Bid
                </button>
                <button
                    type="button"
                    onClick={() => setMode("audit")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "audit"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    3. Bid Audit vs. ISSA 612
                </button>
            </div>

            {/* 3 Industry Quick Presets (BL-319) */}
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 mr-1">
                    Industry Presets:
                </span>
                {INDUSTRY_PRESETS.map((item) => (
                    <button
                        key={item.key}
                        type="button"
                        data-ccp-preset={item.key}
                        onClick={() => applyIndustryPreset(item.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition cursor-pointer ${
                            activePreset === item.key
                                ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/20 text-white"
                                : "border-white/15 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10"
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {mode === "sqft" && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label htmlFor="ccpBuilding" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Building Type
                            </label>
                            <select
                                id="ccpBuilding"
                                value={building}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    setBuilding(v);
                                    const next = BUILDINGS.find((b) => b.value === v);
                                    if (next && !customRate) {
                                        setRate(rateBasis === "visit" ? next.defVisit : next.defMonthly);
                                    }
                                }}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                            >
                                {BUILDINGS.map((b) => (
                                    <option key={b.value} value={b.value} className="bg-slate-900 text-slate-100">
                                        {b.label} (${b.low.toFixed(2)}–${b.high.toFixed(2)}/sq ft/mo)
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="ccpBasis" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Rate Basis
                            </label>
                            <select
                                id="ccpBasis"
                                value={rateBasis}
                                onChange={(e) => {
                                    const v: RateBasis = e.target.value === "visit" ? "visit" : "monthly";
                                    setRateBasis(v);
                                    if (!customRate) {
                                        setRate(v === "visit" ? preset.defVisit : preset.defMonthly);
                                    }
                                }}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                            >
                                {RATE_BASES.map((rb) => (
                                    <option key={rb.value} value={rb.value} className="bg-slate-900 text-slate-100">
                                        {rb.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="ccpRegion" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Regional Cost Tier
                            </label>
                            <select
                                id="ccpRegion"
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
                        <div>
                            <label htmlFor="ccpRate" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                {rateBasis === "monthly" ? "Base Rate ($ / sq ft / mo)" : "Base Rate ($ / sq ft / visit)"}
                            </label>
                            <input
                                id="ccpRate"
                                type="number"
                                min={0}
                                max={5}
                                step={0.01}
                                value={baseRate}
                                onChange={(e) => {
                                    setCustomRate(true);
                                    setRate(clamp(Number(e.target.value), 0, 5));
                                }}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-lg font-bold"
                            />
                            <label className="mt-2 inline-flex items-center gap-2 text-[11px] font-mono text-slate-400">
                                <input
                                    type="checkbox"
                                    checked={customRate}
                                    onChange={(e) => setCustomRate(e.target.checked)}
                                    className="accent-[var(--neon-cyan)]"
                                />
                                Override preset rate (default ${defaultRate.toFixed(2)})
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="ccpSqft" label="Facility Area (sq ft)" value={sqFt} onChange={setSqFt} step={100} />
                        <Field id="ccpVisits" label="Visits per Week (1–7)" value={visitsPerWeek} onChange={setVisitsPerWeek} step={1} max={7} />
                        <Field id="ccpSupply" label="Supply Cost (% of revenue)" value={supplyPct} onChange={setSupplyPct} step={0.5} max={15} />
                        <Field id="ccpMargin" label="Target Gross Margin (%)" value={marginPct} onChange={setMarginPct} step={1} max={80} />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat
                            label="Per-Visit Price"
                            value={money(pricePerVisit)}
                            note={
                                rateBasis === "monthly"
                                    ? `${money(monthlyPrice)} / ${num(monthlyVisits)} visits`
                                    : `${area.toLocaleString("en-US")} sq ft x ${rate4(effectiveRate)}`
                            }
                            tone="white"
                        />
                        <Stat
                            label="Monthly Contract Price"
                            value={money(monthlyPrice)}
                            note={
                                rateBasis === "monthly"
                                    ? `${area.toLocaleString("en-US")} sq ft x ${rate4(effectiveRate)} x ${freqScale}x`
                                    : `${num(monthlyVisits)} visits / month`
                            }
                            tone="cyan"
                        />
                        <Stat
                            label="Annual Contract Value"
                            value={money(annualPrice)}
                            note="monthly x 12"
                            tone="pink"
                        />
                        <Stat
                            label="Gross Profit / Month"
                            value={money(grossProfitMonth)}
                            note={`${margin}% of ${money(monthlyPrice)}`}
                            tone="green"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Effective $ / sq ft (visit)</div>
                            <div className="font-mono text-lg font-bold text-white">{rate4(effPerSqFtVisit)}</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Effective $ / sq ft (month)</div>
                            <div className="font-mono text-lg font-bold text-white">{rate4(effPerSqFtMonth)}</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-pink)]">Supply Cost / Month</div>
                            <div className="font-mono text-lg font-bold text-white">{money(supplyCostMonth)}</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-pink)]">Labor &amp; Overhead Budget / Mo</div>
                            <div className="font-mono text-lg font-bold text-white">{money(laborBudgetMonth)}</div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[var(--neon-pink)]/30 bg-slate-950/70 p-4 space-y-2 text-xs text-slate-300">
                        <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">Rate Basis &amp; Margin Guard</div>
                        <p>
                            Monthly contract presets follow US janitorial market billing ($/sq ft/month at a 3x/week
                            baseline, scaled by {freqScale}x for {visits} visits/week); switch Rate Basis for one-time or
                            per-visit contracts. Supplies ({supply}%) and target gross margin ({margin}%) are clamped to
                            0–15% and 0–80%, leaving <span className="font-mono text-white">{num(laborOverheadShare * 100, 1)}%</span>{" "}
                            of revenue for crew labor and overhead. A zero area, visit count, or rate returns $0.00.
                        </p>
                    </div>
                </div>
            )}

            {mode === "labor" && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="ccpCrew" label="Cleaners per Visit" value={cleaners} onChange={setCleaners} step={1} max={20} min={1} />
                        <Field id="ccpHpc" label="Hours per Cleaner per Visit" value={hoursPerCleaner} onChange={setHoursPerCleaner} step={0.25} max={24} />
                        <Field id="ccpWage" label="Hourly Wage ($)" value={wage} onChange={setWage} step={0.5} />
                        <Field id="ccpBurden" label="Payroll Burden Rate (%)" value={burdenPct} onChange={setBurdenPct} step={1} max={100} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="ccpSupplies" label="Supplies & Equipment ($ / visit)" value={suppliesPerVisit} onChange={setSuppliesPerVisit} step={1} />
                        <Field id="ccpOverhead" label="Overhead (%)" value={overheadPct} onChange={setOverheadPct} step={1} max={200} />
                        <Field id="ccpProfit" label="Target Profit Margin (%)" value={profitPct} onChange={setProfitPct} step={1} max={80} />
                        <Field id="ccpLaborVisits" label="Visits per Week" value={laborVisits} onChange={setLaborVisits} step={1} max={7} />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat
                            label="Loaded Hourly Cost"
                            value={money(loadedHourly)}
                            note={`${money(wageSafe)} x (1 + ${burden}%)`}
                            tone="white"
                        />
                        <Stat
                            label="Per-Visit Labor + Supply Cost"
                            value={money(directPerVisit)}
                            note={`${num(crewHours)} crew hours + supplies`}
                            tone="cyan"
                        />
                        <Stat
                            label="Break-Even Price"
                            value={money(breakEvenPrice)}
                            note={`includes ${overhead}% overhead`}
                            tone="pink"
                        />
                        <Stat
                            label="Recommended Quote"
                            value={money(recommendedQuote)}
                            note={`${profit}% profit margin`}
                            tone="green"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Effective Hourly Bill Rate</div>
                            <div className="font-mono text-lg font-bold text-white">{money(billRate)}</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-pink)]">Gross Profit / Visit</div>
                            <div className="font-mono text-lg font-bold text-white">{money(grossProfitVisit)}</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-pink)]">Monthly Estimate</div>
                            <div className="font-mono text-lg font-bold text-white">{money(monthlyQuote)}</div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[var(--neon-pink)]/30 bg-slate-950/70 p-4 space-y-2 text-xs text-slate-300">
                        <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">Burden &amp; Margin Guard</div>
                        <p>
                            Loaded hourly cost is {money(wageSafe)} x (1 + {burden}%) ={" "}
                            <span className="font-mono text-white">{money(loadedHourly)}</span>. Break-even adds overhead on
                            top of direct cost, then the quote divides by{" "}
                            <span className="font-mono text-white">1 - {profit / 100}</span>. Profit margin is clamped to
                            0–80% so the divisor stays positive; with zero crew hours every per-hour figure returns
                            $0.00 rather than an infinite bill rate.
                        </p>
                    </div>
                </div>
            )}

            {mode === "audit" && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field id="ccpAuditSqft" label="Facility Area (sq ft)" value={auditSqFt} onChange={setAuditSqFt} step={100} />
                        <Field id="ccpQuote" label="Quoted Price per Visit ($)" value={quotedPrice} onChange={setQuotedPrice} step={5} />
                        <Field id="ccpHours" label="Total Crew Labor Hours per Visit" value={totalHours} onChange={setTotalHours} step={0.25} />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Stat
                            label="Actual Production Rate"
                            value={`${Math.round(productionRate).toLocaleString("en-US")} sq ft/hr`}
                            note={`ISSA 612 office band ${ISSA_LOW.toLocaleString("en-US")}–${ISSA_HIGH.toLocaleString("en-US")}`}
                            tone="cyan"
                        />
                        <Stat
                            label="Effective $ / sq ft"
                            value={rate4(auditPerSqFt)}
                            note={`${money(quoteSafe)} / ${auditArea.toLocaleString("en-US")} sq ft`}
                            tone="white"
                        />
                        <Stat
                            label="Effective $ / labor hr"
                            value={money(auditPerLaborHour)}
                            note={`${money(quoteSafe)} / ${num(hoursSafe)} hrs`}
                            tone="pink"
                        />
                    </div>

                    <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-2 text-xs">
                        <div className="font-mono uppercase tracking-wider text-[var(--neon-cyan)]">ISSA 612 Diagnosis</div>
                        <div className="font-mono text-base font-bold text-white">{auditVerdict}</div>
                        <p className="text-slate-300">{auditAdvice}</p>
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={copyShareLink}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--neon-cyan)] text-slate-950 font-mono text-xs font-bold hover:opacity-90 transition"
            >
                {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                {copied ? "Link Copied" : "Copy Shareable Quote Link"}
            </button>

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Planning estimate only, not a binding bid. Real janitorial pricing depends on floor material, soil level,
                security and access rules, and local minimum wage.
            </p>
        </div>
    );
}
