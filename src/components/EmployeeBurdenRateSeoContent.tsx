/**
 * @INPUT: Next/Link, employeeBurdenRateFaqs from @/lib/schemas/faqs/employeeBurdenRate
 * @OUTPUT: EmployeeBurdenRateSeoContent component for /calculator/employee-burden-rate（含 Payroll Burden Calculator H2 与 Fully Burdened Rate 22%/28%/35% 对照表）
 * @POS: 员工负担率深度指南：负担率与 Fully Loaded 乘数口径、间接成本明细、Payroll Burden / Labor Burden 拆解、Fully Burdened Rate 对照表、行业基准对比与 10 条可见 FAQ
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { employeeBurdenRateFaqs } from "@/lib/schemas/faqs/employeeBurdenRate";

const FULLY_BURDENED_ROWS = [
    { base: 20, p22: "24.40", p28: "25.60", p35: "27.00" },
    { base: 25, p22: "30.50", p28: "32.00", p35: "33.75" },
    { base: 35, p22: "42.70", p28: "44.80", p35: "47.25" },
    { base: 45, p22: "54.90", p28: "57.60", p35: "60.75" },
    { base: 60, p22: "73.20", p28: "76.80", p35: "81.00" },
];

export default function EmployeeBurdenRateSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Burden rate is built from the rates and benefit amounts you enter; it does not
                replace a payroll provider quote, a workers comp audit or advice from a CPA. Benchmark ranges are
                typical planning bands, not statutory requirements.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Employee Burden Rate Formula: Indirect Cost ÷ Direct Wages
                </h2>
                <p>
                    An employee burden rate expresses every indirect cost of employment as a percentage of direct
                    wages. Add payroll taxes, workers comp, health insurance, other benefits, paid leave and training or
                    tools to get total indirect burden, divide by annual salary and multiply by 100. A $100,000 salary
                    carrying $26,619 of indirect costs has a 26.62% burden rate.
                </p>
                <p>
                    The fully loaded multiplier is the same idea in a different shape: total fully loaded cost divided by
                    direct wages. With $100,000 in wages and $26,619 in burden, the multiplier is 1.266x. The multiplier
                    always includes the 1.0x base wage, which is why a 32% burden rate equals a 1.32x multiplier and why
                    the multiplier is never below 1.0x when any burden exists.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Burden Rate = (Indirect Costs ÷ Direct Wages) × 100 · Multiplier = (Wages + Indirect Costs) ÷ Wages
                    </code>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What Goes Into Fully Loaded Labor Cost
                </h2>
                <p>
                    The six indirect lines in this calculator cover the costs that scale with employment: employer
                    payroll taxes (FICA at 7.65% plus unemployment taxes), workers comp insurance, health insurance,
                    other benefits such as 401(k) match and dental or life coverage, paid leave, and training or tools.
                    Paid leave is priced at daily salary — annual salary divided by 260 workdays — times paid days off,
                    because the employer pays for days the employee is not producing.
                </p>
                <p>
                    Fully loaded cost stops at the person. Rent, utilities, management salaries, software licenses and
                    marketing are overhead, not burden. If you need a billing rate that covers both, add overhead and
                    profit on top of the fully loaded hourly cost rather than inflating the burden rate.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Fully Loaded Hourly Cost and Industry Benchmarks
                </h2>
                <p>
                    Divide fully loaded annual cost by annual hours to get the fully loaded hourly cost. A $126,619
                    employee working 40 hours a week for 52 weeks costs $60.87 per hour, versus $48.08 for the base wage
                    alone — a $12.79 burden per hour. That hourly number is the one to use when pricing a contract, a
                    bid or a billable rate.
                </p>
                <p>
                    Burden rates vary widely by industry. Technology and retail typically run 18% to 30%, professional
                    services 25% to 40%, healthcare 28% to 42%, manufacturing 30% to 45%, and construction 35% to 50%
                    where workers comp is the largest single line. The benchmark table on this page flags whether your
                    burden rate sits below, within or above each range so you can spot an under- or over-estimate before
                    you price.
                </p>
                <p>
                    To compare the loaded cost against a contractor quote, the{" "}
                    <Link href="/calculator/contractor-vs-employee-cost" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Contractor vs Employee Cost Calculator
                    </Link>{" "}
                    turns the same numbers into a breakeven 1099 hourly rate. The{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>{" "}
                    adds overhead on top of payroll, and the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    measures the revenue each fully loaded employee returns.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Payroll Burden Calculator: FICA, SUTA, Benefits &amp; Overhead
                </h2>
                <p>
                    A payroll burden calculator adds the statutory employer taxes first: employer FICA at 7.65% of
                    wages (6.2% Social Security up to the annual wage base plus 1.45% Medicare on every dollar), FUTA at
                    an effective 0.6% on the first $7,000 of wages after the state credit, and SUTA at the state
                    experience rate. It then layers the labor burden lines that vary by employer — workers comp by
                    class code, health insurance, 401(k) match, paid leave and training.
                </p>
                <p>
                    Two employers paying the same $25/hr base wage can carry very different labor burden. An office role
                    with a low workers comp class code, a modest 401(k) match and standard PTO often lands near 22%,
                    while a construction crew with a high workers comp rate, paid leave and tool allowances can pass
                    35%.
                </p>
                <h3 className="font-display text-xl font-bold text-white">
                    Fully Burdened Rate Comparison Table (22% / 28% / 35% Employer Burden)
                </h3>
                <p>
                    True hourly labor cost = base hourly wage × (1 + employer burden rate). Use the table to convert a
                    posted wage into the fully burdened rate you should budget, bid or compare against a contractor
                    quote.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            Fully burdened hourly rate = base hourly wage × (1 + burden rate), rounded to cents.
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Base hourly wage</th>
                                <th className="px-4 py-3">22% burden</th>
                                <th className="px-4 py-3">28% burden</th>
                                <th className="px-4 py-3">35% burden</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm font-mono tabular-nums">
                            {FULLY_BURDENED_ROWS.map((row) => (
                                <tr key={row.base} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{`$${row.base}/hr`}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)]">{`$${row.p22}`}</td>
                                    <td className="px-4 py-3 text-emerald-300">{`$${row.p28}`}</td>
                                    <td className="px-4 py-3 text-[var(--neon-pink)]">{`$${row.p35}`}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Worked example: a $25/hr employee at a 28% burden rate costs $25 × 1.28 = $32.00 per hour fully
                    burdened, while the same wage at a 35% burden rate costs $33.75 per hour. The 13-point spread is
                    about $3,640 a year across 2,080 hours.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Use the Burden Rate in a Bid or Budget
                </h2>
                <p>
                    Start from the fully loaded hourly cost, add the overhead allocation for the role, then add your
                    target profit margin to reach a billable rate. A $60.87 fully loaded hourly cost with 25% overhead
                    allocation is $76.09; a 20% margin on price pushes the billable rate near $95. Rounding to a clean
                    number after the math keeps the bid defensible instead of guessed. For recurring janitorial
                    proposals, feed that loaded hourly cost straight into the{" "}
                    <Link href="/calculator/commercial-cleaning-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        commercial cleaning pricing calculator
                    </Link>
                    , and track separate tax-free field driving allowances with the{" "}
                    <Link href="/calculator/mileage-reimbursement" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        mileage reimbursement calculator
                    </Link>
                    . For hourly custodial staffing estimates, check the{" "}
                    <Link href="/calculator/cleaning-services" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        janitorial cleaning labor rate calculator
                    </Link>
                    , and when budgeting camera shoots or editors, open the{" "}
                    <Link href="/calculator/video-production" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        freelance &amp; video crew day-rate calculator
                    </Link>
                    .
                </p>
                <p>
                    Review the burden rate once a year and whenever health premiums, workers comp rates or payroll taxes
                    change. Export the CSV to keep a dated record of the assumptions behind each bid, and copy the share
                    link so a colleague can reopen the exact same inputs.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {employeeBurdenRateFaqs.map((faq) => (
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
