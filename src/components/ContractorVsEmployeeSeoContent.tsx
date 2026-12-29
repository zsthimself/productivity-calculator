/**
 * @INPUT: Next/Link, contractorVsEmployeeFaqs from @/lib/schemas/faqs/contractorVsEmployee
 * @OUTPUT: ContractorVsEmployeeSeoContent component for /calculator/contractor-vs-employee-cost
 * @POS: 1099 承包商 vs W-2 雇员成本深度指南：2026 雇主 FICA 与工资基数、FUTA/SUTA、医保/401(k)/PTO、盈亏平衡倍数与 8 条可见 FAQ
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { contractorVsEmployeeFaqs } from "@/lib/schemas/faqs/contractorVsEmployee";

export default function ContractorVsEmployeeSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                2026 tax year baseline · Informational estimate only, not tax or legal advice. Federal figures use the
                2026 employer FICA rates and the $176,100 Social Security wage base; FUTA/SUTA use the standard $7,000
                wage base. Worker classification depends on IRS and state control tests, not cost. Confirm current rules
                with the IRS, your state labor agency and a qualified tax professional.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Contractor vs Employee Cost in 2026: The Full W-2 Cost Stack
                </h2>
                <p>
                    Comparing a 1099 hourly rate with a W-2 salary by multiplying the salary by 2,080 hours is the most
                    common budgeting mistake in small business. The W-2 employer pays far more than base salary:
                    employer FICA of 7.65% (6.2% Social Security up to the $176,100 wage base plus 1.45% Medicare on
                    every dollar), FUTA at 0.6% of the first $7,000, state unemployment tax (SUTA), health insurance, a
                    401(k) match, paid time off and equipment or software.
                </p>
                <p>
                    On a $100,000 salary, that stack adds roughly 26% to payroll and produces a true annual cost near
                    $126,000. The calculator itemizes every line so you can see which cost is driving the gap — health
                    insurance and PTO usually outrank FUTA/SUTA, while employer FICA is a fixed 7.65% until the wage base
                    is reached.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Employer FICA = 6.2% × min(Salary, $176,100) + 1.45% × Salary
                    </code>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Employer FICA and the $176,100 Social Security Wage Base
                </h2>
                <p>
                    Employer FICA is two taxes with different ceilings. Social Security is 6.2% of wages only up to the
                    2026 wage base of $176,100 — that caps the employer share at $10,918.20. Medicare is 1.45% of every
                    dollar with no cap. At a $100,000 salary the employer pays $6,200 plus $1,450, or $7,650. At
                    $300,000 the Social Security portion stays capped at $10,918.20 while Medicare grows to $4,350, for
                    $15,268.20 total.
                </p>
                <p>
                    That ceiling is why employer FICA as a percentage of salary falls as pay rises, and why a
                    high-salary W-2 role can look cheaper on a percentage basis than a mid-salary role with the same
                    benefits. The calculator applies the cap automatically, so entering a salary above $176,100 will not
                    overstate Social Security tax.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Breakeven 1099 Hourly Rate: Why the Typical Multiplier Is 1.25x–1.40x
                </h2>
                <p>
                    The breakeven 1099 hourly rate is the fully loaded W-2 cost divided by the contractor hours per
                    year. Divide that breakeven rate by the W-2 base hourly rate to get the breakeven multiplier. For a
                    $100,000 salary with standard benefits, the breakeven rate lands near $60.60 per hour against a
                    $48.08 base — a multiplier of about 1.26x. Most employers land between 1.25x and 1.40x once taxes,
                    health insurance, 401(k) match, paid leave and equipment are included.
                </p>
                <p>
                    A contractor quoting below the breakeven multiplier costs less than the employee, but also pays
                    self-employment tax (15.3% on net earnings, with the Social Security portion capped at $176,100),
                    buys their own health insurance and takes unpaid vacation. That is why many experienced contractors
                    price at the upper half of the range or higher. Use the breakeven rate as the anchor for the
                    negotiation, not as a rule to impose.
                </p>
                <p>
                    For the employer-side burden view of the same salary, the{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Burden Rate Calculator
                    </Link>{" "}
                    breaks out burden rate and fully loaded hourly cost. To separate FICA, SUTA, workers comp and
                    benefits line by line, open the{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        payroll burden calculator
                    </Link>
                    , and the{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>{" "}
                    adds overhead on top of payroll. If you want to compare what the worker keeps, the{" "}
                    <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Take Home Pay Calculator
                    </Link>{" "}
                    shows net pay after federal, FICA and state tax, while the{" "}
                    <Link href="/calculator/mileage-reimbursement" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        mileage reimbursement calculator
                    </Link>{" "}
                    prices tax-free W-2 Accountable Plan travel versus 1099 Schedule C business miles.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What the Cost Comparison Does Not Include
                </h2>
                <p>
                    It does not model state-specific SUTA experience rates beyond the rate you enter, workers comp,
                    retirement plan administrative fees, payroll software, recruiting costs, or the legal risk of
                    misclassifying a worker. It also assumes a full 2,080-hour year; part-time and project-based
                    engagements need the contractor hours field adjusted.
                </p>
                <p>
                    Treat the result as a planning estimate: compare total employer cost with the contractor annual
                    cost, read the breakeven multiplier, then confirm classification and tax treatment with a qualified
                    professional before changing how a worker is paid. Export the CSV to attach the full line-item
                    breakdown to a budget or an offer review.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {contractorVsEmployeeFaqs.map((faq) => (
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
