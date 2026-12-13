/**
 * [INPUT]: Next/Link, commercialCleaningPricingFaqs from @/lib/schemas/faqs/commercialCleaningPricing
 * [OUTPUT]: CommercialCleaningPricingSeoContent component for /calculator/commercial-cleaning-pricing
 * [POS]: 商业保洁报价深度攻略：每平方英尺与月度合同基准、Per-Sq-Ft 与工时定价选型、两个实例、ISSA 612 审计、FAQ 与内链闭环
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { commercialCleaningPricingFaqs } from "@/lib/schemas/faqs/commercialCleaningPricing";

const RATE_ROWS = [
    { type: "General Office", perVisit: "$0.08 – $0.16", monthly: "$0.10 – $0.22 per sq ft / month at 3x weekly", note: "Open floor plates, low fixture density, backpack vacuuming." },
    { type: "Medical Clinic", perVisit: "$0.18 – $0.35", monthly: "$0.25 – $0.45 per sq ft / month at 3x weekly", note: "Disinfection protocols, exam room turnover, biohazard handling." },
    { type: "Retail Store", perVisit: "$0.10 – $0.20", monthly: "$0.13 – $0.28 per sq ft / month at 3x weekly", note: "Glass, fitting rooms, high foot traffic soil." },
    { type: "School / Daycare", perVisit: "$0.12 – $0.22", monthly: "$0.16 – $0.30 per sq ft / month at 3x weekly", note: "Restroom volume, gym floors, summer deep-clean cycles." },
    { type: "Warehouse / Industrial", perVisit: "$0.05 – $0.10", monthly: "$0.06 – $0.14 per sq ft / month at 3x weekly", note: "Ride-on equipment, wide aisles, minimal touchpoints." },
    { type: "Restaurant / Kitchen", perVisit: "$0.22 – $0.40", monthly: "$0.30 – $0.55 per sq ft / month at 3x weekly", note: "Grease, hood and floor degreasing, health-code detail work." },
    { type: "ISSA 612 production rate", perVisit: "2,500 – 4,500 sq ft / labor hr", monthly: "Use it to sanity-check hours, not price", note: "Standard office band; medical and cleanroom drop to 1,000 – 1,500." },
];

const MODEL_ROWS = [
    { model: "Per square foot", bestFor: "Repeatable scope, open floor, simple monthly invoice", risk: "Scope creep eats margin silently", input: "Area x rate x visits" },
    { model: "Burdened labor hours", bestFor: "Task-based scope, heavy restrooms and kitchens, defensible quotes", risk: "Client may resist hourly-looking pricing", input: "Crew hours x loaded wage + overhead" },
    { model: "Hybrid (recommended)", bestFor: "Most commercial accounts", risk: "Requires discipline to document the task list", input: "Quote by sq ft, validate by labor hours" },
    { model: "Flat fee per visit", bestFor: "Small suites, single-tenant offices, predictable sites", risk: "Any added task becomes unpaid work", input: "Fixed price per scheduled visit" },
];

const STEP_ROWS = [
    { step: "1. Direct cost per visit", formula: "Sq Ft x Effective Rate", note: "Effective rate = preset rate x regional tier." },
    { step: "2. Revenue divisor", formula: "1 - Supply% - Margin%", note: "Both are percentages of revenue, not of cost." },
    { step: "3. Price per visit", formula: "Direct Cost / Divisor", note: "Clamp margin to 0-80% so the divisor never hits zero." },
    { step: "4. Monthly contract", formula: "Price x Visits x 4.333", note: "4.333 weeks per month, not 4." },
    { step: "5. Annual value", formula: "Monthly x 12", note: "Use it for contract term and renewal conversations." },
    { step: "6. Production audit", formula: "Sq Ft / Crew Labor Hours", note: "Compare against the 2,500-4,500 sq ft/hr band." },
];

export default function CommercialCleaningPricingSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Estimates below are planning figures only. A real janitorial quote depends on floor material, soil level,
                security and access rules, and the local minimum wage where the building sits.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Commercial Cleaning Pricing Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">commercial cleaning pricing calculator</strong> has to answer two
                    questions at once: what does the work cost you, and what can you charge for it without losing the
                    account. Most janitorial bids fail on the second half. The contractor computes a labor number, adds a
                    thin percentage, and signs a two-year contract that stops making money the first time wages rise or a
                    client asks for an extra service.
                </p>
                <p>
                    The tool above runs three modes. Mode one builds a per-square-foot and monthly contract quote from a
                    building preset, a regional cost tier, visits per week, a supply percentage, and a target gross
                    margin. Mode two builds the same bid from the bottom up: cleaners, hours, wage, payroll burden,
                    supplies, overhead, and profit. Mode three audits a quote you already have against the ISSA 612
                    production band, so you can tell whether the hours behind the price are realistic.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Price per Visit = (Sq Ft x Rate) / (1 - Supply% - Margin%)
                    </p>
                    <p className="text-xs text-slate-400">
                        Monthly Contract = Price per Visit x Visits per Week x 4.333. Supplies and margin are percentages
                        of revenue, never of cost, which is why the divisor appears at all.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/commercial-cleaning-pricing-formula.svg"
                        alt="Commercial cleaning pricing calculator diagram showing the per-visit price formula, the supply and margin divisor, the monthly contract conversion, and the ISSA 612 production rate band"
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
                    Commercial Cleaning Cost per Square Foot by Building Type
                </h2>
                <p>
                    The single biggest trap in this trade is that published rates mix two different units. Some sources
                    quote a rate per visit; others quote a monthly rate for the same building. A $0.12 figure read as
                    monthly is a cheap contract; the same $0.12 read per visit at three cleans a week is roughly thirteen
                    times that. Always pin the unit before you compare a competitor&apos;s number with your own.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Building Type</th>
                                <th className="px-4 py-3">Rate per Visit</th>
                                <th className="px-4 py-3">Monthly Reference</th>
                                <th className="px-4 py-3">Why It Prices There</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {RATE_ROWS.map((r) => (
                                <tr key={r.type} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.type}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.perVisit}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.monthly}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Trash-and-vacuum-only scopes price 40% to 60% below the full-service band above, because detail work —
                    restrooms, glass, break rooms, dusting — is where the hours actually go. A scope change is therefore
                    not a small adjustment; it can double the labor on the same square footage.
                </p>
                <p>
                    Regional tiers matter almost as much as building type. The same office cleans for roughly 10% less in
                    a low-cost metro and 20% more in a high-cost metro, driven mostly by wage floors and workers
                    compensation rates rather than by cleaning difficulty. That is why the calculator applies the tier as a
                    multiplier on the base rate instead of as a separate line item: it keeps the preset, the region, and
                    the margin visible in one formula rather than buried in three adjustments.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Contract Terms That Protect the Margin
                </h2>
                <p>
                    A correct number can still lose money if the contract around it is sloppy. Three clauses do most of
                    the work. First, a scope schedule that lists tasks by frequency — nightly, weekly, monthly, quarterly
                    — so that an added task is visibly an added task. Second, an annual escalator tied to a published wage
                    index, because a two-year contract with a fixed price silently transfers every wage increase from you
                    to the client. Third, a restocking and consumables clause that separates client-supplied paper and
                    liners from contractor-supplied chemicals, which is the most common source of unpaid extras in
                    janitorial work.
                </p>
                <p>
                    Just as important is what you refuse to price by square foot. Security escorts, daytime cleaning in
                    occupied medical space, post-construction cleanup, and one-off deep cleans are all task-priced work.
                    Quoting them per square foot looks simple on the proposal and then bleeds hours for a year. When the
                    scope has a beginning, a middle, and an end, price the hours.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Per-Square-Foot Pricing vs. Burdened Labor Hours
                </h2>
                <p>
                    Both pricing models are legitimate. Per square foot is fast to explain and easy to invoice, which is
                    why clients prefer it. Burdened labor hours survive scope changes, which is why operators prefer it.
                    The practical answer for most contractors is a hybrid: quote the client a per-square-foot number,
                    then rebuild the same bid from crew hours to confirm the margin holds. A{" "}
                    <strong className="text-white">janitorial cost per square foot calculator</strong> that stops at the
                    rate is only half a tool; the labor build is what proves the rate is survivable.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Pricing Model</th>
                                <th className="px-4 py-3">Best For</th>
                                <th className="px-4 py-3">Main Risk</th>
                                <th className="px-4 py-3">Core Input</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {MODEL_ROWS.map((r) => (
                                <tr key={r.model} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.model}</td>
                                    <td className="px-4 py-3 text-slate-300">{r.bestFor}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.risk}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.input}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    {STEP_ROWS.map((r) => (
                        <div key={r.step} className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                            <div className="text-[var(--neon-cyan)] font-bold">{r.step}</div>
                            <div className="text-white break-words">{r.formula}</div>
                            <div className="text-[var(--text-muted)] font-body">{r.note}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Two Worked Bid Examples
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Example 1: 5,000 sq ft General Office, 3x Weekly
                        </div>
                        <p className="text-xs md:text-sm">
                            General Office preset at $0.12 per square foot, national average tier, 6% supplies, 30% target
                            margin. Direct cost per visit is 5,000 x $0.12 = $600.00. The revenue divisor is 1 - 0.06 -
                            0.30 = 0.64, so the price per visit is $600.00 / 0.64 = $937.50. Monthly visits are 3 x 4.333
                            = 12.999, giving a monthly contract of $12,186.56 and an annual value of $146,238.72. Gross
                            profit is 30% of revenue, or $3,655.97 per month, and supplies consume $731.19 of that revenue.
                        </p>
                    </div>
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Example 2: 3,000 sq ft Medical Clinic, 5x Weekly
                        </div>
                        <p className="text-xs md:text-sm">
                            Medical Clinic preset at $0.25 per square foot, high-cost metro tier at 1.20x, 8% supplies, 35%
                            margin. The effective rate is $0.25 x 1.20 = $0.30, so direct cost per visit is 3,000 x $0.30 =
                            $900.00. The divisor is 1 - 0.08 - 0.35 = 0.57, making the price per visit $1,578.95. Five
                            visits a week is 21.665 visits a month, so the monthly contract is $34,208.26 and the annual
                            value is $410,499.12 — a number that should immediately prompt a production-rate audit.
                        </p>
                    </div>
                </div>
                <p>
                    Both examples are deliberately mechanical: they show what the formula produces, not what the market
                    will bear. A 3,000 square foot clinic at $34,000 a month will not survive a competitive bid, which is
                    exactly why mode three exists. Rebuild the same job from crew hours and compare the implied square
                    feet per labor hour before you put a number in front of a client.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Auditing a Bid Against the ISSA 612 Production Band
                </h2>
                <p>
                    ISSA 612 Cleaning Times is the time-and-motion reference the custodial industry uses to convert tasks
                    into minutes. For ordinary office work the practical production band is 2,500 to 4,500 square feet
                    per labor hour. Below 2,500 the crew is under-paced for the scope, which usually means either heavy
                    fixture density or a bid that is priced for fewer hours than the job really takes. Above 4,500 the
                    scope is probably thinner than the client assumes, and quality complaints arrive within the first
                    quarter.
                </p>
                <p>
                    Mode three takes the facility area, the quoted price per visit, and the total crew labor hours, and
                    returns the actual production rate alongside the effective dollars per square foot and dollars per
                    labor hour. A 5,000 square foot office quoted at $480 per visit with 3.5 crew hours produces 1,428
                    square feet per hour — well below the floor — at $0.096 per square foot and $137.14 per labor hour.
                    That combination says the hours are honest and the price is too low, not that the crew is slow.
                </p>
                <p>
                    The reverse case is just as common. The same building quoted at $480 with 1.2 crew hours implies 4,166
                    square feet per hour, which sits inside the band and is defensible — provided the task list in the
                    contract matches what the crew actually does on site.
                </p>
                <p>
                    Run the audit on every competitive bid you lose, not only the ones you win. A pattern of losing at
                    1,400 square feet per labor hour tells you the market expects a lighter scope than you are pricing,
                    while losing at 4,000 tells you the opposite. Over a year that pattern is more useful than any single
                    benchmark number, because it reflects the real scope definitions in your own market.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Supplies, Burden, Overhead, and Margin
                </h2>
                <p>
                    Four percentages decide whether a contract prints money. Payroll burden adds 20% to 28% to base wages
                    for FICA, unemployment tax, workers compensation, and benefits; a $20.00 wage becomes roughly $24.40
                    loaded. Supplies and consumables typically run 4% to 8% of revenue for office work and higher for
                    medical or food service. Overhead — insurance, vehicles, supervision, software, and sales — adds
                    another 15% to 25% of direct cost. Profit margin on commercial accounts usually lands between 20% and
                    35%, well below residential rates, because the contracts are larger and the competition is sharper.
                </p>
                <p>
                    Two arithmetic rules keep the whole thing honest. First, supplies and margin are percentages of
                    revenue, so they belong in the divisor rather than added on top of cost; adding a 30% markup to cost
                    produces only a 23% margin on revenue. Second, the divisor must stay positive: this page clamps the
                    target margin at 80% and supplies at 15% so that an extreme input can never divide by zero or return a
                    negative price. A zero square footage, zero visits, or zero rate returns $0.00 instead of a broken
                    number.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {commercialCleaningPricingFaqs.map((faq) => (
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
                    Related Cleaning and Labor Calculators
                </h2>
                <p>
                    To turn a square-foot bid into the labor hours behind it, use the{" "}
                    <Link href="/calculator/cleaning-services" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Commercial Cleaning Time &amp; Productivity Calculator
                    </Link>
                    . For residential and turnover work, switch to the{" "}
                    <Link href="/calculator/house-cleaning-price" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        House Cleaning Price Calculator for Move-Out &amp; Airbnb
                    </Link>
                    . The loaded wage that feeds mode two comes straight from the{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}
