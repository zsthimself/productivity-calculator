/**
 * @INPUT: Next/Link, exemptStatusFaqs from @/lib/schemas/faqs/exemptStatus
 * @OUTPUT: ExemptStatusSeoContent component for /calculator/exempt-vs-non-exempt
 * @POS: FLSA 豁免判定深度指南：三步测试口径、$684/周与 HCE 门槛、州高门槛、六大类别职责、误分类敞口、公式 SVG（alt 含主词）与 8 条可见 FAQ（BL-131）
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { exemptStatusFaqs } from "@/lib/schemas/faqs/exemptStatus";

export default function ExemptStatusSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Informational screening aid only, not legal advice · 2026–2027 FLSA &amp; state threshold baseline. The
                Fair Labor Standards Act exemption analysis turns on the duties actually performed, the state where the
                employee works, permitted salary-basis deductions and collective bargaining rules. Confirm the
                classification with an employment attorney or a qualified HR compliance professional before you change
                payroll.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Exempt vs Non-Exempt Calculator Runs the Three FLSA Tests
                </h2>
                <p>
                    The Fair Labor Standards Act does not ask whether an employee is important, well paid or on a salary.
                    It asks three questions in order. First, the salary basis test: is the employee paid a predetermined
                    salary that is not reduced for the quality or quantity of work? Hourly and fee-basis pay fail this
                    test immediately, which is why an hourly employee is overtime eligible no matter how senior the role.
                </p>
                <div className="my-6 flex justify-center">
                    <Image
                        src="/images/exempt-vs-non-exempt-formula.svg"
                        alt="Exempt vs Non-Exempt Calculator decision flow: FLSA salary basis test, salary level test, and duties test lead to exempt or non-exempt status"
                        width={800}
                        height={400}
                        className="rounded-xl border border-white/10 w-full max-w-2xl h-auto shadow-2xl"
                        loading="lazy"
                    />
                </div>
                <p>
                    Second, the salary level test: does the salary clear the floor? The federal floor used in this
                    screening is $684 per week, about $35,568 per year, with a highly compensated employee fast track at
                    $107,432 per year. Third, the duties test: does the job actually match one of the white-collar
                    exemptions — executive, administrative, learned professional, creative professional, computer
                    employee or outside sales? All three tests must pass. Fail any one and the employee is non-exempt.
                </p>
                <p>
                    The calculator runs the tests in that order and prints a pass or fail for each one, because the order
                    tells you what to fix. A role that fails on salary level needs a pay decision. A role that fails on
                    duties needs a job-description review. A role that fails on the salary basis test cannot be fixed by
                    raising pay at all.
                </p>
            </div>

            <div id="state-thresholds" className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    State Thresholds Sit Above the Federal Floor
                </h2>
                <p>
                    Six states set a salary threshold higher than the federal $684 per week, and where that happens the
                    employee must clear both floors to be exempt under state law. Washington is the highest of the group
                    at $1,499.10 per week, followed by California at $1,320 and New York at $1,282.50. Colorado, Alaska
                    and Maine also sit above the federal line, and several of these figures are indexed so they change
                    every year.
                </p>
                <p>
                    That gap is where most classification mistakes live. An employee in California earning $50,000 a year
                    clears the federal floor of $35,568 but misses the state threshold of $68,640, which is why the
                    calculator returns Borderline rather than Potentially Exempt when the federal test passes and the
                    state test does not. The state threshold table on this page shows each jurisdiction against the
                    salary you entered so the shortfall is visible in dollars per week.
                </p>
                <p>
                    Threshold figures on this page are a 2026–2027 baseline. Federal thresholds move by regulation and
                    state thresholds move on published schedules, so confirm the current numbers with the U.S.
                    Department of Labor and the relevant state labor agency before you reclassify a role.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    The Duties Test Is Where Claims Are Won and Lost
                </h2>
                <p>
                    The duties test is qualitative, and it is the test employers most often get wrong. Each exemption
                    category has its own required elements: an executive must manage the enterprise or a recognized
                    department, direct the work of two or more employees and have real weight on hiring and firing; an
                    administrative employee must do office or non-manual work tied to management or general business
                    operations and exercise discretion and independent judgment on matters of significance; a learned
                    professional must hold advanced knowledge in a field of science or learning acquired through
                    prolonged specialized instruction.
                </p>
                <p>
                    Creative professionals need invention, imagination or originality in a recognized creative field.
                    Computer employees must be employed as systems analysts, programmers or software engineers whose
                    primary duty is systems analysis, design, development or testing. Outside sales employees must make
                    sales their primary duty and customarily work away from the employer&apos;s place of business. The
                    checklist above lists the required elements for the category you select, and the duties test only
                    passes when every required element is confirmed.
                </p>
                <p>
                    A job title is not a duty. Calling someone a manager does not make them an executive if they spend
                    most of the week doing the same production work as the team. That is why the calculator asks you to
                    confirm each element rather than trusting the title, and why a high salary with an unmet duties test
                    still returns Likely Non-Exempt.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What Misclassification Costs
                </h2>
                <p>
                    When a non-exempt employee is wrongly treated as exempt, the exposure is the unpaid overtime premium.
                    For a salaried non-exempt employee the regular rate is the weekly salary divided by the hours
                    actually worked, and the employer owes an extra half-time premium for every hour over 40 in a
                    workweek. At 50 hours a week on a $1,000 weekly salary that is roughly $100 a week, or about $5,200
                    a year, before liquidated damages, interest and attorney fees. For an hourly worker the exposure is
                    the full 1.5x rate on the unpaid overtime hours.
                </p>
                <p>
                    The calculator estimates that weekly and annual exposure from the hours you enter, so the size of the
                    risk is visible before an audit or a claim arrives. It does not model the state-law penalties that
                    several states stack on top of the federal back-pay calculation, and it does not model the
                    recordkeeping failures that usually accompany misclassification.
                </p>
                <p>
                    Once the screening result is clear, the next numbers are easier. The{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>{" "}
                    turns the exposure into 1.5x and double-time paycheck math. The{" "}
                    <Link href="/calculator/take-home-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Take Home Pay Calculator
                    </Link>{" "}
                    shows what the salary actually nets after federal tax, FICA and state tax in all 50 states, the{" "}
                    <Link href="/calculator/biweekly-time-card" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Time Card Calculator
                    </Link>{" "}
                    enforces independent 40-hour FLSA weeks on two-week timesheets, the{" "}
                    <Link href="/calculator/biweekly-payroll" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Payroll Calculator
                    </Link>{" "}
                    projects employee net pay and employer FICA + FUTA cost, and the{" "}
                    <Link href="/calculator/paid-sick-leave" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Paid Sick Leave Calculator
                    </Link>{" "}
                    covers the state accrual rules that apply to exempt and non-exempt staff differently.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Frequently Asked Questions</h2>
                <div className="space-y-3">
                    {exemptStatusFaqs.map((faq) => (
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
