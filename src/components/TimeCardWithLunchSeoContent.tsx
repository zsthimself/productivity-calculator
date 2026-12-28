/**
 * [INPUT]: Next/Link, timeCardWithLunchFaqs from @/lib/schemas/faqs/timeCardWithLunch, PayrollClusterLinks
 * [OUTPUT]: TimeCardWithLunchSeoContent component for /calculator/time-card-with-lunch
 * [POS]: 考勤打卡与午休扣减深度语义攻略：首段与 H2 落地 time card with lunch 词组、Quick Answer 直答公式摘要、公式拆解、算例、分钟转十进制表、各州用餐休息概览、Excel 公式、details 可见 FAQ（与 FAQPage 1:1）与 Payroll & Labor Cost Cluster 互链闭环（BL-094 / BL-131 / BL-155）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { timeCardWithLunchFaqs } from "@/lib/schemas/faqs/timeCardWithLunch";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";

const DECIMAL_ROWS = [
    { mins: "5 minutes", decimal: "0.08 h", use: "Rounding tail on a punch clock" },
    { mins: "10 minutes", decimal: "0.17 h", use: "Short paid rest break length" },
    { mins: "15 minutes", decimal: "0.25 h", use: "Quarter-hour payroll rounding" },
    { mins: "20 minutes", decimal: "0.33 h", use: "Maximum paid short rest break" },
    { mins: "30 minutes", decimal: "0.50 h", use: "Standard unpaid meal period" },
    { mins: "45 minutes", decimal: "0.75 h", use: "Extended unpaid meal period" },
    { mins: "60 minutes", decimal: "1.00 h", use: "Full-hour unpaid lunch" },
];

const STATE_ROWS = [
    { state: "California", rule: "Off-duty meal period of 30 minutes before the end of the 5th hour; second meal before the end of the 10th hour. Premium pay of 1 hour at the regular rate for each missed period.", note: "Daily overtime after 8 hours in a workday." },
    { state: "New York", rule: "Meal period of at least 30 minutes for shifts longer than 6 hours, with timing rules by industry and shift start time.", note: "Confirm the current schedule in the state wage order." },
    { state: "Washington", rule: "Unpaid meal period of at least 30 minutes for shifts over 5 hours, generally between the 2nd and 5th hour.", note: "Paid 10-minute rest breaks every 4 hours." },
    { state: "Illinois", rule: "At least 20 minutes, and up to 30 minutes, for employees working 7.5 or more continuous hours, no later than 5 hours after starting.", note: "Applies to most hourly employees." },
    { state: "Texas", rule: "No state meal or rest break requirement; federal FLSA rules govern unpaid meal periods.", note: "Bona fide meal periods still must be 30 minutes or more." },
];

const EXCEL_ROWS = [
    { label: "Net daily hours (lunch deducted)", formula: "=(B2-A2)*24 - C2/60", note: "A2 = clock in, B2 = clock out, C2 = unpaid lunch minutes" },
    { label: "Weekly net hours", formula: "=SUM(D2:D8)", note: "D column = daily net hours" },
    { label: "Regular hours capped at 40", formula: "=MIN(E2,40)", note: "E2 = weekly net hours" },
    { label: "Overtime hours above 40", formula: "=MAX(E2-40,0)", note: "Weekly overtime under the FLSA" },
    { label: "Weekly gross pay", formula: "=MIN(E2,40)*R + MAX(E2-40,0)*R*1.5", note: "R = hourly rate, 1.5 = time and a half" },
    { label: "Overnight shift correction", formula: '=IF(B2<=A2,(B2+1-A2)*24-C2/60,(B2-A2)*24-C2/60)', note: "Handles shifts that cross midnight" },
];

export default function TimeCardWithLunchSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            {/* Section 1 */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Use a Time Card Calculator with Lunch Breaks for Weekly Payroll
                </h2>
                <p>
                    A <strong className="text-white">time card with lunch</strong> turns raw punch data into payable
                    hours, and a <strong className="text-white">time card calculator with lunch</strong> does the
                    arithmetic for you. You enter a clock-in time, a clock-out time, and the unpaid meal minutes taken
                    that day. The tool converts the elapsed interval into minutes, subtracts the meal period, and stores
                    the remainder as net paid time. Daily net minutes are summed across the workweek, split into regular
                    and overtime buckets, and multiplied by your hourly rate and overtime factor to produce gross wages.
                </p>
                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Net Hours = (Clock Out − Clock In) − Unpaid Lunch Minutes; Weekly Pay = Regular Hours × Rate + Overtime Hours × Rate × 1.5
                    </p>
                    <p className="text-xs text-slate-400">
                        An 08:00–17:00 shift with a 30-minute unpaid lunch is 8.50 net hours; hours above 40 in the
                        workweek bill at 1.5x.
                    </p>
                </div>
                <ol className="list-decimal list-inside space-y-2 text-sm md:text-base">
                    <li>Enter the clock-in and clock-out time for each day; shifts that cross midnight are detected automatically.</li>
                    <li>Add the unpaid meal minutes for that day, such as 30 for a standard half-hour lunch.</li>
                    <li>Check each daily row in both HH:MM and decimal hours before moving to the next day.</li>
                    <li>Review the weekly split into regular hours, overtime above your threshold, and gross pay.</li>
                </ol>
                <p>
                    Most payroll errors come from two places: forgetting to deduct the unpaid lunch, and entering hours
                    as HH:MM when the payroll system expects decimal hours. This calculator removes both failure modes by
                    showing the decimal figure, the HH:MM figure, and the money figure together.
                </p>
                <p>
                    Use the tool for payroll, billing reconciliation, and shift audits, and keep a separate clinical tool
                    for productivity percentages.
                </p>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/time-card-with-lunch-formula.svg"
                        alt="Time card calculator with lunch formula diagram showing clock in 08:00, clock out 17:00, a 30 minute unpaid lunch deduction, and 8.50 net decimal hours per day"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--neon-cyan)]">
                    The Core Time Card Formula
                </h3>
                <p>
                    Every daily row uses the same three steps: elapsed minutes equal clock-out minus clock-in, unpaid
                    lunch minutes are subtracted, and the remainder is divided by sixty. Weekly gross pay then follows
                    the standard identity: regular hours times the base rate, plus overtime hours times the base rate
                    and the 1.5 factor.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            1. Net Daily Hours
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Net Hours = (Clock Out - Clock In) - (Lunch Minutes / 60)
                        </p>
                        <p className="text-xs">
                            Overnight shifts are detected automatically: when clock-out is earlier than clock-in, 24
                            hours are added to the elapsed interval.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-emerald-400">
                            2. Weekly Gross Pay
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Gross = (Regular Hours x Rate) + (Overtime Hours x Rate x 1.5)
                        </p>
                        <p className="text-xs">
                            Regular hours are capped at your threshold, which defaults to the federal 40-hour workweek.
                        </p>
                    </div>
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--neon-cyan)]">
                    Why Unpaid Meal Periods Are Deducted
                </h3>
                <p>
                    Under the federal Fair Labor Standards Act, a bona fide meal period is unpaid and excluded from hours
                    worked when it lasts at least 30 minutes and the employee is completely relieved of duties. Short
                    rest breaks of 5 to 20 minutes are paid and stay inside your net hours. That distinction is why the
                    calculator exposes a separate lunch field: a 15-minute coffee break and a 30-minute meal period have
                    very different payroll consequences. A payroll tool that lumps both into one break box will overpay
                    or underpay someone every week.
                </p>

                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How a time card with lunch handles unpaid meal minutes
                </h2>
                <p>
                    A time card with lunch keeps the meal period as its own line instead of folding it into the shift.
                    Under the FLSA, a bona fide meal period of 30 minutes or more is unpaid when the employee is
                    completely relieved of duties, while rest breaks of 5 to 20 minutes stay paid. Keeping the lunch
                    field separate is what lets the weekly total split cleanly into regular and overtime hours.
                </p>
            </div>

            {/* Section 2: Worked examples */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Worked Examples: 30-Minute and 60-Minute Lunch
                </h2>
                <p>
                    The default state of this page is a five-day week, 08:00 to 17:00, with a 30-minute unpaid lunch.
                    That is the most common shift pattern in payroll, so it is worth walking through what this
                    calculator produces.
                </p>

                <h3 className="font-display text-xl font-bold text-white">
                    Example 1: Five 9-Hour Shifts With a 30-Minute Lunch
                </h3>
                <p>
                    Elapsed time from 08:00 to 17:00 is 540 minutes, or 9.00 gross hours. Subtracting the 30-minute meal
                    period leaves 510 minutes, which is 8.50 net hours per day. Over five days that is 42.50 net hours.
                    With a 40-hour threshold, the week splits into 40.00 regular hours and 2.50 overtime hours. At a
                    $24.00 base rate, regular pay is $960.00 and overtime is 2.50 x $36.00 = $90.00, so the weekly gross
                    is $1,050.00. Those are the exact figures the calculator should return on its defaults.
                </p>

                <h3 className="font-display text-xl font-bold text-white">
                    Example 2: Same Shifts With a 60-Minute Lunch
                </h3>
                <p>
                    If the same punch carries a full-hour unpaid lunch, net time drops to 8.00 hours per day and the week
                    lands on exactly 40.00 hours, so there is no overtime. Gross pay at $24.00 is $960.00. The change
                    from a 30-minute to a 60-minute meal period removed $90.00 of premium, which is why payroll teams
                    audit lunch minutes first.
                </p>

                <h3 className="font-display text-xl font-bold text-white">
                    Example 3: A Single Overnight Shift
                </h3>
                <p>
                    A 22:00 to 06:00 punch spans 480 elapsed minutes once a full day is added for the midnight crossing.
                    With a 30-minute unpaid meal, net shift time is 450 minutes, or 7.50 decimal hours. Overnight logic
                    is what separates a purpose-built payroll time card tool from a spreadsheet that returns a negative
                    number when clock-out is earlier than clock-in. The same tool handles a 12-hour night rotation
                    without any manual correction.
                </p>
            </div>

            {/* Section 3: Decimal table */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Decimal Hours Conversion Reference (5 to 60 Minutes)
                </h2>
                <p>
                    Payroll systems store time as decimal hours, not as hours and minutes. Divide minutes by 60 and keep
                    at least two decimals. This table is the quick reference to keep next to any{" "}
                    <strong className="text-white">time card calculator with lunch</strong> when reconciling a pay stub.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Minutes</th>
                                <th className="px-4 py-3">Decimal Hours</th>
                                <th className="px-4 py-3">Typical Use</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {DECIMAL_ROWS.map((r) => (
                                <tr key={r.mins} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.mins}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)] font-bold">{r.decimal}</td>
                                    <td className="px-4 py-3">{r.use}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    A useful sanity check: 42.50 decimal hours equals 42 hours and 30 minutes, not 42 hours and 50
                    minutes. Mixing the two conventions is the most expensive rounding mistake in small-team payroll, so
                    the calculator always shows both formats.
                </p>
            </div>

            {/* Section 4: State overview */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    US State Meal Break Overview
                </h2>
                <p>
                    Federal law does not require employers to provide meal or rest breaks, but many states do, and
                    several impose premium pay when a required period is missed. The summary below is informational
                    only. State labor rules change frequently, so verify the current statute or wage order before
                    applying it to a real paycheck.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">State</th>
                                <th className="px-4 py-3">Meal Break Rule (Summary)</th>
                                <th className="px-4 py-3">Related Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {STATE_ROWS.map((r) => (
                                <tr key={r.state} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.state}</td>
                                    <td className="px-4 py-3">{r.rule}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Because these rules change, treat the output of this time card tool as a gross-pay estimate rather
                    than a legal determination. If your state requires a premium for a missed meal period, add that
                    premium manually after the gross figure is computed.
                </p>
            </div>

            {/* Section 5: Excel */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Excel and Google Sheets Formulas for a Weekly Time Card
                </h2>
                <p>
                    If your team logs punches in a spreadsheet, these formulas reproduce the math of this calculator.
                    Store clock times as real time values rather than text so the subtraction works.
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
                <div className="space-y-3">
                    {timeCardWithLunchFaqs.map((faq) => (
                        <details key={faq.question} className="group rounded-xl bg-slate-900/60 border border-white/10 p-4">
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none">
                                {faq.question}
                            </summary>
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>

            {/* Section 7: Internal links */}
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">
                    Related Payroll, Overtime and Productivity Calculators
                </h2>
                <p>
                    This page is strictly a punch-in, punch-out, and unpaid-lunch payroll tool. For overtime math on a
                    single paycheck, open the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>
                    . For leave balances and vacation cash-out, use the{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO Accrual Calculator
                    </Link>
                    . If you are measuring billable output against paid shift time rather than wages, switch to the{" "}
                    <Link href="/calculator/productivity-with-lunch-break" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        productivity calculator with lunch break
                    </Link>
                    , which deducts 30, 45, or 60 unpaid meal minutes before scoring the shift. You can also benchmark shift utilization with the{" "}
                    <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Efficiency Calculator
                    </Link>{" "}
                    or model output per labor hour in the{" "}
                    <Link href="/calculator/labor" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Labor Productivity Calculator
                    </Link>
                    .
                </p>
            </div>
            <PayrollClusterLinks current="time-card-with-lunch" />
        </section>
    );
}
