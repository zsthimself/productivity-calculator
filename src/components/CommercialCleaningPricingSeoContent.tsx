/**
 * [INPUT]: Next/Link, commercialCleaningPricingFaqs from @/lib/schemas/faqs/commercialCleaningPricing
 * [OUTPUT]: CommercialCleaningPricingSeoContent component for /calculator/commercial-cleaning-pricing
 * [POS]: 商业保洁报价深度攻略：每平方英尺与月度合同基准、Per-Sq-Ft 与工时定价选型、快速投标示例与 Janitorial Bid H3、两个实例、ISSA 612 审计、FAQ 与内链闭环（BL-319）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { commercialCleaningPricingFaqs } from "@/lib/schemas/faqs/commercialCleaningPricing";

const RATE_ROWS = [
    { type: "General Office", monthly: "$0.10 – $0.22 / sq ft / mo (3x/wk)", perVisit: "$0.08 – $0.16 one-time / visit", note: "Open floor plates, low fixture density, backpack vacuuming." },
    { type: "Medical Clinic", monthly: "$0.22 – $0.40 / sq ft / mo (3x/wk)", perVisit: "$0.18 – $0.35 one-time / visit", note: "Disinfection protocols, exam room turnover, biohazard handling." },
    { type: "Retail Store", monthly: "$0.12 – $0.24 / sq ft / mo (3x/wk)", perVisit: "$0.10 – $0.20 one-time / visit", note: "Glass, fitting rooms, high foot traffic soil." },
    { type: "School / Daycare", monthly: "$0.15 – $0.28 / sq ft / mo (3x/wk)", perVisit: "$0.12 – $0.22 one-time / visit", note: "Restroom volume, gym floors, summer deep-clean cycles." },
    { type: "Warehouse / Industrial", monthly: "$0.06 – $0.12 / sq ft / mo (3x/wk)", perVisit: "$0.05 – $0.10 one-time / visit", note: "Ride-on equipment, wide aisles, minimal touchpoints." },
    { type: "Restaurant / Kitchen", monthly: "$0.25 – $0.45 / sq ft / mo (3x/wk)", perVisit: "$0.22 – $0.40 one-time / visit", note: "Grease, hood and floor degreasing, health-code detail work." },
    { type: "ISSA 612 production rate", monthly: "2,500 – 4,500 sq ft / labor hr", perVisit: "Use it to sanity-check crew hours", note: "Standard office band; medical and cleanroom drop to 1,000 – 1,500." },
];

const MODEL_ROWS = [
    { model: "Per square foot", bestFor: "Repeatable scope, open floor, simple monthly invoice", risk: "Scope creep eats margin silently", input: "Area x rate x freq scale" },
    { model: "Burdened labor hours", bestFor: "Task-based scope, heavy restrooms and kitchens, defensible quotes", risk: "Client may resist hourly-looking pricing", input: "Crew hours x loaded wage + overhead" },
    { model: "Hybrid (recommended)", bestFor: "Most commercial accounts", risk: "Requires discipline to document the task list", input: "Quote by sq ft, validate by labor hours" },
    { model: "Flat fee per visit", bestFor: "Small suites, single-tenant offices, predictable sites", risk: "Any added task becomes unpaid work", input: "Fixed price per scheduled visit" },
];

const STEP_ROWS = [
    { step: "1. Effective rate", formula: "Base Rate x Regional Tier", note: "0.90x low-cost, 1.00x national, 1.20x high-cost metro." },
    { step: "2. Monthly contract", formula: "Sq Ft x Effective Rate x Frequency Scale", note: "3x/week baseline = 1.00x; 1x = 0.55x; 5x = 1.45x." },
    { step: "3. Per-visit price", formula: "Monthly Contract / (Visits x 4.333)", note: "In one-time per-visit mode, Monthly = Visit x Visits x 4.333." },
    { step: "4. Revenue budget split", formula: "1 - Supply% - Margin%", note: "Clamp margin <=80% and supplies <=15%; remaining % funds labor and overhead." },
    { step: "5. Labor build check", formula: "(Crew Hrs x Loaded Wage + Supplies) x (1 + Ovh) / (1 - Profit)", note: "Mode 2 proves the square-foot price supports real payroll." },
    { step: "6. Production audit", formula: "Sq Ft / Crew Labor Hours", note: "Compare against the 2,500–4,500 sq ft/hr ISSA 612 band." },
];

export default function CommercialCleaningPricingSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Use this free commercial cleaning <strong className="text-slate-200">cost &amp; bid calculator</strong> to
                estimate monthly janitorial contracts and labor budgets before sending a proposal. Estimates below are
                planning figures only; a real janitorial quote depends on floor material, soil level, security and access
                rules, and the local minimum wage where the building sits.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Commercial Cleaning Pricing Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">commercial cleaning pricing calculator</strong>—built to serve as a
                    per-sq-ft cost &amp; bid calculator in one screen—has to answer two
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
                        Monthly Contract = Sq Ft x Monthly Rate x Region Tier x Frequency Scale
                    </p>
                    <p className="text-xs text-slate-400">
                        Per-Visit Price = Monthly Contract / (Visits x 4.333). Supplies and target gross margin are carved
                        out of revenue, leaving 1 - Supply% - Margin% to fund crew labor and overhead.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/commercial-cleaning-pricing-formula.svg"
                        alt="Commercial cleaning pricing calculator diagram showing monthly contract revenue per square foot, the labor and overhead budget split, and the ISSA 612 production rate audit"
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
                    The single biggest trap when estimating commercial cleaning cost per square foot is that published
                    rates mix two different billing units. Ongoing monthly contracts quote a monthly rate per square foot
                    (typically $0.10 to $0.22 for a 3x/week office), whereas one-time post-construction or deep cleans
                    quote a per-visit rate. Reading a per-visit rate as monthly—or multiplying a monthly rate by 13
                    visits—blows up a bid by more than tenfold. Always confirm the unit inside the{" "}
                    <strong className="text-white">commercial cleaning pricing calculator</strong> before sending a proposal.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Building Type</th>
                                <th className="px-4 py-3">Monthly Contract (3x/wk)</th>
                                <th className="px-4 py-3">One-Time / Per-Visit</th>
                                <th className="px-4 py-3">Why It Prices There</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {RATE_ROWS.map((r) => (
                                <tr key={r.type} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.type}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.monthly}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.perVisit}</td>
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
                    The practical answer for most contractors is a hybrid: quote the client a commercial cleaning cost
                    per square foot, then rebuild the same bid from crew hours to confirm the margin holds. A{" "}
                    <strong className="text-white">janitorial cost per square foot calculator</strong> that stops at the
                    rate is only half a tool; the labor build is what proves the janitorial cost per square foot fits
                    real payroll.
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
                    Commercial Cleaning Bid Calculator (Quick Office &amp; Medical Examples)
                </h2>
                <p>
                    Click any preset above to load these three common facility profiles directly into the commercial
                    cleaning cost &amp; bid calculator. All monthly contract figures below use the national average
                    regional tier (1.00x) and the exact frequency scale from Mode 1 (3x/wk = 1.00x, 5x/wk = 1.45x).
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Preset Scenario</th>
                                <th className="px-4 py-3">Schedule &amp; Base Rate</th>
                                <th className="px-4 py-3">Per-Visit Price</th>
                                <th className="px-4 py-3">Monthly Contract</th>
                                <th className="px-4 py-3">Annual Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm font-mono">
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-sans font-medium text-white">2,500 sq ft Office</td>
                                <td className="px-4 py-3 text-slate-300">3x/wk @ $0.18 (1.00x)</td>
                                <td className="px-4 py-3 text-white">$34.62</td>
                                <td className="px-4 py-3 text-[var(--neon-cyan)]">$450.00</td>
                                <td className="px-4 py-3 text-white">$5,400.00</td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-sans font-medium text-white">5,000 sq ft Medical</td>
                                <td className="px-4 py-3 text-slate-300">5x/wk @ $0.30 (1.45x)</td>
                                <td className="px-4 py-3 text-white">$100.39</td>
                                <td className="px-4 py-3 text-[var(--neon-cyan)]">$2,175.00</td>
                                <td className="px-4 py-3 text-white">$26,100.00</td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-sans font-medium text-white">10,000 sq ft Retail</td>
                                <td className="px-4 py-3 text-slate-300">5x/wk @ $0.18 (1.45x)</td>
                                <td className="px-4 py-3 text-white">$120.47</td>
                                <td className="px-4 py-3 text-[var(--neon-cyan)]">$2,610.00</td>
                                <td className="px-4 py-3 text-white">$31,320.00</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--neon-cyan)] pt-2">
                    Janitorial Bid Calculator
                </h3>
                <p>
                    Using Mode 2 as a <strong className="text-white">janitorial bid calculator</strong> prevents
                    underbidding high-touch restrooms, medical exam rooms, and retail glass. Multiply expected crew hours
                    by the fully loaded hourly wage (base pay plus 20%–28% payroll burden), add supplies and overhead,
                    then divide by <code className="font-mono text-white">(1 − target profit margin)</code> so your
                    per-square-foot proposal matches real labor costs.
                </p>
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
                            General Office monthly contract preset at $0.18 per square foot per month (3x/week
                            baseline, frequency scale 1.00x), national average tier, 6% supplies, 30% target margin.
                            Monthly contract revenue is 5,000 x $0.18 x 1.00 = $900.00 ($10,800.00 annual value). Across
                            3 x 4.333 = 12.999 monthly visits, the price per visit is $69.24 ($0.0138/sq ft/visit).
                            Supplies take $54.00, gross profit takes $270.00, and $576.00/month ($44.31/visit) funds
                            crew labor and overhead—roughly 1.82 crew hours at $24.40 loaded (~2,750 sq ft/hr, inside
                            ISSA 612).
                        </p>
                    </div>
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Example 2: 3,000 sq ft Medical Clinic, 5x Weekly
                        </div>
                        <p className="text-xs md:text-sm">
                            Medical Clinic monthly preset at $0.30 per square foot per month, high-cost metro tier at
                            1.20x, and 5x/week frequency scale of 1.45x, with 8% supplies and 35% margin. Effective
                            monthly billing rate is $0.30 x 1.20 x 1.45 = $0.522/sq ft/month, giving a monthly contract
                            of $1,566.00 ($18,792.00 annual value). Across 21.665 monthly visits, each visit bills at
                            $72.28, leaving $125.28/month for supplies, $548.10/month for gross profit, and
                            $892.62/month ($41.20/visit) for labor and overhead.
                        </p>
                    </div>
                </div>
                <p>
                    Both examples match real-world US commercial contract numbers, yet you should never stop at the
                    square-foot figure alone. Using a{" "}
                    <strong className="text-white">commercial cleaning pricing calculator</strong> means cross-checking
                    the $576.00 or $892.62 monthly labor and overhead budget in Mode 2 against your actual crew hours
                    and payroll burden before you put a proposal in front of a facility manager.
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
                    Two arithmetic rules keep this commercial cleaning pricing calculator honest. First, supplies and
                    margin are percentages of revenue, so subtracting them from 100% tells you the exact share left to
                    pay crew wages, payroll burden, and overhead; a 30% markup on cost produces only a 23% margin on
                    revenue. Second, margin is clamped to 0–80% and supplies to 0–15% so the share can never drop to zero
                    or turn negative. A zero square footage, zero visits, or zero rate returns $0.00 instead of a broken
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
                    . For the crew wage line, the{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        burdened labor rate calculator
                    </Link>{" "}
                    converts base pay into a fully loaded hourly cost before overhead and profit. For outdoor flatwork
                    and facade soft washes, check{" "}
                    <Link href="/calculator/pressure-washing-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        pressure washing pricing &amp; sq ft rates
                    </Link>
                    . Shipping janitorial supplies or equipment cases? Use our tool to{" "}
                    <Link href="/calculator/dimensional-weight" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        compare UPS FedEx USPS DIM weight
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}
