/**
 * [INPUT]: Next/Link, noTaxOnTipsFaqs from @/lib/schemas/faqs/noTaxOnTips
 * [OUTPUT]: NoTaxOnTipsSeoContent component for /calculator/no-tax-on-tips
 * [POS]: OBBBA IRC §224 小费税前扣除深度攻略：自愿小费 vs 服务费、$25,000 上限与 MAGI 递减、联邦与各州小费工资参照表、两个实例、FAQ 与内链闭环
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { noTaxOnTipsFaqs } from "@/lib/schemas/faqs/noTaxOnTips";
import { NO_TAX_TIPS_2026_2027_TABLE } from "@/lib/noTaxOnTips";

const CAP_ROWS = [
    { status: "Single", cap: "$25,000", threshold: "$150,000", full: "$100 removed per full $1,000 over threshold; fully phased out at $400,000 MAGI" },
    { status: "Head of Household", cap: "$25,000", threshold: "$150,000", full: "Same schedule as Single; full phaseout at $400,000 MAGI" },
    { status: "Married Filing Jointly", cap: "$25,000", threshold: "$300,000", full: "Full phaseout at $550,000 MAGI" },
    { status: "Married Filing Separately", cap: "$0", threshold: "Not applicable", full: "Ineligible under IRS Schedule 1-A — no deduction at any MAGI" },
];

const WAGE_ROWS = [
    { state: "Federal FLSA floor", cash: "$2.13", min: "$7.25", note: "Tip credit up to $5.12/hr; employer owes make-up pay on short shifts." },
    { state: "California", cash: "$16.50", min: "$16.50", note: "No tip credit; the full state minimum is the cash wage." },
    { state: "New York", cash: "$10.00", min: "$15.00+", note: "Cash wage rises with the state minimum; rates vary by region and tip credit size." },
    { state: "Florida (2026)", cash: "$11.98", min: "$15.00", note: "State minimum rose to $15.00 on Sept 30, 2026 ($3.02 max tip credit)." },
    { state: "Texas", cash: "$2.13", min: "$7.25", note: "Follows the federal floor and the federal tip credit." },
    { state: "Illinois", cash: "$9.00", min: "$15.00", note: "Tip credit capped at 60% of the state minimum wage." },
    { state: "Washington", cash: "$16.66", min: "$16.66", note: "No tip credit; tips are on top of the full state minimum." },
];

export default function NoTaxOnTipsSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the No Tax on Tips Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">no tax on tips calculator</strong> turns a new federal deduction into
                    a number you can plan around. The One Big Beautiful Bill Act created a qualified tips deduction under
                    IRC § 224, reported on IRS Schedule 1-A, that applies to tax years 2025 through 2028. It is
                    above-the-line, so a tipped worker can claim it without itemizing, but it is capped at $25,000 per
                    return, it phases out with income, and it covers only tips that are genuinely voluntary.
                </p>
                <p>
                    Tab one of the tool above takes the voluntary reported tips per pay period, the pay frequency, the
                    filing status, the estimated annual MAGI, and the federal marginal bracket. It returns the annual
                    reported tips, the allowable deduction after the cap and phaseout, and both annual and per-paycheck
                    federal income tax savings. An optional toggle caps the deduction at net income from the tipped
                    trade, which is the limit that applies to self-employed workers. Tab two is a separate compliance
                    check: it compares direct cash wage plus reported tips against the applicable minimum wage and flags
                    any employer make-up pay.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Allowable = min(Annual Voluntary Tips, Phased $25,000 Cap, Net Tipped Income)
                    </p>
                    <p className="text-xs text-slate-400">
                        Savings = Allowable x Federal Marginal Bracket. Mandatory service charges and automatic gratuities
                        never qualify.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/no-tax-on-tips-formula.svg"
                        alt="No tax on tips calculator diagram showing annual voluntary tips, the $25,000 Schedule 1-A cap with MAGI phaseout, and the resulting federal tax savings"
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
                    Voluntary Tips Versus Mandatory Service Charges
                </h2>
                <p>
                    The deduction follows the tax definition of a tip, which is a voluntary payment made by a customer
                    over and above the amount due. Cash tips left on a table qualify. Tips charged to a card and paid
                    through payroll qualify, provided they are reported. What does not qualify is a mandatory service
                    charge or automatic gratuity added to a large party check, because the employer controls that amount
                    and the payment is treated as wages rather than as a tip.
                </p>
                <p>
                    The practical consequence is that a banquet server whose income is mostly automatic gratuities will
                    have a much smaller qualifying base than a casual-dining server with the same gross receipts. This is
                    also why the deduction is capped at net income from the tipped trade for self-employed workers: a
                    stylist or delivery driver who runs a small business can deduct tips only up to the profit that
                    business produced.
                </p>
                <p>
                    Reporting matters. Tips that are never reported to the employer do not appear on the W-2 and are not
                    part of the Schedule 1-A computation, so a{" "}
                    <strong className="text-white">no tax on tips calculator</strong> should always be fed with the
                    reported figure, not with a guess at cash in the apron. The{" "}
                    <a
                        href="https://www.irs.gov/businesses/small-businesses-self-employed/tip-recordkeeping-and-reporting"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--neon-cyan)] hover:underline font-semibold"
                    >
                        IRS Tip Recordkeeping and Reporting
                    </a>{" "}
                    guidance covers what must be reported, who reports it, and which records support the deduction.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    2026 vs 2027 No Tax on Tips Deduction Cap &amp; Phase-Out Table
                </h2>
                <p>
                    Under OBBBA IRC § 224 (tax years 2025–2028), both 2026 and 2027 share the same statutory $25,000
                    per-return deduction cap and MAGI phase-out thresholds. Confirm final IRS Schedule 1-A instructions
                    before filing.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Rule / Threshold</th>
                                <th className="px-4 py-3">2026</th>
                                <th className="px-4 py-3">2027</th>
                                <th className="px-4 py-3">Key Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {NO_TAX_TIPS_2026_2027_TABLE.map((row) => (
                                <tr key={row.item} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{row.item}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{row.year2026}</td>
                                    <td className="px-4 py-3 font-mono text-emerald-400">{row.year2027}</td>
                                    <td className="px-4 py-3 text-slate-400">{row.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    The $25,000 Cap and MAGI Phaseout Table
                </h2>
                <p>
                    The annual cap is $25,000 per return for Single, Head of Household, and Married Filing Jointly filers.
                    Above the MAGI threshold, the cap falls by $100 for every full $1,000 of MAGI. A Single filer at
                    $200,000 is $50,000 over the $150,000 threshold, so the cap drops by $5,000 to $20,000. The reduction
                    hits the cap, not the tips, and the cap can reach zero at $400,000 for Single and Head of Household
                    filers and $550,000 for joint returns.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Filing Status</th>
                                <th className="px-4 py-3">Annual Cap</th>
                                <th className="px-4 py-3">MAGI Threshold</th>
                                <th className="px-4 py-3">Phaseout Effect</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {CAP_ROWS.map((r) => (
                                <tr key={r.status} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.status}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.cap}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.threshold}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.full}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Married Filing Separately is ineligible, exactly as with the overtime deduction. A household that can
                    choose joint filing should compare the shared $25,000 cap and the shared $300,000 threshold before
                    assuming a separate return is better.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Federal and State Tipped Minimum Wage Reference
                </h2>
                <p>
                    The deduction and the wage floor are separate systems, and mixing them up is the most common
                    bookkeeping error in tipped payroll. The FLSA allows a cash wage as low as $2.13 per hour as long as
                    tips bring the worker to at least $7.25 per hour; the gap is the employer tip credit. States that do
                    not allow a tip credit require the full minimum as cash. Either way, if a shift comes up short, the
                    employer owes make-up pay — that obligation is not affected by the new tax deduction.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Jurisdiction</th>
                                <th className="px-4 py-3">Cash Wage</th>
                                <th className="px-4 py-3">Minimum Wage</th>
                                <th className="px-4 py-3">Tip Credit Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {WAGE_ROWS.map((r) => (
                                <tr key={r.state} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.state}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.cash}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.min}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Rates change at the start of the year and can differ by city, so treat the table as a starting point
                    and confirm the current local rate. Tab two of the calculator accepts a custom cash wage and minimum
                    so any jurisdiction can be modeled directly. The deduction caps and phaseout thresholds that sit
                    alongside these wage floors should be checked against the{" "}
                    <a
                        href="https://www.irs.gov/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--neon-cyan)] hover:underline font-semibold"
                    >
                        IRS One Big Beautiful Bill Act (OBBBA) Guidance
                    </a>{" "}
                    for the filing year in question.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Two Worked Examples
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Example 1: Biweekly Restaurant Server
                        </div>
                        <p className="text-xs md:text-sm">
                            $450.00 of voluntary reported tips per biweekly period, Single, MAGI $55,000, 12% bracket.
                            Annual tips are 26 x $450.00 = $11,700.00, well below the $25,000 cap, and MAGI is under the
                            $150,000 threshold, so the allowable deduction is $11,700.00. At 12% that is $1,404.00 of
                            annual federal income tax savings, roughly $54.00 per paycheck.
                        </p>
                    </div>
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Example 2: Self-Employed Salon Stylist
                        </div>
                        <p className="text-xs md:text-sm">
                            $1,100.00 of tips per monthly period, Head of Household, MAGI $185,000, 24% bracket, with
                            $9,000.00 of net tipped business income. Annual tips are 12 x $1,100.00 = $13,200.00. MAGI is
                            $35,000 over the threshold, so the cap falls by $3,500 to $21,500. The self-employed limit
                            binds first: the allowable deduction is $9,000.00, producing $2,160.00 of annual savings.
                        </p>
                    </div>
                </div>
                <p>
                    Note how the second example is capped by business profit rather than by the statutory limit. That is
                    the intended design: the deduction cannot create a loss in the tipped trade.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Tip Reporting, Tip Pools, and Chargebacks
                </h2>
                <p>
                    Only reported tips count. Cash that never reaches the payroll system is outside both the W-2 and the
                    Schedule 1-A computation, so an estimate built on what a worker remembers earning will overstate the
                    deduction. The reliable source is the payroll tip report or the year-end summary, not a mental tally.
                </p>
                <p>
                    Tip pools and tip sharing do not destroy the deduction, but they do move it. When a server tips out a
                    share to a busser or a bartender, the amount received by the recipient becomes that recipient&apos;s
                    qualified tips and leaves the server&apos;s total. The household total is unchanged, the
                    per-person allocation is not, and the cap is applied per return, so pooling can matter when two
                    workers in the same household file separately.
                </p>
                <p>
                    Chargebacks and credit-card processing deductions are a separate question. A tip that is later
                    reversed because a customer disputed the charge is no longer income, and the deduction should follow
                    the corrected amount. If a restaurant deducts a processing fee from the charged tip before paying it
                    out, the net amount received is the safer figure to use.
                </p>
                <p>
                    Finally, remember that the deduction is an income tax deduction, not a payroll tax exemption. It
                    lowers taxable income on the federal return. Withholding on the paycheck will not automatically
                    change, so a worker who wants the benefit during the year rather than at filing needs to adjust
                    withholding deliberately.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Planning Around the Deduction Through the Year
                </h2>
                <p>
                    Because the deduction is claimed on the return rather than applied at the register, the benefit
                    usually arrives at filing time. A worker who wants the cash flow earlier can adjust withholding on
                    Form W-4, but that is a separate decision with its own consequences, so treat the estimate here as
                    planning input rather than as a paycheck instruction.
                </p>
                <p>
                    Seasonal variation matters more for tips than for wages. A resort server who earns most of the year
                    in four summer months will have a very uneven monthly picture, but the cap is annual, so the year-end
                    total is what counts. Track the running total against $25,000 as the season progresses rather than
                    guessing in January.
                </p>
                <p>
                    Two-earner households should model the joint return before assuming the individual cap applies
                    twice. The cap is per return, the threshold is tested against combined MAGI, and a high-earning
                    spouse can push the household into the phaseout range even when the tipped worker&apos;s own income
                    is modest.
                </p>
                <p>
                    Finally, keep the supporting records. Tip reports, payroll summaries, and the schedule that shows
                    which payments were voluntary tips rather than service charges are what make the number defensible
                    if the return is ever questioned.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    FICA, State Taxes, and Verification
                </h2>
                <p>
                    The deduction reduces federal income tax only. Social Security and Medicare payroll taxes still apply
                    to reported tips at 7.65% for the employee, and the employer match is unchanged. State income tax
                    depends on whether a state conforms to the federal adjusted gross income definition, and local wage
                    taxes may differ again, so this page reports a federal-only estimate.
                </p>
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                    Informational estimate only, not legal or tax advice. Rules are effective for tax years 2025–2028.
                    Verify against the IRS Schedule 1-A instructions, your W-2 and tip reports, or a CPA before filing.
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {noTaxOnTipsFaqs.map((faq) => (
                        <details key={faq.question} className="group rounded-xl bg-slate-900/60 border border-white/10 p-4">
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none">
                                {faq.question}
                            </summary>
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">
                    Tax Deduction &amp; Withholding Family
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Link
                        href="/calculator/no-tax-on-overtime"
                        className="rounded-xl border border-[var(--neon-cyan)]/35 bg-slate-900/70 p-4 hover:border-[var(--neon-cyan)] transition space-y-1 block"
                    >
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            No Tax on Overtime Calculator →
                        </div>
                        <p className="text-xs text-slate-300">
                            Model the parallel IRC § 225 half-time (0.5x) overtime deduction up to $12,500 / $25,000 under Schedule 1-A.
                        </p>
                    </Link>
                    <Link
                        href="/calculator/bonus-tax"
                        className="rounded-xl border border-[var(--neon-pink)]/35 bg-slate-900/70 p-4 hover:border-[var(--neon-pink)] transition space-y-1 block"
                    >
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Bonus Tax Calculator →
                        </div>
                        <p className="text-xs text-slate-300">
                            Compare 22% flat supplemental withholding (37% over $1M) vs aggregate paycheck tax, FICA, and 401(k).
                        </p>
                    </Link>
                </div>
                <p className="text-sm">
                    For the gross wage numbers behind a tipped paycheck, use the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay &amp; Time and a Half Calculator
                    </Link>
                    , and model floor revenue per labor hour in the{" "}
                    <Link href="/calculator/restaurant" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Restaurant Productivity Calculator
                    </Link>
                    . Evening and weekend premiums belong in the{" "}
                    <Link href="/calculator/shift-differential" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Shift Differential Calculator
                    </Link>
                    , and the wider output-per-hour framework is in{" "}
                    <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        How to Calculate Productivity: Formula &amp; Examples Guide
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}
