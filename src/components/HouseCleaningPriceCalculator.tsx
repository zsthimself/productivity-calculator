/**
 * [INPUT]: React useState/useEffect, lucide-react 图标
 * [OUTPUT]: HouseCleaningPriceCalculator 三模式计算器（常规与深度保洁估价 / 搬家退租保洁 / Airbnb 短租翻台费）
 * [POS]: src/components/HouseCleaningPriceCalculator.tsx 为 /calculator/house-cleaning-price 提供居家与退租与短租保洁报价
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
"use client";

import React, { useEffect, useState } from "react";
import { Calculator as CalcIcon, Link2, Check } from "lucide-react";

type Mode = "standard" | "moveout" | "airbnb";

const LINEN_COST_PER_SET = 12;
const RUSH_FEE = 35;

const TIERS = [
    { value: "standard", label: "Standard Maintenance", mult: 1.0 },
    { value: "deep", label: "Deep Clean (+45%)", mult: 1.45 },
    { value: "heavy", label: "First-Time Heavy (+70%)", mult: 1.7 },
];

const FREQUENCIES = [
    { value: "once", label: "One-Time (0%)", disc: 0 },
    { value: "monthly", label: "Monthly (5%)", disc: 0.05 },
    { value: "biweekly", label: "Bi-Weekly (10%)", disc: 0.1 },
    { value: "weekly", label: "Weekly (15%)", disc: 0.15 },
];

const REGIONS = [
    { value: "budget", label: "Budget / Rural (0.85x)", mult: 0.85 },
    { value: "national", label: "National Avg (1.00x)", mult: 1.0 },
    { value: "high", label: "High-Cost Metro (1.25x)", mult: 1.25 },
];

const PROPERTY_STATES = [
    { value: "vacant", label: "Vacant Empty Home (1.0x)", mult: 1.0 },
    { value: "furnished", label: "Furnished / Occupied (+20%)", mult: 1.2 },
];

const STANDARD_ADDONS = [
    { key: "oven", label: "Inside Oven", price: 35 },
    { key: "fridge", label: "Inside Fridge", price: 35 },
    { key: "windows", label: "Interior Windows", price: 45 },
    { key: "pet", label: "Pet Hair Removal", price: 40 },
    { key: "laundry", label: "Laundry Fold", price: 25 },
];

const MOVEOUT_ADDONS = [
    { key: "cabinets", label: "Inside Cabinets & Drawers", price: 60 },
    { key: "baseboards", label: "Baseboards & Doors", price: 40 },
    { key: "appliances", label: "Full Appliances Inside", price: 65 },
    { key: "blinds", label: "Blinds & Tracks", price: 45 },
    { key: "carpet", label: "Carpet Pre-Treat", price: 55 },
];

const BASE_HOURLY = 40;
const SQFT_PER_HOUR_STANDARD = 700;
const SQFT_PER_HOUR_MOVEOUT = 350;

function money(n: number): string {
    const sign = n < 0 ? "-" : "";
    return `${sign}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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

interface AddonListProps {
    items: { key: string; label: string; price: number }[];
    selected: Record<string, boolean>;
    onToggle: (key: string) => void;
    idPrefix: string;
}

function AddonList({ items, selected, onToggle, idPrefix }: AddonListProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
            {items.map((item) => (
                <label
                    key={item.key}
                    htmlFor={`${idPrefix}-${item.key}`}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2.5 text-slate-200 cursor-pointer"
                >
                    <input
                        id={`${idPrefix}-${item.key}`}
                        type="checkbox"
                        checked={Boolean(selected[item.key])}
                        onChange={() => onToggle(item.key)}
                        className="accent-[var(--neon-cyan)]"
                    />
                    <span>
                        {item.label} <span className="font-mono text-[var(--neon-cyan)]">+${item.price}</span>
                    </span>
                </label>
            ))}
        </div>
    );
}

export default function HouseCleaningPriceCalculator() {
    const [mode, setMode] = useState<Mode>("standard");

    // Mode 1 — standard & deep
    const [homeSqFt, setHomeSqFt] = useState<number>(2000);
    const [bedrooms, setBedrooms] = useState<number>(3);
    const [bathrooms, setBathrooms] = useState<number>(2);
    const [tier, setTier] = useState<string>("standard");
    const [frequency, setFrequency] = useState<string>("biweekly");
    const [region, setRegion] = useState<string>("national");
    const [stdAddons, setStdAddons] = useState<Record<string, boolean>>({});

    // Mode 2 — move in / move out
    const [moSqFt, setMoSqFt] = useState<number>(2000);
    const [propertyState, setPropertyState] = useState<string>("vacant");
    const [moCleaners, setMoCleaners] = useState<number>(2);
    const [moHourly, setMoHourly] = useState<number>(45);
    const [moAddons, setMoAddons] = useState<Record<string, boolean>>({});

    // Mode 3 — Airbnb turnover
    const [abBedrooms, setAbBedrooms] = useState<number>(2);
    const [abBathrooms, setAbBathrooms] = useState<number>(2);
    const [linenSets, setLinenSets] = useState<number>(2);
    const [restock, setRestock] = useState<number>(15);
    const [rush, setRush] = useState<boolean>(false);
    const [cleanerPayout, setCleanerPayout] = useState<number>(75);
    const [guestFee, setGuestFee] = useState<number>(125);
    const [turnovers, setTurnovers] = useState<number>(8);

    const [copied, setCopied] = useState<boolean>(false);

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
            if (m === "standard" || m === "moveout" || m === "airbnb") setMode(m);
            const t = p.get("tier");
            if (t && TIERS.some((x) => x.value === t)) setTier(t);
            const f = p.get("freq");
            if (f && FREQUENCIES.some((x) => x.value === f)) setFrequency(f);
            const r = p.get("region");
            if (r && REGIONS.some((x) => x.value === r)) setRegion(r);
            const ps = p.get("pstate");
            if (ps && PROPERTY_STATES.some((x) => x.value === ps)) setPropertyState(ps);
            numParam("sqft", setHomeSqFt);
            numParam("beds", setBedrooms);
            numParam("baths", setBathrooms);
            numParam("mosqft", setMoSqFt);
            numParam("moclean", setMoCleaners);
            numParam("mohr", setMoHourly);
            numParam("abbeds", setAbBedrooms);
            numParam("abbaths", setAbBathrooms);
            numParam("linen", setLinenSets);
            numParam("restock", setRestock);
            numParam("payout", setCleanerPayout);
            numParam("gfee", setGuestFee);
            numParam("turns", setTurnovers);
            if (p.get("rush") === "1") setRush(true);
            const addonParam = (key: string, setter: (v: Record<string, boolean>) => void, items: { key: string }[]) => {
                const raw = p.get(key);
                if (!raw) return;
                const on = raw.split(",").filter((k) => items.some((i) => i.key === k));
                const next: Record<string, boolean> = {};
                on.forEach((k) => {
                    next[k] = true;
                });
                setter(next);
            };
            addonParam("addons", setStdAddons, STANDARD_ADDONS);
            addonParam("moaddons", setMoAddons, MOVEOUT_ADDONS);
        }, 0);
        return () => window.clearTimeout(id);
    }, []);

    function toggleAddon(key: string, setter: (v: Record<string, boolean>) => void, current: Record<string, boolean>) {
        const next = { ...current };
        if (next[key]) delete next[key];
        else next[key] = true;
        setter(next);
    }

    // ---------- Mode 1 math ----------
    const area = safe(homeSqFt);
    const beds = safe(bedrooms);
    const baths = safe(bathrooms);
    const tierMult = (TIERS.find((t) => t.value === tier) ?? TIERS[0]).mult;
    const disc = (FREQUENCIES.find((f) => f.value === frequency) ?? FREQUENCIES[0]).disc;
    const regionMult = (REGIONS.find((r) => r.value === region) ?? REGIONS[1]).mult;

    const rawBase = area / SQFT_PER_HOUR_STANDARD + beds * 0.3 + baths * 0.45;
    const baseHours = rawBase > 0 ? Math.max(1, rawBase) : 0;
    const crewHours = baseHours * tierMult;
    const basePrice = crewHours * BASE_HOURLY * regionMult;
    const recurringSavings = basePrice * disc;
    const addonTotal = STANDARD_ADDONS.reduce((sum, a) => sum + (stdAddons[a.key] ? a.price : 0), 0);
    const stdMid = basePrice - recurringSavings + addonTotal;
    const stdLow = stdMid * 0.9;
    const stdHigh = stdMid * 1.15;
    const stdPerSqFt = area > 0 ? stdMid / area : 0;
    const stdPerHour = crewHours > 0 ? stdMid / crewHours : 0;

    // ---------- Mode 2 math ----------
    const moArea = safe(moSqFt);
    const stateMult = (PROPERTY_STATES.find((s) => s.value === propertyState) ?? PROPERTY_STATES[0]).mult;
    const cleaners = Math.max(1, safe(moCleaners));
    const hourly = safe(moHourly);
    const moBaseHours = moArea > 0 ? Math.max(2, moArea / SQFT_PER_HOUR_MOVEOUT) * stateMult : 0;
    const moAddonTotal = MOVEOUT_ADDONS.reduce((sum, a) => sum + (moAddons[a.key] ? a.price : 0), 0);
    const moAddonHours = MOVEOUT_ADDONS.filter((a) => moAddons[a.key]).length * 0.5;
    const moTotalHours = moBaseHours + moAddonHours;
    const moLaborCost = moTotalHours * hourly;
    const moMid = moLaborCost + moAddonTotal;
    const moLow = moMid * 0.9;
    const moHigh = moMid * 1.15;
    const moWallClock = moTotalHours / cleaners;
    const standardReference = moArea > 0 ? Math.max(2, moArea / SQFT_PER_HOUR_STANDARD) * BASE_HOURLY : 0;
    const moDelta = moMid - standardReference;

    // ---------- Mode 3 math ----------
    const abBeds = clamp(abBedrooms, 0, 12);
    const abBaths = clamp(abBathrooms, 0, 12);
    const sets = safe(linenSets);
    const restockCost = safe(restock);
    const payout = safe(cleanerPayout);
    const fee = safe(guestFee);
    const turns = safe(turnovers);

    const turnoverHours = 1 + abBeds * 0.45 + abBaths * 0.4;
    const linenCost = sets * LINEN_COST_PER_SET;
    const rushCost = rush ? RUSH_FEE : 0;
    const turnoverCost = payout + linenCost + restockCost + rushCost;
    const netPerStay = fee - turnoverCost;
    const monthlySpend = turnoverCost * turns;
    const monthlyNet = netPerStay * turns;

    function copyShareLink() {
        if (typeof window === "undefined") return;
        const p = new URLSearchParams({
            mode,
            sqft: String(area),
            beds: String(beds),
            baths: String(baths),
            tier,
            freq: frequency,
            region,
            mosqft: String(moArea),
            pstate: propertyState,
            moclean: String(cleaners),
            mohr: String(hourly),
            abbeds: String(abBeds),
            abbaths: String(abBaths),
            linen: String(sets),
            restock: String(restockCost),
            payout: String(payout),
            gfee: String(fee),
            turns: String(turns),
            rush: rush ? "1" : "0",
        });
        const stdKeys = Object.keys(stdAddons).filter((k) => stdAddons[k]);
        if (stdKeys.length > 0) p.set("addons", stdKeys.join(","));
        const moKeys = Object.keys(moAddons).filter((k) => moAddons[k]);
        if (moKeys.length > 0) p.set("moaddons", moKeys.join(","));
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
                    onClick={() => setMode("standard")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "standard"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    1. Standard &amp; Deep House Cleaning
                </button>
                <button
                    type="button"
                    onClick={() => setMode("moveout")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "moveout"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    2. Move-In / Move-Out Cleaning
                </button>
                <button
                    type="button"
                    onClick={() => setMode("airbnb")}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition ${
                        mode === "airbnb"
                            ? "bg-[var(--neon-cyan)] text-slate-950 shadow-lg"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                    3. Airbnb &amp; Short-Term Rental Turnover
                </button>
            </div>

            {mode === "standard" && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <Field id="hcpSqft" label="Home Area (sq ft)" value={homeSqFt} onChange={setHomeSqFt} step={100} />
                        <Field id="hcpBeds" label="Bedrooms (0–8)" value={bedrooms} onChange={setBedrooms} step={1} max={8} />
                        <Field id="hcpBaths" label="Bathrooms (1–6)" value={bathrooms} onChange={setBathrooms} step={0.5} max={6} min={1} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="hcpTier" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Cleaning Tier
                            </label>
                            <select
                                id="hcpTier"
                                value={tier}
                                onChange={(e) => setTier(e.target.value)}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                            >
                                {TIERS.map((t) => (
                                    <option key={t.value} value={t.value} className="bg-slate-900 text-slate-100">
                                        {t.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="hcpFreq" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Frequency Discount
                            </label>
                            <select
                                id="hcpFreq"
                                value={frequency}
                                onChange={(e) => setFrequency(e.target.value)}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                            >
                                {FREQUENCIES.map((f) => (
                                    <option key={f.value} value={f.value} className="bg-slate-900 text-slate-100">
                                        {f.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="hcpRegion" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Regional Rate Tier
                            </label>
                            <select
                                id="hcpRegion"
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

                    <div>
                        <div className="text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">Optional Add-Ons</div>
                        <AddonList
                            items={STANDARD_ADDONS}
                            selected={stdAddons}
                            onToggle={(k) => toggleAddon(k, setStdAddons, stdAddons)}
                            idPrefix="hcpStd"
                        />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat
                            label="Low Quote (-10%)"
                            value={money(stdLow)}
                            note="competitive floor"
                            tone="white"
                        />
                        <Stat
                            label="Mid Quote"
                            value={money(stdMid)}
                            note={`${num(crewHours)} crew hours`}
                            tone="cyan"
                        />
                        <Stat
                            label="High Quote (+15%)"
                            value={money(stdHigh)}
                            note="heavy soil / detail work"
                            tone="pink"
                        />
                        <Stat
                            label="Recurring Savings"
                            value={money(recurringSavings)}
                            note={`${Math.round(disc * 100)}% frequency discount`}
                            tone="green"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Estimated Crew Hours</div>
                            <div className="font-mono text-lg font-bold text-white">{num(crewHours)} hrs</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Effective $ / sq ft</div>
                            <div className="font-mono text-lg font-bold text-white">
                                ${stdPerSqFt.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}
                            </div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-pink)]">Effective $ / hr</div>
                            <div className="font-mono text-lg font-bold text-white">{money(stdPerHour)}</div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[var(--neon-pink)]/30 bg-slate-950/70 p-4 space-y-2 text-xs text-slate-300">
                        <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">Add-Ons &amp; Boundary Guard</div>
                        <p>
                            Base price is {num(crewHours)} crew hours x ${BASE_HOURLY} x {regionMult} region multiplier ={" "}
                            <span className="font-mono text-white">{money(basePrice)}</span>, minus{" "}
                            <span className="font-mono text-white">{money(recurringSavings)}</span> of recurring discount,
                            plus <span className="font-mono text-white">{money(addonTotal)}</span> of add-ons. A zero or
                            negative area, bedroom count, or bathroom count never divides by zero: every per-square-foot and
                            per-hour figure returns $0.00 instead of a broken number.
                        </p>
                    </div>
                </div>
            )}

            {mode === "moveout" && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="hcpMoSqft" label="Home Area (sq ft)" value={moSqFt} onChange={setMoSqFt} step={100} />
                        <div>
                            <label htmlFor="hcpPstate" className="block text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">
                                Property State
                            </label>
                            <select
                                id="hcpPstate"
                                value={propertyState}
                                onChange={(e) => setPropertyState(e.target.value)}
                                className="input-neon w-full px-3 py-3 rounded-xl text-white font-mono text-sm font-bold"
                            >
                                {PROPERTY_STATES.map((s) => (
                                    <option key={s.value} value={s.value} className="bg-slate-900 text-slate-100">
                                        {s.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <Field id="hcpMoClean" label="Cleaners (1–4)" value={moCleaners} onChange={setMoCleaners} step={1} max={4} min={1} />
                        <Field id="hcpMoHr" label="Hourly Rate per Cleaner ($)" value={moHourly} onChange={setMoHourly} step={1} />
                    </div>

                    <div>
                        <div className="text-xs uppercase font-mono tracking-wider text-slate-300 mb-2">Move-Out Deep Items</div>
                        <AddonList
                            items={MOVEOUT_ADDONS}
                            selected={moAddons}
                            onToggle={(k) => toggleAddon(k, setMoAddons, moAddons)}
                            idPrefix="hcpMo"
                        />
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat label="Move-Out Low" value={money(moLow)} note="-10% of mid" tone="white" />
                        <Stat label="Move-Out Mid" value={money(moMid)} note={`${num(moTotalHours)} total labor hours`} tone="cyan" />
                        <Stat label="Move-Out High" value={money(moHigh)} note="+15% of mid" tone="pink" />
                        <Stat
                            label="vs. Standard Clean"
                            value={`${moDelta >= 0 ? "+" : "-"}${money(Math.abs(moDelta))}`}
                            note={`standard reference ${money(standardReference)}`}
                            tone="green"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Total Labor Hours</div>
                            <div className="font-mono text-lg font-bold text-white">{num(moTotalHours)} hrs</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Elapsed Wall-Clock</div>
                            <div className="font-mono text-lg font-bold text-white">{num(moWallClock)} hrs</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-pink)]">Labor Cost</div>
                            <div className="font-mono text-lg font-bold text-white">{money(moLaborCost)}</div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[var(--neon-pink)]/30 bg-slate-950/70 p-4 space-y-2 text-xs text-slate-300">
                        <div className="font-mono uppercase tracking-wider text-[var(--neon-pink)]">Crew &amp; Clock Guard</div>
                        <p>
                            Cleaner count is clamped to at least 1, so wall-clock hours are always total labor hours divided
                            by a positive crew size. Adding a second cleaner cuts elapsed time to {num(moWallClock)} hours but
                            leaves total labor cost at <span className="font-mono text-white">{money(moLaborCost)}</span>,
                            because the hours are spread across the crew rather than removed.
                        </p>
                    </div>
                </div>
            )}

            {mode === "airbnb" && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="hcpAbBeds" label="Bedrooms (1–6)" value={abBedrooms} onChange={setAbBedrooms} step={1} max={6} min={1} />
                        <Field id="hcpAbBaths" label="Bathrooms (1–5)" value={abBathrooms} onChange={setAbBathrooms} step={1} max={5} min={1} />
                        <Field id="hcpLinen" label="Beds / Linen Sets (1–8)" value={linenSets} onChange={setLinenSets} step={1} max={8} min={1} />
                        <Field id="hcpRestock" label="Restock Consumables ($ / stay)" value={restock} onChange={setRestock} step={1} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Field id="hcpPayout" label="Cleaner Payout ($ / turnover)" value={cleanerPayout} onChange={setCleanerPayout} step={5} />
                        <Field id="hcpGfee" label="Guest Cleaning Fee Charged ($)" value={guestFee} onChange={setGuestFee} step={5} />
                        <Field id="hcpTurns" label="Turnovers per Month (0–20)" value={turnovers} onChange={setTurnovers} step={1} max={20} />
                        <div className="flex items-end">
                            <label
                                htmlFor="hcpRush"
                                className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-3 text-xs text-slate-200 cursor-pointer w-full"
                            >
                                <input
                                    id="hcpRush"
                                    type="checkbox"
                                    checked={rush}
                                    onChange={(e) => setRush(e.target.checked)}
                                    className="accent-[var(--neon-cyan)]"
                                />
                                Same-Day Turnaround Rush (+${RUSH_FEE})
                            </label>
                        </div>
                    </div>

                    <div className="result-glow rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-950/85 p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat
                            label="Turnover Operating Cost"
                            value={money(turnoverCost)}
                            note="labor + linen + restock + rush"
                            tone="white"
                        />
                        <Stat
                            label="Host Net Margin / Stay"
                            value={money(netPerStay)}
                            note={netPerStay < 0 ? "Subsidized by Nightly Rate" : "fee minus cost"}
                            tone={netPerStay < 0 ? "pink" : "green"}
                        />
                        <Stat
                            label="Monthly Turnover Spend"
                            value={money(monthlySpend)}
                            note={`${turns} turnovers / month`}
                            tone="cyan"
                        />
                        <Stat
                            label="Monthly Net Margin"
                            value={money(monthlyNet)}
                            note={monthlyNet < 0 ? "Subsidized by Nightly Rate" : "fee minus cost"}
                            tone={monthlyNet < 0 ? "pink" : "green"}
                        />
                    </div>

                    {netPerStay < 0 && (
                        <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                            The cleaning fee charged to the guest does not cover the turnover cost. The shortfall of{" "}
                            {money(Math.abs(netPerStay))} per stay is subsidized by the nightly rate, which is a normal
                            choice for hosts who want a lower visible fee — just make sure the nightly rate actually
                            carries it.
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Estimated Turnover Hours</div>
                            <div className="font-mono text-lg font-bold text-white">{num(turnoverHours)} hrs</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-cyan)]">Linen Laundry Cost</div>
                            <div className="font-mono text-lg font-bold text-white">{money(linenCost)}</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-1">
                            <div className="font-mono uppercase text-[var(--neon-pink)]">Rush Premium</div>
                            <div className="font-mono text-lg font-bold text-white">{money(rushCost)}</div>
                        </div>
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={copyShareLink}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--neon-cyan)] text-slate-950 font-mono text-xs font-bold hover:opacity-90 transition"
            >
                {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                {copied ? "Link Copied" : "Copy Shareable Estimate Link"}
            </button>

            <p className="text-xs text-slate-500 flex items-center gap-2">
                <CalcIcon className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                Planning estimate only, not a binding quote. Real residential pricing depends on local labor cost, vacant
                versus furnished condition, pet hair, and how long it has been since the last deep clean.
            </p>
        </div>
    );
}
