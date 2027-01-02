/**
 * [INPUT]: productivityLunchBreakFaqs from @/lib/schemas/faqs/productivityLunchBreak, Next/Link, ProductivityClusterLinks
 * [OUTPUT]: 导出 ProductivityLunchBreakSeoContent 组件（涵盖公式、0-CLS 图解、午休矩阵、班次扣减章节、45 分钟班次折算小表、1:1 可见 FAQ 与词群内链；BL-317：Therapist Productivity Calculator With Lunch H2、不扣/30/45 分钟对比表、/ 首页锚链；Item 129：45 minute lunch break chart 精确折算表）
 * [POS]: src/components/ProductivityLunchBreakSeoContent.tsx 为 /calculator/productivity-with-lunch-break 提供深度 SEO 内容
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md
 */

import React from "react";
import Link from "next/link";
import { productivityLunchBreakFaqs } from "@/lib/schemas/faqs/productivityLunchBreak";
import ProductivityClusterLinks from "@/components/ProductivityClusterLinks";

/* ==================== Item 129: 45-Minute Unpaid Lunch Shift Chart ==================== */
const LUNCH_45_MINUTES = 45;
const LUNCH_45_GROSS_HOURS = [6, 7.5, 8, 8.5, 9, 10] as const;

const fmtMin = (v: number): string => `${Number(v.toFixed(2))}`;

const LUNCH_45_SHIFT_ROWS = LUNCH_45_GROSS_HOURS.map((grossHours) => {
    const grossMins = grossHours * 60;
    const netMins = grossMins - LUNCH_45_MINUTES;
    return {
        grossHoursLabel: `${grossHours.toFixed(1)} h`,
        grossMins,
        netMins,
        netHoursLabel: `${(netMins / 60).toFixed(2)} h`,
        target80: fmtMin(netMins * 0.8),
        target85: fmtMin(netMins * 0.85),
        target90: fmtMin(netMins * 0.9),
    };
});

export default function ProductivityLunchBreakSeoContent() {
    return (
        <article className="prose prose-invert max-w-none space-y-10 text-slate-300 leading-relaxed">
            <section>
                <h2 className="text-2xl font-bold text-white mb-3">
                    Why Use a Productivity Calculator With Lunch Break Deduction?
                </h2>
                <p>
                    Calculating shift efficiency without removing an unpaid meal period distorts every performance metric on a timesheet. If a clinician, technician, or operations specialist clocks in at 8:00 AM and clocks out at 4:30 PM, the raw clock span is 510 minutes (8.50 hours). When a 30-minute unpaid lunch break is deducted, the true net paid denominator drops to 480 minutes (8.00 hours). Using a dedicated <strong>productivity calculator with lunch break</strong> support ensures your utilization rate reflects actual paid work time rather than penalizing employees for legally mandated meal breaks.
                </p>
                <p>
                    For example, delivering 408 billable minutes across an 8:00 AM to 4:30 PM shift yields <strong>85.0% productivity</strong> after deducting a 30-minute lunch (<code className="font-mono text-cyan-300">408 ÷ 480</code>), whereas forgetting to subtract lunch understates performance at 80.0% (<code className="font-mono text-cyan-300">408 ÷ 510</code>). That 5-percentage-point gap is often the difference between meeting facility expectations and triggering an unnecessary performance review.
                </p>
                <p>
                    A <strong>lunch break calculator</strong> always works from net paid minutes rather than the raw
                    clock span, so identical output is never scored against unpaid time—treating the excluded meal
                    period cleanly as a separate non productive time calculation rather than an idle work gap.
                </p>
            </section>

            <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
                <h2 className="text-2xl font-bold text-white mb-3">
                    Formula: Productivity Calculator With Lunch Break
                </h2>
                <p className="mb-4">
                    Our engine applies a two-step formula that handles standard daytime shifts, overnight shifts crossing midnight, and 30-, 45-, or 60-minute unpaid lunch deductions:
                </p>
                <div className="my-5">
                    <img
                        src="/images/productivity-lunch-break-formula.svg"
                        alt="Productivity calculator with lunch break formula diagram showing 8:00 AM to 4:30 PM minus 30 minute lunch equals 480 paid minutes and 85 percent productivity"
                        width={800}
                        height={400}
                        className="w-full h-auto rounded-xl border border-slate-700"
                    />
                </div>
                <ul className="list-disc pl-6 space-y-2 text-sm">
                    <li>
                        <strong>Step 1 — Net Paid Shift Minutes:</strong> <code className="font-mono text-cyan-300">(Clock-Out − Clock-In) − Unpaid Lunch Minutes</code>
                    </li>
                    <li>
                        <strong>Step 2 — Productivity Percentage:</strong> <code className="font-mono text-cyan-300">(Billable or Productive Minutes ÷ Net Paid Shift Minutes) × 100</code>
                    </li>
                    <li>
                        <strong>Step 3 — Target Clock-Out Time:</strong> <code className="font-mono text-cyan-300">Clock-In + (Billable Minutes ÷ Target %) + Unpaid Lunch Minutes</code>
                    </li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-bold text-white mb-3">
                    30-, 45-, and 60-Minute Lunch Break Shift Matrix
                </h2>
                <p className="mb-4">
                    Use this reference table to compare how different unpaid lunch durations affect your required clock-out time and billable minute targets for an 85% productivity benchmark on an 8.00-hour paid shift (8:00 AM start):
                </p>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm bg-slate-900/50 rounded-xl overflow-hidden">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-200 bg-slate-800/80">
                                <th className="py-3 px-4">Lunch Break</th>
                                <th className="py-3 px-4">Clock-Out (8h Paid)</th>
                                <th className="py-3 px-4">Gross Span</th>
                                <th className="py-3 px-4">Net Paid Mins</th>
                                <th className="py-3 px-4 text-right">85% Billable Target</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800 font-mono text-xs sm:text-sm">
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">0 min (No Lunch)</td>
                                <td className="py-2.5 px-4 text-white">4:00 PM</td>
                                <td className="py-2.5 px-4">480 min</td>
                                <td className="py-2.5 px-4">480 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">408 min</td>
                            </tr>
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">30 min Lunch</td>
                                <td className="py-2.5 px-4 text-white">4:30 PM</td>
                                <td className="py-2.5 px-4">510 min</td>
                                <td className="py-2.5 px-4">480 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">408 min</td>
                            </tr>
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">45 min Lunch</td>
                                <td className="py-2.5 px-4 text-white">4:45 PM</td>
                                <td className="py-2.5 px-4">525 min</td>
                                <td className="py-2.5 px-4">480 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">408 min</td>
                            </tr>
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">60 min Lunch</td>
                                <td className="py-2.5 px-4 text-white">5:00 PM</td>
                                <td className="py-2.5 px-4">540 min</td>
                                <td className="py-2.5 px-4">480 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">408 min</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section>
                <h2 className="text-2xl font-bold text-white mb-3">
                    Productivity % With No Lunch vs 30-Minute vs 45-Minute Unpaid Lunch
                </h2>
                <p className="mb-4">
                    Every row below runs the same inputs — clock in 8:00 AM, clock out 4:30 PM (510-minute gross span),
                    408 billable minutes — so only the unpaid lunch deduction changes:
                </p>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm bg-slate-900/50 rounded-xl overflow-hidden">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-200 bg-slate-800/80">
                                <th className="py-3 px-4">Lunch deduction</th>
                                <th className="py-3 px-4">Net paid minutes</th>
                                <th className="py-3 px-4">Billable minutes</th>
                                <th className="py-3 px-4 text-right">Productivity %</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800 font-mono text-xs sm:text-sm">
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">No lunch deduction</td>
                                <td className="py-2.5 px-4">510 min</td>
                                <td className="py-2.5 px-4">408 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">80.0%</td>
                            </tr>
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">30-minute unpaid lunch</td>
                                <td className="py-2.5 px-4">480 min</td>
                                <td className="py-2.5 px-4">408 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">85.0%</td>
                            </tr>
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">45-minute unpaid lunch</td>
                                <td className="py-2.5 px-4">465 min</td>
                                <td className="py-2.5 px-4">408 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">87.7%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section>
                <h2 className="text-2xl font-bold text-white mb-3">
                    Therapist Productivity Calculator With Lunch
                </h2>
                <p className="mb-4">
                    Take a 450-minute workday (7.5 hours on the clock, 8:00 AM to 3:30 PM) with a 30-minute unpaid lunch:
                    net paid time is 450 − 30 = 420 minutes, so 306 billable minutes is 306 ÷ 420 = 72.9% productivity.
                    To reach an 85% target on those same 306 billable minutes you need 306 ÷ 0.85 = 360 net paid minutes
                    (6.0 hours), then add the 30-minute unpaid lunch back to get a 390-minute on-site span — clock in at
                    8:00 AM and clock out at 2:30 PM.
                </p>
                <p>
                    In a <strong className="text-white">therapy productivity calculator with lunch</strong> deduction,
                    the unpaid meal period is removed exactly once before the percentage is taken: dividing 306 by the
                    raw 450-minute clock span (68.0%) would count the unpaid meal period as paid work time and
                    understate the therapist by nearly five percentage points. Clinic managers comparing therapists
                    against an 85% benchmark should use the net paid denominator for every shift, pair skilled nursing
                    shifts with the{" "}
                    <Link href="/calculator/snf-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        SNF productivity calculator with lunch
                    </Link>
                    , and run output per hour through the{" "}
                    <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity calculator
                    </Link>{" "}
                    when the question is units per hour rather than billable utilization. Need to convert timed outpatient minutes into Medicare or AMA units? Open the{" "}
                    <Link href="/calculator/billing-units" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        therapy billing unit calculator
                    </Link>
                    .
                </p>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-lg font-bold text-white mb-2">
                        DOL 29 CFR § 785.19 Meal Period Guidance
                    </h3>
                    <p className="text-sm">
                        Based on US Department of Labor (29 CFR § 785.19) guidance, bona fide meal periods of 30 minutes or more are not counted as compensable work time when the employee is completely relieved from duties. Short rest breaks (5 to 20 minutes), by contrast, remain paid time and should stay inside your denominator.
                    </p>
                </div>
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-lg font-bold text-white mb-2">
                        Excel &amp; Google Sheets Formula
                    </h3>
                    <p className="text-sm mb-2">
                        To replicate this <strong>productivity calculator with lunch break</strong> logic in a spreadsheet where <code className="font-mono text-cyan-300">A2</code> is Clock-In, <code className="font-mono text-cyan-300">B2</code> is Clock-Out, <code className="font-mono text-cyan-300">C2</code> is Lunch (minutes), and <code className="font-mono text-cyan-300">D2</code> is Billable Minutes:
                    </p>
                    <code className="block bg-slate-950 p-2.5 rounded-lg text-xs font-mono text-emerald-300">
                        =D2/(((B2-A2)*1440)-C2)
                    </code>
                </div>
            </section>

            <section>
                <h2 className="text-2xl font-bold text-white mb-3">
                    How the Lunch Break Is Deducted From Shift Productivity
                </h2>
                <p className="mb-4">
                    The deduction happens once, at the start of the math: the unpaid meal period leaves the gross clock
                    span before anything is divided. A <strong>lunch break calculator</strong> therefore compares shift
                    lengths on net paid minutes, the only denominator that means the same thing on an 8-hour and a
                    12-hour day:
                </p>
                <div className="overflow-x-auto mb-4">
                    <table className="w-full text-left border-collapse text-sm bg-slate-900/50 rounded-xl overflow-hidden">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-200 bg-slate-800/80">
                                <th className="py-3 px-4">Paid Shift</th>
                                <th className="py-3 px-4">Unpaid Lunch</th>
                                <th className="py-3 px-4">Gross Span</th>
                                <th className="py-3 px-4">Net Paid Mins</th>
                                <th className="py-3 px-4 text-right">85% Target</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800 font-mono text-xs sm:text-sm">
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">8-hour shift</td>
                                <td className="py-2.5 px-4">30 min</td>
                                <td className="py-2.5 px-4">510 min</td>
                                <td className="py-2.5 px-4 text-white">480 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">408 min</td>
                            </tr>
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">10-hour shift</td>
                                <td className="py-2.5 px-4">30 min</td>
                                <td className="py-2.5 px-4">630 min</td>
                                <td className="py-2.5 px-4 text-white">600 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">510 min</td>
                            </tr>
                            <tr>
                                <td className="py-2.5 px-4 text-amber-300 font-semibold">12-hour shift</td>
                                <td className="py-2.5 px-4">60 min</td>
                                <td className="py-2.5 px-4">780 min</td>
                                <td className="py-2.5 px-4 text-white">720 min</td>
                                <td className="py-2.5 px-4 text-right text-emerald-400">612 min</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p>
                    In practice a 12-hour shift is the case that most often breaks a spreadsheet. A technician clocks in
                    at 6:00 AM and out at 7:00 PM, a 780-minute span, with two 30-minute unpaid meal periods deducted.
                    Net paid time is 720 minutes, so an 85% target requires 612 productive minutes rather than the 663
                    minutes a naive calculation would demand. Running those numbers through a{" "}
                    <strong>lunch break calculator</strong> keeps the target honest.
                </p>
                <p>
                    Two rules keep the deduction defensible: only meal periods of 30 minutes or more are removed, and
                    the deduction is applied before the target percentage.
                </p>

                <h3 className="text-lg font-bold text-white mt-6 mb-2">
                    45-Minute Unpaid Lunch Shift Conversion Reference
                </h3>
                <p className="text-sm mb-3">
                    When a workday includes one 45-minute unpaid meal period, use this 45 minute lunch break chart to
                    convert gross clock span (6.0 to 10.0 hours) into net paid minutes, net paid hours, and exact 80%,
                    85%, and 90% productive minute targets:
                </p>
                <div className="overflow-x-auto">
                    <table
                        data-lunch-45-chart="true"
                        className="w-full text-left border-collapse text-xs sm:text-sm bg-slate-900/50 rounded-xl overflow-hidden"
                    >
                        <caption className="sr-only">
                            Net paid minutes and 80%, 85%, and 90% productive minute targets after deducting a 45-minute unpaid lunch
                        </caption>
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-200 bg-slate-800/80 whitespace-nowrap">
                                <th className="py-2.5 px-2.5 sm:px-4">Gross Shift</th>
                                <th className="py-2.5 px-2.5 sm:px-4">Net Paid</th>
                                <th className="py-2.5 px-2.5 sm:px-4">Net Hrs</th>
                                <th className="py-2.5 px-2.5 sm:px-4 text-right">80% Target</th>
                                <th className="py-2.5 px-2.5 sm:px-4 text-right">85% Target</th>
                                <th className="py-2.5 px-2.5 sm:px-4 text-right">90% Target</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800 font-mono text-xs sm:text-sm whitespace-nowrap">
                            {LUNCH_45_SHIFT_ROWS.map((row) => (
                                <tr key={row.grossMins}>
                                    <td className="py-2 px-2.5 sm:px-4 text-amber-300 font-semibold">
                                        {row.grossHoursLabel} ({row.grossMins} min)
                                    </td>
                                    <td className="py-2 px-2.5 sm:px-4 text-white">{row.netMins} min</td>
                                    <td className="py-2 px-2.5 sm:px-4">{row.netHoursLabel}</td>
                                    <td className="py-2 px-2.5 sm:px-4 text-right">{row.target80} min</td>
                                    <td className="py-2 px-2.5 sm:px-4 text-right text-emerald-400">{row.target85} min</td>
                                    <td className="py-2 px-2.5 sm:px-4 text-right">{row.target90} min</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5">
                <h2 className="text-xl font-bold text-white mb-3">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {productivityLunchBreakFaqs.map((faq) => (
                        <details key={faq.question} className="group rounded-xl bg-slate-900/60 border border-white/10 p-4">
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none">
                                {faq.question}
                            </summary>
                            <p className="mt-2 text-sm text-slate-300">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </section>

            <section className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5">
                <h2 className="text-xl font-bold text-white mb-3">
                    Related Shift &amp; Utilization Calculators
                </h2>
                <p className="text-sm mb-3">
                    Pair this <strong>lunch break calculator</strong> with the payroll, clinical billing, and shift tools below.
                    Need a pure output-vs-target score with 2026 industry percentile ranges? Use the{" "}
                    <Link href="/calculator/productivity-percentage" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity percentage calculator
                    </Link>
                    .
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm not-prose">
                    <Link href="/calculator/productivity-percentage" className="block p-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-[var(--neon-cyan)] transition">
                        <div className="font-semibold text-white">Productivity Percentage</div>
                        <div className="text-xs text-slate-400 mt-1">Output vs. quota &amp; daily % tracker</div>
                    </Link>
                    <Link href="/calculator/snf-productivity" className="block p-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-[var(--neon-cyan)] transition">
                        <div className="font-semibold text-white">SNF Productivity</div>
                        <div className="text-xs text-slate-400 mt-1">Rehab therapy PDPM 25% cap &amp; lunch</div>
                    </Link>
                    <Link href="/calculator/physical-therapy" className="block p-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-[var(--neon-cyan)] transition">
                        <div className="font-semibold text-white">Physical Therapy</div>
                        <div className="text-xs text-slate-400 mt-1">Clinic PT/PTA billable minutes &amp; lunch</div>
                    </Link>
                    <Link href="/calculator/time-card-with-lunch" className="block p-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-[var(--neon-cyan)] transition">
                        <div className="font-semibold text-white">Time Card with Lunch</div>
                        <div className="text-xs text-slate-400 mt-1">Weekly punches, unpaid lunch &amp; gross pay</div>
                    </Link>
                </div>
            </section>

            <ProductivityClusterLinks
                currentSlug="productivity-with-lunch-break"
                heading="Cross-Industry Productivity Benchmarks &amp; Formulas"
                intro="Compare lunch-adjusted net shift percentages against Medicare 8-minute billing units, task cycle speed, warehouse UPH, and ISSA 612 cleaning standards:"
                variant="slate"
                links={[
                    {
                        href: "/guides/how-to-calculate-productivity",
                        anchor: "Productivity Formula Guide (Output ÷ Input)",
                        note: "Step-by-step denominator rules for gross vs. net paid minutes.",
                    },
                    {
                        href: "/calculator/billing-units",
                        anchor: "8 Minute Rule Billing Units Calculator",
                        note: "Convert direct patient treatment minutes into Medicare Part B CPT billing units.",
                    },
                    {
                        href: "/calculator/time-efficiency",
                        anchor: "Time Efficiency Calculator",
                        note: "Compare standard vs. actual task duration and paid break overhead.",
                    },
                    {
                        href: "/calculator/logistics",
                        anchor: "Logistics UPH Calculator (Units Per Hour)",
                        note: "Benchmark warehouse picking and container unloading velocity per paid labor hour.",
                    },
                    {
                        href: "/calculator/cleaning-services",
                        anchor: "Cleaning Services Productivity Calculator (ISSA 612 Cleaning Times)",
                        note: "Translate shift crew hours into square feet per hour and janitorial bid margins.",
                    },
                ]}
            />
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                Rehab clinicians comparing SNF, Outpatient, and concurrent/group targets can also use the{" "}
                <Link href="/calculator/physical-therapy" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                    therapy productivity clock-out calculator
                </Link>{" "}
                with instant Copy Result, CSV export, and printable PDF sheets.
            </p>
        </article>
    );
}
