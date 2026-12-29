/**
 * @INPUT: Next/Link, percentToGoalFaqs from @/lib/schemas/faqs/percentToGoal
 * @OUTPUT: PercentToGoalSeoContent component for /calculator/percent-to-goal
 * @POS: 目标达成进度深度指南：达成率与期望进度口径、期末预测外推、追平节奏数学、多目标批量追踪与 8 条可见 FAQ
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { percentToGoalFaqs } from "@/lib/schemas/faqs/percentToGoal";

export default function PercentToGoalSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Percent to goal uses straight-line pacing (completed ÷ days elapsed), so it
                assumes the rest of the period behaves like the days already worked. Re-run the calculator whenever the
                pace changes.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Percent to Goal Formula: Attainment, Gap and Expected Pace
                </h2>
                <p>
                    Percent to goal is the simplest way to answer a single question: how much of the target have you
                    actually completed? Divide the completed value by the target value and multiply by 100. With a
                    1,000-unit target and 400 units completed, the attainment is 40%. The remaining gap is the target
                    minus what is done — 600 units — floored at zero so an overachieved goal never reports a negative
                    gap.
                </p>
                <p>
                    A raw attainment number hides whether 40% is good or bad. That is why the calculator also prints
                    expected progress: days elapsed divided by total days in the period, multiplied by 100. On day 10 of
                    a 30-day period you should be at 33.33%. Being at 40% means a +6.67 point pace delta — ahead of
                    pace — while 20% on the same day is 13.33 points behind.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Percent to Goal = (Completed ÷ Target) × 100 · Expected Progress = (Days Elapsed ÷ Total Days) × 100
                    </code>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Project End-of-Period Attainment from Your Daily Rate
                </h2>
                <p>
                    The projected attainment answers whether the current pace is enough to finish the job. Divide the
                    completed value by days elapsed to get the current daily rate, multiply that rate by the total days
                    in the period to get the projected end value, then divide by the target. With 400 units in 10 days,
                    the daily rate is 40; over 30 days that projects 1,200 units, or 120% of a 1,000-unit target.
                </p>
                <p>
                    Projections are most useful early, when there is still time to act. A projection of 60% on day 10
                    tells you the current pace misses the target by 400 units; a projection of 120% tells you the target
                    is reachable without changing anything. Compare the projection with current attainment — the gap
                    between the two is the effect of extrapolating the pace across the whole period.
                </p>
                <p>
                    If you want to track output per worked hour rather than progress against a target, the{" "}
                    <Link href="/calculator/productivity-index" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Productivity Index Calculator
                    </Link>{" "}
                    measures output-to-input changes against a base period, while the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    converts the same progress into revenue per FTE. For output-vs-target percentage scores and 2026
                    industry percentile ranges instead of goal pacing, use the{" "}
                    <Link href="/calculator/productivity-percentage" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity percentage calculator
                    </Link>
                    .
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Catching Up When You Are Behind Pace: Daily Acceleration Math
                </h2>
                <p>
                    Required daily rate is remaining gap divided by remaining days. With 600 units left and 20 days
                    remaining, you need 30 units per day. Subtract your current daily average to get the daily
                    acceleration: 30 minus 20 is +10 units, a 50% lift. That single number turns a vague &quot;we are
                    behind&quot; into a concrete staffing or workflow decision.
                </p>
                <p>
                    Small accelerations — under 10% — are usually scheduling fixes: clearing approval queues, protecting
                    focus blocks, or reassigning low-value tasks. Large accelerations — 50% or more — rarely come from
                    effort alone; they usually require cutting scope, extending the timeline, or adding capacity. The
                    calculator shows both the daily units and the percent lift so the trade-off is visible.
                </p>
                <p>
                    If the goal is revenue, the{" "}
                    <Link href="/calculator/billable-hours" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Billable Hours Calculator
                    </Link>{" "}
                    shows how utilization and realization turn daily hours into invoiced revenue, which is often the
                    fastest lever behind a revenue goal.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Tracking Multiple Goals in One Table
                </h2>
                <p>
                    Most teams chase several goals at once — revenue, signups, tickets closed, sessions, units shipped.
                    The multi-goal table applies the same math to every row, with its own target, completed value,
                    total days and elapsed days. Each row shows attainment, remaining gap, projected attainment and a
                    status label, and the whole table exports to CSV for a weekly review or a board update.
                </p>
                <p>
                    Keep each goal on the same timeline if you want to compare them directly, and re-check the table at
                    the end of every week so the daily rate reflects recent performance rather than a stale average.
                    The share link preserves the main goal inputs so a colleague opens the exact same numbers.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {percentToGoalFaqs.map((faq) => (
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
