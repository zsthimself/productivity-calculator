/**
 * [INPUT]: Next/Link, ptoAccrualFaqs from @/lib/schemas/faqs/ptoAccrual, PTO_ROLLOVER_REFERENCE/PTO_EXCEL_FORMULAS from @/lib/ptoAccrual, CopyFormulaButton, PayrollClusterLinks
 * [OUTPUT]: PtoAccrualSeoContent component for /calculator/pto-accrual
 * [POS]: 带薪休假累积深度语义攻略：Quick Answer、公式拆解、累积速率对照表、Rollover Cap 速查表、BLS 任期基准、带一键复制的 Excel 公式、FAQ 与集群互链（BL-336）
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/ptoAccrual.ts 保持同源同步
 */
import React from "react";
import Link from "next/link";
import { ptoAccrualFaqs } from "@/lib/schemas/faqs/ptoAccrual";
import { PTO_EXCEL_FORMULAS, PTO_ROLLOVER_REFERENCE } from "@/lib/ptoAccrual";
import CopyFormulaButton from "@/components/CopyFormulaButton";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";

const RATE_ROWS = [
    { days: "10 days", hours: "80 h", weekly: "1.538 h", biweekly: "3.077 h", semi: "3.333 h", monthly: "6.667 h", perHour: "0.0385 h" },
    { days: "15 days", hours: "120 h", weekly: "2.308 h", biweekly: "4.615 h", semi: "5.000 h", monthly: "10.000 h", perHour: "0.0577 h" },
    { days: "20 days", hours: "160 h", weekly: "3.077 h", biweekly: "6.154 h", semi: "6.667 h", monthly: "13.333 h", perHour: "0.0769 h" },
    { days: "25 days", hours: "200 h", weekly: "3.846 h", biweekly: "7.692 h", semi: "8.333 h", monthly: "16.667 h", perHour: "0.0962 h" },
];

const BLS_ROWS = [
    { tenure: "1 year of service", days: "10 – 11 days", note: "Typical private-industry starting vacation allowance." },
    { tenure: "5 years of service", days: "about 15 days", note: "Mid-tenure benchmark across private industry." },
    { tenure: "10 years of service", days: "17 – 18 days", note: "Long-tenure employees often add sick leave and holidays." },
    { tenure: "20+ years of service", days: "20 – 25 days", note: "Common ceiling in corporate and public-sector plans." },
];

export default function PtoAccrualSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            {/* Section 1 */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the PTO Accrual Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">pto accrual calculator</strong> converts an annual paid time off
                    allowance into the small increments that actually appear on a pay stub. Enter the annual allowance,
                    pick a pay frequency, and the tool divides hours by the number of pay periods. It then multiplies
                    that per-period rate by completed pay periods, adds carryover, subtracts hours already used, and
                    reports the available balance in both hours and days. An optional rollover cap shows what happens to
                    unused time at year end.
                </p>
                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Accrual per Pay Period = Annual PTO Hours ÷ Pay Periods; Balance = Earned YTD + Carryover − Used
                    </p>
                    <p className="text-xs text-slate-400">
                        120 annual hours ÷ 26 biweekly periods = 4.615 hours per paycheck; use 52, 26, 24 or 12 periods
                        for weekly, biweekly, semi-monthly or monthly pay.
                    </p>
                </div>
                <p>
                    Two other modes cover the situations HR teams hit most. The hours-worked mode handles variable
                    schedules, where leave is earned as a ratio such as one hour of PTO for every thirty hours worked.
                    The cash-out mode values unused hours at a final hourly rate, or at annual salary divided by 2,080
                    for salaried staff. Together the three modes make this{" "}
                    <strong className="text-white">pto accrual calculator</strong> useful for employees checking a
                    balance, managers planning coverage, and payroll teams estimating a termination payout. Everything
                    runs in the browser, so a <strong className="text-white">pto accrual calculator</strong> like this
                    one never stores compensation data.
                </p>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/pto-accrual-formula.svg"
                        alt="PTO accrual calculator diagram showing 120 annual hours divided by 26 biweekly pay periods equals 4.615 hours per paycheck, plus the balance equation and hours-worked accrual ratio"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--neon-cyan)]">
                    The Accrual Formula, Step by Step
                </h3>
                <p>
                    Step one converts days to hours: annual days multiplied by the length of a workday, usually eight
                    hours. Step two divides annual hours by pay periods per year, which is 52 for weekly, 26 for
                    biweekly, 24 for semi-monthly, and 12 for monthly. Step three multiplies the per-period rate by the
                    number of completed periods. Step four adds carryover and subtracts used hours. Step five applies the
                    rollover cap if the policy has one. Every number in the{" "}
                    <strong className="text-white">pto accrual calculator</strong> output maps to one of those five
                    steps, which is why a <strong className="text-white">pto accrual calculator</strong> can be audited
                    line by line against a pay stub.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            1. Per-Pay-Period Accrual
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Per Period = Annual PTO Hours / Pay Periods per Year
                        </p>
                        <p className="text-xs">
                            120 hours divided by 26 biweekly periods equals 4.615 hours per paycheck.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-emerald-400">
                            2. Available Balance
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Balance = Earned YTD + Carryover - Used
                        </p>
                        <p className="text-xs">
                            Ten completed periods at 4.615 hours with 16 hours used leaves 30.15 hours.
                        </p>
                    </div>
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--neon-cyan)]">
                    Lump Sum vs. Accrual Policies
                </h3>
                <p>
                    A lump-sum policy front-loads the entire annual allowance on a single date, often January 1 or the
                    employment anniversary. An accrual policy earns hours gradually, which is the model a{" "}
                    <strong className="text-white">pto accrual calculator</strong> assumes. Accrual protects the
                    employer from paying unearned leave when someone resigns mid-year, and it is the reason most states
                    treat accrued vacation as earned wages that must be paid out at termination. If your handbook uses
                    the phrase &quot;use it or lose it,&quot; confirm whether your state permits forfeiture before you
                    rely on it.
                </p>
            </div>

            {/* Section 2: worked examples */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Worked Examples: Biweekly, Hourly Ratio, and Cash-Out
                </h2>

                <h3 className="font-display text-xl font-bold text-white">
                    Example 1: 15 Days a Year on a Biweekly Payroll
                </h3>
                <p>
                    Fifteen days at eight hours is 120 annual hours. Divided by 26 biweekly periods, the{" "}
                    <strong className="text-white">pto accrual calculator</strong> returns 4.615 hours, or about 0.577
                    days, per paycheck. After ten completed periods you have earned 46.15 hours. With no carryover and
                    16 hours already taken, the available balance is 30.15 hours, roughly 3.77 days. If the plan year
                    completes with no further use, the projected balance is 104 hours.
                </p>
                <h3 className="font-display text-xl font-bold text-white">
                    Example 2: One Hour of PTO per 30 Hours Worked
                </h3>
                <p>
                    Hour-based accrual suits part-time and variable schedules. The ratio is 1 divided by 30, or 0.0333
                    hours of PTO per hour worked. Across a full-time year of 2,080 hours that produces 69.33 hours,
                    which is 8.67 days at an eight-hour workday. For a part-time employee who worked 480 hours in a
                    quarter, the earned total is 16.00 hours. Run the same ratio through a{" "}
                    <strong className="text-white">pto accrual calculator</strong> whenever schedules change, because
                    the annual projection moves with them.
                </p>

                <h3 className="font-display text-xl font-bold text-white">
                    Example 3: Cash-Out of 32 Unused Hours
                </h3>
                <p>
                    An employee with 32 unused hours and a final rate of $31.25 per hour receives a gross payout of
                    $1,000.00. A salaried employee earning $65,000 per year is converted first: $65,000 divided by
                    2,080 equals $31.25 per hour, which produces the same payout. PTO cash-out is generally taxable
                    wages, so the net amount on the check will be lower, and a{" "}
                    <strong className="text-white">pto accrual calculator</strong> should always be paired with a gross
                    to net estimate.
                </p>
            </div>

            {/* Section 3: rate table */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    PTO Accrual Rate Reference Table (10 to 25 Annual Days)
                </h2>
                <p>
                    This is the table HR teams keep open when they draft a policy. Each row converts a common annual
                    allowance into the exact increment that a <strong className="text-white">pto accrual calculator</strong>{" "}
                    would deposit per pay period, plus the per-hour-worked equivalent based on 2,080 annual hours.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Annual</th>
                                <th className="px-4 py-3">Hours</th>
                                <th className="px-4 py-3">Weekly 52</th>
                                <th className="px-4 py-3">Biweekly 26</th>
                                <th className="px-4 py-3">Semi-Monthly 24</th>
                                <th className="px-4 py-3">Monthly 12</th>
                                <th className="px-4 py-3">Per Hour (2,080)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm font-mono">
                            {RATE_ROWS.map((r) => (
                                <tr key={r.days} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-bold text-white">{r.days}</td>
                                    <td className="px-4 py-3 text-slate-300">{r.hours}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)]">{r.weekly}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)]">{r.biweekly}</td>
                                    <td className="px-4 py-3 text-emerald-400">{r.semi}</td>
                                    <td className="px-4 py-3 text-emerald-400">{r.monthly}</td>
                                    <td className="px-4 py-3 text-[var(--neon-pink)]">{r.perHour}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Note the difference between biweekly and semi-monthly. Both produce 24 or 26 deposits, and the
                    per-check increment differs by about 8 percent. Employees paid semi-monthly see two checks of 5.000
                    hours for a 15-day plan, while biweekly employees see 4.615 hours. Choosing the wrong frequency in
                    a <strong className="text-white">pto accrual calculator</strong> is one of the most common sources
                    of balance disputes, so confirm the payroll calendar before you publish a policy.
                </p>
            </div>

            {/* Section 4: BLS */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    US Bureau of Labor Statistics Tenure Benchmarks
                </h2>
                <p>
                    The Bureau of Labor Statistics publishes paid vacation allowances by years of service. These
                    benchmarks help you judge whether a plan is competitive before you compare it against the{" "}
                    <strong className="text-white">pto accrual calculator</strong> output. Figures are approximate
                    private-industry averages and exclude paid holidays and sick leave, so treat them as a reference
                    rather than a rule.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Tenure</th>
                                <th className="px-4 py-3">Typical Paid Vacation</th>
                                <th className="px-4 py-3">Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {BLS_ROWS.map((r) => (
                                <tr key={r.tenure} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.tenure}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)] font-bold">{r.days}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Section 4b: Accrual vs Vacation Rollover Cap Quick-Reference Table */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Accrual vs Vacation Rollover Cap Quick-Reference Table
                </h2>
                <p>
                    Annual accrual decides how fast hours arrive; the rollover cap decides how much liability stays on
                    your books on January 1. Compare common caps across accrual, lump-sum, and hybrid vacation plans:
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Policy Structure</th>
                                <th className="px-4 py-3">Typical Cap</th>
                                <th className="px-4 py-3">Rollover Rule</th>
                                <th className="px-4 py-3">Best For</th>
                                <th className="px-4 py-3">State Compliance Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {PTO_ROLLOVER_REFERENCE.map((row) => (
                                <tr key={row.policy} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-semibold text-white">{row.policy}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{row.typicalCap}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.rolloverRule}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.bestFor}</td>
                                    <td className="px-4 py-3 text-slate-400">{row.stateNote}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Section 5: Excel */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Excel and Google Sheets PTO Accrual Formulas
                </h2>
                <p>
                    Build a balance tracker with these formulas. They reproduce the same logic as the{" "}
                    <strong className="text-white">pto accrual calculator</strong> so a spreadsheet audit and the web
                    tool always agree. Click any button below to copy the ready-to-paste Excel formula directly into
                    your sheet.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    {PTO_EXCEL_FORMULAS.map((r) => (
                        <div key={r.label} className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                                <div className="text-[var(--neon-cyan)] font-bold">{r.label}</div>
                                <CopyFormulaButton formula={r.formula} label="Copy" />
                            </div>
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
                    {ptoAccrualFaqs.map((faq) => (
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
                    Related Payroll, Overtime and Workforce Calculators
                </h2>
                <p>
                    Leave is only half the payroll picture. Log weekly punches with the{" "}
                    <Link href="/calculator/time-card-with-lunch" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Card Calculator with Lunch
                    </Link>
                    , then price premium hours with the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>
                    . When leaving a role and cashing out unused hours with federal supplemental, state, and FICA tax
                    withholding, use the dedicated{" "}
                    <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO payout calculator
                    </Link>
                    , or combine unused leave with weeks-per-year separation pay in the{" "}
                    <Link href="/calculator/severance-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        severance pay calculator
                    </Link>
                    . For headcount economics, open the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>
                    , and if you are measuring how much of a shift is actually productive, use the{" "}
                    <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Efficiency Calculator
                    </Link>
                    . A <strong className="text-white">pto accrual calculator</strong> pairs best with all four.
                </p>
            </div>
            <PayrollClusterLinks current="pto-accrual" />
        </section>
    );
}
