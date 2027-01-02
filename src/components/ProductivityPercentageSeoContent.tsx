/**
 * [INPUT]: Next/Link, productivityPercentageFaqs from @/lib/schemas/faqs/productivityPercentage, ProductivityClusterLinks
 * [OUTPUT]: ProductivityPercentageSeoContent component for /calculator/productivity-percentage
 * [POS]: 生产力百分比计算器深度语义攻略内容：公式拆解、午休扣除指南、多场景计算例题、行业基准表、Excel/Sheets 公式、1:1 FAQ 与高权重内链闭环
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md
 */
import React from "react";
import Link from "next/link";
import { productivityPercentageFaqs } from "@/lib/schemas/faqs/productivityPercentage";
import ProductivityClusterLinks from "@/components/ProductivityClusterLinks";

export default function ProductivityPercentageSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            {/* Section 1: Core Formula & Visual Diagram */}
            <div className="glass-card rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Productivity Percentage Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">productivity percentage calculator</strong> turns actual output or
                    billable minutes into a single percentage score against a target. This page focuses on that{" "}
                    <strong className="text-white">percentage score</strong> and{" "}
                    <strong className="text-white">2026 industry percentile benchmarks</strong>: enter actual output
                    against a target quota, or billable minutes against net paid shift minutes. If you need to deduct
                    an unpaid lunch break and solve the clock-out time, route to the{" "}
                    <Link href="/calculator/productivity-with-lunch-break" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity calculator with lunch break
                    </Link>
                    ; for per-employee output, revenue per FTE, profit per employee and headcount ratios, use our
                    dedicated{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>
                    . For the broader output ÷ input framework and Excel templates, see our{" "}
                    <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        how to calculate productivity guide
                    </Link>
                    .
                </p>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/productivity-percentage-formula.svg"
                        alt="Productivity percentage calculator formula showing productive minutes divided by net paid shift minutes after unpaid lunch break deduction"
                        width={800}
                        height={400}
                        className="w-full h-auto block"
                        loading="lazy"
                        decoding="async"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <h3 className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            1. Time-Based Productivity Percentage
                        </h3>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Productivity % = (Productive Mins ÷ Net Paid Shift Mins) × 100
                        </p>
                        <p className="text-xs">
                            Use this formula to calculate productivity rate for healthcare clinicians, consultants,
                            agencies, and hourly service teams where utilization of paid shift time determines
                            profitability.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <h3 className="font-display text-base font-bold text-emerald-400">
                            2. Output-to-Quota Productivity Percentage
                        </h3>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Productivity % = (Actual Output ÷ Target Quota) × 100
                        </p>
                        <p className="text-xs">
                            Best for logistics, manufacturing, sales, and data-entry teams measuring units shipped,
                            records processed, or revenue closed against a shift benchmark.
                        </p>
                    </div>
                </div>
                <p className="text-sm">
                    Whether you are reviewing how to calculate productivity percentage for a clinical shift or auditing
                    a team-wide productivity calculation against weekly output quotas, keep the numerator and
                    denominator in the same unit (minutes-to-minutes or units-to-units) before multiplying by 100.
                </p>
            </div>

            {/* Section 2: Lunch Break Deduction */}
            <div className="glass-card rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">
                    Using a Productivity Calculator with Lunch Break Deduction
                </h2>
                <p>
                    The most common mistake when calculating daily work percentage is dividing billable minutes by{" "}
                    <em>total clock-in-to-clock-out time</em> instead of <em>net paid time</em>. Under standard labor
                    accounting, an unpaid 30-minute or 60-minute meal period is excluded from the denominator. Leaving
                    an unpaid 30-minute lunch inside an 8.5-hour shift artificially drops an{" "}
                    <strong className="text-white">85.0%</strong> shift down to{" "}
                    <strong className="text-white">80.0%</strong>.
                </p>
                <p>
                    In the <strong className="text-white">Shift &amp; Lunch %</strong> tab above, select your gross
                    shift length (for example, 8.5 hours from 8:00 AM to 4:30 PM) and tap the quick{" "}
                    <code className="text-[var(--neon-cyan)]">30m</code>,{" "}
                    <code className="text-[var(--neon-cyan)]">45m</code>, or{" "}
                    <code className="text-[var(--neon-cyan)]">60m</code> lunch button. The calculator automatically
                    subtracts your unpaid meal break before computing your true productivity percentage and remaining
                    non-billable documentation buffer—working like a quick{" "}
                    <strong className="text-white">therapist productivity calculator with lunch</strong> check when you
                    want a daily percentage score against 2026 clinic benchmarks.
                </p>
                <p>
                    If your shift score is dragged down by tasks that simply take longer than the standard allows,
                    pair this page with our{" "}
                    <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline">
                        time efficiency calculator
                    </Link>{" "}
                    to separate slow-cycle losses from unpaid-break accounting, or jump straight to the dedicated{" "}
                    <Link href="/calculator/productivity-with-lunch-break" className="text-[var(--neon-cyan)] hover:underline">
                        productivity calculator with lunch break
                    </Link>{" "}
                    when the meal deduction and target clock-out time are the only variables. Clinicians turning direct session minutes into timed CPT claims can also open our{" "}
                    <Link href="/calculator/billing-units" className="text-[var(--neon-cyan)] hover:underline">
                        billable minutes to CPT units calculator
                    </Link>
                    .
                </p>
            </div>

            {/* Section 3: Industry Benchmarks Table */}
            <div className="glass-card rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">
                    2026 Industry Productivity % Benchmarks
                </h2>
                <p>
                    A 100% score is rarely sustainable in knowledge work or clinical care because documentation,
                    equipment setup, and team handoffs require dedicated non-billable time. Compare your result
                    against these 2026 industry percentile ranges:
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Industry / Role</th>
                                <th className="px-4 py-3">2026 Target Range</th>
                                <th className="px-4 py-3">Primary Metric</th>
                                <th className="px-4 py-3">Specialized Suite</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-medium text-white">SNF (Skilled Nursing Facility)</td>
                                <td className="px-4 py-3 font-mono text-emerald-400">85–90%</td>
                                <td className="px-4 py-3">Patient mins ÷ net paid shift (PDPM 25% cap)</td>
                                <td className="px-4 py-3">
                                    <Link href="/calculator/snf-productivity" className="text-[var(--neon-cyan)] hover:underline">
                                        SNF Calculator →
                                    </Link>
                                </td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-medium text-white">Outpatient Physical Therapy (PT)</td>
                                <td className="px-4 py-3 font-mono text-emerald-400">80–85%</td>
                                <td className="px-4 py-3">Billable treatment mins ÷ net paid shift</td>
                                <td className="px-4 py-3">
                                    <Link href="/calculator/physical-therapy" className="text-[var(--neon-cyan)] hover:underline">
                                        Physical Therapy Productivity Calculator →
                                    </Link>
                                </td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-medium text-white">Warehouse / Fulfillment</td>
                                <td className="px-4 py-3 font-mono text-emerald-400">90–95%</td>
                                <td className="px-4 py-3">Units picked ÷ hourly UPH quota</td>
                                <td className="px-4 py-3">
                                    <Link href="/calculator/logistics" className="text-[var(--neon-cyan)] hover:underline">
                                        Logistics UPH Calculator →
                                    </Link>
                                </td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-medium text-white">Call Center</td>
                                <td className="px-4 py-3 font-mono text-emerald-400">78–85%</td>
                                <td className="px-4 py-3">Agent occupancy &amp; ticket velocity</td>
                                <td className="px-4 py-3">
                                    <Link href="/calculator/customer-support" className="text-[var(--neon-cyan)] hover:underline">
                                        Customer Support Suite →
                                    </Link>
                                </td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-medium text-white">Data Entry &amp; BPO</td>
                                <td className="px-4 py-3 font-mono text-emerald-400">90–98%</td>
                                <td className="px-4 py-3">Net KPH / records vs. SLA quota</td>
                                <td className="px-4 py-3">
                                    <Link href="/calculator/data-entry" className="text-[var(--neon-cyan)] hover:underline">
                                        Data Entry Suite →
                                    </Link>
                                </td>
                            </tr>
                            <tr className="hover:bg-white/5">
                                <td className="px-4 py-3 font-medium text-white">Education &amp; Teaching</td>
                                <td className="px-4 py-3 font-mono text-emerald-400">78–88%</td>
                                <td className="px-4 py-3">Instructional hours vs. prep load</td>
                                <td className="px-4 py-3">
                                    <Link href="/calculator/education" className="text-[var(--neon-cyan)] hover:underline">
                                        Education Suite →
                                    </Link>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Section 4: Excel & Google Sheets Formulas */}
            <div className="glass-card rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">
                    Excel &amp; Google Sheets Formulas for Productivity Percentage
                </h2>
                <p>
                    If you log weekly team utilization in a spreadsheet, pair this productivity percentage calculator
                    with these exact formulas (then apply <strong>Format → Number → Percent</strong>):
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                        <div className="text-[var(--neon-cyan)] font-bold">With Lunch Deduction (Minutes)</div>
                        <div className="text-white">=A2/(B2-C2)</div>
                        <div className="text-[var(--text-muted)] font-body">
                            A2 = Productive mins, B2 = Gross shift mins, C2 = Unpaid lunch mins
                        </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                        <div className="text-emerald-400 font-bold">Output vs. Target Quota</div>
                        <div className="text-white">=IFERROR(A2/B2, 0)</div>
                        <div className="text-[var(--text-muted)] font-body">
                            A2 = Actual units completed, B2 = Shift or weekly target quota
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 4B: Worked Productivity Percentage Scenarios */}
            <div className="glass-card rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">
                    Worked Productivity Percentage Calculation Examples
                </h2>
                <p>
                    Use the three real-world examples below to verify how unpaid breaks, target quotas, and reverse
                    clock-out schedules behave before reporting daily numbers:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs md:text-sm">
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display font-bold text-[var(--neon-cyan)]">
                            Example 1: 8.5h Shift + 30m Lunch
                        </div>
                        <p>
                            A therapist clocks in at 8:00 AM and out at 4:30 PM (510 gross mins) with a 30-minute
                            unpaid lunch, leaving <strong className="text-white">480 net paid minutes</strong>.
                            Completing 408 billable minutes yields{" "}
                            <code className="text-white font-mono">408 ÷ 480 = 85.0%</code>.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display font-bold text-emerald-400">
                            Example 2: Warehouse Quota %
                        </div>
                        <p>
                            A fulfillment associate is assigned a daily quota of 120 picks per hour and finishes at{" "}
                            <strong className="text-white">138 units per hour</strong>. Quota productivity percentage is{" "}
                            <code className="text-white font-mono">(138 ÷ 120) × 100 = 115.0%</code>.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display font-bold text-amber-300">
                            Example 3: 10-Hour Shift Reverse Clock-Out
                        </div>
                        <p>
                            On a 10-hour paid shift (600 net mins) with a 30-minute unpaid lunch, hitting an 85% target
                            requires <code className="text-white font-mono">600 × 0.85 = 510</code> billable minutes
                            across a 630-minute clock window.
                        </p>
                    </div>
                </div>
            </div>

            {/* Section 5: FAQ (1:1 synced with productivityPercentageFaqs JSON-LD) */}
            <div className="glass-card rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-4">
                    {productivityPercentageFaqs.map((faq) => (
                        <details key={faq.question} className="group p-4 rounded-xl bg-slate-900/60 border border-white/10">
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none flex justify-between items-center gap-3">
                                <span>{faq.question}</span>
                                <span className="text-[var(--neon-cyan)] text-xs font-mono group-open:rotate-45 transition-transform">+</span>
                            </summary>
                            <p className="text-sm text-[var(--text-secondary)] mt-2.5">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>

            {/* Section 6: Related Efficiency & Industry Benchmark Tools */}
            <ProductivityClusterLinks
                currentSlug="productivity-percentage"
                heading="Related Productivity Percentage &amp; Shift Calculators"
                intro="Connect shift productivity percentage to lunch break clock-out solvers, Medicare billing units, warehouse UPH quotas, and ISSA cleaning rates:"
                variant="glass"
                links={[
                    {
                        href: "/guides/how-to-calculate-productivity",
                        anchor: "Productivity Formula: How to Calculate Productivity Guide",
                        note: "Master the universal output ÷ input formula, worked examples, and Excel templates.",
                    },
                    {
                        href: "/calculator/physical-therapy",
                        anchor: "Physical Therapy Productivity Calculator",
                        note: "Dedicated PT, OT, and SLP billable utilization, lunch deduction, and clock-out pacing.",
                    },
                    {
                        href: "/calculator/productivity-with-lunch-break",
                        anchor: "Productivity Calculator With Lunch Break",
                        note: "Dedicated 30, 45, and 60-minute unpaid meal deduction and clock-out time planner.",
                    },
                    {
                        href: "/calculator/billing-units",
                        anchor: "8 Minute Rule Billing Units Calculator",
                        note: "Convert direct patient treatment minutes into Medicare Part B CPT billing units.",
                    },
                    {
                        href: "/calculator/time-efficiency",
                        anchor: "Time Efficiency Calculator (Standard vs. Actual Time)",
                        note: "Compare actual task duration against engineered standards and shift overhead.",
                    },
                    {
                        href: "/calculator/logistics",
                        anchor: "Logistics UPH Calculator (Units Per Hour)",
                        note: "Measure warehouse pick/pack quota attainment and container unloading throughput.",
                    },
                    {
                        href: "/calculator/cleaning-services",
                        anchor: "Cleaning Services Productivity Calculator (ISSA 612 Cleaning Times)",
                        note: "Calculate commercial cleaning sq ft per hour and crew hours per 1,000 sq ft.",
                    },
                    {
                        href: "/calculator/employee",
                        anchor: "Employee Productivity Calculator",
                        note: "Measure revenue per FTE, profit per employee, ROI multiplier, and department quotas (separate from shift %).",
                    },
                    {
                        href: "/calculator/productivity-index",
                        anchor: "Productivity Index Calculator (Base-100)",
                        note: "Compare current shift output-to-input ratios against a prior base period.",
                    },
                    {
                        href: "/calculator/general",
                        anchor: "General Productivity Calculator (Output ÷ Input)",
                        note: "Quick single-screen output per worked hour calculator for any team.",
                    },
                ]}
            />
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
                Looking for the hub? Open the{" "}
                <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                    main productivity calculator
                </Link>{" "}
                (no login, CSV export and print), or launch the{" "}
                <Link href="/calculator/physical-therapy" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                    PT/OT/SLP billable productivity calculator
                </Link>{" "}
                with SNF, Outpatient, and concurrent/group clinic presets.
            </p>
        </section>
    );
}
