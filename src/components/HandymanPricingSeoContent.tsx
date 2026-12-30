/**
 * @INPUT: Next/Link, Next/Image, handymanPricingFaqs from @/lib/schemas/faqs/handymanPricing, HANDYMAN_TRADE_REFERENCES
 * @OUTPUT: HandymanPricingSeoContent component for /calculator/handyman-pricing
 * @POS: 维修工报价深度指南：时薪与一口价、最低起步费保底、材料加价与运营摊销、800x400 公式 SVG（alt/width/height 规范，BL-155 媒体补齐）、10 类工种参考工时表与 8 条可见 FAQ（BL-131 主词 handyman pricing calculator 落地）
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { handymanPricingFaqs } from "@/lib/schemas/faqs/handymanPricing";
import { HANDYMAN_TRADE_REFERENCES } from "@/lib/handymanPricing";

const COST_LINES = [
    { line: "Owner labor", basis: "Target hourly rate × estimated hours" },
    { line: "Helper labor", basis: "Helper wage × helpers × estimated hours" },
    { line: "Overhead allocation", basis: "Overhead % applied to total labor" },
    { line: "Materials billed", basis: "Material cost × (1 + markup %)" },
    { line: "Travel", basis: "Round-trip miles × mileage rate" },
];

export default function HandymanPricingSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Quotes are modeled from the rates, hours and costs you enter; they do not include
                local tax, permit fees or warranty reserves. Confirm the final price after a site walkthrough.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Handyman Pricing Formula: How the Handyman Pricing Calculator Builds a Quote
                </h2>
                <p>
                    This handyman pricing calculator builds a flat-rate quote from the bottom up. Start with your target
                    hourly rate multiplied by the estimated hours, add helper labor if a second pair of hands is on
                    site, apply overhead to labor, mark up materials, and add round-trip mileage. The total is your
                    unfloored quote — the number that covers every cost and pays you the rate you decided you need.
                </p>
                <p>
                    The handyman pricing calculator also prints net profit per hour and the effective billable hourly
                    rate. Because the owner&apos;s target rate is a profit goal rather than a cost, net profit per hour is
                    what the job really pays you after helper wages, overhead, materials and mileage — compare it
                    directly with your target.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Flat Rate = max(Minimum Service Call Fee, Labor + Overhead + Materials × (1 + Markup) + Mileage)
                    </code>
                </div>
                <div className="my-2 flex justify-center">
                    <Image
                        src="/images/handyman-pricing-formula.svg"
                        alt="Handyman pricing calculator formula diagram showing labor plus overhead plus marked-up materials plus mileage, floored by the minimum service call fee, to produce the flat-rate quote"
                        width={800}
                        height={400}
                        className="rounded-xl border border-white/10 w-full max-w-2xl h-auto shadow-2xl"
                        loading="lazy"
                    />
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Handyman Pricing Calculator Applies the Minimum Service Call Fee
                </h2>
                <p>
                    A 20-minute faucet swap still costs a truck roll: drive time, fuel, setup and the gap it leaves in the
                    day. A minimum service call fee — commonly $99 to $175 — sets the floor for showing up. The handyman
                    pricing calculator applies the floor after the cost-based quote and tells you whether it bound and by
                    how much.
                </p>
                <p>
                    When the floor binds, the job is effectively more profitable per hour than your target — which is fine,
                    but watch for the pattern. If most quotes from the handyman pricing calculator hit the floor, either
                    your hourly estimate is too low or your minimum is too low; raise whichever number is mispriced.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Material Markup, Mileage and Overhead: The Lines Owners Forget
                </h2>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs md:text-sm text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Quote line</th>
                                <th className="p-3">How it is calculated</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {COST_LINES.map((row) => (
                                <tr key={row.line}>
                                    <td className="p-3 font-semibold text-white">{row.line}</td>
                                    <td className="p-3 font-mono">{row.basis}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    A 20%–35% material markup covers sourcing time, warranty risk and the cash float until the invoice is
                    paid; 25% is a practical default. Pricing travel with our{" "}
                    <Link href="/calculator/mileage-reimbursement" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        mileage reimbursement calculator
                    </Link>{" "}
                    at the official IRS standard rate keeps the truck from being a silent subsidy. Overhead of 15%–25%
                    on labor funds insurance, tools, software, marketing and accounting. Enter all three into the
                    handyman pricing calculator to see materials billed and the markup profit separated from labor.
                </p>
                <p>
                    To check what your own labor really costs per hour, run the same wage through the{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Burden Rate Calculator
                    </Link>{" "}
                    or compare a helper against a subcontractor with the{" "}
                    <Link href="/calculator/contractor-vs-employee-cost" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Contractor vs Employee Cost Calculator
                    </Link>
                    . If you also quote exterior recurring work, the{" "}
                    <Link href="/calculator/lawn-mowing-cost" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Lawn Mowing Cost Calculator
                    </Link>{" "}
                    uses the same cost-stack logic, and the{" "}
                    <Link href="/calculator/pressure-washing-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        pressure washing quote calculator
                    </Link>{" "}
                    prices driveways, siding, and deck soft washes per square foot.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    10 Common Handyman Jobs: Typical Hours and Flat-Rate Ranges
                </h2>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs md:text-sm text-left tabular-nums">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Job</th>
                                <th className="p-3">Typical hours</th>
                                <th className="p-3">Common flat-rate range</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {HANDYMAN_TRADE_REFERENCES.map((ref) => (
                                <tr key={ref.id}>
                                    <td className="p-3 font-semibold text-white">{ref.trade}</td>
                                    <td className="p-3 font-mono">{ref.typicalHours} h</td>
                                    <td className="p-3 font-mono">
                                        ${ref.flatRateLow} – ${ref.flatRateHigh}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Use the table as a sanity check, not a price list. Click any row in the handyman pricing calculator
                    to load its typical hours into the form, then let your own rate, materials and overhead produce the
                    quote. Export the CSV to keep the reference table and the full quote breakdown together.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {handymanPricingFaqs.map((faq) => (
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
