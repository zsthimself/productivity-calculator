/**
 * [INPUT]: next/link；PayrollClusterLinks；ptoPayoutFaqs
 * [OUTPUT]: 导出 PtoPayoutSeoContent —— /calculator/pto-payout 权威内容区（合规声明、公式图、3步HowTo指南、算例、美国州级差异常识提示、速查表、7条1:1 FAQ 与集群互链）
 * [POS]: src/components 的服务端 SEO 内容组件，零客户端 JS 体积，FAQ 与 FAQPage JSON-LD 1:1 逐字同步
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/schemas/faqs/ptoPayout.ts 保持 1:1 同步
 */
import React from "react";
import Link from "next/link";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";
import { ptoPayoutFaqs } from "@/lib/schemas/faqs/ptoPayout";

const QUICK_TABLE_ROWS = [
    { hourly: "$20.00/hr", salary: "$41,600/yr", h40: "$800.00", h80: "$1,600.00", h120: "$2,400.00" },
    { hourly: "$30.00/hr", salary: "$62,400/yr", h40: "$1,200.00", h80: "$2,400.00", h120: "$3,600.00" },
    { hourly: "$37.50/hr", salary: "$78,000/yr", h40: "$1,500.00", h80: "$3,000.00", h120: "$4,500.00" },
    { hourly: "$50.00/hr", salary: "$104,000/yr", h40: "$2,000.00", h80: "$4,000.00", h120: "$6,000.00" },
    { hourly: "$60.00/hr", salary: "$124,800/yr", h40: "$2,400.00", h80: "$4,800.00", h120: "$7,200.00" },
];

const STATE_CATEGORY_ROWS = [
    {
        category: "States commonly treating accrued vacation as earned wages",
        examples: "California, Massachusetts, Illinois, Colorado, Montana, Nebraska, Rhode Island",
        summary:
            "Typically restrict use-it-or-lose-it forfeiture and generally require payout of earned, unused vacation upon separation (subject to state-specific conditions and tenure/policy rules).",
    },
    {
        category: "Policy-governed states (written handbook controls)",
        examples: "New York, Texas, North Carolina, Ohio, Pennsylvania, Virginia",
        summary:
            "Payout generally follows the employer's written PTO policy or employment contract, provided notice and forfeiture terms are clearly communicated and consistently applied.",
    },
    {
        category: "States with no general statutory payout mandate",
        examples: "Florida, Georgia, Alabama, South Dakota",
        summary:
            "State wage law generally does not require payout of unused PTO at separation unless promised by an employment agreement, union contract, or company handbook.",
    },
];

export default function PtoPayoutSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-4 text-xs md:text-sm text-slate-300">
                <strong className="text-amber-300">Planning Reference Only:</strong> This PTO payout calculator provides
                informational estimates and does not constitute legal, payroll, or tax advice. Payout eligibility,
                forfeiture caps, and final tax withholding depend on your employer&apos;s written policy, payroll
                method, and current state labor department regulations.
            </div>

            {/* 3-Step HowTo Guide (aligned with HowTo JSON-LD) */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Use This PTO Payout Calculator in 3 Steps
                </h2>
                <p>
                    Whether you are resigning, preparing for a layoff, or running a final paycheck estimate for HR, this{" "}
                    <strong className="text-white">PTO payout calculator</strong> turns unused vacation or combined paid
                    time off into gross and after-tax dollar figures in seconds — 100% in your browser with no signup.
                </p>
                <ol className="grid gap-4 md:grid-cols-3">
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-[var(--neon-cyan)] font-bold">Step 1 · Pay Rate</div>
                        <h3 className="font-display text-base font-bold text-white">Select Hourly Wage or Annual Salary</h3>
                        <p className="text-xs leading-relaxed">
                            Pick <strong className="text-white">Hourly Rate</strong> to enter your direct wage, or{" "}
                            <strong className="text-white">Annual Salary</strong> to divide annual base pay by{" "}
                            <strong className="text-white">2,080 standard work hours</strong> (editable if your
                            full-time schedule is 1,950 or 2,000 hours).
                        </p>
                    </li>
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-emerald-400 font-bold">Step 2 · Unused Balance</div>
                        <h3 className="font-display text-base font-bold text-white">Enter Unused Accrued PTO</h3>
                        <p className="text-xs leading-relaxed">
                            Enter your remaining earned PTO in <strong className="text-white">hours</strong> (matching
                            your latest pay stub) or switch to <strong className="text-white">days</strong> and confirm
                            hours per workday to calculate <strong className="text-white">Gross PTO Payout</strong>.
                        </p>
                    </li>
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-amber-300 font-bold">Step 3 · Net Estimate</div>
                        <h3 className="font-display text-base font-bold text-white">Adjust Optional Tax Rates</h3>
                        <p className="text-xs leading-relaxed">
                            Keep the default <strong className="text-white">22% federal supplemental rate</strong>, set
                            your <strong className="text-white">state income tax</strong> (0% in TX, FL, WA, NV, etc.),
                            and confirm <strong className="text-white">FICA (7.65%)</strong> to inspect{" "}
                            <strong className="text-white">Estimated Net Payout</strong>.
                        </p>
                    </li>
                </ol>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/pto-payout-formula.svg"
                        alt="PTO payout calculator formula diagram showing $78,000 annual salary divided by 2,080 hours equals $37.50 per hour times 80 unused PTO hours equals $3,000 gross and $1,960.50 estimated net payout"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
            </div>

            {/* Worked Examples & Quick Reference Table */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Worked PTO Payout Examples &amp; Gross Cash-Out Table
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-slate-900/70 border border-white/10 p-5 space-y-2">
                        <h3 className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Salaried Example: $78,000/yr with 80 Unused PTO Hours
                        </h3>
                        <p className="text-xs sm:text-sm">
                            Divide $78,000 by 2,080 hours to get <strong className="text-white">$37.50/hr</strong>.
                            Multiplying by 80 accrued hours yields <strong className="text-white">$3,000.00 gross</strong>.
                            With 22% federal supplemental ($660.00), 5% state ($150.00), and 7.65% FICA ($229.50), total
                            estimated withholding is $1,039.50, leaving an estimated net payout of{" "}
                            <strong className="text-emerald-300">$1,960.50</strong>.
                        </p>
                    </div>
                    <div className="rounded-xl bg-slate-900/70 border border-white/10 p-5 space-y-2">
                        <h3 className="font-display text-base font-bold text-emerald-400">
                            Hourly Example: $32.00/hr with 48 Unused PTO Hours (No State Tax)
                        </h3>
                        <p className="text-xs sm:text-sm">
                            Multiply $32.00 by 48 unused hours to get{" "}
                            <strong className="text-white">$1,536.00 gross</strong> (6 eight-hour days). In a 0% state
                            income tax state with 22% federal supplemental ($337.92) and 7.65% FICA ($117.50), estimated
                            taxes total $455.42 and estimated net payout is{" "}
                            <strong className="text-emerald-300">$1,080.58</strong>.
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase font-mono text-white">
                            <tr>
                                <th className="px-4 py-3">Hourly Rate</th>
                                <th className="px-4 py-3">Annual Equivalent (2,080h)</th>
                                <th className="px-4 py-3">40 Hours (5 Days)</th>
                                <th className="px-4 py-3">80 Hours (10 Days)</th>
                                <th className="px-4 py-3">120 Hours (15 Days)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 font-mono">
                            {QUICK_TABLE_ROWS.map((row) => (
                                <tr key={row.hourly} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-bold text-white">{row.hourly}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.salary}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)]">{row.h40}</td>
                                    <td className="px-4 py-3 text-emerald-300">{row.h80}</td>
                                    <td className="px-4 py-3 text-emerald-300">{row.h120}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* State-Level Rule Differences (High-Level Factual Summary, No Fabricated Statutes) */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    US State PTO Payout Rules: Key Differences to Verify
                </h2>
                <p>
                    Federal law (the FLSA) does not require employers to offer paid vacation or pay out unused PTO when
                    employment ends. Instead, payout rules are set at the state level and by written employer policies.
                    Understanding which broad bucket your state falls into helps you verify what belongs on your final
                    paycheck:
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase font-mono text-white">
                            <tr>
                                <th className="px-4 py-3">Regulatory Approach</th>
                                <th className="px-4 py-3">Common Examples</th>
                                <th className="px-4 py-3">General Practical Impact</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {STATE_CATEGORY_ROWS.map((row) => (
                                <tr key={row.category} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-semibold text-white">{row.category}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)] font-mono text-xs">{row.examples}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.summary}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs md:text-sm text-slate-400">
                    Important reminder: State labor rules evolve and frequently separate{" "}
                    <strong className="text-white">earned vacation / combined PTO</strong> from{" "}
                    <strong className="text-white">standalone paid sick leave</strong> (which is rarely required to be
                    paid out upon termination). Always verify current rules directly with your state Department of Labor
                    or a qualified employment law professional before relying on a payout estimate.
                </p>
            </div>

            {/* Related Calculators */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Related Payroll, Leave &amp; Take-Home Calculators
                </h2>
                <p>
                    Not sure how many unused hours you have earned so far? Run your pay schedule through our{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO accrual calculator for pay-period balance
                    </Link>{" "}
                    first. To check how final-week regular and overtime hours affect your last check, use the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>{" "}
                    or{" "}
                    <Link href="/calculator/biweekly-payroll" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Payroll Calculator
                    </Link>
                    . For full-year salary and hourly tax comparisons across all 50 states, open the{" "}
                    <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Take Home Pay Calculator
                    </Link>
                    , and for statutory sick-leave accrual caps, see the{" "}
                    <Link href="/calculator/paid-sick-leave" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Paid Sick Leave Calculator
                    </Link>
                    . Paid leave is also a real employer cost — price it alongside payroll taxes and benefits in the{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        employee burden rate calculator
                    </Link>
                    . Combining unused PTO cash-out with a layoff package or supplemental award? Pair this page with our{" "}
                    <Link href="/calculator/severance-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        severance pay calculator
                    </Link>{" "}
                    and{" "}
                    <Link href="/calculator/bonus-tax" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        bonus tax calculator
                    </Link>
                    . Working overtime this year? Check your federal half-time premium deduction with our{" "}
                    <Link href="/calculator/no-tax-on-overtime" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        estimate overtime tax deduction
                    </Link>{" "}
                    tool.
                </p>
            </div>

            <PayrollClusterLinks current="pto-payout" />

            {/* FAQ Section (1:1 parity with FAQPage JSON-LD) */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    PTO Payout Calculator FAQ
                </h2>
                <div className="space-y-3">
                    {ptoPayoutFaqs.map((faq) => (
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
