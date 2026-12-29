/**
 * [INPUT]: next/link；PayrollClusterLinks；severancePayFaqs
 * [OUTPUT]: 导出 SeverancePaySeoContent —— /calculator/severance-pay 权威内容区（合规声明、3步HowTo、800x400公式SVG、行业遣散周数基准表、PTO联动与税后估算、7条1:1 FAQ 与集群互链）
 * [POS]: src/components 的服务端 SEO 内容组件，零客户端 JS 体积，FAQ 与 FAQPage JSON-LD 1:1 逐字同步
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/schemas/faqs/severancePay.ts 保持 1:1 同步
 */
import React from "react";
import Link from "next/link";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";
import { severancePayFaqs } from "@/lib/schemas/faqs/severancePay";

const BENCHMARK_ROWS = [
    { level: "Individual Contributor / Hourly", formula: "1 week per year of service", typicalCap: "8 – 12 weeks", notes: "Often paired with a 2-week minimum floor." },
    { level: "Mid-Level Professional / Manager", formula: "1.5 – 2 weeks per year of service", typicalCap: "16 – 26 weeks", notes: "Commonly includes 1–3 months COBRA subsidy." },
    { level: "Director / Senior Management", formula: "2 – 4 weeks per year of service", typicalCap: "26 – 52 weeks", notes: "Frequently negotiates pro-rated bonus and equity window." },
    { level: "Executive / C-Suite", formula: "6 – 12+ months contractual", typicalCap: "Per employment agreement", notes: "Governed by written severance or change-in-control clauses." },
];

export default function SeverancePaySeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-4 text-xs md:text-sm text-slate-300">
                <strong className="text-amber-300">Planning Reference Only:</strong> This severance pay calculator
                provides informational estimates and does not constitute legal, HR, or tax advice. Federal law (FLSA)
                does not mandate severance pay; confirm package terms, WARN Act notice obligations, COBRA subsidies, and
                state unemployment offset rules with a qualified advisor.
            </div>

            {/* 3-Step HowTo Guide */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Use This Severance Pay Calculator in 3 Steps
                </h2>
                <p>
                    Facing a layoff, restructuring, or role elimination? This{" "}
                    <strong className="text-white">severance pay calculator</strong> converts your salary or hourly
                    wage, years of tenure, and company severance formula (1 week, 2 weeks, or custom weeks per year)
                    into gross severance pay, combined separation value with unused PTO, and estimated after-tax cash.
                </p>
                <ol className="grid gap-4 md:grid-cols-3">
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-[var(--neon-cyan)] font-bold">Step 1 · Weekly Pay</div>
                        <h3 className="font-display text-base font-bold text-white">Set Annual Salary or Hourly Wage</h3>
                        <p className="text-xs leading-relaxed">
                            Enter your annual salary (divided by <strong className="text-white">52 weeks</strong>) or
                            switch to <strong className="text-white">Hourly Rate</strong> × weekly hours to establish
                            your exact weekly base pay.
                        </p>
                    </li>
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-emerald-400 font-bold">Step 2 · Tenure &amp; PTO</div>
                        <h3 className="font-display text-base font-bold text-white">Multiply Tenure &amp; Add Unused PTO</h3>
                        <p className="text-xs leading-relaxed">
                            Enter <strong className="text-white">years of service</strong> and{" "}
                            <strong className="text-white">1 wk/yr, 2 wks/yr, or custom weeks</strong>, apply any
                            company cap, and optionally paste your{" "}
                            <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline">
                                unused PTO payout
                            </Link>
                            .
                        </p>
                    </li>
                    <li className="rounded-xl bg-slate-900/70 border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono uppercase text-amber-300 font-bold">Step 3 · Net Runway</div>
                        <h3 className="font-display text-base font-bold text-white">Review 22% Tax &amp; Runway</h3>
                        <p className="text-xs leading-relaxed">
                            Inspect estimated <strong className="text-white">22% federal supplemental</strong> (37%
                            over $1M), state tax, and FICA deductions to see your net cash runway and export CSV.
                        </p>
                    </li>
                </ol>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/severance-pay-formula.svg"
                        alt="Severance pay calculator formula diagram showing $85,000 annual salary divided by 52 weeks times 10 severance weeks equals $16,346.15 gross and $10,682.21 estimated net package"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
            </div>

            {/* Typical US Severance Benchmarks */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Typical US Severance Package Benchmarks by Role Level
                </h2>
                <p>
                    Because US severance formulas are set by company policy rather than federal statute, packages vary
                    widely by industry and seniority. Use these common market bands as a sanity check when evaluating or
                    negotiating a separation offer:
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase font-mono text-white">
                            <tr>
                                <th className="px-4 py-3">Role Level</th>
                                <th className="px-4 py-3">Common Formula</th>
                                <th className="px-4 py-3">Typical Cap</th>
                                <th className="px-4 py-3">Common Add-Ons</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {BENCHMARK_ROWS.map((row) => (
                                <tr key={row.level} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-semibold text-white">{row.level}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{row.formula}</td>
                                    <td className="px-4 py-3 font-mono text-emerald-300">{row.typicalCap}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.notes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Related Calculators */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Related Final Paycheck, PTO &amp; Tax Calculators
                </h2>
                <p>
                    First compute your exact unused vacation cash-out in our{" "}
                    <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO Payout Calculator
                    </Link>{" "}
                    and verify earned hours with the{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO Accrual Calculator
                    </Link>
                    . Comparing lump-sum 22% withholding against combined-check withholding? Run your numbers through
                    the{" "}
                    <Link href="/calculator/bonus-tax" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Bonus Tax Calculator
                    </Link>{" "}
                    or{" "}
                    <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Take Home Pay Calculator
                    </Link>
                    . Need to check final-week regular and overtime pay or statutory sick leave? Open our{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>{" "}
                    and{" "}
                    <Link href="/calculator/paid-sick-leave" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Paid Sick Leave Calculator
                    </Link>
                    .
                </p>
            </div>

            <PayrollClusterLinks current="severance-pay" />

            {/* FAQ Section (1:1 parity with FAQPage JSON-LD) */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Severance Pay Calculator FAQ
                </h2>
                <div className="space-y-3">
                    {severancePayFaqs.map((faq) => (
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
