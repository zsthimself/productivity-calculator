/**
 * @INPUT: Next/Link, militaryPay2027Faqs from @/lib/schemas/faqs/militaryPay2027
 * @OUTPUT: MilitaryPay2027SeoContent component for /calculator/military-pay-2027
 * @POS: 2027 军衔薪酬深度指南：2027-01-02 核实状态口径、三大涨幅情景对照、军衔读表法、官方 BAS/BAH、6 条可见 FAQ 1:1
 * @PROTOCOL: 变更时更新此头部，并确保与 src/lib/schemas/faqs/militaryPay2027.ts 严格 1:1 同步
 */
import React from "react";
import Link from "next/link";
import { militaryPay2027Faqs } from "@/lib/schemas/faqs/militaryPay2027";

const SCENARIO_ROWS = [
    {
        scenario: "3.6% ECI Statutory Default",
        grades: "All grades (E-1 to O-10, W-1 to W-5, O-1E to O-3E)",
        status: "Default baseline (DFAS table pending)",
        source: "37 U.S.C. § 1009 / CRS (Military Times, Dec 23, 2026)",
        e5Over6: "$4,258/mo (+$148)",
    },
    {
        scenario: "6% / 5% H.R. 11244 Compromise",
        grades: "6.0% E-1 to O-3 & W-1 to W-5; 5.0% O-4+",
        status: "Unpassed (House vote failed Dec 16, 2026, 205–216)",
        source: "H.R. 11244 (Dec 8, 2026 text)",
        e5Over6: "$4,357/mo (+$247)",
    },
    {
        scenario: "7% / 6% / 5% Alt. Pay Plan",
        grades: "7.0% E-1 to E-5; 6.0% E-6 to O-3 & W-1 to W-5; 5.0% O-4+",
        status: "Submitted Aug 2026 (pending DFAS implementation)",
        source: "House Document 119-189 (Aug 26, 2026)",
        e5Over6: "$4,398/mo (+$288)",
    },
];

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
    { step: "4. Add 2027 allowances", detail: "Use official 2027 BAS ($486.80/mo enlisted, $335.38/mo officer) and your ZIP-specific BAH from DoD. Both allowances are excluded from federal taxable income." },
];

export default function MilitaryPay2027SeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Informational estimate only, not financial, tax, or legal advice, and not an official DFAS or
                Department of Defense publication. Verified as of 2027-01-02: dfas.mil basic pay pages still display
                January 1, 2026 rates following the stalled FY2027 NDAA (H.R. 11244). Announced 2027 BAS ($486.80
                enlisted / $335.38 officer) and average 2027 BAH (+2.3%) are from DoD releases effective January 1, 2027.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    January 2027 Status: Three Competing Military Pay Raise Scenarios
                </h2>
                <p>
                    The <strong className="text-white">military pay chart 2027</strong> opened January 1, 2027 in an
                    unusual legislative pause. After 65 consecutive years of passing an annual defense authorization
                    bill, the 119th Congress adjourned without enacting H.R. 11244 (failed House vote 205–216 on
                    December 16, 2026). As of January 2, 2027, DFAS (<span className="font-mono">dfas.mil</span>)
                    still lists January 1, 2026 basic pay rates pending final guidance and action by the 120th Congress.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs md:text-sm">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            Verified January 2, 2027 comparison of basic pay raise scenarios applied to an E-5 (Over 6
                            years, 2026 baseline $4,110/mo).
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Scenario</th>
                                <th className="px-4 py-3">Grade Tiers</th>
                                <th className="px-4 py-3">Status (Jan 2, 2027)</th>
                                <th className="px-4 py-3">E-5 (Over 6)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs">
                            {SCENARIO_ROWS.map((row) => (
                                <tr key={row.scenario} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">
                                        <div>{row.scenario}</div>
                                        <div className="text-[11px] text-slate-400">{row.source}</div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">{row.grades}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.status}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)] whitespace-nowrap">{row.e5Over6}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/military-pay-2027-formula.svg"
                        alt="Military pay chart 2027 formula diagram showing 2026 DFAS baseline multiplied by the selected raise scenario, then official 2027 BAS and BAH added for gross pay"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
                <p>
                    Rather than guessing one uncertified rate, this page defaults to the{" "}
                    <strong className="text-white">3.6% statutory ECI baseline</strong> (37 U.S.C. § 1009) and lets you
                    toggle H.R. 11244 (6%/5%), the White House Alternative Pay Plan (7%/6%/5%, H. Doc. 119-189), or a
                    custom percentage up to 25%. Values are rounded to the nearest whole dollar, matching how DFAS
                    publishes monthly basic pay. For example, an E-2 at $2,698 in 2026 becomes $2,795/mo at 3.6%.
                </p>
                <p>
                    Long-tail queries around this military pay chart 2027 page — including military pay chart 2027
                    raise, military pay chart 2027 with BAH, and military pay chart 2027 E-5 — all resolve to the same
                    grade-by-longevity table above once you select your scenario, pay grade, and ZIP-specific BAH.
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
                    Blank cells are not missing data. E-8 has no rate below the &ldquo;Over 8&rdquo; column, E-9 starts
                    at &ldquo;Over 10&rdquo;, W-5 and O-9 start at &ldquo;Over 20&rdquo;, and O-1E, O-2E, and O-3E are
                    blank below &ldquo;Over 4&rdquo;. If you enter a grade and years-of-service combination inside a
                    blank cell, the calculator advances to the first payable step and flags it clearly.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Every Branch Uses the Same Basic Pay Table
                </h2>
                <p>
                    One table covers all six active components. An E-5 with six years of service earns the same monthly
                    basic pay across the Army, Navy, Air Force, Marine Corps, Space Force, and Coast Guard because basic
                    pay is set by statute. Note that because the FY2027 NDAA stalled before year-end, Military Times
                    reported on December 28, 2026 that authorities for more than 30 special and incentive pays faced a
                    December 31, 2026 lapse pending incoming 120th Congress action.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            Branch-by-branch note on the shared DFAS basic pay table used as the baseline for all 2027
                            scenarios.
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
                    Reserve and National Guard members use the same monthly table converted to one-thirtieth per drill
                    day. Drill pay is a separate calculation not modeled on this page.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Official 2027 BAS and BAH Updates (Effective January 1, 2027)
                </h2>
                <p>
                    Unlike basic pay, 2027 allowance updates have already been announced by the Department of Defense.
                    For 2027, <strong className="text-white">Basic Allowance for Subsistence (BAS)</strong> is{" "}
                    <span className="font-mono text-white">$486.80/month</span> for enlisted service members (up from
                    $476.95 in 2026) and <span className="font-mono text-white">$335.38/month</span> for officers (up
                    from $328.48 in 2026), a <span className="font-mono">+2.1%</span> USDA food-cost index adjustment
                    (BAS II is <span className="font-mono">$973.60/month</span>). This calculator uses those official
                    2027 BAS figures directly rather than scaling BAS by your basic pay raise assumption.
                </p>
                <p>
                    For <strong className="text-white">Basic Allowance for Housing (BAH)</strong>, DoD announced on
                    December 10, 2026 an average national increase of <span className="font-mono">+2.3%</span> for
                    2027 (down from +4.2% in 2026), covering roughly $30.4 billion for one million service members.
                    Individual rate protection prevents pay cuts if local rents dip while you remain at the same duty
                    station, pay grade, and dependency status. Look up your exact ZIP-code rate on the official DoD BAH
                    calculator and enter it above.
                </p>
                <p>
                    The after-tax estimate applies a simplified 2026 federal tax model (standard deduction, ordinary
                    income brackets, 6.2% Social Security up to the wage base, 1.45% Medicare) to taxable basic pay
                    only, because BAH and BAS are excluded from federal taxable income. State tax, TSP contributions,
                    SGLI, and special pays are not modeled.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Exporting the Table and Comparing With Civilian Pay
                </h2>
                <p>
                    The CSV download exports every payable grade and longevity combination under your active scenario
                    (3.6% ECI default, 6%/5% H.R. 11244, 7%/6%/5% Alternative Pay Plan, or custom %), including the
                    applied raise percentage per grade and the official 2027 BAS reference rate. Blank longevity cells
                    are skipped so Excel or Google Sheets can filter and sum cleanly.
                </p>
                <p>
                    If you are weighing a civilian offer against a 2027 military paycheck, remember that civilian pay is
                    fully taxable gross salary while BAH and BAS are untaxed allowances. Pair this chart with the{" "}
                    <Link href="/calculator/cost-of-an-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Cost of an Employee Calculator
                    </Link>{" "}
                    for employer-side payroll burden, the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    for revenue per FTE, the{" "}
                    <Link href="/calculator/time-card-with-lunch" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Card Calculator with Lunch
                    </Link>{" "}
                    for reserve or dual-status civilian hours, and the{" "}
                    <Link href="/calculator/shift-differential" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Shift Differential Calculator
                    </Link>{" "}
                    for night and weekend civilian premiums.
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
