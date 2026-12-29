/**
 * [INPUT]: Next/Link, generalFaqs from @/lib/schemas/faqs/general
 * [OUTPUT]: GeneralProductivitySeoContent component for /calculator/general
 * [POS]: 通用生产力（产出÷工时、班次效率、每工时营收）深度语义攻略，承接 /calculator/general 路由；TFP 深水区仅保留一条转介
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { generalFaqs } from "@/lib/schemas/faqs/general";

const FORMULA_CARDS = [
    {
        label: "Volume",
        title: "Output per Worked Hour",
        formula: "Total Output ÷ Total Worked Hours",
        note: "The baseline capacity number. Use it for units, tasks, tickets, or orders produced by a shift or a team.",
    },
    {
        label: "Performance",
        title: "Task Efficiency Ratio",
        formula: "Actual Output ÷ Standard Output",
        note: "Compares a shift against a plan. 90 units against a 100-unit standard is a 90% efficiency ratio.",
    },
    {
        label: "Value",
        title: "Revenue per Worked Hour",
        formula: "Attributed Revenue ÷ All Hours Consumed",
        note: "Include review calls, rework, and coordination time, not only the hours that were invoiced.",
    },
];

const BENCH_ROWS = [
    { team: "Warehouse fulfillment", metric: "Units per hour (UPH)", target: "Trailing 4-week average + 5%", drag: "Travel time between pick faces" },
    { team: "Customer support", metric: "Tickets resolved per hour", target: "8 – 14 TPH", drag: "Reopened escalations and low first-contact resolution" },
    { team: "Agency or studio", metric: "Revenue per worked hour", target: "Billable rate × 0.75 or better", drag: "Unbilled revision cycles" },
    { team: "Manufacturing line", metric: "Good units per line hour", target: "Plan rate at 85% of nominal", drag: "Changeovers and scrap" },
    { team: "Field service", metric: "Jobs completed per tech hour", target: "Route density benchmark", drag: "Drive time and parts runs" },
];

export default function GeneralProductivitySeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the General Productivity Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">general productivity calculator</strong> answers one question in the
                    simplest possible way: how much output did a workplace produce for each hour it actually worked? That
                    single ratio is the common language of operations. It applies to a warehouse picking orders, a
                    support team closing tickets, an agency shipping client work, or a clinic seeing patients. The
                    arithmetic never changes, only the unit of output does.
                </p>
                <p>
                    This page is deliberately general. It measures output per worked hour, a task efficiency ratio
                    against a standard, and revenue per worked hour. Those three numbers cover the overwhelming majority
                    of day-to-day productivity questions without forcing a macroeconomic model onto a weekly schedule.
                    When your inputs genuinely include capital equipment and materials, the dedicated{" "}
                    <Link href="/calculator/total-factor-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Total Factor Productivity Calculator
                    </Link>{" "}
                    handles that case.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Productivity = Total Output ÷ Total Input (usually worked hours)
                    </p>
                    <p className="text-xs text-slate-400">
                        Keep the input definition identical across every period you compare, or the trend will be
                        meaningless.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/general-productivity-formula.svg"
                        alt="General productivity calculator diagram comparing single-factor output per worked hour, efficiency ratio against a standard, and revenue per worked hour"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Output per Hour, Efficiency Ratio, and Revenue per Worked Hour
                </h2>
                <p>
                    Three formulas do most of the work, and each answers a different question. Output per worked hour
                    measures capacity. The efficiency ratio measures performance against a plan for the same hours.
                    Revenue per worked hour measures value, which is the number that matters when you are comparing
                    teams with different cost structures.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {FORMULA_CARDS.map((c) => (
                        <div key={c.title} className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                            <div className="font-mono text-xs uppercase tracking-wider text-[var(--neon-cyan)]">{c.label}</div>
                            <h3 className="font-display text-base font-bold text-white">{c.title}</h3>
                            <div className="p-2.5 rounded-lg bg-black/40 font-mono text-xs text-white">{c.formula}</div>
                            <p className="text-xs text-slate-400">{c.note}</p>
                        </div>
                    ))}
                </div>
                <p>
                    The three numbers move together but are not interchangeable. A team can hold a steady output rate and
                    still lose efficiency if the standard was raised. It can improve its efficiency ratio while revenue
                    per worked hour falls, because the mix of work shifted toward lower-value tasks. Reporting all three
                    on the same dashboard prevents the most common misinterpretation: declaring a win on volume while
                    margin quietly erodes.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Choosing the Input Denominator: Gross Paid Hours vs. Net Productive Time
                </h2>
                <p>
                    Consistent input definitions matter more than spreadsheet complexity. Before entering Total Input,
                    decide whether the denominator is gross scheduled payroll hours — including paid rest breaks,
                    training, and team huddles — or net direct production hours. Mixing the two across quarters creates
                    phantom efficiency spikes that look like process improvement but are only a definition change.
                </p>
                <p>
                    For client-billing fields such as physical therapy, legal consulting, or field maintenance, track
                    unbillable documentation time separately from billable treatment or wrench time. That split keeps
                    capacity models honest and shows where administrative overhead is eating the day. If you later want
                    to model revenue against paid hours rather than productive hours, the change is a deliberate decision
                    you can document, not an accident hidden in a formula.
                </p>
                <p>
                    A practical rule: use gross paid hours for capacity planning and headcount decisions, and use net
                    productive hours for process improvement work. A general productivity calculator should make the
                    choice explicit rather than silently picking one.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Two Worked Examples
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Example 1: Fulfillment Crew and the Overtime Check
                        </div>
                        <p className="text-xs md:text-sm">
                            A 4-person crew processes 2,240 orders during a 40-hour week, so 160 paid hours in total.
                            Output per worked hour is 2,240 ÷ 160 = 14.0 orders per hour. The next week volume rises to
                            2,800 orders and the crew logs 20 overtime hours, or 180 total hours, giving 15.56 orders per
                            hour — an 11.1% improvement. Because the denominator grew, the gain is real process
                            improvement rather than overtime padding.
                        </p>
                    </div>
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Example 2: Agency Effective Hourly Yield
                        </div>
                        <p className="text-xs md:text-sm">
                            A studio bills $6,000 for a sprint that consumed 40 direct production hours, 8 client review
                            calls, and 4 hours of rework, for 52 total hours. Looking only at billable scope suggests
                            $150 per hour, while revenue per worked hour is $6,000 ÷ 52 = $115.38. The gap is the 23%
                            margin drag created by unbilled revision cycles.
                        </p>
                    </div>
                </div>
                <p>
                    Both examples use the same arithmetic as the calculator above. The discipline is in the denominator:
                    count every hour the work consumed, then decide which of the three ratios you are reporting and why.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Comparing Teams Without Industry Traps
                </h2>
                <p>
                    The most useful benchmark is your own trailing average for the same work type, with an improvement
                    target layered on top. Cross-industry averages are interesting but rarely actionable, because the
                    unit of output differs. The table below shows how the same ratio is expressed across common team
                    types and what usually drags it down.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Team</th>
                                <th className="px-4 py-3">Primary Metric</th>
                                <th className="px-4 py-3">Working Target</th>
                                <th className="px-4 py-3">Typical Drag</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {BENCH_ROWS.map((r) => (
                                <tr key={r.team} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.team}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.metric}</td>
                                    <td className="px-4 py-3 text-slate-300">{r.target}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.drag}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    When you need to compare periods rather than teams, the{" "}
                    <Link href="/calculator/productivity-index" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Productivity Index Calculator
                    </Link>{" "}
                    converts the ratio into a base-100 index, which makes quarter-over-quarter movement readable at a
                    glance.
                </p>
                <p>
                    How often you measure depends on the cadence of the work. Daily or shift-level measurement suits
                    manufacturing lines, warehouses, and support queues, because the output unit is countable and the
                    feedback loop is short. Weekly measurement suits agencies, studios, and project teams, where a
                    single day is too noisy to interpret. Monthly measurement suits longer engagements where the output
                    only becomes countable at milestones. What matters is not the frequency you choose but the
                    consistency: the same window, the same denominator, and the same output unit every time.
                </p>
                <p>
                    Whichever cadence you pick, store the raw inputs alongside the ratio. A general productivity
                    calculator that only saves the result cannot explain the result six months later, and an unexplained
                    number is the fastest way to lose trust in a metric.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Setting Targets and Running a Weekly Review
                </h2>
                <p>
                    A ratio without a target is just a number. The most durable approach is a rolling four-week baseline
                    for the same work type, then an improvement target of roughly 5% to 10% per quarter. The baseline
                    absorbs normal weekly variance, and the target is small enough to be believable without heroic
                    assumptions about a process that has not been changed yet.
                </p>
                <p>
                    Run the review on a fixed day, with the same input definition, and record three things: the output
                    rate, the efficiency ratio against the standard, and the largest single drag on the period. That
                    last item is where the improvement work lives. Travel time between pick faces, reopened support
                    tickets, unbilled revisions, and machine changeovers are all fixable, but only if they are named
                    every week rather than discussed once a quarter.
                </p>
                <p>
                    Keep the standard explicit. An efficiency ratio is meaningless if the standard moves silently. Write
                    the standard down next to the ratio, version it, and note the date of the last change so a jump in
                    the series can be explained rather than celebrated or mourned.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Four Mistakes That Ruin the Comparison
                </h2>
                <p>
                    The first mistake is changing the output unit mid-series. Switching from orders to lines picked, or
                    from tickets to ticket-minutes, breaks the trend even when nothing about the operation changed.
                    Freeze the unit and translate conversions outside the ratio.
                </p>
                <p>
                    The second is excluding hours that the work consumed. Review calls, rework, coordination, and
                    training all belong in the denominator of a value measure. Dropping them inflates revenue per hour
                    and hides the margin drag that eventually shows up in the financial statements.
                </p>
                <p>
                    The third is comparing teams with different denominators. A crew measured on gross paid hours and a
                    crew measured on net productive hours are not comparable, even inside the same building. Normalize
                    before comparing, or you will reward the team with the looser definition.
                </p>
                <p>
                    The fourth is treating a single week as a signal. One strong week is usually a backlog flush or an
                    easy mix. Use a rolling window, look for a sustained direction, and only then change the standard or
                    the staffing plan.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    When to Move Beyond Output per Hour
                </h2>
                <p>
                    Single-factor output per worked hour is the right default while labor is the dominant input and the
                    unit of output stays stable. It stops being sufficient when capital equipment, materials, or software
                    costs change materially between periods, or when you need to separate genuine efficiency gains from
                    the simple effect of buying more machines.
                </p>
                <p>
                    That is a different model, and it belongs on a different page. For Cobb-Douglas and index-based
                    multifactor work, use the{" "}
                    <Link href="/calculator/total-factor-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Total Factor Productivity Calculator
                    </Link>
                    . Keep this page for the weekly operating question: what did we produce for each hour we worked?
                </p>
                <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4 text-xs text-slate-300">
                    All calculations on this page are estimates for planning purposes and run entirely in your browser.
                    They are not a substitute for a formal operational audit.
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {generalFaqs.map((faq) => (
                        <details key={faq.question} className="group rounded-xl bg-slate-900/60 border border-white/10 p-4">
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none">
                                {faq.question}
                            </summary>
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">
                    Related Productivity Calculators
                </h2>
                <p>
                    For period-over-period tracking, open the{" "}
                    <Link href="/calculator/productivity-index" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Productivity Index Calculator
                    </Link>
                    . For the full method with worked examples and spreadsheet formulas, read{" "}
                    <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        How to Calculate Productivity: Formula &amp; Examples Guide
                    </Link>
                    . When capital and materials must be modeled alongside labor, the{" "}
                    <Link href="/calculator/total-factor-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Total Factor Productivity Calculator
                    </Link>{" "}
                    is the right tool. To compare a task&apos;s standard time against actual time and paid-shift
                    utilization, use the{" "}
                    <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        time efficiency calculator
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}
