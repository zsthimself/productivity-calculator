/**
 * @INPUT: Next/Link, percentToGoalFaqs from @/lib/schemas/faqs/percentToGoal
 * @OUTPUT: PercentToGoalSeoContent component for /calculator/percent-to-goal
 * @POS: 目标达成进度深度指南：直线进度公式、3 组实测案例（常规/落后/边界）、追平 vs 延期决策、多目标 CSV 与 8 条可见 FAQ 1:1
 * @PROTOCOL: 变更时更新此头部，并确保与 src/lib/schemas/faqs/percentToGoal.ts 保持 1:1 一致
 */
import React from "react";
import Link from "next/link";
import { percentToGoalFaqs } from "@/lib/schemas/faqs/percentToGoal";

const WORKED_CASES = [
    {
        scenario: "Routine: Monthly sales quota",
        inputs: "Target 100,000 · Completed 42,000 · Day 12 of 30",
        attainment: "42.0% vs 40.0% expected (+2.0 pts)",
        dailyRates: "Current 3,500.00/d · Required 3,222.22/d (-7.9%)",
        projection: "105,000 (105.0%)",
        status: "Ahead of Pace",
    },
    {
        scenario: "Tricky: Behind-pace quarterly sprint",
        inputs: "Target 250,000 · Completed 62,500 · Day 45 of 90",
        attainment: "25.0% vs 50.0% expected (-25.0 pts)",
        dailyRates: "Current 1,388.89/d · Required 4,166.67/d (+200.0%)",
        projection: "125,000 (50.0%)",
        status: "Behind Pace",
    },
    {
        scenario: "Boundary: Final-day overachievement",
        inputs: "Target 1,000 · Completed 1,250 · Day 30 of 30",
        attainment: "125.0% vs 100.0% expected (+25.0 pts)",
        dailyRates: "Current 41.67/d · Required 0.00/d (-100.0%)",
        projection: "1,250 (125.0%)",
        status: "Goal Reached",
    },
    {
        scenario: "Boundary: Zero-target safety guard",
        inputs: "Target 0 · Completed 50 · Day 10 of 30",
        attainment: "0.0% (no division-by-zero / Infinity)",
        dailyRates: "Current 5.00/d · Required 0.00/d · Gap 0",
        projection: "150 (0.0%)",
        status: "Set a Target",
    },
];

export default function PercentToGoalSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Percent to goal uses straight-line pacing (completed ÷ days elapsed), so it
                assumes remaining days perform like the days already elapsed. Re-run the Scenario A vs B brief whenever
                capacity, scope, or seasonality shifts.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Straight-Line Goal Pacing Equation: Attainment, Expected Progress &amp; Gap
                </h2>
                <p>
                    A raw attainment ratio hides whether you are actually on schedule. Dividing completed output by the
                    target gives current attainment (42,000 ÷ 100,000 = 42.0%), while dividing elapsed days by total
                    period days gives expected progress (12 ÷ 30 = 40.0%). Subtracting the two produces your pace
                    delta (+2.0 points ahead of pace), and flooring the remaining gap at zero guarantees overachieved
                    targets never print a confusing negative shortfall.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Attainment = (Completed ÷ Target) × 100 · Expected Pace = (Days Elapsed ÷ Total Days) × 100
                    </code>
                </div>
                <p>
                    End-of-period projection extrapolates your current daily average across the full window:{" "}
                    <span className="font-mono text-white">(Completed ÷ Days Elapsed) × Total Days</span>. Compare that
                    projection against the required daily rate{" "}
                    <span className="font-mono text-white">(Remaining Gap ÷ Remaining Days)</span> to turn a status
                    check into an immediate staffing or deadline decision.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Three Worked Pacing Examples: Routine, Behind-Pace &amp; Boundary Cases
                </h2>
                <p>
                    Every number below comes directly from this calculator&apos;s live formula engine — illustrating a
                    healthy monthly quota, a severe mid-quarter deficit that demands a deadline or scope reset, and two
                    edge cases where remaining days or target equals zero.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-xs md:text-sm text-left tabular-nums">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            Verified output from computePercentToGoal across routine, tricky behind-pace, and boundary inputs.
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Case</th>
                                <th className="px-4 py-3">Inputs</th>
                                <th className="px-4 py-3">Attainment vs Pace</th>
                                <th className="px-4 py-3">Daily Rates &amp; Lift</th>
                                <th className="px-4 py-3">Projected End</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs">
                            {WORKED_CASES.map((row) => (
                                <tr key={row.scenario} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-semibold text-white">{row.scenario}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.inputs}</td>
                                    <td className="px-4 py-3 font-mono text-slate-200">{row.attainment}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{row.dailyRates}</td>
                                    <td className="px-4 py-3 font-mono text-slate-200">{row.projection}</td>
                                    <td className="px-4 py-3 font-semibold text-emerald-300 whitespace-nowrap">{row.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Notice why the tricky quarterly sprint (250,000 target, 62,500 completed halfway through) is so
                    revealing: being 25 points behind expected pace at day 45 does not mean working &ldquo;25%
                    harder.&rdquo; Because 187,500 remains across only 45 days, the required rate jumps from{" "}
                    <span className="font-mono text-white">1,388.89/day</span> to{" "}
                    <span className="font-mono text-white">4,166.67/day</span> — a{" "}
                    <strong className="text-white">+200.0% daily acceleration</strong>.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    When to Push Daily Output vs Extend Days or Trim Scope (Plan A vs B)
                </h2>
                <p>
                    Use the Scenario A vs Scenario B comparison card above to test realistic levers before committing a
                    team to unachievable sprint targets:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-sm">
                    <li>
                        <strong className="text-white">Acceleration under 15%:</strong> Usually solvable with workflow
                        hygiene — clearing approval queues, protecting deep-work blocks, or rebalancing ticket queues.
                    </li>
                    <li>
                        <strong className="text-white">Acceleration between 15% and 49%:</strong> Requires reallocating
                        capacity from lower-priority initiatives and reviewing weekly milestones instead of waiting for
                        month-end.
                    </li>
                    <li>
                        <strong className="text-white">Acceleration of 50% or more:</strong> Effort alone rarely closes
                        the gap (as in the +200% sprint example above). Model a +10 day deadline extension or a -15%
                        scope reduction in Plan B, then print the 1-page Goal Brief for stakeholder sign-off.
                    </li>
                </ul>
                <p>
                    To connect goal pacing with hourly execution metrics, use the{" "}
                    <Link href="/calculator/productivity-index" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Productivity Index Calculator
                    </Link>{" "}
                    for base-period efficiency shifts, the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    for revenue per FTE, the{" "}
                    <Link href="/calculator/productivity-percentage" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity percentage calculator
                    </Link>{" "}
                    for output-vs-target scores and industry percentile ranges, and the{" "}
                    <Link href="/calculator/billable-hours" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Billable Hours Calculator
                    </Link>{" "}
                    to link daily billable utilization directly to revenue targets.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Multi-Goal Portfolio Reviews &amp; CSV Export Workflow
                </h2>
                <p>
                    Real operating plans track competing targets simultaneously — revenue, signups, closed support
                    tickets, and shipped units. Each row in the multi-goal table stores its own target, completed total,
                    and timeline, recalculating attainment, gap, projected end value, and status on every edit. Click{" "}
                    <em>Export multi-goal CSV</em> for weekly leadership check-ins, or use <em>Copy share link</em> to
                    send the exact primary goal URL parameters to a teammate with zero login required.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Straight-Line Pacing Limitations: When Linear Forecasts Mislead
                </h2>
                <p>
                    Linear pacing assumes every calendar day contributes equally. It will temporarily under-predict
                    attainment for enterprise sales teams that close heavily in the last week of a quarter, and
                    over-predict attainment right before holiday shutdowns or planned PTO weeks. For back-loaded or
                    weekend-heavy goals, track working days instead of calendar days in the <em>Days in period</em>{" "}
                    field and re-baseline the calculation every Monday.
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
