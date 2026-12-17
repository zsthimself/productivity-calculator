/**
 * @INPUT: Next/Link, militaryPay2027Faqs from @/lib/schemas/faqs/militaryPay2027
 * @OUTPUT: MilitaryPay2027SeoContent component for /calculator/military-pay-2027
 * @POS: 2027 军衔薪酬深度指南：口径说明、军衔与年限读表法、军种区块、BAH/BAS、4/5 词长尾小节、退休与内链、6 条可见 FAQ（BL-131）
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { militaryPay2027Faqs } from "@/lib/schemas/faqs/militaryPay2027";

const BRANCH_ROWS = [
    { branch: "Army", note: "Uses the same E/W/O basic pay table; rank titles differ (Private, Specialist, Sergeant, Warrant Officer, Lieutenant, Captain, Colonel)." },
    { branch: "Navy", note: "Same table; pay grades map to Seaman, Petty Officer, Chief Petty Officer, and commissioned designators such as Ensign and Commander." },
    { branch: "Air Force", note: "Same table; Airman, Senior Airman, Staff Sergeant, Technical Sergeant, and the officer grades use identical monthly basic pay." },
    { branch: "Marine Corps", note: "Same table; Private, Lance Corporal, Corporal, Sergeant, and Staff Sergeant map onto E-1 through E-6 exactly as in the other services." },
    { branch: "Space Force", note: "Same table; Guardians are paid on the identical enlisted and officer basic pay scales." },
    { branch: "Coast Guard", note: "Same table; Coast Guard basic pay follows the same statutory pay grades, with its own special pays layered on top." },
];

const READ_STEPS = [
    { step: "1. Pick your pay grade", detail: "E-1 through E-9 for enlisted, W-1 through W-5 for warrant officers, O-1 through O-10 for commissioned officers. Officers with more than four years of prior enlisted or warrant service use the O-1E, O-2E, and O-3E rows." },
    { step: "2. Find your longevity column", detail: "Columns run from '2 or less' through 'Over 30'. The column is based on creditable service, not time in your current grade, and a promotion does not reset it." },
    { step: "3. Read the cell", detail: "The intersection is monthly basic pay before taxes and before allowances. Multiply by 12 for the annual figure." },
    { step: "4. Add allowances", detail: "BAH and BAS are separate, untaxed payments. Add them to basic pay to estimate gross monthly cash, then subtract tax on the basic pay portion only." },
];

export default function MilitaryPay2027SeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Informational estimate only, not financial, tax, or legal advice, and not an official DFAS or
                Department of Defense publication. The baseline table is the 2026 DFAS active-duty monthly basic pay
                chart, verified as of 2026-12-16. All 2027 figures on this page are projections produced by applying
                your chosen raise assumption to that baseline.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the 2027 Military Pay Chart Works
                </h2>
                <p>
                    A <strong className="text-white">military pay chart 2027</strong> is a two-dimensional lookup
                    table: pay grade runs down the left side, creditable years of service run across the top, and the
                    cell where they meet is monthly basic pay. Basic pay is the one part of military compensation that
                    is set by a single nationwide table, so it is the part that a pay raise changes by a uniform
                    percentage. Everything else — housing allowance, subsistence allowance, special duty pay, bonuses —
                    is calculated separately and does not move with the raise percentage.
                </p>
                <p>
                    That is why this page is built as a projection tool rather than a static table. The 2027 raise is
                    set by the FY2027 National Defense Authorization Act and is not final until that bill is signed.
                    Instead of guessing one number, the calculator starts from the published 2026 DFAS table and lets
                    you apply a raise assumption of 3.8%, 4.0%, 4.5%, or any custom percentage up to 25%. Every figure
                    on the page — the full grade-by-longevity grid, the 2026 versus 2027 comparison table, the
                    calculator output, and the CSV download — recalculates at the assumption you select.
                </p>
                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/military-pay-2027-formula.svg"
                        alt="Military pay chart 2027 formula diagram showing 2026 DFAS baseline multiplied by the selected raise assumption, then BAH and BAS added for gross pay"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
                <p>
                    Values are rounded to the nearest whole dollar, which is how DFAS publishes monthly basic pay. A
                    rounding step matters: at a 3.8% assumption an E-2 at $2,698 becomes $2,801 per month, not
                    $2,800.50, because the published table has no cents.
                </p>
                <p>
                    Long-tail searches around this page usually add one more word: military pay chart 2027 raise,
                    military pay chart 2027 with BAH, or military pay chart 2027 E-5. Every variant resolves to the same
                    grade-by-longevity table; only the raise assumption, the allowance inputs and the pay grade you
                    select change the number this military pay chart 2027 projection returns.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How to Read the Pay Table in Four Steps
                </h2>
                <p>
                    The most common mistake on a military pay chart is reading the wrong longevity column. Columns are
                    labeled by creditable service, not by time in grade, so a newly promoted E-7 with nine years of
                    total service is still paid on the &ldquo;Over 8&rdquo; column, not the &ldquo;2 or less&rdquo;
                    column. Creditable service also includes reserve and National Guard time that counts toward your
                    pay date.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    {READ_STEPS.map((row) => (
                        <div key={row.step} className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                            <div className="text-[var(--neon-cyan)] font-bold">{row.step}</div>
                            <div className="text-[var(--text-muted)] font-body">{row.detail}</div>
                        </div>
                    ))}
                </div>
                <p>
                    Blank cells are not missing data. E-8 has no rate below the &ldquo;Over 8&rdquo; column because the
                    grade cannot be held with less than eight years of service, E-9 starts at the &ldquo;Over
                    10&rdquo; column, W-5 and O-9 start at &ldquo;Over 20&rdquo;, and the O-1E, O-2E, and O-3E rows
                    are blank below &ldquo;Over 4&rdquo; because the special prior-enlisted rate does not exist at
                    lower longevity. If you enter a grade and a years-of-service combination that falls into a blank
                    cell, the calculator jumps forward to the first payable step and tells you it did so.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Every Branch Uses the Same Basic Pay Table
                </h2>
                <p>
                    One table covers all six active components. An E-5 with six years of service earns the same monthly
                    basic pay whether they serve in the Army, Navy, Air Force, Marine Corps, Space Force, or Coast
                    Guard, because basic pay is set by statute rather than by service. What differs between branches is
                    the rank title, the promotion timeline, and the special pays that sit on top of the table.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            Branch-by-branch note on the shared 2026 DFAS basic pay table used as the baseline for the
                            2027 projection.
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Branch</th>
                                <th className="px-4 py-3">How the shared table applies</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {BRANCH_ROWS.map((row) => (
                                <tr key={row.branch} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{row.branch}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Reserve and National Guard members are paid the same basic pay rates, but they are paid for drill
                    periods rather than full months, so a monthly chart converts to a drill pay table by dividing the
                    monthly rate into one-thirtieth per drill day. That is a separate calculation and is not what this
                    page models.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    BAH, BAS, and What the Raise Does Not Change
                </h2>
                <p>
                    Basic pay is usually the smaller half of a military paycheck. Basic Allowance for Housing (BAH) is
                    calculated from your duty-station ZIP code, your pay grade, and whether you have dependents, and it
                    is not taxed. Because BAH is location-driven, no national table can give you a number — look yours
                    up in the official DoD BAH rate lookup and enter the monthly amount into the calculator, then tick
                    the dependents box if it applies to you.
                </p>
                <p>
                    Basic Allowance for Subsistence (BAS) is a flat monthly rate tied to the service member only and
                    does not increase for spouses or children. For 2026 the rates are $476.95 per month for enlisted
                    members and $328.48 per month for officers. The calculator scales BAS by your selected raise as a
                    planning estimate, which is a simplification: BAS is actually adjusted from food prices measured
                    by the Department of Agriculture, so it can move differently from the basic pay raise.
                </p>
                <p>
                    The after-tax figures shown in the calculator apply a simplified 2026 federal model to basic pay
                    only, because BAH and BAS are excluded from federal taxable income. The model uses the standard
                    deduction, ordinary income brackets, 6.2% Social Security up to the wage base, and 1.45% Medicare.
                    It does not model state income tax, the Thrift Savings Plan, SGLI premiums, or any special pay, so
                    treat the take-home number as a planning estimate rather than a paycheck prediction.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Exporting the Table and Comparing With Civilian Pay
                </h2>
                <p>
                    The CSV download writes the entire table at your selected raise: one row per grade and longevity
                    combination that is actually payable, with the 2026 baseline, the projected 2027 monthly figure, the
                    monthly increase, the annual increase, and the percentage increase. Blank longevity cells are
                    skipped rather than written as zeros, so the file can be filtered and summed in Excel or Google
                    Sheets without cleaning.
                </p>
                <p>
                    If you are weighing a civilian offer against a projected 2027 military paycheck, remember that the
                    civilian number is gross salary while the military number above is basic pay plus untaxed
                    allowances. For a like-for-like comparison, the{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>{" "}
                    shows the employer-side burden that sits behind a civilian salary, and the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    turns headcount into revenue per FTE. For reserve members or dual-status technicians with a
                    civilian job, the{" "}
                    <Link href="/calculator/time-card-with-lunch" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Card Calculator with Lunch
                    </Link>{" "}
                    totals the civilian side of the week, and the{" "}
                    <Link href="/calculator/shift-differential" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Shift Differential Calculator
                    </Link>{" "}
                    prices night and weekend premiums.
                </p>
                <p>
                    Retirement is the other half of the comparison. Basic pay is the number that feeds the
                    high-three retirement calculation, so a raise assumption that looks small in monthly dollars
                    compounds across a twenty-year career. Model the 2027 figure here, then carry it forward year by
                    year rather than treating a single January raise as the whole story.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {militaryPay2027Faqs.map((faq) => (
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
