/**
 * @INPUT: Next/Link, lotteryTaxFaqs from @/lib/schemas/faqs/lotteryTax
 * @OUTPUT: LotteryTaxSeoContent component for /calculator/lottery-tax
 * @POS: 彩票税深度指南：24% 预扣 ≠ 最终税负、一次性 vs 年金、50 州口径、公式 SVG（alt 含主词）、年金数学（#annuity-math）、免责与 8 条可见 FAQ（BL-131）
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { lotteryTaxFaqs } from "@/lib/schemas/faqs/lotteryTax";

export default function LotteryTaxSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Informational estimate only, not tax, legal, or financial advice. Federal figures use a simplified 2026
                bracket table and state figures use published top marginal rates; both change. Confirm the current
                federal and state rules with the IRS, your state department of revenue, and a qualified tax
                professional before you claim a prize.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Lottery Tax Calculator: Why 24% Withholding Is Not the Final Tax
                </h2>
                <p>
                    The single most expensive misunderstanding about lottery prizes is that the 24% the IRS withholds
                    at payout is the tax. It is not. Withholding is a prepayment, exactly like the federal tax taken
                    out of a paycheck, and the real bill is calculated on your total taxable income when you file. A
                    large prize pushes almost the entire amount into the top federal brackets, so the gap between 24%
                    withheld and the actual liability is measured in millions.
                </p>
                <p>
                    On a $100 million jackpot taken as a 52% cash option, the cash payment is $52 million. The lottery
                    withholds roughly $12.5 million at 24%, while the estimated federal tax at the top 37% bracket is
                    closer to $19.2 million. That leaves a shortfall of about $6.7 million due with the return. Anyone
                    who budgets from the withheld amount alone ends up short at filing time, which is why the warning
                    banner at the top of this page shows the shortfall before the net cash number.
                </p>
                <div className="my-6 flex justify-center">
                    <Image
                        src="/images/lottery-tax-formula.svg"
                        alt="Lottery tax calculator diagram comparing lump sum vs 30-year annuity payouts, 24% federal withholding, estimated federal tax, and state lottery tax"
                        width={800}
                        height={400}
                        className="rounded-xl border border-white/10 w-full max-w-2xl h-auto shadow-2xl"
                        loading="lazy"
                    />
                </div>
                <p>
                    State tax is a second, separate layer. Nine states have no state income tax at all — Alaska,
                    Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming — and
                    California and Delaware tax income but explicitly exempt lottery winnings. Every other state and
                    the District of Columbia tax prizes, usually at the top marginal rate. Use the searchable table on
                    this page, or export it as CSV, to see the difference your state makes.
                </p>
            </div>

            <div id="annuity-math" className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the 30-Year Annuity Is Calculated
                </h2>
                <p>
                    The advertised jackpot is not a pile of cash. It is the total of thirty annual payments, and those
                    payments usually grow about 5% per year so the first check is the smallest and the last is the
                    largest. Because the total is fixed, a steeper annual increase means a smaller first payment. The
                    calculator solves the first payment so the thirty payments add up to the advertised jackpot exactly,
                    then applies withholding, estimated federal tax, and state tax to each payment separately.
                </p>
                <p>
                    That per-year taxation is the reason the annuity often keeps a larger share of the headline
                    number. A $100 million annuity pays roughly $1.5 million in year one, and each payment is taxed in
                    the year you receive it rather than all at once. The lump sum is taxed in a single year at the
                    highest brackets, which is why its effective rate is higher even though the cash arrives
                    immediately.
                </p>
                <p>
                    The annuity is not free money either. You are locked into the lottery&apos;s payment schedule, you
                    inherit its investment risk, and thirty years of inflation erodes the later payments. Compare the
                    two net columns above rather than the advertised jackpot, and export the annuity schedule as CSV if
                    you want to model a different growth assumption or a different state.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What This Calculator Does Not Know
                </h2>
                <p>
                    It does not know your other income, deductions, credits, dependents, or local taxes, and it assumes
                    the standard deduction. It does not know whether you will move to another state after winning,
                    whether your state allows a credit for taxes paid elsewhere, or whether a trust or entity claims
                    the prize on your behalf. Residency rules alone can change the state bill substantially.
                </p>
                <p>
                    It also uses a simplified 2026 federal table and published state top marginal rates rather than
                    the exact withholding formulas each lottery operator applies. Treat every number as a planning
                    estimate, then have a CPA or tax attorney run the real return. The cost of a professional review
                    is trivial next to the shortfall this page is warning you about.
                </p>
                <p>
                    For the other 2026 federal rules that change what workers keep, see the{" "}
                    <Link href="/calculator/no-tax-on-overtime" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        No Tax on Overtime Calculator
                    </Link>{" "}
                    and the{" "}
                    <Link href="/calculator/no-tax-on-tips" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        No Tax on Tips Calculator
                    </Link>
                    . If you are deciding how to staff a business instead, the{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>{" "}
                    shows the fully loaded payroll cost behind every hire.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {lotteryTaxFaqs.map((faq) => (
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
