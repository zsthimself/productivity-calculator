/**
 * [INPUT]: Next/Link, pressureWashingPricingFaqs from @/lib/schemas/faqs/pressureWashingPricing
 * [OUTPUT]: PressureWashingPricingSeoContent component for /calculator/pressure-washing-pricing
 * [POS]: 高压清洗报价深度攻略：四类表面每平方英尺单价、最低上门费与楼层加价、地区均价、6 条 FAQ 与内链闭环
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { pressureWashingPricingFaqs } from "@/lib/schemas/faqs/pressureWashingPricing";

const SURFACE_ROWS = [
    {
        surface: "Driveway / Concrete",
        range: "$0.20 – $0.40 / sq ft",
        typical: "$0.28",
        method: "Surface cleaner, 3,000–4,000 PSI",
        note: "Flat, open, and fast. Oil stains and rust add a degreaser pass.",
    },
    {
        surface: "House Siding (Soft Wash)",
        range: "$0.30 – $0.60 / sq ft",
        typical: "$0.42",
        method: "Soft wash under 500 PSI + biocide",
        note: "Vinyl, stucco, and brick need low pressure and chemical dwell time.",
    },
    {
        surface: "Wood / Composite Deck & Fence",
        range: "$0.35 – $0.70 / sq ft",
        typical: "$0.50",
        method: "Low pressure, wood-safe nozzle",
        note: "Furring risk; slower pace and careful board-by-board technique.",
    },
    {
        surface: "Roof Soft Wash",
        range: "$0.35 – $0.75 / sq ft",
        typical: "$0.52",
        method: "Soft wash only, never a surface cleaner",
        note: "Steep pitch, harness time, and chemical cost drive the premium.",
    },
];

const REGION_ROWS = [
    { tier: "Low-cost metro (0.88x)", driveway: "$0.18 – $0.35", siding: "$0.26 – $0.53", note: "Lower wage floors and less travel time between jobs." },
    { tier: "US average (1.00x)", driveway: "$0.20 – $0.40", siding: "$0.30 – $0.60", note: "The national baseline used by most published rate tables." },
    { tier: "High-cost metro (1.25x)", driveway: "$0.25 – $0.50", siding: "$0.38 – $0.75", note: "Higher wages, parking costs, and stricter water-runoff rules." },
];

const STEP_ROWS = [
    { step: "1. Base surface rate", formula: "Area x $/sq ft for the surface", note: "Driveway $0.28, siding $0.42, deck $0.50, roof $0.52 as targets." },
    { step: "2. Soil multiplier", formula: "x 1.00 / 1.20 / 1.45", note: "Light dust, moderate mildew, heavy algae or oil." },
    { step: "3. Access multiplier", formula: "x 1.00 / 1.18 / 1.35", note: "One story, two stories, three stories or higher." },
    { step: "4. Regional tier", formula: "x 0.88 / 1.00 / 1.25", note: "Low-cost metro, US average, high-cost metro." },
    { step: "5. Add-ons", formula: "+ $0.05 biocide, + $0.18 sealer per sq ft", note: "Optional chemical treatment and protective sealing." },
    { step: "6. Minimum floor", formula: "Quote = max(computed, minimum charge)", note: "Typical minimum service charge is $150 to $200." },
];

export default function PressureWashingPricingSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Estimates below are planning figures only. A real pressure washing quote depends on surface condition,
                water access, travel distance, runoff rules, and the local labor market.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Pressure Washing Pricing Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">pressure washing pricing calculator</strong> has to turn a square
                    footage number into a quote that survives the drive to the job. Most operators lose money on small
                    jobs because they price the square footage and forget the truck roll, and on large jobs because they
                    forget that a second story or a heavy algae bloom slows production by a third. This tool prices all
                    four of the variables that actually decide the number.
                </p>
                <p>
                    The calculator starts with a surface type — driveway and concrete, house siding soft wash, wood or
                    composite deck and fence, or roof soft wash — because the same 600 square feet carries four very
                    different prices. It then multiplies by soil level, story access, and a regional cost tier, adds
                    optional chemical treatment and sealing, and applies your minimum service charge.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Quote = Area x Surface Rate x Soil x Access x Region + Add-Ons
                    </p>
                    <p className="text-xs text-slate-400">
                        The final quote is floored at your minimum service charge. Estimated time = area divided by the
                        surface production rate, slowed by soil and story access.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/pressure-washing-pricing-formula.svg"
                        alt="Pressure washing pricing calculator diagram showing area times surface rate times soil, story and region multipliers, plus add-ons and the minimum service charge floor"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Pressure Washing Cost per Square Foot by Surface Type
                </h2>
                <p>
                    The biggest mistake in a pressure washing bid is treating every square foot the same. Concrete is
                    forgiving: a surface cleaner covers 350 square feet an hour and the only real variables are oil
                    stains and rust. Siding is the opposite: the pressure has to stay low, the chemical has to dwell, and
                    the operator has to work around windows, trim, and landscaping, so production drops to roughly 250
                    square feet an hour and the rate per square foot rises accordingly.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Surface</th>
                                <th className="px-4 py-3">Typical Range</th>
                                <th className="px-4 py-3">Target</th>
                                <th className="px-4 py-3">Method</th>
                                <th className="px-4 py-3">Why It Prices There</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {SURFACE_ROWS.map((r) => (
                                <tr key={r.surface} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.surface}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.range}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.typical}</td>
                                    <td className="px-4 py-3 text-slate-300">{r.method}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Roof soft washing sits at the top of the range for three reasons that have nothing to do with
                    difficulty of the wash itself: the pitch requires harness and ladder time, the chemical volume is
                    higher, and the consequence of doing it wrong — stripped granules and a voided shingle warranty — is
                    severe enough that a reputable operator refuses to discount it. If a competitor quotes a roof at
                    driveway rates, they are almost certainly using high pressure.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Minimum Service Charges and the Two-Story Premium
                </h2>
                <p>
                    Every pressure washing business has a floor below which a job is not worth taking. The truck has to
                    be loaded, the water source has to be located, the hoses have to be run, and the crew has to be paid
                    for the round trip. Most operators set that minimum between $150 and $200, and the calculator applies
                    it automatically: a 300 square foot patio at $0.28 per square foot computes to $84.00, so the $175.00
                    minimum becomes the quote and the tool tells you the minimum was triggered.
                </p>
                <p>
                    The second-story premium works the same way. A two-story home adds roughly 18% to the surface price
                    and a three-story or taller home about 35%, driven by ladder and lift setup, hose management, and
                    safety time. A 2,000 square foot one-story soft wash priced at $840.00 becomes $991.20 on a
                    two-story home of the same size.
                </p>
                <p>
                    Soil level is the multiplier operators most often under-price. Light dust and pollen carry no
                    premium. Visible mildew adds about 20% because it needs a second chemical pass and a longer dwell
                    time. Heavy algae, oil stains, or years of neglect add roughly 45% because production rates collapse
                    and the crew may need a second visit. Quoting a heavy-growth house at the light rate is the fastest
                    way to turn a profitable day into a break-even one.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Regional Price Differences and Chemical Add-Ons
                </h2>
                <p>
                    Regional tiers move the price almost as much as the surface type. The same driveway cleans for about
                    12% less in a low-cost metro and 25% more in a high-cost metro, driven by wage floors, parking and
                    fuel costs, and local runoff rules that may require reclaiming wash water. That is why the
                    calculator applies the tier as a multiplier on the base rate rather than as a separate line item —
                    it keeps the surface, the soil, the access, and the region visible in one formula.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Regional Tier</th>
                                <th className="px-4 py-3">Driveway / Concrete</th>
                                <th className="px-4 py-3">Siding Soft Wash</th>
                                <th className="px-4 py-3">Driver</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {REGION_ROWS.map((r) => (
                                <tr key={r.tier} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.tier}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.driveway}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.siding}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Two add-ons carry most of the margin. A biocide treatment adds roughly $0.05 per square foot and
                    keeps algae from returning for 12 to 24 months. Sealing a clean driveway or deck adds about $0.18
                    per square foot and is where operators make their best money.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Worked Examples: Driveway and Two-Story Soft Wash
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Example 1: 600 sq ft Concrete Driveway, Moderate Soil
                        </div>
                        <p className="text-xs md:text-sm">
                            Base rate $0.28 per square foot, moderate soil 1.20x, one story 1.00x, US average 1.00x,
                            biocide add-on at $0.05 per square foot. Surface price is 600 x $0.28 x 1.20 = $201.60,
                            plus $30.00 of chemical, for a target quote of $231.60 at $0.39 per square foot. At 350
                            square feet per hour slowed by the soil factor, the job takes about 2.06 hours and yields an
                            effective rate near $112 per hour — comfortably above a $175 minimum service charge.
                        </p>
                    </div>
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Example 2: 2,000 sq ft Two-Story Siding Soft Wash
                        </div>
                        <p className="text-xs md:text-sm">
                            Base rate $0.42 per square foot, moderate soil 1.20x, two stories 1.18x, high-cost metro
                            1.25x, no add-ons. Effective rate is $0.42 x 1.20 x 1.18 x 1.25 = $0.743 per square foot,
                            giving a target of $1,486.80 for a full two-story soft wash. Production at 250 square feet
                            per hour slowed by soil and access puts the job near 11.3 hours, which is why two-story
                            soft washes are usually quoted as a two-person half-day rather than a single-operator job.
                        </p>
                    </div>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    The Six-Step Quote Formula
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    {STEP_ROWS.map((r) => (
                        <div key={r.step} className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                            <div className="text-[var(--neon-cyan)] font-bold">{r.step}</div>
                            <div className="text-white break-words">{r.formula}</div>
                            <div className="text-[var(--text-muted)] font-body">{r.note}</div>
                        </div>
                    ))}
                </div>
                <p>
                    Area is clamped at zero and the minimum service charge is applied after every multiplier, so a tiny
                    job can never price below the cost of the truck roll.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {pressureWashingPricingFaqs.map((faq) => (
                        <details key={faq.question} className="group rounded-xl bg-slate-900/60 border border-white/10 p-4">
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none">
                                {faq.question}
                            </summary>
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">
                    Related Cleaning and Construction Calculators
                </h2>
                <p>
                    Exterior washing is usually quoted alongside recurring interior work. For commercial accounts, use
                    the{" "}
                    <Link href="/calculator/commercial-cleaning-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Commercial Cleaning Pricing Calculator
                    </Link>{" "}
                    to build per-square-foot janitorial bids. For residential interiors and short-term rental turnovers,
                    the{" "}
                    <Link href="/calculator/house-cleaning-price" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        House Cleaning Price Calculator
                    </Link>{" "}
                    prices standard, deep, and move-out cleans. When the exterior work is part of a larger build or
                    remodel, the{" "}
                    <Link href="/calculator/construction" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Construction Productivity Calculator
                    </Link>{" "}
                    helps you convert crew hours into a defensible schedule.
                </p>
            </div>
        </section>
    );
}
