/**
 * [INPUT]: next/link；PayrollClusterLinks；bonusTaxFaqs
 * [OUTPUT]: 导出 BonusTaxSeoContent —— /calculator/bonus-tax 权威内容区（合规声明、3步HowTo、800x400公式SVG、Percentage vs Aggregate 对比表、FICA/401(k) 规则、速查表、7条1:1 FAQ 与集群互链）
 * [POS]: src/components 的服务端 SEO 内容组件，零客户端 JS 体积，FAQ 与 FAQPage JSON-LD 1:1 逐字同步
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/schemas/faqs/bonusTax.ts 保持 1:1 同步
 */
import React from "react";
import Link from "next/link";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";
import { bonusTaxFaqs } from "@/lib/schemas/faqs/bonusTax";

const QUICK_BONUS_ROWS = [
    { bonus: "$2,500", fed22: "$550.00", fica: "$191.25", state5: "$125.00", net: "$1,633.75" },
    { bonus: "$5,000", fed22: "$1,100.00", fica: "$382.50", state5: "$250.00", net: "$3,267.50" },
    { bonus: "$10,000", fed22: "$2,200.00", fica: "$765.00", state5: "$500.00", net: "$6,535.00" },
    { bonus: "$25,000", fed22: "$5,500.00", fica: "$1,912.50", state5: "$1,250.00", net: "$16,337.50" },
    { bonus: "$50,000", fed22: "$11,000.00", fica: "$3,825.00", state5: "$2,500.00", net: "$32,675.00" },
];

export default function BonusTaxSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-4 text-xs md:text-sm text-slate-300">
                <strong className="text-amber-300">Planning Reference Only:</strong> This bonus tax calculator models
                2026 IRS Publication 15 withholding rules for informational planning and is not tax or legal advice.
                Actual paycheck deductions depend on your employer&apos;s payroll method, Form W-4 elections, local
                taxes, and annual Form 1040 reconciliation.
            </div>

            {/* 3-Step HowTo Guide */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Use This Bonus Tax Calculator in 3 Steps
                </h2>
                <p>
                    Bonuses, commissions, and performance awards are classified as{" "}
                    <strong className="text-white">supplemental wages</strong> under IRS Publication 15 (Section 7).
                    This <strong className="text-white">bonus tax calculator</strong> compares both IRS federal
                    withholding methods side by side—plus 2026 FICA caps, traditional 401(k) deferrals, and state tax—so
                    you know what will hit your bank account before payday.
                </p>
                <ol className="grid gap-4 md:grid-cols-3">
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-[var(--neon-cyan)] font-bold">Step 1 · Bonus &amp; YTD</div>
                        <h3 className="font-display text-base font-bold text-white">Enter Bonus &amp; YTD Wages</h3>
                        <p className="text-xs leading-relaxed">
                            Enter your gross bonus, any prior YTD bonuses (to detect the mandatory{" "}
                            <strong className="text-white">$1M 37% tier</strong>), and YTD regular wages (to track the{" "}
                            <strong className="text-white">2026 $184,500 Social Security cap</strong>).
                        </p>
                    </li>
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-emerald-400 font-bold">Step 2 · Deductions</div>
                        <h3 className="font-display text-base font-bold text-white">Set 401(k) &amp; State Rate</h3>
                        <p className="text-xs leading-relaxed">
                            Enter your traditional pre-tax <strong className="text-white">401(k) deferral %</strong>{" "}
                            (lowers federal and state tax, not FICA) and your{" "}
                            <strong className="text-white">state supplemental tax rate</strong> (0% in TX, FL, WA, NV).
                        </p>
                    </li>
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-amber-300 font-bold">Step 3 · Compare</div>
                        <h3 className="font-display text-base font-bold text-white">Compare Flat 22% vs Aggregate</h3>
                        <p className="text-xs leading-relaxed">
                            Compare <strong className="text-white">Percentage Method</strong> take-home against{" "}
                            <strong className="text-white">Aggregate Method</strong> combined-paycheck withholding, then
                            export the breakdown to CSV.
                        </p>
                    </li>
                </ol>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/bonus-tax-formula.svg"
                        alt="Bonus tax calculator formula diagram showing $10,000 bonus minus 22% federal supplemental tax, 5% state tax, and 7.65% FICA equals $6,535 estimated net bonus"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
            </div>

            {/* Percentage vs Aggregate + FICA/401k Details */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    IRS Percentage Method (22% / 37%) vs. Aggregate Method
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-slate-900/70 border border-white/10 p-5 space-y-2">
                        <h3 className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Percentage Method (Flat Supplemental Rate)
                        </h3>
                        <p className="text-xs sm:text-sm">
                            Used when payroll issues the bonus as a separate check or separately itemizes it. Federal
                            withholding is a flat <strong className="text-white">22%</strong> on cumulative supplemental
                            wages up to <strong className="text-white">$1,000,000</strong> and a mandatory{" "}
                            <strong className="text-white">37%</strong> on any supplemental dollars above $1,000,000.
                        </p>
                    </div>
                    <div className="rounded-xl bg-slate-900/70 border border-white/10 p-5 space-y-2">
                        <h3 className="font-display text-base font-bold text-emerald-400">
                            Aggregate Method (Combined Paycheck)
                        </h3>
                        <p className="text-xs sm:text-sm">
                            Used when payroll bundles the bonus into regular wages. Payroll annualizes the combined
                            paycheck to look up W-4 brackets and subtracts regular paycheck withholding—often creating a
                            temporary over-withholding spike that is refunded when you file Form 1040.
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase font-mono text-white">
                            <tr>
                                <th className="px-4 py-3">Gross Bonus</th>
                                <th className="px-4 py-3">Federal (22%)</th>
                                <th className="px-4 py-3">FICA (7.65%)</th>
                                <th className="px-4 py-3">State (5% Est.)</th>
                                <th className="px-4 py-3">Estimated Net</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 font-mono">
                            {QUICK_BONUS_ROWS.map((row) => (
                                <tr key={row.bonus} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-bold text-white">{row.bonus}</td>
                                    <td className="px-4 py-3 text-amber-300">{row.fed22}</td>
                                    <td className="px-4 py-3 text-amber-300">{row.fica}</td>
                                    <td className="px-4 py-3 text-amber-300">{row.state5}</td>
                                    <td className="px-4 py-3 text-emerald-300 font-bold">{row.net}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Related Calculators */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Related Paycheck, Tax &amp; Separation Calculators
                </h2>
                <p>
                    Want to see how your full annual salary plus bonus lands across all 50 states? Open our{" "}
                    <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Take Home Pay Calculator
                    </Link>{" "}
                    or{" "}
                    <Link href="/calculator/biweekly-payroll" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Payroll Calculator
                    </Link>
                    . Checking supplemental 22% withholding on unused vacation or a layoff package? Pair this tool with
                    our{" "}
                    <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO Payout Calculator
                    </Link>{" "}
                    and{" "}
                    <Link href="/calculator/severance-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Severance Pay Calculator
                    </Link>
                    . For non-discretionary bonus impact on hourly overtime rates, review the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>
                    . Earning voluntary tips alongside bonuses? Check our{" "}
                    <Link href="/calculator/no-tax-on-tips" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        2026–2027 tip tax savings estimator
                    </Link>
                    , and calculate federal half-time overtime deductions in the{" "}
                    <Link href="/calculator/no-tax-on-overtime" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        no tax on overtime calculator
                    </Link>
                    .
                </p>
            </div>

            <PayrollClusterLinks current="bonus-tax" />

            {/* FAQ Section (1:1 parity with FAQPage JSON-LD) */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Bonus Tax Calculator FAQ
                </h2>
                <div className="space-y-3">
                    {bonusTaxFaqs.map((faq) => (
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
