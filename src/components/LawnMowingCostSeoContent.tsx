/**
 * @INPUT: Next/Link, lawnMowingCostFaqs from @/lib/schemas/faqs/lawnMowingCost
 * @OUTPUT: LawnMowingCostSeoContent component for /calculator/lawn-mowing-cost
 * @POS: 割草报价深度指南：平方英尺 / 英亩换算、难度系数、附加项与频次折扣、承包商成本拆解与 8 条可见 FAQ
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { lawnMowingCostFaqs } from "@/lib/schemas/faqs/lawnMowingCost";

const DIFFICULTY_ROWS = [
    { factor: "Grass height", low: "Short: ×1.00", mid: "Medium: ×1.15", high: "Tall / overgrown: ×1.35" },
    { factor: "Slope", low: "Flat: ×1.00", mid: "Moderate: ×1.12", high: "Steep: ×1.30" },
    { factor: "Obstacles", low: "Open lawn: ×1.00", mid: "Some trees / beds: ×1.10", high: "Many obstacles: ×1.25" },
];

const FREQUENCY_ROWS = [
    { plan: "One-time cut", visits: "1", discount: "0%" },
    { plan: "Every two weeks (season)", visits: "15", discount: "5%" },
    { plan: "Weekly (season)", visits: "30", discount: "10%" },
];

export default function LawnMowingCostSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Quotes are modeled from the area, conditions and costs you enter; they do not
                include local sales tax, licensing, insurance or a site visit. Confirm the final price after walking the
                property.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Lawn Mowing Cost Per Square Foot and Per Acre: The Base Math
                </h2>
                <p>
                    Lawn mowing quotes start from area. One acre equals 43,560 square feet, so a quarter-acre suburban lot
                    is 10,890 sq ft and a half-acre lot is 21,780 sq ft. The calculator accepts either unit and converts
                    both ways, then reports price per 1,000 sq ft and price per acre so quotes stay comparable across lot
                    sizes.
                </p>
                <p>
                    Time is the bridge between area and price. A 21-inch walk-behind mower covers roughly 12,000 sq ft per
                    hour in normal conditions including turns and overlap; larger decks scale up. From that base rate the
                    calculator derives mowing minutes, adds trimming, blowing, bagging and drive time, and turns total job
                    hours into labor, fuel and equipment cost before applying your target margin.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Mow Minutes = Area (sq ft) ÷ Effective Rate × 60 · Effective Rate = 12,000 ÷ Difficulty Multiplier
                    </code>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Difficulty Multipliers: Grass Height, Slope and Obstacles
                </h2>
                <p>
                    Two quarter-acre lawns can differ by 40% in time once conditions are priced in. The multipliers compound:
                    tall grass on a steep, cluttered yard is 1.35 × 1.30 × 1.25 = 2.19× the base mow time. Quoting only by
                    square footage quietly loses money on every overgrown corner lot.
                </p>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs md:text-sm text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Factor</th>
                                <th className="p-3">Low</th>
                                <th className="p-3">Medium</th>
                                <th className="p-3">High</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {DIFFICULTY_ROWS.map((row) => (
                                <tr key={row.factor}>
                                    <td className="p-3 font-semibold text-white">{row.factor}</td>
                                    <td className="p-3 font-mono">{row.low}</td>
                                    <td className="p-3 font-mono">{row.mid}</td>
                                    <td className="p-3 font-mono">{row.high}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Add-Ons, Frequency Discounts and the Season Contract Table
                </h2>
                <p>
                    Trimming and edging adds about 10 minutes and $10, blowing hard surfaces 6 minutes and $5, and bagging
                    with haul-away 12 minutes and $12 (including disposal cost). Add-on minutes flow into labor, fuel and
                    equipment cost so the margin you see is real, not paper.
                </p>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs md:text-sm text-left tabular-nums">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Service plan</th>
                                <th className="p-3">Season visits</th>
                                <th className="p-3">Discount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {FREQUENCY_ROWS.map((row) => (
                                <tr key={row.plan}>
                                    <td className="p-3 font-semibold text-white">{row.plan}</td>
                                    <td className="p-3 font-mono">{row.visits}</td>
                                    <td className="p-3 font-mono">{row.discount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Recurring routes earn a discount because drive time and setup spread across the season. The calculator
                    also prints a four-tier discount table (one-time, 2–9 visits, 10–19 visits, 20+ visits) so you can
                    price a custom contract without rebuilding the math.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Contractor Cost Breakdown: Labor, Fuel, Equipment and Supplies
                </h2>
                <p>
                    A quote is only as good as the cost stack behind it. Labor is the largest line — job hours times crew
                    rate — followed by fuel on mowing hours, equipment depreciation on all job hours (blades, belts, engine
                    hours, trailer), consumables and bag disposal. The calculator solves for the price that hits your target
                    net margin after every discount, and shows low, mid and high quote bands.
                </p>
                <p>
                    If you also bid cleaning or exterior work on the same property, compare routes with the{" "}
                    <Link href="/calculator/commercial-cleaning-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Commercial Cleaning Pricing Calculator
                    </Link>{" "}
                    and the{" "}
                    <Link href="/calculator/house-cleaning-price" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        House Cleaning Price Calculator
                    </Link>
                    . For one-off repairs quoted alongside the mow, use the{" "}
                    <Link href="/calculator/handyman-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Handyman Pricing Calculator
                    </Link>
                    . Export the CSV to keep the full cost stack with the customer file.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {lawnMowingCostFaqs.map((faq) => (
                        <details key={faq.question} className="group rounded-xl bg-slate-900/60 border border-white/10 p-4">
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none">
                                {faq.question}
                            </summary>
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
