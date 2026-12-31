/**
 * [INPUT]: revenuePerEmployeeFaqs from @/lib/schemas/faqs/revenuePerEmployee, REVENUE_PER_EMPLOYEE_BENCHMARKS from @/lib/revenuePerEmployee, ProductivityClusterLinks
 * [OUTPUT]: RevenuePerEmployeeSeoContent component for /calculator/revenue-per-employee
 * [POS]: src/components 的服务端 SEO 正文区（控词数使整页落在 1,300–1,750w，8 条可见 FAQ 与 FAQPage JSON-LD 严格 1:1）
 * [PROTOCOL]: 变更时更新此头部，并同步检查整页词数与 FAQ 一致性
 */
import Link from "next/link";
import { revenuePerEmployeeFaqs } from "@/lib/schemas/faqs/revenuePerEmployee";
import { REVENUE_PER_EMPLOYEE_BENCHMARKS } from "@/lib/revenuePerEmployee";
import ProductivityClusterLinks from "@/components/ProductivityClusterLinks";

function usd(amount: number): string {
    return `$${amount.toLocaleString("en-US")}`;
}

export default function RevenuePerEmployeeSeoContent() {
    return (
        <section className="mt-14 max-w-4xl mx-auto space-y-10 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Revenue Per Employee Formula &amp; FTE Conversion
                </h2>
                <p>
                    This <strong className="text-white">revenue per employee calculator</strong> divides annual
                    top-line revenue by total full-time equivalent (FTE) headcount so growing teams can evaluate
                    operating leverage across sectors and hiring stages.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-white/10 space-y-1.5">
                        <div className="text-xs font-mono uppercase text-[var(--neon-cyan)]">Revenue per Employee</div>
                        <code className="block font-mono text-sm text-white">
                            Total Annual Revenue ÷ Total FTE
                        </code>
                        <p className="text-xs text-slate-400">
                            Normalize part-time workers first: (Part-Time Count × Weekly Hours) ÷ Standard FT Hours.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-white/10 space-y-1.5">
                        <div className="text-xs font-mono uppercase text-emerald-400">Profit per Employee</div>
                        <code className="block font-mono text-sm text-white">
                            Operating Profit ÷ Total FTE
                        </code>
                        <p className="text-xs text-slate-400">
                            Pair both ratios to separate scalable software margins from pass-through inventory sales.
                        </p>
                    </div>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">
                    Worked Example: Mixed Full-Time &amp; Part-Time Team
                </h2>
                <p>
                    Suppose a B2B SaaS team records <strong className="text-white">$9,500,000</strong> in annual revenue
                    and <strong className="text-white">$1,900,000</strong> in operating profit (20.0% margin) with{" "}
                    <strong className="text-white">24 full-time staff</strong> and{" "}
                    <strong className="text-white">2 part-time specialists</strong> working 20 hours per week on a
                    40-hour schedule:
                </p>
                <ul className="space-y-2 text-sm font-mono text-slate-200 list-disc pl-5">
                    <li>Part-time FTE = (2 × 20) ÷ 40 = 1.00 FTE</li>
                    <li>Total FTE = 24 + 1.00 = 25.00 FTE</li>
                    <li>Revenue per Employee = $9,500,000 ÷ 25 = $380,000 / FTE</li>
                    <li>Profit per Employee = $1,900,000 ÷ 25 = $76,000 / FTE</li>
                </ul>
                <p className="text-sm">
                    Need to model quota attainment or department deliverables instead of company-wide revenue? Open the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    or check total output ÷ input guidance in{" "}
                    <Link
                        href="/guides/how-to-calculate-productivity"
                        className="text-[var(--neon-cyan)] hover:underline font-semibold"
                    >
                        how to calculate productivity
                    </Link>
                    . For quota-carrying revenue teams, the{" "}
                    <Link href="/calculator/sales" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        sales team productivity calculator
                    </Link>{" "}
                    splits revenue per rep-hour from company-wide revenue per FTE. Operations teams controlling
                    outbound parcel spend can also check the{" "}
                    <Link href="/calculator/dimensional-weight" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        warehouse parcel DIM weight calculator
                    </Link>
                    .
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">
                    Revenue Per Employee Benchmarks by Industry
                </h2>
                <p className="text-sm">
                    Compare your FTE ratio against typical bands across five core operating models. Capital intensity,
                    inventory pass-through, and pricing power drive large spreads between sectors.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-slate-900/90 text-white uppercase font-mono text-xs">
                            <tr>
                                <th className="p-3">Sector</th>
                                <th className="p-3">Rev / FTE Band</th>
                                <th className="p-3">Median Profit</th>
                                <th className="p-3">Primary Driver</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {REVENUE_PER_EMPLOYEE_BENCHMARKS.map((row) => (
                                <tr key={row.sector}>
                                    <td className="p-3 font-semibold text-white">{row.sector}</td>
                                    <td className="p-3 font-mono text-[var(--neon-cyan)]">
                                        {usd(row.low)} – {usd(row.high)}
                                    </td>
                                    <td className="p-3 font-mono text-slate-200">{usd(row.profitMedian)}</td>
                                    <td className="p-3 text-slate-400">{row.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {revenuePerEmployeeFaqs.map((faq) => (
                        <details
                            key={faq.question}
                            className="group rounded-xl bg-slate-900/60 border border-white/10 p-4"
                        >
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none flex justify-between items-center gap-3">
                                <span>{faq.question}</span>
                                <span className="text-[var(--neon-cyan)] text-xs font-mono group-open:rotate-45 transition-transform">
                                    +
                                </span>
                            </summary>
                            <p className="mt-2.5 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>

            <ProductivityClusterLinks
                currentSlug="revenue-per-employee"
                heading="Related Workforce &amp; Efficiency Calculators"
                intro="Pair revenue per FTE with utilization, hourly output, and quota tools across the same team:"
                variant="neon"
                links={[
                    {
                        href: "/calculator/employee",
                        anchor: "Employee Productivity Calculator",
                        note: "Department quotas, team output ratios, and compensation ROI multipliers.",
                    },
                    {
                        href: "/calculator/employee-utilization",
                        anchor: "Employee Utilization Calculator",
                        note: "Billable utilization %, hours gap to target, and unused capacity.",
                    },
                    {
                        href: "/calculator/sales",
                        anchor: "Sales Productivity Calculator",
                        note: "Revenue per rep, quota attainment, and sales pipeline velocity.",
                    },
                    {
                        href: "/calculator/labor",
                        anchor: "Labor Productivity Calculator",
                        note: "Units per labor hour and direct revenue-to-payroll ratios.",
                    },
                    {
                        href: "/calculator/billable-hours",
                        anchor: "Billable Hours Calculator",
                        note: "Realization rate, effective hourly rate, and annualized billing.",
                    },
                    {
                        href: "/guides/how-to-calculate-productivity",
                        anchor: "How to Calculate Productivity Guide",
                        note: "Universal output ÷ input equation, examples, and Excel templates.",
                    },
                ]}
            />
        </section>
    );
}
