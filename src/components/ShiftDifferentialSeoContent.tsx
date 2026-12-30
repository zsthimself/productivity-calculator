/**
 * [INPUT]: Next/Link, shiftDifferentialFaqs from @/lib/schemas/faqs/shiftDifferential, PayrollClusterLinks
 * [OUTPUT]: ShiftDifferentialSeoContent component for /calculator/shift-differential
 * [POS]: 班次津贴深度语义攻略：公式直答、百分比与固定金额对比、FLSA 加权常规费率、行业津贴基准、Excel 公式、FAQ 与 Payroll & Labor Cost Cluster 互链闭环（BL-155）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { shiftDifferentialFaqs } from "@/lib/schemas/faqs/shiftDifferential";
import { SHIFT_PAY_CHART_DISCLAIMER, TYPICAL_SHIFT_PAY_CHART } from "@/lib/shiftDifferential";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";

const COMPARE_ROWS = [
    { aspect: "Formula", percent: "Base rate x differential percentage, added to the base rate.", flat: "A fixed dollar amount added to every qualifying hour." },
    { aspect: "Audit effort", percent: "Requires the base rate to be correct before the premium can be verified.", flat: "One constant, so payroll review is a simple column check." },
    { aspect: "Cost control", percent: "Rises automatically with wage increases and promotions.", flat: "Stays flat until the employer chooses to change it." },
    { aspect: "Fairness across grades", percent: "Keeps the incentive proportional across job grades.", flat: "Shrinks as a share of pay for higher-paid roles." },
    { aspect: "Overtime treatment", percent: "Included in the FLSA regular rate.", flat: "Included in the FLSA regular rate." },
    { aspect: "Typical use", percent: "Hospitals, graded manufacturing roles, union scales.", flat: "Entry-level warehouse, retail, and food service shifts." },
];

const BENCHMARK_ROWS = [
    { sector: "Hospital nursing, evening shift", typical: "10% to 15% or $2.00 to $4.00 per hour", note: "Applied to the base RN rate, often stacked with a weekend differential." },
    { sector: "Hospital nursing, night shift", typical: "15% to 20% or $3.00 to $5.00 per hour", note: "The most common differential in 24-hour clinical operations." },
    { sector: "Manufacturing, second shift", typical: "$1.50 to $3.00 per hour", note: "Usually a flat amount negotiated in the plant agreement." },
    { sector: "Manufacturing, third shift", typical: "$2.50 to $4.00 per hour", note: "Higher than second shift to offset overnight hours." },
    { sector: "Warehouse and logistics, weekend", typical: "5% to 15%", note: "Often combined with a peak-season incentive." },
    { sector: "Retail and hospitality, holiday", typical: "1.5x to 2.0x of the base rate", note: "Sometimes a flat premium plus tips, depending on the policy." },
];

const EXCEL_ROWS = [
    { label: "Percentage premium per hour", formula: "=RATE*DIFF_PCT", note: "RATE is the base hourly rate, DIFF_PCT such as 0.15." },
    { label: "Effective shift rate", formula: "=RATE*(1+DIFF_PCT)", note: "Base rate plus the differential premium." },
    { label: "Weekly differential bonus", formula: "=DIFF_HOURS*RATE*DIFF_PCT", note: "Only the premium, not the full shift pay." },
    { label: "Flat differential weekly bonus", formula: "=FLAT_PREMIUM*SHIFT_HOURS", note: "Flat dollar premium times qualifying hours." },
    { label: "Weighted regular rate", formula: "=STRAIGHT_TIME/TOTAL_HOURS", note: "Straight-time earnings divided by all hours worked." },
    { label: "FLSA overtime premium", formula: "=0.5*WEIGHTED_RATE*MAX(TOTAL_HOURS-40,0)", note: "Half-time premium because straight time is already counted." },
];

export default function ShiftDifferentialSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Shift Differential Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">shift differential calculator</strong> answers a narrow but
                    expensive question: how much extra payroll does an evening, night, or weekend shift actually cost?
                    The premium is small per hour, yet it repeats on every qualifying hour of every week, so an
                    unmodeled differential can quietly add several percentage points to a plant or hospital payroll. This
                    page converts a percentage or a flat dollar premium into an effective shift rate, a weekly bonus, an
                    annualized impact, and a compliant overtime figure.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Effective Shift Rate = Base Rate + (Base Rate x Differential %) or Base Rate + Flat Premium
                    </p>
                    <p className="text-xs text-slate-400">
                        Differential Bonus Pay = Premium per Hour x Differential Hours. The premium is part of the FLSA
                        regular rate, so overtime uses the weighted average of base and premium earnings.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/shift-differential-formula.svg"
                        alt="Shift differential calculator diagram comparing a percentage differential and a flat dollar differential, with the FLSA weighted regular rate and overtime premium formula"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--neon-cyan)]">
                    The Three Modes Explained
                </h3>
                <p>
                    Mode one is the percentage differential. Enter the base hourly rate, pick a preset such as +10%
                    evening, +15% night, or +20% weekend, then enter the differential hours per week and the base hours
                    per week. The output shows the premium per hour, the effective shift rate, the differential bonus
                    pay, and the weekly gross pay that combines base and premium hours.
                </p>
                <p>
                    Mode two is the flat dollar differential, where a fixed amount such as $2.50 per hour is added to
                    every qualifying hour. It reports the effective rate, the weekly bonus, and the annualized
                    differential impact over 52 weeks, which is the number a plant controller needs when budgeting a
                    second shift.
                </p>
                <p>
                    Mode three handles the split shift and the FLSA overtime problem. Enter day hours at the base rate
                    and night hours at the base rate plus a premium. If the combined hours exceed 40 in the workweek,
                    the calculator computes the weighted regular rate as total straight-time earnings divided by total
                    hours, then adds the half-time overtime premium. That is the compliant method, and it is the one most
                    hand calculations get wrong.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Percentage Differential vs Flat Dollar Differential
                </h2>
                <p>
                    Both forms are legal and both are common. The choice changes how the cost behaves over time, so a{" "}
                    <strong className="text-white">shift differential calculator</strong> should support both rather than
                    forcing one convention.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Aspect</th>
                                <th className="px-4 py-3">Percentage Differential</th>
                                <th className="px-4 py-3">Flat Dollar Differential</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {COMPARE_ROWS.map((r) => (
                                <tr key={r.aspect} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.aspect}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)]">{r.percent}</td>
                                    <td className="px-4 py-3 text-[var(--neon-pink)]">{r.flat}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    A practical rule: use percentages when the workforce spans several pay grades, because the incentive
                    stays proportional, and use flat dollars when most of the shift workforce sits in one or two entry
                    grades, because the payroll is simpler to audit. Whichever form you use, keep it on a separate
                    earnings code so the regular rate can be rebuilt during an audit.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    FLSA Weighted Regular Rate and Split-Shift Overtime
                </h2>
                <p>
                    The Fair Labor Standards Act requires that non-discretionary premiums, including shift
                    differentials, be included in the regular rate used for overtime. When an employee works both a base
                    shift and a premium shift in the same workweek, the regular rate is a weighted average, not the base
                    rate.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            1. Weighted Regular Rate
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Regular Rate = Total Straight-Time Earnings / Total Hours
                        </p>
                        <p className="text-xs">
                            Straight-time earnings include every base hour and every premium hour at its own rate.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            2. Overtime Premium
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            OT Pay = 0.5 x Regular Rate x Overtime Hours
                        </p>
                        <p className="text-xs">
                            Only the half-time premium is added, because the straight-time value of those hours is
                            already inside total earnings.
                        </p>
                    </div>
                </div>
                <p>
                    Worked example. An employee earns $24.00 per hour and works 24 day hours plus 20 night hours at a
                    $3.60 premium, so the night rate is $27.60. Straight-time earnings are 24 x $24.00 = $576.00 plus 20
                    x $27.60 = $552.00, for $1,128.00 across 44 hours. The weighted regular rate is $1,128.00 divided by
                    44, or $25.64. Four hours exceed the 40-hour threshold, so overtime pay is 0.5 x $25.64 x 4 =
                    $51.27, and the weekly gross is $1,179.27. Calculating overtime from the $24.00 base rate alone
                    would understate the check by $3.27, and across a large night workforce that error compounds fast.
                </p>
                <p>
                    A related trap is the flat sum for a shift. If an employer pays a single lump premium for a whole
                    night shift rather than a per-hour premium, that sum still belongs in the regular rate and must be
                    allocated across the hours of that shift before overtime is computed.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    2026 Typical Shift Differential Pay Chart
                </h2>
                <p>
                    Use this <strong className="text-white">shift differential pay chart</strong> to sanity-check an
                    evening, night differential, weekend, or hospital RN job offer before negotiating.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Shift Tier</th>
                                <th className="px-4 py-3">Typical Flat Rate</th>
                                <th className="px-4 py-3">Typical % Rate</th>
                                <th className="px-4 py-3">Context</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {TYPICAL_SHIFT_PAY_CHART.map((row) => (
                                <tr key={row.shift} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{row.shift}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{row.typicalFlat}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-pink)]">{row.typicalPercent}</td>
                                    <td className="px-4 py-3 text-slate-400">{row.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-amber-200 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3">
                    {SHIFT_PAY_CHART_DISCLAIMER}
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Shift Differential Benchmarks by Sector
                </h2>
                <p>
                    These are the ranges employers most often publish. They are planning inputs, not rules: the actual
                    premium comes from a policy, a collective bargaining agreement, or a local market rate.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Sector and Shift</th>
                                <th className="px-4 py-3">Typical Differential</th>
                                <th className="px-4 py-3">Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {BENCHMARK_ROWS.map((r) => (
                                <tr key={r.sector} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.sector}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.typical}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Stacking is common and worth modeling. A night shift that also falls on a weekend may carry both a
                    night differential and a weekend differential, and some employers pay the larger of the two instead
                    of the sum. Enter the combined premium in the calculator to see the true weekly cost before the
                    schedule is published.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Scheduling Patterns That Change the Differential Cost
                </h2>
                <p>
                    The premium rate is only half the story; the schedule decides how many premium hours exist. A plant
                    that runs two shifts pays a differential on roughly half of all hours, while a hospital that runs
                    three shifts and a weekend rotation may pay a premium on sixty percent of hours. Two scheduling
                    patterns deserve explicit modeling. The first is the rotating shift, where an employee alternates
                    between day and night weeks. If the differential is paid only on the night rotation, the annualized
                    cost is about half of a permanent night crew, but the overtime regular rate still changes every week,
                    so payroll must recalculate it rather than reuse a fixed rate.
                </p>
                <p>
                    The second pattern is the compressed or four-on-four-off schedule, where a 48-hour week is common.
                    In that case the differential raises the regular rate for a large overtime population, and the
                    half-time premium applies to the weighted rate rather than the base rate. A one dollar increase in
                    the hourly premium can therefore raise weekly payroll by more than one dollar times the premium
                    hours, because it also lifts the overtime premium on every hour above 40.
                </p>
                <p>
                    Two practical controls keep the cost predictable. Publish the differential as a rate table rather
                    than as an informal practice, so the premium is auditable and consistent across departments. And
                    review the schedule against the premium at least quarterly: a shift that was once 20% of the
                    workforce can become 50% of the workforce after a staffing change, and the annualized impact shown in
                    mode two is the fastest way to see what that shift in mix costs per year.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Excel and Google Sheets Shift Differential Formulas
                </h2>
                <p>
                    These formulas reproduce the three modes so a payroll export can be audited in a spreadsheet without
                    rebuilding the calculator logic.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    {EXCEL_ROWS.map((r) => (
                        <div key={r.label} className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                            <div className="text-[var(--neon-cyan)] font-bold">{r.label}</div>
                            <div className="text-white break-all">{r.formula}</div>
                            <div className="text-[var(--text-muted)] font-body">{r.note}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {shiftDifferentialFaqs.map((faq) => (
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
                    Related Payroll and Scheduling Calculators
                </h2>
                <p>
                    Shift premiums feed directly into overtime, so run the weekly hours through the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>{" "}
                    after the differential is set. To build the underlying shift hours with an unpaid meal break, use
                    the{" "}
                    <Link href="/calculator/time-card-with-lunch" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Card Calculator with Lunch
                    </Link>
                    . For calendar-driven premiums such as 1.5x or 2.0x on a named holiday, open the{" "}
                    <Link href="/calculator/holiday-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Holiday Pay Calculator
                    </Link>
                    . Together the three tools cover the full premium-pay surface of a 24-hour operation.
                </p>
            </div>
            <PayrollClusterLinks current="shift-differential" />
        </section>
    );
}
