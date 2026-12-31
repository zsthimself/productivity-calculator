/**
 * [INPUT]: Next/Link, noTaxOnOvertimeFaqs from @/lib/schemas/faqs/noTaxOnOvertime
 * [OUTPUT]: NoTaxOnOvertimeSeoContent component for /calculator/no-tax-on-overtime
 * [POS]: OBBBA IRC §225 加班税前扣除深度攻略：0.5x 合格溢价、申报身份上限与 MAGI 递减表、两个实例、FICA 与州税提示、FAQ 与内链闭环
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { noTaxOnOvertimeFaqs } from "@/lib/schemas/faqs/noTaxOnOvertime";

const CAP_ROWS = [
    { status: "Single", cap: "$12,500", threshold: "$150,000", full: "$100 removed per full $1,000 over $150,000; full phaseout at $275,000 MAGI" },
    { status: "Head of Household", cap: "$12,500", threshold: "$150,000", full: "Same as Single: $100 removed per full $1,000; full phaseout at $275,000 MAGI" },
    { status: "Married Filing Jointly", cap: "$25,000", threshold: "$300,000", full: "$100 removed per full $1,000 over $300,000; full phaseout at $550,000 MAGI" },
    { status: "Married Filing Separately", cap: "$0", threshold: "Not applicable", full: "Ineligible under IRS Schedule 1-A — no deduction at any MAGI" },
];

const STEP_ROWS = [
    { step: "1. Qualifying premium per pay period", formula: "OT Hours x Base Rate x 0.5", note: "Only the FLSA-required half-time portion counts." },
    { step: "2. Annual qualifying premium", formula: "Per-Period Premium x Pay Periods", note: "Weekly 52, biweekly 26, semi-monthly 24, monthly 12." },
    { step: "3. Base annual cap", formula: "$12,500 / $25,000 / $0", note: "Depends on filing status; MFS is ineligible." },
    { step: "4. MAGI phaseout reduction", formula: "floor((MAGI - Threshold) / 1000) x 100", note: "Threshold is $150,000 or $300,000 for MFJ." },
    { step: "5. Phased cap", formula: "max(0, Base Cap - Reduction)", note: "Floored at zero." },
    { step: "6. Allowable deduction", formula: "min(Annual Premium, Phased Cap)", note: "You never deduct more premium than you earned." },
    { step: "7. Federal income tax savings", formula: "Allowable Deduction x Marginal Bracket", note: "Divide by pay periods for the paycheck equivalent." },
];

const YEAR_W2_ROWS = [
    {
        status: "Single / Head of Household",
        cap2026: "$12,500",
        cap2027: "$12,500",
        magi: "$150,000 threshold (0 at $275,000)",
        w2Ref: "Form W-2, Box 12, Code TT → Schedule 1-A",
    },
    {
        status: "Married Filing Jointly (MFJ)",
        cap2026: "$25,000",
        cap2027: "$25,000",
        magi: "$300,000 threshold (0 at $550,000)",
        w2Ref: "Form W-2, Box 12, Code TT → Schedule 1-A",
    },
    {
        status: "Married Filing Separately (MFS)",
        cap2026: "$0 (Ineligible)",
        cap2027: "$0 (Ineligible)",
        magi: "No deduction allowed at any MAGI",
        w2Ref: "Ineligible under Schedule 1-A",
    },
];

export default function NoTaxOnOvertimeSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the No Tax on Overtime Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">no tax on overtime calculator</strong> answers a question that
                    changed payroll in 2025: how much federal income tax can a non-exempt worker actually keep when
                    overtime is carved out of taxable income? The One Big Beautiful Bill Act created a deduction under
                    IRC § 225, reported on IRS Schedule 1-A, that applies to tax years 2025 through 2028. The deduction is
                    above-the-line, so it reduces adjusted gross income rather than requiring itemizing, but it is capped,
                    it phases out with income, and — most importantly — it only covers a slice of the overtime check.
                </p>
                <p>
                    The tool above runs that chain end to end. Enter your regular hourly wage, the overtime hours you work
                    each pay period, your pay frequency, the multiplier your employer applies, your filing status, your
                    estimated annual MAGI, and your federal marginal bracket. Tab one returns the gross overtime pay, the
                    portion that legally qualifies, and the resulting annual and per-paycheck savings. Tab two prints the
                    full Schedule 1-A math step by step so every number can be checked against a pay stub and a tax
                    worksheet.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Allowable Deduction = min(OT Hours x Rate x 0.5 x Pay Periods, Phased Cap)
                    </p>
                    <p className="text-xs text-slate-400">
                        Savings = Allowable Deduction x Federal Marginal Bracket. Only the 0.5x half-time premium counts,
                        never the full 1.5x or 2.0x payment.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/no-tax-on-overtime-formula.svg"
                        alt="No tax on overtime calculator diagram showing the qualifying 0.5x FLSA half-time premium, the $12,500 and $25,000 Schedule 1-A caps, the MAGI phaseout, and the resulting tax savings"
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
                    Only the FLSA Half-Time Premium Qualifies
                </h2>
                <p>
                    This is the single most misread rule of the new deduction. Overtime pay at 1.5x has three economic
                    pieces: the straight-time base (1.0x), the statutory half-time premium (0.5x), and any voluntary extra
                    an employer adds on top. Schedule 1-A recognizes only the second piece. The base remains ordinary
                    wages, and the voluntary extra is compensation that does not qualify.
                </p>
                <p>
                    Concretely, at a $28.00 base rate and 8 overtime hours, gross overtime at 1.5x is $336.00 per pay
                    period, but the qualifying premium is 8 x $28.00 x 0.5 = $112.00. If the same shift is paid at
                    double time, gross overtime rises to $448.00 while the qualifying premium stays at $112.00. A{" "}
                    <strong className="text-white">no tax on overtime calculator</strong> that divides gross overtime by
                    1.5 will overstate the deduction by roughly 50%, which is why this page separates the two numbers
                    explicitly.
                </p>
                <p>
                    The same logic applies to annualized totals. A biweekly employee working 8 overtime hours per period
                    accumulates 26 x $112.00 = $2,912.00 of qualifying premium, against $8,736.00 of gross overtime. The
                    deduction is a slice of a slice, so it is worth sizing realistically before assuming a large refund.
                    The half-time premium itself comes from the{" "}
                    <a
                        href="https://www.dol.gov/agencies/whd/overtime"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--neon-cyan)] hover:underline font-semibold"
                    >
                        U.S. Department of Labor FLSA Overtime Pay Rules
                    </a>
                    , which define the 1.5x overtime obligation that the deduction is measured against.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Filing Status Caps and MAGI Phaseout Reference
                </h2>
                <p>
                    Two limits control the final number: a base annual cap set by filing status, and an income phaseout
                    that erodes that cap. The phaseout removes $100 for each full $1,000 of MAGI above the threshold. A
                    Single filer with $200,000 of MAGI is $50,000 over the $150,000 threshold, which strips $5,000 from the
                    $12,500 cap and leaves $7,500.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Filing Status</th>
                                <th className="px-4 py-3">Base Annual Cap</th>
                                <th className="px-4 py-3">MAGI Threshold</th>
                                <th className="px-4 py-3">Phaseout Effect</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {CAP_ROWS.map((r) => (
                                <tr key={r.status} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.status}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.cap}</td>
                                    <td className="px-4 py-3 font-mono text-white">{r.threshold}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.full}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Married Filing Separately deserves an explicit warning. The deduction is simply not available on a
                    separate return, so the cap is $0 at every income level. If a household has the option to file jointly
                    and both spouses work overtime, the joint cap of $25,000 is usually the larger prize, but the joint
                    MAGI threshold of $300,000 also applies, so the right answer depends on combined income. Cap amounts,
                    thresholds, and the Schedule 1-A mechanics should always be checked against the{" "}
                    <a
                        href="https://www.irs.gov/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--neon-cyan)] hover:underline font-semibold"
                    >
                        IRS One Big Beautiful Bill Act (OBBBA) Guidance
                    </a>{" "}
                    for the filing year in question.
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
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Two Worked Examples
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-cyan)]">
                            Example 1: Biweekly Warehouse Picker
                        </div>
                        <p className="text-xs md:text-sm">
                            $28.00 per hour, 8 overtime hours per biweekly period, Single, MAGI $85,000, 22% bracket.
                            Qualifying premium per period is 8 x $28.00 x 0.5 = $112.00; across 26 periods that is
                            $2,912.00. MAGI is below the $150,000 threshold, so the full $12,500 cap is available and the
                            allowable deduction is $2,912.00. At 22%, annual federal savings are $640.64, or about $24.64
                            per paycheck.
                        </p>
                    </div>
                    <div className="p-5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                        <div className="font-display text-base font-bold text-[var(--neon-pink)]">
                            Example 2: Monthly Salaried Non-Exempt Analyst
                        </div>
                        <p className="text-xs md:text-sm">
                            $42.00 per hour, 6 overtime hours per monthly period at 2.0x, Married Filing Jointly, MAGI
                            $355,000, 32% bracket. Qualifying premium per period is 6 x $42.00 x 0.5 = $126.00, or
                            $1,512.00 across 12 periods. MAGI exceeds the $300,000 joint threshold by $55,000, so the cap
                            drops by $5,500 to $19,500. The allowable deduction stays at $1,512.00 and savings are
                            $483.84 per year.
                        </p>
                    </div>
                </div>
                <p>
                    Both examples show why the cap rarely binds for a single worker: 8 overtime hours every pay period
                    still produces less than $3,000 of qualifying premium. The cap matters most for households where two
                    people work heavy overtime seasons, or for workers who log very long weeks in a short stretch of the
                    year.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    2026 vs 2027 Filing Status &amp; W-2 Box Reference
                </h2>
                <p>
                    The OBBBA IRC § 225 deduction applies across tax years 2025 through 2028. For 2026 and 2027 returns,
                    employers report qualified FLSA 0.5x overtime compensation on{" "}
                    <strong className="text-white">Form W-2, Box 12, Code TT</strong>, which feeds directly into{" "}
                    <strong className="text-white">Schedule 1-A (Form 1040)</strong>. Estimate only — not tax advice;
                    always confirm against the official IRS instructions for your filing year.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Filing Status</th>
                                <th className="px-4 py-3">2026 Cap</th>
                                <th className="px-4 py-3">2027 Cap</th>
                                <th className="px-4 py-3">MAGI Phaseout</th>
                                <th className="px-4 py-3">W-2 Box Reference</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {YEAR_W2_ROWS.map((r) => (
                                <tr key={r.status} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.status}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.cap2026}</td>
                                    <td className="px-4 py-3 font-mono text-emerald-400">{r.cap2027}</td>
                                    <td className="px-4 py-3 text-slate-300">{r.magi}</td>
                                    <td className="px-4 py-3 font-mono text-slate-200">{r.w2Ref}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">
                    Not tax advice — verify final reporting rules, inflation adjustments (if any), and Form W-2 Box 12
                    Code TT instructions on IRS.gov before filing your 2026 or 2027 return. For 2025 transition records
                    where Box 12 Code TT was not separately populated, reconcile from year-end pay stubs or Box 14.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Pay Frequency, Second Jobs, and Reading Your W-2
                </h2>
                <p>
                    Pay frequency changes the annual total but not the per-period premium. Eight overtime hours per
                    weekly period produce 52 x $112.00 = $5,824.00 of qualifying premium at a $28.00 base rate, while the
                    same eight hours on a monthly schedule produce only 12 x $112.00 = $1,344.00. The cap is annual, so
                    the pay schedule decides whether you ever reach it.
                </p>
                <p>
                    The deduction is computed per return, not per employer. Two jobs with overtime therefore combine into
                    one annual qualifying premium and one cap, and the MAGI threshold is tested against household income
                    from every source. That is why a worker with a modest overtime schedule at one job and a second
                    higher-paying job may see the cap reduced even though the overtime itself is small.
                </p>
                <p>
                    For 2026 and 2027 Form W-2s, check Box 12 Code TT for qualified overtime compensation alongside
                    Box 1 wages. Keep pay-period detail — hours, base rate, multiplier, and 0.5x premium per period — so
                    you can cross-check your employer&apos;s figure (and reconstruct 2025 transition-year records where
                    overtime was folded into Box 1 without a separate box).
                </p>
                <p>
                    One more practical point. Overtime earned in December of one tax year and paid in January of the next
                    follows the payroll date, not the shift date. When a year-end payroll run crosses the boundary, the
                    qualifying premium lands in the year it is paid, which can shift a worker across the cap in an
                    unexpected way.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Three Mistakes That Inflate the Estimate
                </h2>
                <p>
                    The first mistake is dividing gross overtime by 1.5 and calling the result deductible. That keeps
                    the straight-time base in the number and roughly doubles the deduction. The qualifying amount is
                    always hours multiplied by the base rate multiplied by 0.5.
                </p>
                <p>
                    The second mistake is applying the cap before annualizing. A worker who sees $112.00 of premium in
                    one pay period and compares it to $12,500 will conclude the cap never matters. The comparison only
                    makes sense against the annual total, which is where a heavy overtime season can actually reach the
                    limit.
                </p>
                <p>
                    The third mistake is ignoring MAGI. A raise, a bonus, a spouse&apos;s income, or investment gains
                    can push a household over the threshold and shrink the cap by $100 for every full $1,000 above it.
                    Because the reduction applies to the cap rather than to the premium, a worker whose qualifying
                    premium is small may not notice the change at all — but a household near the limit will.
                </p>
                <p>
                    A fourth, quieter trap is mixing pay schedules. Overtime earned on a weekly schedule annualizes
                    over 52 periods, while the same hours on a monthly schedule annualize over 12. Always multiply by the
                    correct period count before comparing against the cap.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    FICA, State Taxes, and What This Estimate Is Not
                </h2>
                <p>
                    The deduction reduces federal income tax only. Social Security and Medicare payroll taxes still apply
                    to every dollar of overtime pay: 6.2% Social Security up to the annual wage base plus 1.45% Medicare
                    for the employee, and the employer match is unchanged. A worker who assumes the deduction removes
                    overtime from payroll tax entirely will be surprised by the withholding on the next check.
                </p>
                <p>
                    State income tax is a second open question. States that conform to the federal definition of adjusted
                    gross income will generally allow the deduction, while non-conforming states may not. Local wage taxes
                    can behave differently again. Because conformity changes by state and by year, this page deliberately
                    reports a federal-only estimate.
                </p>
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                    Informational estimate only, not legal or tax advice. Rules are effective for tax years 2025–2028.
                    Verify against the IRS Schedule 1-A instructions, your W-2 and pay stubs, or a CPA before filing.
                </div>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Tax Season Legal Authority &amp; Caveats
                </h2>
                <ul className="space-y-2 text-xs md:text-sm list-disc pl-5 text-slate-300">
                    <li>
                        <strong className="text-white">Federal statute:</strong> Internal Revenue Code{" "}
                        <strong className="text-white">§ 225</strong> (enacted by the One Big Beautiful Bill Act),
                        claimed via <strong className="text-white">IRS Schedule 1-A (Form 1040)</strong> for tax years
                        2025 through 2028.
                    </li>
                    <li>
                        <strong className="text-white">Qualifying overtime definition:</strong> Only the half-time
                        premium (0.5x) required under Section 7 of the{" "}
                        <a
                            href="https://www.dol.gov/agencies/whd/overtime"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--neon-cyan)] hover:underline font-semibold"
                        >
                            Fair Labor Standards Act (FLSA)
                        </a>{" "}
                        qualifies; voluntary double-time extras do not expand the deduction.
                    </li>
                    <li>
                        <strong className="text-white">State taxes &amp; payroll taxes still apply:</strong> FICA
                        (7.65%) applies to all overtime pay, and <strong className="text-white">state income taxes may
                        still tax overtime wages</strong> if your state decouples from federal Schedule 1-A conformity.
                    </li>
                    <li>
                        <strong className="text-white">Official verification:</strong> Always check current{" "}
                        <a
                            href="https://www.irs.gov/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--neon-cyan)] hover:underline font-semibold"
                        >
                            IRS Schedule 1-A and Form W-2 instructions
                        </a>{" "}
                        or consult a qualified tax professional. This calculator is an educational estimate only, not
                        tax or legal advice.
                    </li>
                </ul>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {noTaxOnOvertimeFaqs.map((faq) => (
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
                    Related Payroll and Tax Calculators
                </h2>
                <p>
                    Tipped workers face a parallel deduction with a higher cap, so pair this page with the{" "}
                    <Link href="/calculator/no-tax-on-tips" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        no tax on tips deduction calculator
                    </Link>
                    . To confirm the gross overtime numbers that feed the premium math, use the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay &amp; Time and a Half Calculator
                    </Link>
                    , and build the worked hours first in the{" "}
                    <Link href="/calculator/time-card-with-lunch" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Card Calculator with Lunch
                    </Link>
                    . Premium shifts on holidays are covered by the{" "}
                    <Link href="/calculator/holiday-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Holiday Pay Calculator
                    </Link>
                    , and the broader output-per-hour picture lives in{" "}
                    <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        How to Calculate Productivity: Formula &amp; Examples Guide
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}
