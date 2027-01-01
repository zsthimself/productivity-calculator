/**
 * @INPUT: Next/Link, billableHoursFaqs from @/lib/schemas/faqs/billableHours
 * @OUTPUT: BillableHoursSeoContent component for /calculator/billable-hours
 * @POS: 可计费工时深度指南：利用率与变现率口径、有效时薪、6 分钟 / 15 分钟增量取整、年化营收与 8 条可见 FAQ
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { billableHoursFaqs } from "@/lib/schemas/faqs/billableHours";

export default function BillableHoursSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Utilization and realization are modeled on the hours you enter; they do not
                account for fixed-fee write-downs, discounts or local tax. Confirm contract terms and billing rules with
                your finance team.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Billable Utilization vs Realization Rate: What Each One Measures
                </h2>
                <p>
                    Billable utilization answers how much of your working time is billable: billable hours divided by
                    total hours worked. Realization answers how much of that billable time actually becomes an invoice:
                    invoiced or collected hours divided by billable hours. A consultant who logs 30 billable hours out of
                    40 worked has 75% utilization; if only 27 of those 30 hours reach the invoice, realization is 90%.
                </p>
                <p>
                    The two rates fail in different ways. Low utilization means too much internal work, admin or idle
                    time — a scheduling problem. Low realization means the billable work was discounted, written off or
                    fixed-fee capped — a pricing and scoping problem. Tracking both separately tells you which lever to
                    pull, which is why the calculator prints them as two independent cards.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Utilization = Billable Hours ÷ Total Hours · Realization = Invoiced Hours ÷ Billable Hours
                    </code>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Effective Hourly Rate: The Number That Actually Pays the Bills
                </h2>
                <p>
                    A $150 hourly rate is not $150 per hour unless every hour is billed and collected. Divided by
                    billable hours, the effective hourly rate is the rate multiplied by realization — $150 × 90% = $135
                    per billable hour. Divided by total hours, it is weekly revenue divided by total hours: $4,050 over
                    40 hours is $101.25 per hour, which is what the whole week really earns.
                </p>
                <p>
                    Comparing the posted rate with both effective rates exposes where margin leaks. If the effective
                    rate per total hour is far below the posted rate, the gap is either non-billable time (utilization)
                    or unpaid work (realization). Fixing the larger gap usually lifts revenue more than raising the
                    posted rate.
                </p>
                <p>
                    If you are comparing an hourly billing model with a salaried role, the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    turns the same revenue into revenue per FTE, and the{" "}
                    <Link href="/calculator/percent-to-goal" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Percent to Goal Calculator
                    </Link>{" "}
                    tracks how close a revenue or hours target is to completion.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    6-Minute vs 15-Minute Billing Increments: How Rounding Changes Revenue
                </h2>
                <p>
                    Most law firms and consultants bill in 6-minute increments — 0.1 of an hour — rounding every time
                    entry up to the next tenth: 1 minute becomes 0.1 hour, 7 minutes becomes 0.2 hours, and 1 hour 1
                    minute becomes 1.1 hours. Agencies, trades and field service teams often use 15-minute increments
                    (0.25 hour), where 1 to 15 minutes becomes 0.25 hours and 16 to 30 minutes becomes 0.5 hours.
                </p>
                <p>
                    Rounding up is not free money, but it is real money. The comparison table runs the same invoiced
                    hours through exact time, 6-minute and 15-minute rules and shows the weekly and annual revenue
                    difference. Short entries move the most under 15-minute rounding; long entries barely move under
                    6-minute rounding. Because the calculator uses ceiling rounding with a 1e-9 tolerance, an exact 1.1
                    hour entry stays at 1.1 hours instead of drifting to 1.2.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Annualizing Billable Hours Revenue (46 Weeks vs 52 Weeks)
                </h2>
                <p>
                    Annualized revenue is weekly invoiced revenue multiplied by working weeks per year. The calculator
                    defaults to 46 weeks so vacation, holidays and sick time are not counted as billable capacity.
                    Switching to 52 weeks produces a theoretical ceiling that is typically 10% to 13% higher — a useful
                    sanity check, but a dangerous number to budget against.
                </p>
                <p>
                    For a complete time picture, pair this calculator with the{" "}
                    <Link href="/calculator/hours-tracker" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Hours Tracker
                    </Link>{" "}
                    to log daily hours and export a timesheet, then return here to convert those hours into utilization,
                    realization and annual revenue. For a task-level standard-vs-actual view of the same week, run the{" "}
                    <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        time efficiency % calculator
                    </Link>
                    . Export the CSV to share the full breakdown with a partner or client. For product or print
                    deliverables shipped internationally, check carton billing using the{" "}
                    <Link href="/calculator/dimensional-weight" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        dimensional weight calculator in cm and kg
                    </Link>
                    . Agencies scoping shoots and editing retainers can also use the{" "}
                    <Link href="/calculator/video-production" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        video production cost &amp; crew rate calculator
                    </Link>
                    .
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {billableHoursFaqs.map((faq) => (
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
