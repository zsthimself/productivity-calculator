/**
 * [INPUT]: Next/Link, overtimePayFaqs from @/lib/schemas/faqs/overtimePay, PayrollClusterLinks
 * [OUTPUT]: OvertimePaySeoContent component for /calculator/overtime-pay
 * [POS]: 加班费与 1.5 倍工资深度语义攻略：Quick Answer 直答公式摘要、公式拆解、三模式说明、时薪对照表、FLSA 与加州日加班对照、Excel 公式、FAQ 与 Payroll & Labor Cost Cluster 互链闭环（BL-155）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { overtimePayFaqs } from "@/lib/schemas/faqs/overtimePay";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";

const WAGE_ROWS = [
    { wage: "$15.00", half: "$22.50", double: "$30.00", eightHours: "$180.00" },
    { wage: "$18.00", half: "$27.00", double: "$36.00", eightHours: "$216.00" },
    { wage: "$20.00", half: "$30.00", double: "$40.00", eightHours: "$240.00" },
    { wage: "$24.00", half: "$36.00", double: "$48.00", eightHours: "$288.00" },
    { wage: "$28.00", half: "$42.00", double: "$56.00", eightHours: "$336.00" },
    { wage: "$32.00", half: "$48.00", double: "$64.00", eightHours: "$384.00" },
    { wage: "$40.00", half: "$60.00", double: "$80.00", eightHours: "$480.00" },
    { wage: "$50.00", half: "$75.00", double: "$100.00", eightHours: "$600.00" },
    { wage: "$60.00", half: "$90.00", double: "$120.00", eightHours: "$720.00" },
];

const LAW_ROWS = [
    { rule: "Federal FLSA weekly overtime", detail: "1.5x the regular rate for hours worked beyond 40 in a single workweek.", note: "Applies to non-exempt employees nationwide." },
    { rule: "California daily overtime", detail: "1.5x after 8 hours in one workday and for the first 8 hours on the seventh consecutive day.", note: "2x double time after 12 hours in a workday." },
    { rule: "California seventh-day rule", detail: "Hours beyond 8 on the seventh consecutive workday are paid at 2x.", note: "All seven days must fall in one workweek." },
    { rule: "Alaska daily overtime", detail: "1.5x after 8 hours in a day or 40 hours in a week, whichever is greater.", note: "State-specific threshold." },
    { rule: "Colorado daily overtime", detail: "1.5x after 12 consecutive hours in a workday or 40 hours in a week.", note: "Also covers some non-exempt salaried staff." },
    { rule: "Union contracts", detail: "Collective bargaining agreements may set higher multipliers, daily thresholds, or weekend premiums.", note: "The contract overrides the statutory minimum." },
];

const EXCEL_ROWS = [
    { label: "Weekly gross with 1.5x overtime", formula: "=MIN(H2,40)*R2 + MAX(H2-40,0)*R2*1.5", note: "H2 = total hours, R2 = hourly rate" },
    { label: "Time and a half rate", formula: "=R2*1.5", note: "R2 = regular hourly rate" },
    { label: "Double-time rate", formula: "=R2*2", note: "R2 = regular hourly rate" },
    { label: "Daily overtime above 8 hours", formula: "=MIN(H2,8)*R2 + MAX(H2-8,0)*R2*1.5", note: "California-style daily threshold" },
    { label: "Blended effective hourly rate", formula: "=IFERROR(GROSS2/HOURS2,0)", note: "Gross pay divided by total hours" },
    { label: "Salaried implied hourly rate", formula: "=WEEKLY_SALARY/40", note: "Non-exempt salary converted to an hourly basis" },
];

export default function OvertimePaySeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            {/* Section 1 */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Overtime Pay Calculator Works
                </h2>
                <p>
                    An <strong className="text-white">overtime pay calculator</strong> answers one question: how much
                    extra money does a paycheck contain once premium hours are added? You supply an hourly wage, the
                    number of regular hours, and the number of overtime hours. The tool multiplies regular hours by the
                    base rate, multiplies overtime hours by the base rate and the premium factor, optionally adds
                    double-time hours at 2.0x, and totals everything into gross pay. It also reports the blended
                    effective hourly rate, which is the number most people actually want when they ask what they really
                    earned per hour. Nothing is stored or transmitted, so an{" "}
                    <strong className="text-white">overtime pay calculator</strong> like this one is safe to use on a
                    shared workstation.
                </p>
                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Gross Pay = Regular Hours × Rate + Overtime Hours × Rate × 1.5 (+ Double-Time Hours × Rate × 2.0)
                    </p>
                    <p className="text-xs text-slate-400">
                        FLSA overtime starts after 40 hours in a workweek; California adds daily overtime after 8 hours.
                    </p>
                </div>
                <p>
                    This page doubles as a <strong className="text-white">time and a half calculator</strong>. The second
                    tab converts any hourly wage into a 1.5x rate and a 2.0x rate, then shows the exact dollar value of
                    one, two, four, five, eight, ten, fifteen, and twenty premium hours. That table is the fastest way to
                    sanity-check a pay stub, because overtime lines are the ones most likely to be wrong. Use the{" "}
                    <strong className="text-white">overtime pay calculator</strong> when you need a full paycheck, and
                    the rate table when you only need the premium rate.
                </p>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/overtime-pay-formula.svg"
                        alt="Overtime pay calculator diagram showing 40 regular hours at the base rate, overtime hours at 1.5x time and a half, double time at 2.0x, and the blended effective hourly rate"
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
                    Mode one is the full breakdown. It separates regular pay, overtime rate, overtime pay, double-time
                    pay, total gross, and the blended hourly rate, which makes it the right choice for payroll review.
                    Mode two is the rate table: enter a wage and read the 1.5x and 2.0x rates plus an instant matrix of
                    premium hours, which is why many people call it a{" "}
                    <strong className="text-white">time and a half calculator</strong>. Mode three handles salaried
                    non-exempt employees, where a fixed weekly or annual salary must first be converted into an implied
                    regular hourly rate before any premium can be applied.
                </p>

                <h3 className="font-display text-xl font-bold text-[var(--neon-cyan)]">
                    Time and a Half and Double Time Formulas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            1. Time and a Half (1.5x)
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Overtime Rate = Hourly Rate x 1.5
                        </p>
                        <p className="text-xs">
                            A $24.00 wage becomes $36.00 per overtime hour, so eight overtime hours add $288.00.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            2. Double Time (2.0x)
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Double-Time Rate = Hourly Rate x 2.0
                        </p>
                        <p className="text-xs">
                            A $24.00 wage becomes $48.00 per double-time hour, so eight hours add $384.00.
                        </p>
                    </div>
                </div>
                <p>
                    Both premium rates are applied per hour, not per shift, so half-hour overtime still earns half of
                    the premium. That is why an <strong className="text-white">overtime pay calculator</strong> accepts
                    decimals such as 0.5 and 7.25 hours instead of forcing whole numbers.
                </p>
            </div>

            {/* Section 2: worked examples */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Worked Examples: Hourly, Double Time, and Salaried
                </h2>
                <p>
                    The three examples below cover the situations an{" "}
                    <strong className="text-white">overtime pay calculator</strong> is asked about most often: a normal
                    weekly premium, a state double-time trigger, and a salaried non-exempt employee.
                </p>

                <h3 className="font-display text-xl font-bold text-white">
                    Example 1: 40 Regular Hours Plus 8 Overtime Hours
                </h3>
                <p>
                    At $24.00 per hour, regular pay is 40 x $24.00 = $960.00. The{" "}
                    <strong className="text-white">time and a half calculator</strong> rate is $36.00, so eight overtime
                    hours add $288.00. Total gross is $1,248.00 across 48 hours, which produces a blended effective rate
                    of $26.00 per hour. That blended figure is the honest answer to whether overtime is worth it, and it
                    is the number an <strong className="text-white">overtime pay calculator</strong> should always show.
                </p>

                <h3 className="font-display text-xl font-bold text-white">
                    Example 2: Adding 4 Double-Time Hours
                </h3>
                <p>
                    Keep the same $24.00 wage and add four double-time hours at $48.00 each. That is $192.00 on top of
                    the $1,248.00 above, for $1,440.00 across 52 hours. The blended rate rises to roughly $27.69. When a
                    state or contract triggers double time, the premium is large enough that an{" "}
                    <strong className="text-white">overtime pay calculator</strong> should always have a dedicated field
                    for it rather than forcing you to model it as extra 1.5x hours. A{" "}
                    <strong className="text-white">time and a half calculator</strong> alone would understate the check.
                </p>

                <h3 className="font-display text-xl font-bold text-white">
                    Example 3: A Salaried Non-Exempt Employee
                </h3>
                <p>
                    A $1,000.00 weekly salary over a 40-hour regular workweek implies a $25.00 regular hourly rate. Six
                    overtime hours at 1.5x therefore earn $37.50 each, or $225.00, lifting the weekly gross to
                    $1,225.00. Being salaried does not make an employee exempt; the duties test and the salary basis
                    rules decide that. This is the mode where an{" "}
                    <strong className="text-white">overtime pay calculator</strong> saves the most time, because the
                    implied rate is easy to get wrong by hand.
                </p>
            </div>

            {/* Section 3: wage table */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Wage to Time and a Half Reference Table ($15 to $60 per Hour)
                </h2>
                <p>
                    Use this table when you need an answer faster than you can type. Every row shows the base wage, the
                    1.5x rate, the 2.0x rate, and the value of eight premium hours. It is the same output the{" "}
                    <strong className="text-white">time and a half calculator</strong> tab produces for any wage, and the
                    same figures an <strong className="text-white">overtime pay calculator</strong> uses internally.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Hourly Wage</th>
                                <th className="px-4 py-3">1.5x Rate</th>
                                <th className="px-4 py-3">2.0x Rate</th>
                                <th className="px-4 py-3">8 Hours at 1.5x</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm font-mono">
                            {WAGE_ROWS.map((r) => (
                                <tr key={r.wage} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-bold text-white">{r.wage}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)]">{r.half}</td>
                                    <td className="px-4 py-3 text-[var(--neon-pink)]">{r.double}</td>
                                    <td className="px-4 py-3 text-emerald-400">{r.eightHours}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Section 4: law table */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Federal FLSA 40-Hour Rule vs. State Daily Overtime
                </h2>
                <p>
                    The federal baseline is simple: overtime starts after 40 hours in a workweek. Several states layer a
                    daily threshold on top, so a long single day can trigger a premium even in a short week. Because the
                    threshold differs by jurisdiction, an <strong className="text-white">overtime pay calculator</strong>{" "}
                    should let you choose the multiplier rather than hard-coding 1.5. The summary below is informational
                    only and is not legal advice; confirm current statutes, wage orders, and any collective bargaining
                    agreement before applying it to real payroll.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Rule</th>
                                <th className="px-4 py-3">How It Works</th>
                                <th className="px-4 py-3">Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {LAW_ROWS.map((r) => (
                                <tr key={r.rule} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.rule}</td>
                                    <td className="px-4 py-3">{r.detail}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    One more rule worth knowing: non-discretionary bonuses, commissions, and incentive pay generally must
                    be folded into the regular rate before the 1.5x multiplier is applied. That means a bonus can raise
                    the overtime rate itself, not just the total check. An{" "}
                    <strong className="text-white">overtime pay calculator</strong> models the base wage, so add the
                    allocated bonus to the rate first if your plan year includes one, then rerun the numbers.
                </p>
            </div>

            {/* Section 5: Excel */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Excel and Google Sheets Overtime Formulas
                </h2>
                <p>
                    These formulas mirror the three modes above, so you can audit a payroll export without rebuilding
                    the <strong className="text-white">overtime pay calculator</strong> logic by hand. If you only need
                    a single premium rate, the second formula is a one-line{" "}
                    <strong className="text-white">time and a half calculator</strong>.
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

            {/* Section 6: FAQ */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-4">
                    {overtimePayFaqs.map((faq) => (
                        <div key={faq.question} className="p-4 rounded-xl bg-slate-900/60 border border-white/10">
                            <h3 className="font-display text-base font-bold text-white mb-1.5">{faq.question}</h3>
                            <p className="text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Section 7: links */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">
                    Related Payroll and Workforce Calculators
                </h2>
                <p>
                    To build the weekly hours that feed this page, start with the{" "}
                    <Link href="/calculator/time-card-with-lunch" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Card Calculator with Lunch
                    </Link>
                    . For leave balances and vacation accrual, open the{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        calculate accrued paid time off
                    </Link>
                    , or estimate final-check unused vacation cash-out after taxes with the{" "}
                    <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO payout calculator
                    </Link>
                    . If you want output per paid hour rather than wages, use the{" "}
                    <Link href="/calculator/labor" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Labor Productivity Calculator
                    </Link>{" "}
                    or measure revenue and profit per head with the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>
                    . To see what premium hours cost the employer once FICA, SUTA, workers comp and benefits are
                    added, run the base wage through the{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        payroll burden rate calculator
                    </Link>
                    . For supplemental 22% withholding on performance awards or separation packages, open the{" "}
                    <Link href="/calculator/bonus-tax" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        bonus tax calculator
                    </Link>{" "}
                    or{" "}
                    <Link href="/calculator/severance-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        severance pay calculator
                    </Link>
                    . Working evenings, overnights, or weekends? Factor in{" "}
                    <Link href="/calculator/shift-differential" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        night &amp; weekend shift differential pay
                    </Link>{" "}
                    before computing the FLSA weighted regular rate. Run the weekly hours through an{" "}
                    <strong className="text-white">overtime pay calculator</strong> before you approve the schedule.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-3">
                <h2 className="font-display text-xl font-bold text-white">
                    2025–2028 Overtime Tax Deduction Tools
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                    Overtime premium pay now carries a federal above-the-line deduction for tax years 2025–2028. Size it
                    with the{" "}
                    <Link href="/calculator/no-tax-on-overtime" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        no tax on overtime deduction calculator
                    </Link>
                    , check the parallel tipped-worker deduction in the{" "}
                    <Link href="/calculator/no-tax-on-tips" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        No Tax on Tips Calculator
                    </Link>
                    , and read the{" "}
                    <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        How to Calculate Productivity Guide
                    </Link>{" "}
                    for the output-per-hour side of the same paycheck.
                </p>
            </div>
            <PayrollClusterLinks current="overtime-pay" />
        </section>
    );
}
