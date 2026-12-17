/**
 * @INPUT: Next/Image, Next/Link, takeHomePayFaqs from @/lib/schemas/faqs/takeHomePay
 * @OUTPUT: TakeHomePaySeoContent component for /calculator/take-home-pay
 * @POS: 实得工资深度指南：2026 联邦税与 FICA 口径、50 州差异、401(k)/HSA 影响、双周薪换算、免责与 8 条可见 FAQ（BL-131 去连字符 + 主词词组落地）
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { takeHomePayFaqs } from "@/lib/schemas/faqs/takeHomePay";

export default function TakeHomePaySeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                2026 tax year baseline · Informational estimate only, not tax advice. Federal figures use a simplified
                2026 bracket table and the 2026 FICA wage base; state figures use published 2026 planning rates. Confirm
                the current federal and state rules with the IRS, your state department of revenue, and a qualified tax
                professional before you make a financial decision.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Take Home Pay Calculator Works in 2026
                </h2>
                <p>
                    This take home pay calculator subtracts three separate layers of payroll tax from your gross pay.
                    Federal income tax is progressive: the calculator subtracts your pre-tax deductions and the standard
                    deduction, then runs the remainder through the 2026 bracket table. FICA is flat on the way up and
                    capped on Social Security: 6.2% on wages up to $176,100, plus 1.45% Medicare on every dollar, plus
                    the 0.9% additional Medicare surtax above $200,000 for single and head of household filers or
                    $250,000 for married couples filing jointly. State income tax is the third layer, and it is the
                    layer that moves the most between states.
                </p>
                <p>
                    A $100,000 salary for a single filer in Texas illustrates the arithmetic the take home pay calculator
                    runs. Pre-tax deductions are zero and the standard deduction is $16,100, so federal taxable income is
                    $83,900. That lands in the 22% bracket and produces $13,170 of federal income tax. FICA is $6,200 of
                    Social Security plus $1,450 of Medicare, or $7,650, because the salary is below the $176,100 wage
                    base. Texas has no wage income tax, so take home pay is $79,180 a year, about $6,598 a month, $3,045
                    biweekly and $1,523 a week.
                </p>
                <p>
                    Move the same salary to a state with a graduated income tax and the state line appears. That is why
                    the calculator prints the federal, FICA and state lines separately instead of one blended tax
                    number: you can see exactly which layer is eating the paycheck before you renegotiate, relocate or
                    change a deferral election.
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
                    Nine states have no wage income tax at all — Alaska, Florida, Nevada, New Hampshire, South Dakota,
                    Tennessee, Texas, Washington and Wyoming — so a worker there pays only federal income tax and FICA.
                    New Hampshire still taxes interest and dividends, but not wages. Every other state and the District
                    of Columbia takes a cut, either at a flat rate or on a graduated schedule.
                </p>
                <p>
                    Flat-tax states are easy to model: Colorado at 4.4%, Illinois at 4.95%, Pennsylvania at 3.07% and
                    Michigan at 4.25% apply one rate to taxable wages. Graduated states need an estimate, and the
                    calculator uses a two-tier model: a typical effective rate on the first $150,000 of taxable wages
                    and the state&apos;s top marginal rate on the rest. California and New York both sit above 10% at the
                    top, which is why they land near the bottom of the 50-state table while the nine no-tax states sit at
                    the top.
                </p>
                <p>
                    The comparison table on this page recalculates all 51 jurisdictions for your salary, filing status and
                    deductions, then shows the annual difference against whichever state you selected. Export it as CSV
                    if you want to model a relocation or a remote-work policy, and remember that city and local taxes
                    such as New York City&apos;s are not included in the state figure.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What 401(k) and HSA Contributions Change in the Take Home Pay Calculator
                </h2>
                <p>
                    Pre-tax deferrals are not all treated the same. A traditional 401(k) contribution lowers your federal
                    and state taxable income but does not lower FICA wages, so a $10,000 deferral saves income tax while
                    Social Security and Medicare are still calculated on the full salary. An HSA contributed through
                    payroll is the better dollar to defer: it lowers federal and state taxable income and FICA wages at
                    the same time.
                </p>
                <p>
                    The take home pay calculator applies that difference directly, and it caps total deductions at gross
                    pay so a large deferral can never produce a negative paycheck. If you are weighing a raise against a
                    deferral, run both numbers and compare the net annual figure rather than the gross offer.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What This Take Home Pay Calculator Does Not Know
                </h2>
                <p>
                    It does not know your other income, itemized deductions, credits, dependents, local taxes or
                    non-payroll benefits, and it assumes the standard deduction. It does not model employer matching,
                    state disability insurance, or the many state-specific quirks such as local earned income taxes. It
                    also uses a simplified federal table rather than the exact percentage-method withholding tables in
                    IRS Publication 15-T, so your real paycheck can differ by a small amount each period.
                </p>
                <p>
                    Treat every number as a planning estimate, then confirm the real withholding with payroll. For the
                    employer side of the same payroll, the{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>{" "}
                    adds the FICA match, FUTA, SUTA, benefits and overhead. If you are measuring what a role returns
                    rather than what it costs, the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    turns the same salary into revenue per employee and net profit per FTE. And if you are paid a salary
                    and want to know whether the role is actually exempt from overtime rules, the{" "}
                    <Link href="/calculator/exempt-vs-non-exempt" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Exempt vs Non-Exempt Calculator
                    </Link>{" "}
                    runs the three FLSA tests before you assume the salary covers every hour.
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
