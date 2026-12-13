/**
 * [INPUT]: Next/Link, houseCleaningPriceFaqs from @/lib/schemas/faqs/houseCleaningPrice
 * [OUTPUT]: HouseCleaningPriceSeoContent component for /calculator/house-cleaning-price
 * [POS]: 居家与退租与短租保洁报价深度攻略：面积与房型基准表、频率折扣与 Add-On 定价、两个实例、Airbnb 翻台经济、FAQ 与内链闭环
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { houseCleaningPriceFaqs } from "@/lib/schemas/faqs/houseCleaningPrice";

const PRICE_ROWS = [
    { tier: "Standard Maintenance", size: "1,000 – 1,500 sq ft", hours: "2.0 – 3.0 h", price: "$90 – $150", note: "Recurring surfaces, floors, bathrooms, kitchen exteriors." },
    { tier: "Standard Maintenance", size: "2,000 – 2,500 sq ft", hours: "4.0 – 5.0 h", price: "$150 – $210", note: "The most common residential job size in the US." },
    { tier: "Deep Clean (+45%)", size: "1,500 – 2,500 sq ft", hours: "5.5 – 7.5 h", price: "$220 – $310", note: "Baseboards, door frames, fixtures, grout, behind furniture." },
    { tier: "First-Time Heavy (+70%)", size: "1,500 – 2,500 sq ft", hours: "7.0 – 9.0 h", price: "$270 – $370", note: "Months of buildup, grease, soap film, and detail work." },
    { tier: "Move-Out Clean", size: "1,500 – 2,500 sq ft", hours: "5.0 – 9.0 h", price: "$260 – $640", note: "Range depends on which deep items are included." },
    { tier: "Airbnb Turnover", size: "2 bed / 2 bath", hours: "2.5 – 3.0 h", price: "$95 – $140 cost", note: "Cleaner payout, linen laundry, restock, optional rush fee." },
];

const ADDON_ROWS = [
    { item: "Inside Oven", standard: "$35", moveOut: "Often included", note: "Degreasing racks and door glass; usually 30 minutes." },
    { item: "Inside Fridge", standard: "$35", moveOut: "Often included", note: "Shelves, drawers, and door seals; empty unit required." },
    { item: "Interior Windows", standard: "$45", moveOut: "$45", note: "Sills and tracks add time on older frames." },
    { item: "Pet Hair Removal", standard: "$40", moveOut: "$40", note: "Upholstery and stairs are where the hours go." },
    { item: "Laundry Fold", standard: "$25", moveOut: "Rare", note: "One load, washed, dried, and folded on site." },
    { item: "Inside Cabinets & Drawers", standard: "Not offered", moveOut: "$60", note: "Empty cabinetry only; this is a move-out signature item." },
    { item: "Baseboards & Doors", standard: "Not offered", moveOut: "$40", note: "Hand-wiped, not mopped around." },
    { item: "Full Appliances Inside", standard: "Not offered", moveOut: "$65", note: "Oven, fridge, microwave, dishwasher interior." },
    { item: "Blinds & Tracks", standard: "Not offered", moveOut: "$45", note: "Dusting each slat; heavy on mini-blinds." },
    { item: "Carpet Pre-Treat", standard: "Not offered", moveOut: "$55", note: "Spot treatment before a separate extraction." },
];

const FREQ_ROWS = [
    { freq: "One-Time", discount: "0%", onBase160: "$0.00 saved", note: "Highest margin per visit, lowest route density." },
    { freq: "Monthly", discount: "5%", onBase160: "$8.00 saved", note: "Useful for clients who travel or host seasonally." },
    { freq: "Bi-Weekly", discount: "10%", onBase160: "$16.00 saved", note: "The default for most residential routes." },
    { freq: "Weekly", discount: "15%", onBase160: "$24.00 saved", note: "Best economics when three or more homes share a street." },
];

const STEP_ROWS = [
    { step: "1. Crew hours", formula: "Sq Ft / 700 + 0.30 per bed + 0.45 per bath", note: "Floored at one hour so tiny units never return zero." },
    { step: "2. Tier multiplier", formula: "Standard 1.00 / Deep 1.45 / Heavy 1.70", note: "Applied to hours, not to price, so the labor stays honest." },
    { step: "3. Regional tier", formula: "0.85 rural / 1.00 national / 1.25 high-cost", note: "Driven by local wage levels and route density." },
    { step: "4. Frequency discount", formula: "0% / 5% / 10% / 15%", note: "Applied to the base price, never to add-ons." },
    { step: "5. Add-ons", formula: "Flat dollar per item", note: "Priced separately so a scope change is visible." },
    { step: "6. Quote range", formula: "Mid -10% and Mid +15%", note: "Low is your competitive floor, high is heavy soil." },
];

export default function HouseCleaningPriceSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Estimates below are planning figures only. A real residential quote depends on local labor cost, whether
                the home is vacant or furnished, how much pet hair is present, and how long it has been since the last
                deep clean.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the House Cleaning Price Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">house cleaning price calculator</strong> has to turn a home into
                    hours, and hours into a number a client will accept. Residential pricing looks simple from the
                    outside — square footage times a rate — but the jobs that lose money are almost always the ones where
                    the tier, the frequency discount, and the add-ons were guessed instead of computed.
                </p>
                <p>
                    The tool above runs three modes. Mode one estimates a standard, deep, or first-time heavy clean from
                    home area, bedrooms, bathrooms, a cleaning tier, a frequency discount, and a regional rate tier, then
                    adds flat-priced add-ons and returns a low, mid, and high quote. Mode two prices a move-in or
                    move-out clean with a crew size and an hourly rate per cleaner, and shows the difference against a
                    standard maintenance clean. Mode three prices an Airbnb or short-term rental turnover: cleaner payout,
                    linen laundry, restock, rush fee, and the cleaning fee the platform charges the guest.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Quote = Crew Hours x Hourly Rate x Tier x Region - Discount + Add-Ons
                    </p>
                    <p className="text-xs text-slate-400">
                        Crew Hours = Sq Ft / 700 + 0.30 per bedroom + 0.45 per bathroom, floored at one hour. Quote range
                        is mid minus 10% to mid plus 15%.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/house-cleaning-price-formula.svg"
                        alt="House cleaning price calculator diagram showing crew hours from square footage and rooms, the cleaning tier and regional multipliers, the frequency discount, and the final quote range"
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
                    US Residential Cleaning Price Benchmarks
                </h2>
                <p>
                    Standard maintenance work prices between $0.04 and $0.10 per square foot per visit at national average
                    rates, which puts a 2,000 square foot home somewhere between $110 and $190 before add-ons. Deep cleans
                    and first-time heavy cleans add roughly 45% and 70% to the labor, because the crew is no longer
                    maintaining a clean home — it is removing buildup from one.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Service Tier</th>
                                <th className="px-4 py-3">Typical Size</th>
                                <th className="px-4 py-3">Crew Hours</th>
                                <th className="px-4 py-3">Typical Price</th>
                                <th className="px-4 py-3">What Drives It</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {PRICE_ROWS.map((r) => (
                                <tr key={`${r.tier}-${r.size}`} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.tier}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.size}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.hours}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.price}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Bedrooms and bathrooms move the number more than square footage does. A 1,800 square foot home with
                    four bedrooms and three bathrooms takes longer than a 2,400 square foot open-plan home with two and
                    one, because bathrooms are where the scrubbing happens. That is why the hours formula adds a fixed
                    amount per room on top of the area term instead of scaling by square footage alone.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequency Discounts and Add-On Pricing
                </h2>
                <p>
                    Recurring discounts are a route-density decision, not a marketing gesture. The common ladder is 5% for
                    monthly, 10% for biweekly, and 15% for weekly. On a $160 base that is $8, $16, and $24 per visit, and
                    the discount is only worth granting if the schedule lets you fill the gaps between stops. A weekly
                    route with one home on it is worse than a biweekly route with three.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Frequency</th>
                                <th className="px-4 py-3">Discount</th>
                                <th className="px-4 py-3">On a $160 Base</th>
                                <th className="px-4 py-3">When It Makes Sense</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {FREQ_ROWS.map((r) => (
                                <tr key={r.freq} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.freq}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.discount}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.onBase160}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Add-On</th>
                                <th className="px-4 py-3">Standard Clean</th>
                                <th className="px-4 py-3">Move-Out</th>
                                <th className="px-4 py-3">Notes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {ADDON_ROWS.map((r) => (
                                <tr key={r.item} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.item}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.standard}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.moveOut}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Add-ons exist to keep the base price honest. When an oven is quietly included in a $150 standard
                    clean, the client has no idea what it costs and no reason to drop it. When it is a $35 line, the
                    client can decline it, and you keep the margin on the work you actually did.
                </p>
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

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What Actually Changes the Price on Site
                </h2>
                <p>
                    Every <strong className="text-white">house cleaning estimate calculator</strong> has to leave room for
                    the five things that turn a two-hour job into a five-hour one. Clutter is first: a home where every
                    surface holds objects cannot be cleaned at production speed, and a crew that works around the clutter
                    is not cleaning the surface at all. Soap film and hard-water scale are second, and they are the reason
                    bathrooms in older homes routinely need a deep clean before a maintenance schedule can begin. Setting
                    expectations upfront inside a{" "}
                    <strong className="text-white">house cleaning price calculator</strong> prevents scope shock later.
                </p>
                <p>
                    Third is pets. Hair embedded in upholstery, stairs, and car interiors adds real minutes and usually a
                    separate vacuum pass, which is why pet hair removal is priced as its own line rather than absorbed.
                    Fourth is the interval since the last professional clean: a home cleaned monthly stays close to
                    maintenance scope, while a home that has gone a year will quietly consume a first-time heavy clean no
                    matter what tier the client selects. Fifth is access — gated communities, parking distance, alarm
                    codes, and daytime-only windows all reduce the number of billable stops a crew can make.
                </p>
                <p>
                    None of these are reasons to raise the price on arrival. They are reasons to ask the questions before
                    the quote: how often has the home been cleaned, how many pets, how old are the bathrooms, and what
                    time window do you need. A ten-second conversation at booking is worth more margin than any rate
                    increase, because it lets you assign the right tier instead of discovering the wrong one in the
                    driveway.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Two Worked Examples
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Example 1: 2,000 sq ft, 3 Bed / 2 Bath, Biweekly Standard
                        </div>
                        <p className="text-xs md:text-sm">
                            Crew hours are 2,000 / 700 = 2.86 plus 3 x 0.30 = 0.90 plus 2 x 0.45 = 0.90, for 4.66 hours
                            total. At the standard tier and national rate, 4.66 x $40 = $186.29. The biweekly discount
                            removes 10%, or $18.63, leaving a mid quote of $167.66. The range is $150.89 to $192.81, the
                            effective rate is $0.0838 per square foot, and the effective hourly rate is $36.00. Add an oven
                            at $35 and the mid quote becomes $202.66.
                        </p>
                    </div>
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Example 2: 2 Bed / 2 Bath Airbnb Turnover Audit
                        </div>
                        <p className="text-xs md:text-sm">
                            Estimated turnover time is 1 + 2 x 0.45 + 2 x 0.40 = 2.70 hours. Operating cost is a $75
                            cleaner payout, plus 2 linen sets at $12 each = $24, plus $15 of restock, with no rush fee, for
                            $114.00 per stay. Charging a $125 cleaning fee leaves $11.00 of margin. At eight turnovers a
                            month that is $912.00 of spend and $88.00 of net margin — a thin number that is normal for
                            hosts who price the fee to break even.
                        </p>
                    </div>
                </div>
                <p>
                    The first example shows why recurring discounts belong against the base price rather than the total:
                    discounting add-ons gives away margin on work that has no route density benefit at all. Running each
                    scenario through a <strong className="text-white">house cleaning price calculator</strong> and an{" "}
                    <strong className="text-white">airbnb cleaning fee calculator</strong> makes those thin margins
                    obvious before a platform payout or a difficult move-out surprises your budget.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Move-Out Cleans, Crew Size, and Wall-Clock Time
                </h2>
                <p>
                    A <strong className="text-white">move out cleaning cost calculator</strong> is really an hours
                    problem. A vacant 2,000 square foot home needs roughly 5.7 base hours, and every deep item adds about
                    half an hour: cabinets and drawers, baseboards and doors, appliance interiors, blinds and tracks, and
                    carpet pre-treatment. At $45 per hour with two deep items, that is about $302 of labor plus $100 of
                    item charges, or roughly $402 mid — comfortably inside the $260 to $420 band most operators quote when
                    using a dedicated <strong className="text-white">move out cleaning cost calculator</strong>.
                </p>
                <p>
                    Crew size changes elapsed time, not cost. Two cleaners finish an 8.2 hour job in about 4.1 hours of
                    wall-clock time, which is what matters when a landlord is waiting for keys or a buyer is walking the
                    property at noon. Total labor stays at 8.2 hours x $45 = $369. That is why the calculator clamps the
                    crew at a minimum of one cleaner and shows both numbers separately: a second cleaner buys a deadline,
                    not a discount.
                </p>
                <p>
                    Furnished or occupied properties add about 20% to the hours because the crew works around furniture,
                    personal items, and lived-in kitchens. A furnished move-out is also the most common source of
                    disputes, so photograph the condition before you start and price the deep items as line items rather
                    than folding them into a flat number.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Airbnb and Short-Term Rental Turnover Economics
                </h2>
                <p>
                    An <strong className="text-white">airbnb cleaning fee calculator</strong> has to start from cost, not
                    from what other listings charge. The real cost of a turnover is the cleaner payout, the laundry for
                    every linen set, the consumables restocked for the next guest, and a rush premium when the checkout
                    and check-in windows collide. Add those four numbers before you look at the fee the platform shows
                    the guest.
                </p>
                <p>
                    Many hosts deliberately price the cleaning fee below cost. A lower visible fee improves search
                    ranking and conversion, and the shortfall is recovered through the nightly rate. That is a
                    legitimate strategy, but it only works if you know the shortfall. The calculator labels a negative
                    per-stay margin explicitly as subsidized by the nightly rate, so a $125 fee against $140 of cost is
                    never mistaken for a $15 loss.
                </p>
                <p>
                    Two operational details move the number more than most hosts expect. Linen sets scale with beds, not
                    bedrooms, and a king bed with a full set of towels and sheets is a real laundry cost on every stay.
                    Same-day turnarounds are the other: a rush premium of $35 per turnover is cheap compared with a
                    cleaner who declines the booking because the window is impossible.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {houseCleaningPriceFaqs.map((faq) => (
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
                    Related Cleaning and Pricing Calculators
                </h2>
                <p>
                    For offices, clinics, and warehouses, switch to the{" "}
                    <Link href="/calculator/commercial-cleaning-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Commercial Cleaning Pricing &amp; Per Sq Ft Bid Calculator
                    </Link>
                    . The labor hours behind both residential and commercial jobs come from the{" "}
                    <Link href="/calculator/cleaning-services" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Commercial Cleaning Time &amp; Productivity Calculator
                    </Link>
                    , and if your crew is logging long turnovers, check the payroll side in the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay &amp; Time and a Half Calculator
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}
