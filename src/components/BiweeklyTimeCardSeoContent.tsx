/**
 * [INPUT]: next/link；PayrollClusterLinks；biweeklyTimeCardFaqs
 * [OUTPUT]: 导出 BiweeklyTimeCardSeoContent —— /calculator/biweekly-time-card 权威内容区（覆盖 biweekly timesheet calculator、FLSA 独立计周对照、8 条 1:1 FAQ 与集群互链）
 * [POS]: src/components 的服务端 SEO 内容组件，零客户端 JS 体积，FAQ 与 FAQPage JSON-LD 1:1 同步
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/schemas/faqs/biweeklyTimeCard.ts 保持同步
 */
import React from "react";
import Link from "next/link";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";
import { biweeklyTimeCardFaqs } from "@/lib/schemas/faqs/biweeklyTimeCard";

export default function BiweeklyTimeCardSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Why a Biweekly Timesheet Calculator Must Split Week 1 and Week 2
                </h2>
                <p>
                    Employers paid on a two-week cycle often assume overtime starts after 80 hours in a pay period.
                    Under the federal Fair Labor Standards Act (FLSA), that shortcut is illegal for non-exempt workers.
                    Every <strong className="text-white">biweekly timesheet calculator</strong> must evaluate each
                    7-day workweek independently against the 40-hour threshold before summing both weeks into gross pay.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm tabular-nums">
                        <thead className="bg-slate-900/90 text-xs uppercase font-mono text-white">
                            <tr>
                                <th className="px-4 py-3">Method</th>
                                <th className="px-4 py-3">Week 1</th>
                                <th className="px-4 py-3">Week 2</th>
                                <th className="px-4 py-3">Regular Hrs</th>
                                <th className="px-4 py-3">Overtime Hrs</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 font-mono">
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-sans font-semibold text-emerald-300">FLSA Compliant (This Tool)</td>
                                <td className="px-4 py-3">45.00</td>
                                <td className="px-4 py-3">35.00</td>
                                <td className="px-4 py-3 text-white">75.00</td>
                                <td className="px-4 py-3 text-amber-300">5.00</td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-sans font-semibold text-rose-400">Incorrect 80-Hr Pooling</td>
                                <td className="px-4 py-3">45.00</td>
                                <td className="px-4 py-3">35.00</td>
                                <td className="px-4 py-3">80.00</td>
                                <td className="px-4 py-3 text-rose-400">0.00 (Violation)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    From Biweekly Time Card to Net Paycheck
                </h2>
                <p>
                    Once both weeks are verified, run your gross totals through the{" "}
                    <Link href="/calculator/biweekly-payroll" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Payroll Calculator
                    </Link>{" "}
                    to estimate 2026 federal withholding, FICA, state tax, and employer payroll cost. For day-by-day
                    task logs with billable client rates, open the{" "}
                    <Link href="/calculator/hours-tracker" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Hours Tracker
                    </Link>
                    ; for annual salary tax comparison across all 50 states, check the{" "}
                    <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Take Home Pay Calculator
                    </Link>
                    ; and to confirm whether a role qualifies for overtime rules, run the{" "}
                    <Link href="/calculator/exempt-vs-non-exempt" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Exempt vs Non-Exempt Calculator
                    </Link>
                    . Track vacation earned per hour worked with the{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        hourly PTO and vacation accrual calculator
                    </Link>
                    .
                </p>
            </div>

            <PayrollClusterLinks current="biweekly-time-card" />

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {biweeklyTimeCardFaqs.map((faq) => (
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
