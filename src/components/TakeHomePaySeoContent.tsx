/**
 * @INPUT: Next/Image, Next/Link, takeHomePayFaqs from @/lib/schemas/faqs/takeHomePay
 * @OUTPUT: TakeHomePaySeoContent component for /calculator/take-home-pay
 * @POS: 实得工资精简指南（BL-155 压词数）：联邦/FICA/州税口径、50 州差异、口径边界与 8 条可见 FAQ（与 FAQPage 1:1）
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { takeHomePayFaqs } from "@/lib/schemas/faqs/takeHomePay";

export default function TakeHomePaySeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Take Home Pay Calculator Works in 2026
                </h2>
                <p>
                    This calculator subtracts federal income tax, FICA and state income tax from gross pay. Federal
                    tax runs on gross minus pre-tax deductions minus the standard deduction; FICA is 6.2% of Social
                    Security wages up to $176,100 plus 1.45% Medicare. A 401(k) deferral cuts income tax but not FICA
                    wages; a payroll HSA cuts both.
                </p>
                <div className="my-6 flex justify-center">
                    <Image
                        src="/images/take-home-pay-formula.svg"
                        alt="Take Home Pay Calculator formula diagram showing gross salary minus federal income tax, FICA and state income tax equals net annual take home pay across 50 states"
                        width={800}
                        height={400}
                        className="rounded-xl border border-white/10 w-full max-w-2xl h-auto shadow-2xl"
                        loading="lazy"
                    />
                </div>
            </div>

            <div id="state-differences" className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Take Home Pay Calculator: How Each State Withholds
                </h2>
                <p>
                    Nine states levy no wage income tax — Alaska, Florida, Nevada, New Hampshire, South Dakota,
                    Tennessee, Texas, Washington and Wyoming. Flat-tax states (Colorado 4.4%, Illinois 4.95%) apply
                    one rate; California and New York use a two-tier estimate. The take home pay calculator
                    recalculates all 51 jurisdictions and exports the grid to CSV.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What This Take Home Pay Calculator Does Not Know
                </h2>
                <p>
                    It assumes the standard deduction and ignores other income, credits, itemized deductions, local
                    taxes and benefits beyond the fields above. The{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>{" "}
                    adds the employer payroll taxes and overhead, the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    turns salary into revenue per employee, and the{" "}
                    <Link href="/calculator/exempt-vs-non-exempt" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Exempt vs Non-Exempt Calculator
                    </Link>{" "}
                    runs the FLSA tests before a salary covers every hour. For single paycheck math, 26 vs. 27 pay
                    periods, and employer FICA + FUTA cost, open the{" "}
                    <Link href="/calculator/biweekly-payroll" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Payroll Calculator
                    </Link>
                    , and track 14-day hourly shifts in the{" "}
                    <Link href="/calculator/biweekly-time-card" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Time Card Calculator
                    </Link>
                    . Leaving a job with unused vacation hours? Estimate gross and after-tax cash-out with the{" "}
                    <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO payout calculator
                    </Link>{" "}
                    or model a full layoff package in the{" "}
                    <Link href="/calculator/severance-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        severance pay calculator
                    </Link>
                    . To compare 22% flat vs. aggregate withholding on year-end awards, open the{" "}
                    <Link href="/calculator/bonus-tax" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        bonus tax calculator
                    </Link>
                    , and track tax-free IRS work driving claims with the{" "}
                    <Link href="/calculator/mileage-reimbursement" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        mileage reimbursement calculator
                    </Link>
                    . Working in hospitality or service? Estimate{" "}
                    <Link href="/calculator/no-tax-on-tips" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        tipped wage &amp; no tax on tips
                    </Link>{" "}
                    deductions under IRS Schedule 1-A. If you work eligible FLSA overtime, model your federal half-time
                    premium savings with the{" "}
                    <Link href="/calculator/no-tax-on-overtime" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        2026 &amp; 2027 overtime tax exemption calculator
                    </Link>
                    . When the question is output per paid hour rather than take-home pay, start from the{" "}
                    <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity calculator
                    </Link>
                    .
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {takeHomePayFaqs.map((faq) => (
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
