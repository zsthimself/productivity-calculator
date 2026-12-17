/**
 * @INPUT: Next/Link, dimensionalWeightFaqs from @/lib/schemas/faqs/dimensionalWeight
 * @OUTPUT: DimensionalWeightSeoContent component for /calculator/dimensional-weight
 * @POS: 体积重深度指南：公式与除数、计费重规则、公式 SVG（alt 含主词）、单位陷阱、常用箱型、承运商口径提醒与 7 条可见 FAQ（BL-131）
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { dimensionalWeightFaqs } from "@/lib/schemas/faqs/dimensionalWeight";

const DIVISOR_ROWS = [
    { carrier: "UPS domestic", divisor: "139 in³/lb", rounding: "Up to the next whole pound" },
    { carrier: "FedEx domestic", divisor: "139 in³/lb", rounding: "Up to the next whole pound" },
    { carrier: "USPS", divisor: "166 in³/lb", rounding: "Up to the next whole pound" },
    { carrier: "DHL international", divisor: "5000 cm³/kg", rounding: "Up to the next 0.5 kg" },
];

export default function DimensionalWeightSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only, not a carrier quote. Divisors, rounding, and service rules change; confirm the
                current rule with your carrier or shipping platform before printing a label.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Dimensional Weight Calculator Works
                </h2>
                <p>
                    A truck or an aircraft runs out of space long before it runs out of weight capacity, so carriers
                    price parcels by volume as well as by scale weight. They multiply length, width, and height to get
                    the cubic size, divide by a fixed divisor, and round the result up. That number is the{" "}
                    <strong className="text-white">dimensional weight</strong>, often shortened to DIM weight. If it
                    beats the actual scale weight, the DIM number is what you are billed for.
                </p>
                <p>
                    The billable weight is simply the greater of the two:{" "}
                    <code className="font-mono text-[var(--neon-cyan)]">
                        billable = max(actual weight, dimensional weight)
                    </code>
                    . A 12 × 10 × 8 inch box is 960 cubic inches; divided by 139 that is 6.91 lb, which rounds up to
                    7 lb. If the box weighs 5 lb on the scale, you pay for 7 lb. If it weighs 20 lb, you pay for 20 lb
                    and the DIM rule costs you nothing.
                </p>
                <div className="my-6 flex justify-center">
                    <Image
                        src="/images/dimensional-weight-formula.svg"
                        alt="Dimensional weight calculator diagram showing length times width times height divided by the carrier divisor, rounded up, then compared with actual weight for billable weight"
                        width={800}
                        height={400}
                        className="rounded-xl border border-white/10 w-full max-w-2xl h-auto shadow-2xl"
                        loading="lazy"
                    />
                </div>
                <p>
                    Long-tail searches such as dimensional weight calculator DIM weight, dimensional weight calculator
                    UPS or dimensional weight calculator inches pounds all resolve to the same formula: length × width
                    × height ÷ the carrier divisor. Pick the carrier in the dimensional weight calculator above, then
                    compare the rounded DIM weight with the actual scale weight for the billable weight.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            Commonly published dimensional weight divisors and rounding rules.
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Carrier</th>
                                <th className="px-4 py-3">Divisor</th>
                                <th className="px-4 py-3">Rounding</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {DIVISOR_ROWS.map((row) => (
                                <tr key={row.carrier} className="hover:bg-white/5">
                                    <td className="px-4 py-3 text-white">{row.carrier}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{row.divisor}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.rounding}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Rounding is where small differences become expensive. A result of 6.01 lb bills as 7 lb, and a box
                    that is a fraction of an inch too large can cross that threshold. Always round up when estimating,
                    never down, and measure the outside of the packed box rather than the product inside it.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    The Unit Mistake That Ruins DIM Estimates
                </h2>
                <p>
                    The 139 and 166 divisors expect inches and pounds. The 5,000 divisor expects centimeters and
                    kilograms. Mixing the two is the most common error: entering 30 × 25 × 20 cm and dividing by 139
                    produces a number that looks plausible and is completely wrong. This calculator lets you switch
                    units per package and converts internally, so a metric measurement still produces the right
                    imperial billable weight.
                </p>
                <p>
                    The same trap applies to weight. Entering kilograms while the carrier bills in pounds changes the
                    comparison, and a 5 kg box is 11.02 lb, not 5 lb. Use the unit selectors on every row rather than
                    converting by hand, and check the total in both pounds and kilograms in the result panel.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Cutting Dimensional Weight Charges
                </h2>
                <p>
                    Dimensional weight is driven entirely by volume, so the cheapest fix is almost always a smaller
                    box rather than a lighter product. Compare your carton against the common box sizes on this page
                    and pick the smallest one that still protects the contents. Void fill and over-boxing are what
                    push a 4 lb shipment into a 14 lb billable weight.
                </p>
                <p>
                    For multi-package shipments, consolidation cuts both ways: one large box can have a higher DIM
                    weight than two small ones, while fewer parcels usually lower the total. Add both options to the
                    package list, export the CSV, and compare total billable weight before you book the shipment.
                </p>
                <p>
                    If you are sizing a warehouse operation rather than a single parcel, the{" "}
                    <Link href="/calculator/logistics" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        UPH Calculator (Units Per Hour)
                    </Link>{" "}
                    measures pick and pack throughput, and the{" "}
                    <Link href="/calculator/manufacturing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Manufacturing Productivity Calculator
                    </Link>{" "}
                    covers output per labor hour on the production side.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {dimensionalWeightFaqs.map((faq) => (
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
