/**
 * [INPUT]: Next/Link, paidSickLeaveFaqs from @/lib/schemas/faqs/paidSickLeave
 * [OUTPUT]: PaidSickLeaveSeoContent component for /calculator/paid-sick-leave
 * [POS]: 带薪病假法定累积深度攻略：逐州累积比率与年度上限对照表（带 caption）、地方条例补充、等待期与结转、8 条 FAQ 与内链闭环
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { paidSickLeaveFaqs } from "@/lib/schemas/faqs/paidSickLeave";

const STATE_ROWS = [
    { state: "California (CA)", rate: "1 hr per 30 hrs", accrualCap: "80 hrs", usageCap: "40 hrs", carry: "Carryover up to 80 hrs", waiting: "90 days", size: "All employers" },
    { state: "New York (NY)", rate: "1 hr per 30 hrs", accrualCap: "40 hrs (56 hrs for 100+)", usageCap: "40 hrs (56 hrs for 100+)", carry: "Carryover up to 40 / 56 hrs", waiting: "None", size: "5+ employees" },
    { state: "New Jersey (NJ)", rate: "1 hr per 30 hrs", accrualCap: "40 hrs", usageCap: "40 hrs", carry: "Carryover up to 40 hrs", waiting: "120 days", size: "All employers" },
    { state: "Washington (WA)", rate: "1 hr per 40 hrs", accrualCap: "No statutory cap", usageCap: "No statutory cap", carry: "Carryover up to 40 hrs", waiting: "90 days", size: "All employers" },
    { state: "Illinois (IL)", rate: "1 hr per 40 hrs", accrualCap: "40 hrs", usageCap: "40 hrs", carry: "Carryover up to 40 hrs", waiting: "90 days", size: "All employers" },
    { state: "Massachusetts (MA)", rate: "1 hr per 30 hrs", accrualCap: "40 hrs", usageCap: "40 hrs", carry: "Carryover up to 40 hrs", waiting: "90 days", size: "11+ employees (paid)" },
    { state: "Colorado (CO)", rate: "1 hr per 30 hrs", accrualCap: "48 hrs", usageCap: "48 hrs", carry: "Carryover up to 48 hrs", waiting: "None", size: "All employers" },
    { state: "Oregon (OR)", rate: "1 hr per 30 hrs", accrualCap: "40 hrs", usageCap: "40 hrs", carry: "Carryover up to 40 hrs", waiting: "90 days", size: "10+ (6+ Portland)" },
    { state: "Arizona (AZ)", rate: "1 hr per 30 hrs", accrualCap: "40 hrs (24 hrs if <15)", usageCap: "40 hrs (24 hrs if <15)", carry: "Carryover up to 40 / 24 hrs", waiting: "90 days", size: "All employers" },
    { state: "Maryland (MD)", rate: "1 hr per 30 hrs", accrualCap: "40 hrs", usageCap: "64 hrs", carry: "Carryover up to 40 hrs", waiting: "106 days", size: "15+ employees (paid)" },
    { state: "Connecticut (CT)", rate: "1 hr per 30 hrs", accrualCap: "40 hrs", usageCap: "40 hrs", carry: "Carryover up to 40 hrs", waiting: "120 days", size: "11+ employees (2026)" },
    { state: "Michigan (MI)", rate: "1 hr per 30 hrs", accrualCap: "72 hrs (40 hrs if <=10)", usageCap: "72 hrs (40 hrs if <=10)", carry: "Carryover up to 72 / 40 hrs", waiting: "120 days", size: "All employers (ESTA)" },
];

const LOCAL_ROWS = [
    { city: "New York City", base: "New York state accrual rate", note: "Adds its own paid safe and sick leave notice, pay-rate, and recordkeeping rules for employees working in the five boroughs." },
    { city: "Seattle", base: "Washington state accrual rate", note: "Seattle's paid sick and safe time ordinance sets pay-rate and notice requirements for employees who work inside the city." },
    { city: "San Francisco", base: "California accrual rate", note: "San Francisco's Paid Sick Leave Ordinance layers its own accrual, pay-rate, and notice provisions on the state baseline." },
    { city: "Chicago", base: "Illinois accrual rate", note: "Chicago's Paid Leave and Paid Sick Leave Ordinance applies to employees who work in the city, with separate accrual and carryover rules." },
];

const STEP_ROWS = [
    { step: "1. Hours worked", formula: "Weekly hours x weeks in period", note: "A full-time year is 40 x 52 = 2,080 hours." },
    { step: "2. Raw accrual", formula: "Hours worked / hours per sick hour", note: "1 per 30 gives 69.33 hrs; 1 per 40 gives 52.00 hrs." },
    { step: "3. Annual accrual cap", formula: "min(raw accrual, accrual cap)", note: "Balances stop growing once the cap is reached." },
    { step: "4. Carryover", formula: "min(carryover balance, carryover cap)", note: "Unused hours roll forward only up to the statutory cap." },
    { step: "5. Usage", formula: "min(Accrued + carryover - used, Usage Cap - used)", note: "Remaining usable hours cannot exceed the annual usage cap minus hours already taken." },
    { step: "6. Waiting period", formula: "0, 90, 106, or 120 days", note: "Applies to new hires before they may use accrued hours." },
];

export default function PaidSickLeaveSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Informational estimate only, not legal or HR compliance advice. Statutory figures below are verified as
                of 2026-12-15; always confirm the current statute, local ordinance, and employer-size definition before
                adopting or changing a policy.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Paid Sick Leave Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">paid sick leave calculator</strong> has to answer three questions
                    that payroll teams get wrong constantly: how fast the hours accrue, how much can accumulate, and how
                    much can actually be used in a year. Those are three different numbers in most states, and mixing
                    them up is how a policy ends up either short-changing employees or quietly over-accruing liability.
                </p>
                <p>
                    The calculator takes a jurisdiction, an employer size tier, the hours worked in the period, an
                    optional carryover balance, and the hours already used. It returns the statutory accrual rate, the
                    hours accrued in the period with a day conversion, the annual accrual cap, the annual usage cap, the
                    carryover rule, and the new-hire waiting period. Frontloading mode switches the model from accrual
                    to a day-one grant so you can compare the two policy designs side by side.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Accrued = min(Hours Worked / Hours Per Sick Hour, Annual Accrual Cap)
                    </p>
                    <p className="text-xs text-slate-400">
                        Available = min(Accrued + min(Carryover, Carryover Cap) - Already Used, Annual Usage Cap - Already Used). Waiting periods of 0, 90, 106, or 120 days apply to new hires depending on the state.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/paid-sick-leave-formula.svg"
                        alt="Paid sick leave calculator diagram showing hours worked divided by the statutory divisor, capped by the annual accrual cap, then adjusted for carryover and hours already used"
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
                    State Accrual Rates, Caps, Carryover, and Waiting Periods
                </h2>
                <p>
                    The dominant statutory pattern is one hour of paid sick leave for every 30 hours worked, used by
                    California, New York, New Jersey, Massachusetts, Colorado, Oregon, Arizona, Maryland, Connecticut,
                    and Michigan (ESTA). Washington and Illinois use one hour per 40 hours worked. Over a 2,080-hour
                    full-time year, that is 69.33 hours at 1:30 and 52.00 hours at 1:40 before any statutory cap.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            State paid sick leave laws compared: statutory accrual rate, accrual cap, annual usage
                            cap, carryover rule, new-hire waiting period, and employer-size threshold, verified as of
                            2026-12-15.
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">State</th>
                                <th className="px-4 py-3">Accrual Rate</th>
                                <th className="px-4 py-3">Accrual Cap</th>
                                <th className="px-4 py-3">Usage Cap</th>
                                <th className="px-4 py-3">Carryover</th>
                                <th className="px-4 py-3">Waiting Period</th>
                                <th className="px-4 py-3">Employer Size</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {STATE_ROWS.map((r) => (
                                <tr key={r.state} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.state}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.rate}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.accrualCap}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.usageCap}</td>
                                    <td className="px-4 py-3 text-slate-300">{r.carry}</td>
                                    <td className="px-4 py-3 text-slate-300">{r.waiting}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.size}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    The accrual cap and the usage cap are not the same thing: a balance can grow to 80 hours in
                    California while only 40 hours are guaranteed usable per year, and New York lets employers with 100
                    or more employees provide up to 56 hours while 5–99 employee firms stop at 40. The waiting period is
                    the other trap — New York and Colorado allow use as soon as hours accrue, California, Washington,
                    Illinois, Massachusetts, Oregon, and Arizona permit a 90-day waiting period, Maryland allows 106
                    days, and New Jersey, Connecticut, and Michigan allow up to 120 days.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Use This Paid Sick Leave Calculator by State
                </h2>
                <p>
                    A <strong className="text-white">paid sick leave calculator</strong> is only as good as the
                    jurisdiction you feed it, because the divisor, the caps, and the waiting period are all set by
                    state statute rather than by a single federal rule. Pick the state, then pick the employer-size
                    tier that matches your headcount — several statutes switch the cap at a threshold, so the same
                    state can return two different answers for a 9-person shop and a 120-person company. Enter the
                    hours actually worked in the period rather than a salary equivalent, because accrual is driven by
                    hours worked, not by pay.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    State Paid Sick Leave Laws: What Actually Changes by Jurisdiction
                </h2>
                <p>
                    <strong className="text-white">State paid sick leave laws</strong> differ on five dimensions, and
                    a policy that is generous in one of them can still be non-compliant in another. The accrual
                    divisor is either 1 hour per 30 hours worked or 1 hour per 40 hours worked. The accrual cap and
                    the usage cap are frequently different numbers. Carryover may be required up to a fixed ceiling or
                    left to the employer. The new-hire waiting period runs from zero days to 120 days. And coverage
                    itself can depend on headcount, as it does in Maryland, Massachusetts, Oregon, and Connecticut.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Local Ordinances: New York City, Seattle, San Francisco, and Chicago
                </h2>
                <p>
                    City ordinances sit on top of the state baseline and apply based on where the employee physically
                    works, not where the employer is headquartered. That rule is why a multi-state payroll cannot apply
                    one policy everywhere.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">City</th>
                                <th className="px-4 py-3">State Baseline</th>
                                <th className="px-4 py-3">What the Ordinance Adds</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {LOCAL_ROWS.map((r) => (
                                <tr key={r.city} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.city}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.base}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Carryover vs. Frontloading and the Six-Step Math
                </h2>
                <p>
                    Carryover and frontloading are two legal ways to satisfy the same accrual obligation. Carryover lets
                    unused hours roll into the next year up to a statutory cap. Frontloading grants the full annual
                    allotment on day one, which simplifies payroll but creates a cash-flow spike if several employees
                    leave early in the year.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    {STEP_ROWS.map((r) => (
                        <div key={r.step} className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                            <div className="text-[var(--neon-cyan)] font-bold">{r.step}</div>
                            <div className="text-white break-words">{r.formula}</div>
                            <div className="text-[var(--text-muted)] font-body">{r.note}</div>
                        </div>
                    ))}
                </div>
                <p>
                    A worked example makes the caps concrete. A California employee working 40 hours a week for 52
                    weeks accrues 2,080 / 30 = 69.33 hours, under the 80-hour accrual cap, so the full amount accrues.
                    With 8 hours carried over and 16 hours already used, the balance is 61.33 hours, and under the
                    40-hour annual usage cap the employee can take up to 24.00 more hours this year (40 - 16). Switch to
                    Illinois and raw accrual drops to 52.00 hours, the annual cap is 40, and a 90-day waiting period
                    applies to a new hire.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Exporting the Result for Payroll and HR Review
                </h2>
                <p>
                    A number that stays inside a browser is not much use to a payroll run, so the calculator exports a
                    CSV summary with the jurisdiction, employer tier, accrual rate, hours worked, accrued hours, both
                    caps, carryover, hours used, the waiting period, and the verification date. The print button
                    produces a one-page summary that can be saved as a PDF for a policy review.
                </p>
                <p>
                    One distinction worth keeping straight: paid sick leave is a statutory, job-protected entitlement
                    with its own accrual and cap rules, while a general paid time off bank is a broader employer-designed
                    benefit that may combine vacation and sick time. Use this calculator whenever a state requires
                    statutory sick leave tracking; if your organization uses a single combined bank, the{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO Accrual Calculator
                    </Link>{" "}
                    models per-period combined balances and cash-out.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {paidSickLeaveFaqs.map((faq) => (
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
                    Related Pay and Time Calculators
                </h2>
                <p>
                    Sick leave rarely sits alone in a payroll review. For hours beyond the standard workweek, the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay &amp; Time and a Half Calculator
                    </Link>{" "}
                    computes 1.5x and 2.0x rates. For premium days, the{" "}
                    <Link href="/calculator/holiday-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Holiday Pay Calculator
                    </Link>{" "}
                    handles worked-holiday and paid-holiday values. And when a sick or leave absence lands on a night or
                    weekend shift, the{" "}
                    <Link href="/calculator/shift-differential" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Shift Differential Calculator
                    </Link>{" "}
                    shows how the premium changes the effective rate. Unlike statutory sick leave, unused vacation or
                    combined PTO may be paid out on separation depending on state law and company policy — estimate that
                    amount with the{" "}
                    <Link href="/calculator/pto-payout" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        PTO payout calculator
                    </Link>{" "}
                    and model layoff separation weeks in the{" "}
                    <Link href="/calculator/severance-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        severance pay calculator
                    </Link>
                    . Dual-status technicians and Guard or Reserve members comparing civilian leave pay to active-duty rates can reference the{" "}
                    <Link href="/calculator/military-pay-2027" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        FY2027 military basic pay chart
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}
