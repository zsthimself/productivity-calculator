/**
 * [INPUT]: next/link；PayrollClusterLinks；biweeklyPayrollFaqs
 * [OUTPUT]: 导出 BiweeklyPayrollSeoContent —— /calculator/biweekly-payroll 权威内容区（26 vs 27 期说明、税前扣除与雇主成本表、8 条 1:1 FAQ 与集群互链）
 * [POS]: src/components 的服务端 SEO 内容组件，零客户端 JS 体积，FAQ 与 FAQPage JSON-LD 1:1 同步
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/schemas/faqs/biweeklyPayroll.ts 保持同步
 */
import React from "react";
import Link from "next/link";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";
import { biweeklyPayrollFaqs } from "@/lib/schemas/faqs/biweeklyPayroll";

export default function BiweeklyPayrollSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimator only, not tax or legal advice · 2026 federal withholding baseline ($176,100 Social Security
                wage base, 0.6% FUTA on first $7,000). Confirm final withholdings, state unemployment (SUTA), and local
                taxes in your payroll software.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    26 vs. 27 Biweekly Pay Periods &amp; Pre-Tax Deduction Order
                </h2>
                <p>
                    Because a calendar year has 365 days (52 weeks plus 1 day, or 2 in a leap year), biweekly schedules
                    normally issue <strong className="text-white">26 paychecks</strong>. Roughly every 11 years,
                    calendar drift produces a <strong className="text-white">27-pay-period year</strong>. Salaried
                    employers either divide annual salary by 27 for that year or pay an extra biweekly check at the
                    regular rate.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase font-mono text-white">
                            <tr>
                                <th className="px-4 py-3">Item</th>
                                <th className="px-4 py-3">Federal Tax</th>
                                <th className="px-4 py-3">State Tax</th>
                                <th className="px-4 py-3">FICA (SS + Medicare)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-semibold text-white">Traditional 401(k)</td>
                                <td className="px-4 py-3 text-emerald-300">Exempt</td>
                                <td className="px-4 py-3 text-emerald-300">Exempt</td>
                                <td className="px-4 py-3 text-amber-300">Taxable</td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-semibold text-white">Section 125 Health Insurance</td>
                                <td className="px-4 py-3 text-emerald-300">Exempt</td>
                                <td className="px-4 py-3 text-emerald-300">Exempt</td>
                                <td className="px-4 py-3 text-emerald-300">Exempt</td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-semibold text-white">Employer FICA + FUTA</td>
                                <td className="px-4 py-3 text-slate-400">N/A (Employer)</td>
                                <td className="px-4 py-3 text-slate-400">N/A (Employer)</td>
                                <td className="px-4 py-3 text-white">7.65% + 0.6% ($7k cap)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Connected Biweekly Payroll &amp; Compliance Tools
                </h2>
                <p>
                    Need to punch in daily shifts across Week 1 and Week 2 first? Use the{" "}
                    <Link href="/calculator/biweekly-time-card" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Time Card Calculator
                    </Link>{" "}
                    to enforce the FLSA 40-hour workweek cap. To compare annual net pay across all 50 states plus DC,
                    open the{" "}
                    <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Take Home Pay Calculator
                    </Link>
                    , and before putting any employee on fixed biweekly salary, verify classification with the{" "}
                    <Link href="/calculator/exempt-vs-non-exempt" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Exempt vs Non-Exempt Calculator
                    </Link>
                    . For final-paycheck unused vacation cash-out with supplemental withholding, open the{" "}
                    <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO payout calculator
                    </Link>
                    , or compare IRS 22% flat vs. aggregate paycheck withholding on bonuses in the{" "}
                    <Link href="/calculator/bonus-tax" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        bonus tax calculator
                    </Link>
                    . When the question is output per paid hour rather than pay, the{" "}
                    <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity calculator
                    </Link>{" "}
                    covers labor and shift efficiency. Plan leave balances on a two-week schedule with the{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        biweekly PTO accrual calculator
                    </Link>
                    , and size eligible half-time deductions using{" "}
                    <Link href="/calculator/no-tax-on-overtime" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        IRS Schedule 1-A overtime tax savings
                    </Link>
                    .
                </p>
            </div>

            <PayrollClusterLinks current="biweekly-payroll" />

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {biweeklyPayrollFaqs.map((faq) => (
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
