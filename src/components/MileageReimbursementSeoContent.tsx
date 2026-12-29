/**
 * [INPUT]: next/link；PayrollClusterLinks；mileageReimbursementFaqs
 * [OUTPUT]: 导出 MileageReimbursementSeoContent —— /calculator/mileage-reimbursement 权威内容区（合规声明、3步HowTo、800x400公式SVG、官方 IRS 2025/2026 H1/2026 H2/2027 费率对照表、免税报销规则、7条1:1 FAQ 与集群互链）
 * [POS]: src/components 的服务端 SEO 内容组件，零客户端 JS 体积，FAQ 与 FAQPage JSON-LD 1:1 逐字同步
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/schemas/faqs/mileageReimbursement.ts 保持 1:1 同步
 */
import React from "react";
import Link from "next/link";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";
import { mileageReimbursementFaqs } from "@/lib/schemas/faqs/mileageReimbursement";

const IRS_HISTORY_ROWS = [
    {
        period: "2027 (Eff. Jan 1, 2027)",
        citation: "Notice 2027-2",
        business: "76.5¢ / mi",
        medical: "22.5¢ / mi",
        charity: "14.0¢ / mi",
    },
    {
        period: "2026 H2 (Jul 1 – Dec 31, 2026)",
        citation: "Announcement 2026-11",
        business: "76.0¢ / mi",
        medical: "23.5¢ / mi",
        charity: "14.0¢ / mi",
    },
    {
        period: "2026 H1 (Jan 1 – Jun 30, 2026)",
        citation: "Notice 2026-10",
        business: "72.5¢ / mi",
        medical: "20.5¢ / mi",
        charity: "14.0¢ / mi",
    },
    {
        period: "2025 Full Year",
        citation: "Notice 2025-5",
        business: "70.0¢ / mi",
        medical: "21.0¢ / mi",
        charity: "14.0¢ / mi",
    },
];

export default function MileageReimbursementSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-4 text-xs md:text-sm text-slate-300">
                <strong className="text-amber-300">Planning Reference Only:</strong> This mileage reimbursement
                calculator uses official IRS standard mileage rates (Notice 2025-5, Notice 2026-10, Announcement
                2026-11, and Notice 2027-2) for informational estimates only and does not constitute tax or legal
                advice. Confirm Accountable Plan substantiation and state reimbursement mandates with your payroll team
                or CPA.
            </div>

            {/* 3-Step HowTo Guide */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Use This Mileage Reimbursement Calculator in 3 Steps
                </h2>
                <p>
                    Whether you are filing a monthly employee expense report, pricing field service visits, or tracking
                    Schedule C business driving, this{" "}
                    <strong className="text-white">mileage reimbursement calculator</strong> applies official IRS
                    standard rates—including the 2026 mid-year fuel adjustment and the 2027 rate—or your company&apos;s
                    custom per-mile allowance.
                </p>
                <ol className="grid gap-4 md:grid-cols-3">
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-[var(--neon-cyan)] font-bold">Step 1 · IRS Period</div>
                        <h3 className="font-display text-base font-bold text-white">Pick Tax Year &amp; Trip Purpose</h3>
                        <p className="text-xs leading-relaxed">
                            Select <strong className="text-white">2026 H2 (76¢)</strong>,{" "}
                            <strong className="text-white">2027 (76.5¢)</strong>,{" "}
                            <strong className="text-white">2026 H1 (72.5¢)</strong>,{" "}
                            <strong className="text-white">2025 (70¢)</strong>, or{" "}
                            <strong className="text-white">Custom $/mi</strong>, then choose Business, Medical/Moving,
                            or Charity.
                        </p>
                    </li>
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-emerald-400 font-bold">Step 2 · Distance</div>
                        <h3 className="font-display text-base font-bold text-white">Enter Miles, Round Trip &amp; Tolls</h3>
                        <p className="text-xs leading-relaxed">
                            Type one-way miles, toggle <strong className="text-white">Round Trip (× 2)</strong>, set
                            trip count, and add separate business <strong className="text-white">tolls &amp; parking</strong>.
                        </p>
                    </li>
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-amber-300 font-bold">Step 3 · Verify &amp; Export</div>
                        <h3 className="font-display text-base font-bold text-white">Check Tax-Free Limit &amp; CSV</h3>
                        <p className="text-xs leading-relaxed">
                            Review your <strong className="text-white">Tax-Free IRS Safe Harbor</strong> versus any
                            taxable excess above the IRS limit, then click <strong className="text-white">Export CSV</strong>.
                        </p>
                    </li>
                </ol>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/mileage-reimbursement-formula.svg"
                        alt="Mileage reimbursement calculator formula diagram showing 45 miles round trip across 4 trips equals 360 miles times $0.76 per mile plus $24 tolls equals $297.60 tax-free reimbursement"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
            </div>

            {/* Official IRS Standard Mileage Rate Table */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Official IRS Standard Mileage Rates: 2025, 2026 Split-Year &amp; 2027
                </h2>
                <p>
                    Because the IRS issued a rare mid-year adjustment for the second half of 2026 due to fuel prices,
                    always match your trip date to the exact IRS effective window before submitting expense reports:
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase font-mono text-white">
                            <tr>
                                <th className="px-4 py-3">Effective Period</th>
                                <th className="px-4 py-3">IRS Guidance</th>
                                <th className="px-4 py-3">Business</th>
                                <th className="px-4 py-3">Medical / Military Moving</th>
                                <th className="px-4 py-3">Charity (Statutory)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 font-mono">
                            {IRS_HISTORY_ROWS.map((row) => (
                                <tr key={row.period} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-sans font-semibold text-white">{row.period}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.citation}</td>
                                    <td className="px-4 py-3 text-emerald-300 font-bold">{row.business}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)]">{row.medical}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.charity}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Related Calculators */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Related Field Pricing, Contractor &amp; Payroll Calculators
                </h2>
                <p>
                    Quoting on-site service jobs that include truck rolls? Plug your travel allowance into the{" "}
                    <Link href="/calculator/handyman-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Handyman Pricing Calculator
                    </Link>
                    . Comparing a W-2 field technician with a 1099 subcontractor? Use our{" "}
                    <Link href="/calculator/contractor-vs-employee-cost" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Contractor vs Employee Cost Calculator
                    </Link>{" "}
                    and{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Burden Rate Calculator
                    </Link>
                    . To verify how taxable excess reimbursements or bonuses affect paycheck net pay, open the{" "}
                    <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Take Home Pay Calculator
                    </Link>{" "}
                    or{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>
                    .
                </p>
            </div>

            <PayrollClusterLinks current="mileage-reimbursement" />

            {/* FAQ Section (1:1 parity with FAQPage JSON-LD) */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Mileage Reimbursement Calculator FAQ
                </h2>
                <div className="space-y-3">
                    {mileageReimbursementFaqs.map((faq) => (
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
