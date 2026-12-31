/**
 * @INPUT: Next/Link, workEfficiencyFaqs from @/lib/schemas/faqs/workEfficiency
 * @OUTPUT: WorkEfficiencySeoContent component for /calculator/work-efficiency
 * @POS: 标准 vs 实际工时效率深度指南：总效率公式、返工与停机夹紧口径、一次通过净效率、隐性人力成本与 8 条可见 FAQ
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { workEfficiencyFaqs } from "@/lib/schemas/faqs/workEfficiency";

const LOSS_ROWS = [
    { type: "Rework hours", meaning: "Time spent redoing work that failed first-pass inspection", countedIn: "Actual hours" },
    { type: "Downtime hours", meaning: "Time lost to setup, tooling, material waits or equipment stops", countedIn: "Actual hours" },
    { type: "First-pass hours", meaning: "Actual hours minus rework and downtime", countedIn: "Productive clock" },
    { type: "Wasted hours", meaning: "Rework plus downtime", countedIn: "Cost leak" },
];

export default function WorkEfficiencySeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Planning estimate only. Efficiency results are modeled on the hours and labor cost you enter; they do not
                account for overhead, benefits, scrap material or customer allowances. Confirm standard times with your
                operations or industrial engineering lead before quoting against them.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Work Efficiency Formula: Standard Hours Allowed vs Actual Hours Worked
                </h2>
                <p>
                    Work efficiency compares the time a job should take with the time it actually took. Standard hours
                    allowed is the engineered allowance for the output produced; actual hours worked is the clock time
                    logged, including rework and downtime. Gross efficiency is the allowance divided by actual hours.
                </p>
                <p>
                    An 8-hour allowance finished in 10 clock hours scores 80%. The same job finished in 7 hours scores
                    114% — and that is usually a signal the allowance itself is loose rather than a sign of heroics. The
                    calculator reports the variance in hours alongside the efficiency rate so you can see both the score
                    and the raw time difference.
                </p>
                <div className="neon-border rounded-xl p-4 text-center">
                    <code className="font-mono text-sm md:text-base text-[var(--neon-cyan)]">
                        Gross Efficiency = Standard Hours ÷ Actual Hours × 100 · Variance = Standard − Actual
                    </code>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Rework and Downtime: Separating First-Pass Work From Wasted Time
                </h2>
                <p>
                    Gross efficiency hides quality problems. A batch can hit its allowance while half the clock went into
                    redoing defective work. This calculator treats rework hours and downtime hours as subsets of actual
                    hours worked — which is how a time clock records them — and clamps them so first-pass hours can never
                    go negative.
                </p>
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
                    <table className="w-full text-xs md:text-sm text-left">
                        <thead className="bg-muted/50 text-slate-300 font-semibold border-b border-border/60">
                            <tr>
                                <th className="p-3">Loss category</th>
                                <th className="p-3">What it means</th>
                                <th className="p-3">Counted inside</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-slate-300">
                            {LOSS_ROWS.map((row) => (
                                <tr key={row.type}>
                                    <td className="p-3 font-semibold text-white">{row.type}</td>
                                    <td className="p-3">{row.meaning}</td>
                                    <td className="p-3 font-mono">{row.countedIn}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Net first-pass efficiency discounts gross efficiency by the share of actual hours that produced
                    first-pass work. An 8-hour allowance run in 10 hours with 1.5 rework hours and 1.0 downtime hour keeps
                    7.5 first-pass hours, so net first-pass efficiency is 80% × 75% = 60%. That gap is the quality cost
                    leadership actually needs to see.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Hidden Labor Cost of Waste: From Hours to Dollars
                </h2>
                <p>
                    Wasted hours are easy to ignore until they are priced. Multiply rework plus downtime by the loaded
                    hourly labor cost and you get the hidden labor cost per batch. Enter how many batches you run per month
                    and the calculator annualizes it — monthly and yearly — with a separate rework-only cost line so you
                    can see how much of the leak is quality versus availability.
                </p>
                <p>
                    The effective cost per standard hour is the other number to watch: batch labor cost divided by standard
                    hours earned. If a 10-hour job at $35 per hour earns 8 standard hours, the effective cost is $43.75 per
                    standard hour — 25% above the posted rate. Flat-rate quotes built on the standard allowance will leak
                    that gap on every job.
                </p>
                <p>
                    Compare the time ratio with the output ratio on the{" "}
                    <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Efficiency Calculator
                    </Link>{" "}
                    and the{" "}
                    <Link href="/calculator/labor" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Labor Productivity Calculator
                    </Link>
                    , then convert standard hours into billable revenue with the{" "}
                    <Link href="/calculator/billable-hours" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Billable Hours Calculator
                    </Link>
                    . If the standard hours are scored against a shift that includes an unpaid meal period, run the
                    denominator through the{" "}
                    <Link href="/calculator/productivity-with-lunch-break" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity calculator with lunch break
                    </Link>
                    . For the pure standard-vs-actual cycle ratio, run the{" "}
                    <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        time efficiency calculator
                    </Link>
                    , and to compare shift scores against 2026 percentile ranges use the{" "}
                    <Link href="/calculator/productivity-percentage" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity percentage benchmarks
                    </Link>
                    . Packing outbound orders? Audit billable carton weight with the{" "}
                    <Link href="/calculator/dimensional-weight" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        shipping DIM weight calculator
                    </Link>
                    .
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Multi-Batch Comparison: Finding the Worst Offender
                </h2>
                <p>
                    A single job rarely tells you where the time goes. The batch table runs several jobs through the same
                    formulas side by side — standard hours, actual hours, rework, downtime, gross efficiency, net
                    first-pass efficiency, wasted hours and hidden labor cost. Sort the exported CSV by hidden cost to
                    see which batch or work cell deserves the first improvement project.
                </p>
                <p>
                    The calculator labels each batch as at or above standard (100%+), near standard (85%–99%) or below
                    standard (under 85%). A batch that scores above standard with heavy rework is the classic pattern of a
                    loose allowance hiding a quality problem.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {workEfficiencyFaqs.map((faq) => (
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
