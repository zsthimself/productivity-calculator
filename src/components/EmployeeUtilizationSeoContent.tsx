/**
 * @INPUT: Next/Link, employeeUtilizationFaqs from @/lib/schemas/faqs/employeeUtilization
 * @OUTPUT: EmployeeUtilizationSeoContent component for /calculator/employee-utilization
 * @POS: 团队产能利用率深度指南：个人 vs 团队口径、目标利用率 75%-85% 基准线、未利用产能美元机会成本、行业基准表与 8 条可见 FAQ
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { employeeUtilizationFaqs } from "@/lib/schemas/faqs/employeeUtilization";

const BENCHMARKS = [
    { industry: "Consulting", band: "70% – 85%", mid: "80%" },
    { industry: "Marketing Agency", band: "55% – 70%", mid: "65%" },
    { industry: "SaaS / Technology", band: "70% – 85%", mid: "78%" },
    { industry: "Engineering", band: "65% – 80%", mid: "75%" },
    { industry: "Law Firm", band: "75% – 85%", mid: "82%" },
];

export default function EmployeeUtilizationSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Utilization and capacity cost are modeled on the hours and rates you enter; they
                do not account for fixed-fee write-downs, discounts, taxes or contractor mix. Confirm targets with your
                finance or operations lead before budgeting against them.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Employee Utilization Formula: Available Hours, Billable Hours and Target Band
                </h2>
                <p>
                    Billable utilization answers one question: of the hours your team is actually available to work, how
                    many can be invoiced? Start from real capacity — weekly hours multiplied by the weeks people actually
                    work (52 minus paid leave and holidays) — then divide billable hours by that available capacity.
                </p>
                <p>
                    Skipping the leave deduction is the most common mistake. A 40-hour week across 52 weeks looks like 2,080
                    hours, but with five weeks of vacation and holidays the real number is 1,880. Dividing billable hours by
                    the inflated 2,080 makes every team look 8% to 12% worse than it is, and makes a 75%–85% target
                    unreachable on paper.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Available Hours = Weekly Hours × (52 − PTO &amp; Holiday Weeks) · Utilization = Billable Hours ÷
                        Available Hours
                    </code>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Billable vs Total Productive Utilization: Where the Gap Comes From
                </h2>
                <p>
                    Billable utilization counts only client-invoiceable hours. Total productive utilization adds internal
                    project hours — product work, onboarding, marketing, process improvement — and divides by the same
                    available capacity, capped at 100%. A team at 65% billable and 20% internal sits at 85% total
                    productive utilization: the remaining 15% is idle or unplanned time, not invisible work.
                </p>
                <p>
                    Reading the two numbers together tells you which lever to pull. A low billable rate with a high total
                    productive rate means the team is busy on internal work — a scoping and pricing conversation. A low
                    billable rate with a low total productive rate means the capacity is simply not being scheduled —
                    a pipeline and staffing conversation.
                </p>
                <p>
                    For a per-person view of realization and effective hourly rate, pair this page with the{" "}
                    <Link href="/calculator/billable-hours" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Billable Hours Calculator
                    </Link>
                    . To see what each available hour costs before it is billed, run the numbers through the{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Burden Rate Calculator
                    </Link>
                    .
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    The Cost of Unused Capacity: Hours Gap and Dollar Opportunity Cost
                </h2>
                <p>
                    Target billable hours = team available hours × target utilization %. The hours gap is the positive
                    difference between target billable hours and actual billable hours. Multiply that gap by your average
                    billable rate and you get the revenue ceiling the current schedule cannot reach — reported annually and
                    monthly so it lands next to a real budget line.
                </p>
                <p>
                    The calculator separates three numbers so you do not double count. Unused capacity is every available
                    hour that is not billable (internal work plus idle time). Idle capacity strips out planned internal
                    project hours. The gap to target is measured against the target percentage you set, not against 100%.
                    A team at 62.5% against an 80% target sees the gap in billable hours and dollars, while a team already
                    at 82% sees zero gap and a positive status.
                </p>
                <p>
                    If you are staffing the gap with new hires instead of scheduling, the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    converts revenue into revenue per FTE so you can test whether the team is under-staffed or
                    under-booked.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Industry Utilization Benchmarks (2026 Planning Bands)
                </h2>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs md:text-sm text-left tabular-nums">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Industry</th>
                                <th className="p-3">Typical target band</th>
                                <th className="p-3">Midpoint</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {BENCHMARKS.map((row) => (
                                <tr key={row.industry}>
                                    <td className="p-3 font-semibold text-white">{row.industry}</td>
                                    <td className="p-3 font-mono">{row.band}</td>
                                    <td className="p-3 font-mono">{row.mid}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    These bands are planning ranges, not report cards. Above 85% billable utilization, training, sales and
                    admin get squeezed out and burnout follows; below 55% most professional services teams cannot cover
                    fixed overhead. The calculator marks your utilization as below, within or above each band, and the CSV
                    export carries the full comparison for a board or partner review.
                </p>
                <p>
                    For a single-screen output ÷ input baseline, open the{" "}
                    <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        free productivity calculator
                    </Link>
                    ; for quota-carrying revenue teams, the{" "}
                    <Link href="/calculator/sales" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        sales productivity calculator
                    </Link>{" "}
                    turns utilization into revenue per rep-hour and quota attainment; for distribution teams, the{" "}
                    <Link href="/calculator/logistics" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        warehouse productivity calculator
                    </Link>{" "}
                    converts shift hours into pick rate and UPH.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {employeeUtilizationFaqs.map((faq) => (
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
