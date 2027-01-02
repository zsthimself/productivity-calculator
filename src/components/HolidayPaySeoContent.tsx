/**
 * [INPUT]: Next/Link, holidayPayFaqs from @/lib/schemas/faqs/holidayPay
 * [OUTPUT]: HolidayPaySeoContent component for /calculator/holiday-pay
 * [POS]: 假日薪酬深度语义攻略：公式直答、假日薪酬与加班区分、FLSA 未工作带薪假日规则、11 个联邦假日表、行业规则表、Excel 公式、FAQ 与内链闭环
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { holidayPayFaqs } from "@/lib/schemas/faqs/holidayPay";

const FEDERAL_HOLIDAYS = [
    { name: "New Year Day", date: "January 1", note: "Most private employers observe it; retail often stays open at a premium." },
    { name: "Martin Luther King Jr. Day", date: "Third Monday in January", note: "Federal and many state offices closed." },
    { name: "Presidents Day", date: "Third Monday in February", note: "Banks and government offices closed." },
    { name: "Memorial Day", date: "Last Monday in May", note: "Common start of the summer travel season." },
    { name: "Juneteenth", date: "June 19", note: "Added as a federal holiday in 2021." },
    { name: "Independence Day", date: "July 4", note: "Frequently observed on the adjacent weekday when it falls on a weekend." },
    { name: "Labor Day", date: "First Monday in September", note: "Often paired with a premium for manufacturing and logistics shifts." },
    { name: "Columbus Day", date: "Second Monday in October", note: "Observed by federal employees and many banks." },
    { name: "Veterans Day", date: "November 11", note: "Government offices closed; private observance varies." },
    { name: "Thanksgiving Day", date: "Fourth Thursday in November", note: "Often extended with the following Friday as a company holiday." },
    { name: "Christmas Day", date: "December 25", note: "The highest-premium day of the year for retail and healthcare." },
];

const RULE_ROWS = [
    { sector: "Retail", rule: "No federal premium required; many chains pay 1.5x or 2.0x for worked holidays.", note: "State laws in Massachusetts and Rhode Island add limited retail restrictions." },
    { sector: "Healthcare", rule: "Hospitals run 24 hours, so holiday coverage is usually scheduled and paid at 1.5x to 2.0x.", note: "Often combined with a night or weekend differential." },
    { sector: "Manufacturing", rule: "Plant agreements frequently pay double time or a flat holiday bonus for worked holidays.", note: "Unworked holidays are usually paid at the base rate." },
    { sector: "Warehousing and logistics", rule: "Peak-season holiday work is commonly paid at 1.5x with attendance incentives.", note: "The FLSA still counts only worked hours toward overtime." },
    { sector: "Government and banking", rule: "Federal employees receive paid time off on the 11 federal holidays.", note: "Private banks usually follow the federal calendar." },
];

const EXCEL_ROWS = [
    { label: "Worked holiday earnings", formula: "=WORKED_HOLIDAY_HOURS*RATE*MULT", note: "MULT is 1.5, 2.0, or the policy multiplier." },
    { label: "Unworked paid holiday pay", formula: "=UNWORKED_HOURS*RATE", note: "Straight-time rate, and these hours do not trigger overtime." },
    { label: "Total day pay", formula: "=WORKED_HOLIDAY_HOURS*RATE*MULT+UNWORKED_HOURS*RATE", note: "Worked premium plus unworked base pay." },
    { label: "Paid holiday day value", formula: "=DAY_HOURS*RATE", note: "Use salary/2080 as RATE for salaried staff." },
    { label: "Worked hours for the OT threshold", formula: "=REGULAR_WORKED+WORKED_HOLIDAY", note: "Exclude unworked paid holiday hours." },
    { label: "Weekly overtime premium", formula: "=0.5*WEIGHTED_RATE*MAX(WORKED_TOTAL-40,0)", note: "Weighted rate includes the holiday premium." },
];

export default function HolidayPaySeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Holiday Pay Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">holiday pay calculator</strong> answers two separate questions that
                    payroll teams often blur together: what does an employee earn for hours actually worked on a
                    holiday, and what is an unworked paid holiday worth? The first is a premium calculation driven by
                    policy or a union contract. The second is a straight-time benefit calculation. Neither one is created
                    by the Fair Labor Standards Act, and neither one works the same way as weekly overtime.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Holiday Pay = (Worked Holiday Hours x Base Rate x Multiplier) + (Unworked Paid Holiday Hours x Base Rate)
                    </p>
                    <p className="text-xs text-slate-400">
                        Only hours actually worked count toward the 40-hour overtime threshold. Unworked paid holiday
                        hours are paid at 1.0x and never trigger the 1.5x weekly overtime premium.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/holiday-pay-formula.svg"
                        alt="Holiday pay calculator diagram showing worked holiday hours at a 1.5x multiplier, unworked paid holiday hours at 1.0x, and the FLSA rule that only worked hours count toward 40 hours"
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
                    Mode one is worked holiday pay. Enter the base hourly rate, the number of hours actually worked on
                    the holiday, and the multiplier, with presets for 1.5x, 2.0x, and 2.5x. An optional field adds
                    unworked paid holiday hours, which is the common case where an employee is paid for the holiday
                    itself and also works a premium shift. The output shows the effective holiday rate, the holiday
                    earnings, the unworked holiday pay, and the total day pay.
                </p>
                <p>
                    Mode two values a paid holiday day off. Choose an hourly rate or an annual salary, set the holiday
                    hours per day, and read the implied hourly rate, the value of one paid holiday, and the annual value
                    for 6, 8, and 11 paid holidays. This is the number to use when comparing two job offers, because a
                    richer holiday calendar is real compensation that never appears in the salary line.
                </p>
                <p>
                    Mode three builds a full weekly paycheck with holiday hours. It takes the base rate, regular hours
                    actually worked, unworked paid holiday hours, worked holiday hours, and the multiplier, then applies
                    the FLSA rule: only hours actually worked count toward the 40-hour threshold. The result separates
                    regular pay, holiday pay, weekly overtime pay, and total gross so each component can be checked
                    against a pay stub.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Holiday Pay Is Not Overtime Pay
                </h2>
                <p>
                    The distinction matters in every payroll audit. Overtime pay is a statutory premium: the FLSA
                    requires 1.5x the regular rate for hours actually worked beyond 40 in a single workweek, and no
                    employer policy can waive it for a non-exempt employee. Holiday pay is a contractual or policy
                    premium tied to a specific calendar date. An employer can choose to pay nothing extra for a worked
                    holiday, and thousands do, while still being fully compliant with federal wage law.
                </p>
                <p>
                    The two interact in one important way. A worked holiday premium is a non-discretionary payment, so it
                    belongs in the regular rate when overtime is calculated for that workweek. That means a 2.0x holiday
                    shift raises the weighted regular rate and therefore raises the overtime premium for any hours above
                    40. A <strong className="text-white">holiday pay calculator</strong> that ignores the regular rate
                    will understate the weekly check.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Worked Holiday Premium
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Worked Hours x Base Rate x Multiplier
                        </p>
                        <p className="text-xs">
                            Eight hours at $24.00 with a 1.5x multiplier earn $288.00 instead of $192.00.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Unworked Paid Holiday
                        </div>
                        <p className="text-sm font-mono text-white bg-black/40 p-2.5 rounded-lg">
                            Unworked Hours x Base Rate
                        </p>
                        <p className="text-xs">
                            Eight unworked hours at $24.00 are worth $192.00 and add zero hours toward the overtime
                            threshold.
                        </p>
                    </div>
                </div>
                <p>
                    Worked example. An employee at $24.00 works 32 regular hours, receives 8 unworked paid holiday hours,
                    and works 8 holiday hours at 1.5x. Hours actually worked are 40, so there is no overtime at all. The
                    pay is 40 x $24.00 = $960.00 of regular pay, plus 8 x $24.00 x 0.5 = $96.00 of holiday premium, plus 8
                    x $24.00 = $192.00 of unworked holiday pay, for a total gross of $1,248.00. Treating the 8 unworked
                    hours as worked would have produced a phantom 8 hours of overtime worth $288.00 that the employer
                    does not owe.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    The 11 Federal Holidays
                </h2>
                <p>
                    These are the dates federal employees receive as paid days off. Most banks, government offices, and
                    many private employers follow the same calendar, often adding the Friday after Thanksgiving or
                    Christmas Eve as a company holiday.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Holiday</th>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3">Observance Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {FEDERAL_HOLIDAYS.map((r) => (
                                <tr key={r.name} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.name}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.date}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Counting paid holidays as compensation is worth doing explicitly. At $24.00 per hour and 8 hours per
                    holiday, one paid holiday is worth $192.00 and the full federal calendar of 11 holidays is worth
                    $2,112.00 per year, roughly 1.6% of a $65,000 salary. Mode two of the calculator produces that number
                    for any rate and any holiday count.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Holiday Pay Rules by Sector
                </h2>
                <p>
                    Because no federal rule creates a holiday premium, the practical rules come from policies and
                    agreements. The table below summarizes the most common patterns; it is informational only and is not
                    legal advice, so confirm your state statutes and any collective bargaining agreement before applying
                    it to real payroll.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Sector</th>
                                <th className="px-4 py-3">Common Rule</th>
                                <th className="px-4 py-3">Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {RULE_ROWS.map((r) => (
                                <tr key={r.sector} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.sector}</td>
                                    <td className="px-4 py-3 text-slate-300">{r.rule}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Floating Holidays, Substitute Days, and Policy Design
                </h2>
                <p>
                    Most private employers do not copy the federal calendar exactly. Three design choices change the
                    cost. The first is the floating holiday, where each employee receives one or two paid days to use
                    during the year rather than a fixed company closure. Floating days are paid at the base rate, never
                    trigger a premium, and give the employer scheduling flexibility, but they are still a real cost and
                    belong in the annual holiday value calculated in mode two.
                </p>
                <p>
                    The second choice is the substitute day rule. When a holiday falls on a weekend, many employers
                    observe the adjacent weekday, and the premium then attaches to the observed date rather than the
                    calendar date. A payroll system that keys the multiplier to the calendar date will pay the premium
                    on the wrong day and will produce a mismatch between the schedule and the pay stub. Write the rule
                    down explicitly, including what happens when an employee works both the calendar holiday and the
                    observed day.
                </p>
                <p>
                    The third choice is eligibility. Policies often require a minimum tenure, or require that the
                    employee work the scheduled day before and after the holiday to receive the paid day. Those rules
                    affect cost only when they are enforced consistently, and an inconsistent practice is the fastest
                    route to a wage complaint. Whatever the design, the arithmetic stays the same: worked holiday hours
                    earn the policy multiplier, unworked holiday hours earn the base rate, and only worked hours move
                    the 40-hour overtime threshold.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Excel and Google Sheets Holiday Pay Formulas
                </h2>
                <p>
                    These formulas reproduce the three modes so a payroll export or a holiday schedule can be audited in
                    a spreadsheet.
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
                    {holidayPayFaqs.map((faq) => (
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
                    Related Payroll and Leave Calculators
                </h2>
                <p>
                    Holiday premiums and weekly overtime share the same regular rate, so pair this page with the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>{" "}
                    when a holiday week runs long. Paid holidays are part of the broader leave picture, and the{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO Accrual Calculator
                    </Link>{" "}
                    models the vacation balance and cash-out value that sit alongside them. To build the worked hours
                    that feed both, start with the{" "}
                    <Link href="/calculator/time-card-with-lunch" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Card Calculator with Lunch
                    </Link>
                    . Comparing evening, overnight, or weekend premiums against named holiday rates? Review{" "}
                    <Link href="/calculator/shift-differential" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        shift differential vs holiday pay
                    </Link>
                    . Service members and reservists balancing civilian holiday schedules against active-duty base pay can review the{" "}
                    <Link href="/calculator/military-pay-2027" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        2027 military pay raise calculator
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}
