/**
 * @INPUT: Next/Link, lawnMowingCostFaqs from @/lib/schemas/faqs/lawnMowingCost
 * @OUTPUT: LawnMowingCostSeoContent component for /calculator/lawn-mowing-cost
 * @POS: 割草报价深度指南：面积转分钟方程、3 组实测报价案例（常规/陡坡荒草/0 面积与 1 英亩边界）、难度复合系数、季节合同折扣与 8 条可见 FAQ 1:1
 * @PROTOCOL: 变更时更新此头部，并确保与 src/lib/schemas/faqs/lawnMowingCost.ts 保持 1:1 一致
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

const WORKED_QUOTES = [
    {
        caseName: "Routine: 0.25-acre weekly vs single",
        spec: "10,890 sq ft · short / flat / open · trim + blow · $25/hr · 15m drive · 35% target",
        diffTime: "×1.000 · 1.42 h (54.5m mow)",
        cost: "$46.87",
        quote: "$78.40 weekly ($87.11 single)",
        margin: "40.2% ($31.53) · $7.20/1k sq ft",
        season: "$2,352.00 rev / $945.90 profit",
    },
    {
        caseName: "Tricky: 0.5-acre overgrown steep yard",
        spec: "21,780 sq ft · tall / steep / many · trim + blow + bag · $35/hr · 25m drive",
        diffTime: "×2.1938 · 4.86 h (238.9m mow)",
        cost: "$226.17",
        quote: "$374.95 ($337.46–$431.19)",
        margin: "39.7% ($148.78) · $17.22/1k sq ft",
        season: "Single cut ($749.90/acre)",
    },
    {
        caseName: "Boundary: 0 sq ft trip-only floor",
        spec: "0 sq ft · no add-ons · $25/hr · 15m drive · 35% target margin",
        diffTime: "×1.000 · 0.25 h (0.0m mow)",
        cost: "$9.75 ($0.00 fuel)",
        quote: "$15.00 ($13.50–$17.25)",
        margin: "35.0% ($5.25)",
        season: "Add a min. service-call fee",
    },
    {
        caseName: "Boundary: 1-acre biweekly route",
        spec: "43,560 sq ft · medium / moderate / some · all add-ons · $30/hr · 40% target",
        diffTime: "×1.4168 · 5.94 h (308.6m mow)",
        cost: "$235.46",
        quote: "$398.46 ($358.62–$458.22)",
        margin: "40.9% ($163.00) · $9.15/1k sq ft",
        season: "$5,976.90 rev / $2,445.00 profit",
    },
];

export default function LawnMowingCostSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Quotes are modeled from the lot area, turf conditions, crew hourly rates, and
                add-ons you enter; they exclude local sales tax, licensing, insurance overhead, gate delays, and an
                on-site walk-through.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Area-to-Minutes Mowing Equation: 12,000 sq ft/hr Base Rate &amp; Unit Conversions
                </h2>
                <p>
                    Accurate mowing bids convert property size into crew hours before calculating dollars. One acre
                    equals 43,560 square feet (0.25 acre = 10,890 sq ft; 0.50 acre = 21,780 sq ft). Starting from a
                    21-inch walk-behind median production rate of 12,000 sq ft per hour (including turns and overlap),
                    difficulty slows that rate down before trimming, blowing, bagging, and round-trip drive minutes are
                    added.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Mow Minutes = Area (sq ft) ÷ (12,000 ÷ Difficulty Multiplier) × 60 · Base Quote = Cost ÷ (1 − Target Margin) + Add-Ons
                    </code>
                </div>
                <p>
                    Fuel charges apply to mowing hours only, while equipment depreciation (blades, belts, engine hours,
                    and trailer wear) and labor apply to every minute on the clock — including trimming, cleanup, and
                    drive time.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Three Real Mowing Quotes: Routine Lot, Steep Overgrown Yard &amp; Boundary Checks
                </h2>
                <p>
                    Every figure below comes directly from this calculator&apos;s pricing engine, illustrating how terrain
                    multipliers, visit frequency, and zero-area trip minimums move real contractor margins.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-xs md:text-sm text-left tabular-nums">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            Verified output from computeLawnMowingCost across routine quarter-acre, tricky steep half-acre, and boundary cases.
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Case</th>
                                <th className="px-4 py-3">Specs</th>
                                <th className="px-4 py-3">Diff. / Hours</th>
                                <th className="px-4 py-3">Cost / Visit</th>
                                <th className="px-4 py-3">Mid Quote</th>
                                <th className="px-4 py-3">Net Margin</th>
                                <th className="px-4 py-3">Season / Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs">
                            {WORKED_QUOTES.map((row) => (
                                <tr key={row.caseName} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-semibold text-white">{row.caseName}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.spec}</td>
                                    <td className="px-4 py-3 font-mono text-slate-200">{row.diffTime}</td>
                                    <td className="px-4 py-3 font-mono text-slate-200">{row.cost}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{row.quote}</td>
                                    <td className="px-4 py-3 font-mono text-emerald-300">{row.margin}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.season}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Compare the routine 0.25-acre lot ($7.20/1,000 sq ft weekly) with the steep overgrown 0.5-acre yard
                    ($17.22/1,000 sq ft single cut): even though the overgrown yard is twice the area, its{" "}
                    <strong className="text-white">×2.1938</strong> compound multiplier pushes job time from{" "}
                    <span className="font-mono text-white">1.42 h</span> to{" "}
                    <span className="font-mono text-white">4.86 h</span> and total cost from{" "}
                    <span className="font-mono text-white">$46.87</span> to{" "}
                    <span className="font-mono text-white">$226.17</span> — nearly 4.8× higher cost per visit. And on
                    the 0 sq ft boundary test, a 15-minute drive still burns $9.75 in labor, equipment, and supplies
                    ($15.00 quote at 35% margin), showing why contractors should always enforce a real minimum
                    service-call fee on tiny yards.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Compound Difficulty Multipliers: Grass Height, Slope &amp; Obstacles
                </h2>
                <p>
                    Conditions multiply together rather than adding. Tall grass (×1.35), a steep slope (×1.30), and dense
                    trees or narrow gates (×1.25) yield <span className="font-mono text-white">1.35 × 1.30 × 1.25 = 2.1938×</span>{" "}
                    the baseline mowing minutes.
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
                    One-Time Cut vs Recurring Season Route: Discount Margin Math
                </h2>
                <p>
                    Use the Plan A vs Plan B quote sheet above to pitch weekly contracts against one-time cuts. Because
                    add-on retail prices ($10 trimming/edging, $5 blowing, $12 bagging/haul-away) sit on top of the
                    cost-plus base price, the effective net margin on the routine 0.25-acre weekly contract lands at{" "}
                    <span className="font-mono text-white">40.2%</span> even after a 10% season discount — versus{" "}
                    <span className="font-mono text-white">46.2%</span> on a single undiscounted visit.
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
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Contractor Cost Stack, Equipment Depreciation &amp; Related Bid Tools
                </h2>
                <p>
                    If you quote multiple trades or property maintenance lines on the same route, pair your lawn care
                    sheets with the{" "}
                    <Link href="/calculator/commercial-cleaning-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Commercial Cleaning Pricing Calculator
                    </Link>
                    , the{" "}
                    <Link href="/calculator/house-cleaning-price" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        House Cleaning Price Calculator
                    </Link>
                    , and the{" "}
                    <Link href="/calculator/handyman-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Handyman Pricing Calculator
                    </Link>
                    . Click <em>Print 1-Page Quote Sheet</em> to generate a customer-ready estimate or export the CSV for
                    your CRM job file.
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
