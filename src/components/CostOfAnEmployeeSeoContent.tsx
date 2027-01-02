/**
 * [INPUT]: Next/Link, costOfAnEmployeeFaqs from @/lib/schemas/faqs/costOfAnEmployee, PayrollClusterLinks
 * [OUTPUT]: CostOfAnEmployeeSeoContent component for /calculator/cost-of-an-employee
 * [POS]: 员工全成本深度语义攻略：公式直答、成本科目拆解表、实算案例、行业负担倍数基准、Excel 公式、FAQ 与 Payroll & Labor Cost Cluster 互链闭环（BL-155）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { costOfAnEmployeeFaqs } from "@/lib/schemas/faqs/costOfAnEmployee";
import PayrollClusterLinks from "@/components/PayrollClusterLinks";

const COST_ROWS = [
    { item: "Employer FICA", rate: "7.65% of taxable wages", detail: "6.2% Social Security up to the annual wage base plus 1.45% Medicare on all wages." },
    { item: "FUTA", rate: "0.6% effective on first $7,000", detail: "The statutory 6.0% rate minus the standard 5.4% credit for paying state unemployment tax." },
    { item: "SUTA", rate: "0.5% to 6.0% on a state wage base", detail: "Experience-rated state unemployment tax, commonly on the first $7,000 to $30,000 of wages." },
    { item: "Workers compensation", rate: "0.5% to 5.0% of wages", detail: "Priced per $100 of payroll by class code, so construction and healthcare pay far more than office work." },
    { item: "Health insurance", rate: "$6,000 to $14,000 per year", detail: "Employer share of medical, dental, and vision premiums for a single employee, higher with dependents." },
    { item: "401(k) match", rate: "3% to 6% of pay", detail: "Employer contribution tied to employee deferral, usually with a vesting schedule." },
    { item: "Overhead", rate: "$2,000 to $8,000 per year", detail: "Laptop, software licenses, phone, workspace, training, and recruiting amortization." },
];

const BENCHMARK_ROWS = [
    { industry: "Software and professional services", multiplier: "1.20x to 1.30x", driver: "Generous benefits, low workers compensation, modest overhead." },
    { industry: "Manufacturing", multiplier: "1.30x to 1.40x", driver: "Higher workers compensation, shift premiums, safety and training cost." },
    { industry: "Warehousing and logistics", multiplier: "1.32x to 1.42x", driver: "Injury exposure, turnover, and equipment overhead per head." },
    { industry: "Healthcare and hospitals", multiplier: "1.30x to 1.45x", driver: "Credentialing, malpractice, night differentials, and high benefit cost." },
    { industry: "Retail and hospitality", multiplier: "1.40x to 1.50x", driver: "High turnover, training time, statutory sick leave, and low wage bases." },
    { industry: "Construction and field trades", multiplier: "1.35x to 1.55x", driver: "Class-code workers compensation rates and seasonal overtime." },
];

const EXCEL_ROWS = [
    { label: "Total annual employee cost", formula: "=SALARY*(1+FICA%+MATCH%+FUTA%+WC%)+HEALTH+OVERHEAD", note: "One line that converts a salary into a loaded budget number." },
    { label: "Employer burden multiplier", formula: "=TOTAL_COST/SALARY", note: "Typically 1.25 to 1.40 for US employers." },
    { label: "Burdened hourly rate", formula: "=TOTAL_COST/(WEEKLY_HOURS*WEEKS)", note: "Use 40 and 52 for a standard full-time year." },
    { label: "Employer FICA", formula: "=SALARY*0.0765", note: "Ignore the wage base cap for a first-pass estimate." },
    { label: "FUTA per employee", formula: "=MIN(SALARY,7000)*0.006", note: "Effective federal rate after the state credit." },
    { label: "Monthly loaded cost", formula: "=TOTAL_COST/12", note: "Useful for department budgets and headcount planning." },
];

export default function CostOfAnEmployeeSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    How the Cost of an Employee Calculator Works
                </h2>
                <p>
                    A <strong className="text-white">cost of an employee calculator</strong> answers the question every
                    hiring manager eventually asks: what does this person really cost the company? Salary is only the
                    visible part. On top of base pay the employer pays payroll taxes, unemployment taxes, workers
                    compensation insurance, health insurance, a retirement match, and the overhead required to make the
                    employee productive. The gap between the salary offer and the budget line is the employer burden,
                    and for most US employers it lands between 1.25x and 1.40x of base pay.
                </p>

                <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-slate-950/85 p-5 space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">Quick Answer</div>
                    <p className="text-sm md:text-base font-mono text-white">
                        Total Cost = Base Pay x (1 + Payroll Tax % + Match %) + Health Insurance + Workers Comp + Overhead
                    </p>
                    <p className="text-xs text-slate-400">
                        Most US employers land between 1.25x and 1.40x of base pay once every mandatory tax, benefit, and
                        overhead line is included.
                    </p>
                </div>

                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/cost-of-an-employee-formula.svg"
                        alt="Cost of an employee calculator diagram showing base pay plus employer FICA, FUTA and SUTA, workers compensation, health insurance, retirement match, and overhead, with a 1.32x burden multiplier example"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--neon-cyan)]">
                    The Two Modes Explained
                </h3>
                <p>
                    Mode one builds the full burdened cost. You choose an annual salary or an hourly wage with weekly
                    hours and weeks per year, then set the percentage rates for FICA, FUTA and SUTA, workers
                    compensation, and the retirement match, plus the annual dollar amounts for health insurance and
                    overhead. The output is total annual employee cost, monthly cost, burdened hourly rate, the employer
                    burden multiplier, and a full item table showing each line as a share of total cost. The Copy Summary
                    button exports the whole breakdown as plain text so it can be pasted into a budget memo or a
                    headcount request.
                </p>
                <p>
                    Mode two compares a W-2 employee with a 1099 contractor. It takes the W-2 base salary and a blended
                    burden percentage, then the contractor hourly rate and billable hours per year, and returns total
                    annual cost and effective hourly cost for each side. The break-even contractor rate shown in the
                    result is the honest way to answer whether a contractor is cheaper, because a contractor invoice rate
                    that looks expensive may still be below a fully loaded W-2 hour.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Every Cost Line That Turns a Salary Into a Budget Line
                </h2>
                <p>
                    The table below lists the cost components a <strong className="text-white">cost of an employee calculator</strong>{" "}
                    has to model. Rates are the common US ranges; your actual numbers come from your payroll provider,
                    your insurance carrier, and your state unemployment account.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Cost Item</th>
                                <th className="px-4 py-3">Typical Rate</th>
                                <th className="px-4 py-3">What It Covers</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {COST_ROWS.map((r) => (
                                <tr key={r.item} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.item}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-cyan)]">{r.rate}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.detail}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Two items deserve extra attention. Employer FICA is the single largest percentage cost at 7.65%, and
                    it applies to the full salary for most employees because the Social Security wage base is well above
                    typical salaries. Workers compensation is the item most likely to be underestimated, because it is
                    priced by class code: a software developer might cost $0.15 per $100 of payroll while a roofing
                    worker can exceed $10 per $100.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Worked Example: The True Cost of a $65,000 Employee
                </h2>
                <p>
                    Assume a $65,000 annual salary, a 40-hour week, 52 weeks, employer FICA at 7.65%, FUTA and SUTA at
                    1.2%, workers compensation at 1.0%, a 4.0% retirement match, $7,200 of employer health insurance,
                    and $3,600 of overhead for equipment and software. The calculator produces the following breakdown.
                </p>
                <ul className="space-y-2 text-sm font-mono text-slate-300">
                    <li>Base pay: $65,000.00 (68.5% of total cost)</li>
                    <li>Employer FICA at 7.65%: $4,972.50</li>
                    <li>FUTA and SUTA at 1.2%: $780.00</li>
                    <li>Workers compensation at 1.0%: $650.00</li>
                    <li>Retirement match at 4.0%: $2,600.00</li>
                    <li>Health insurance: $7,200.00</li>
                    <li>Overhead, equipment, and software: $3,600.00</li>
                    <li className="text-[var(--neon-cyan)]">Taxes, benefits, and overhead: $19,802.50 (26.2% of total cost)</li>
                    <li className="text-emerald-400">Total annual employee cost: $84,802.50</li>
                </ul>
                <p>
                    The employer burden multiplier is 1.30x, the monthly cost is $7,066.88, and the burdened hourly rate
                    is $40.77 across 2,080 paid hours. That last number is the one to use when pricing billable work: a
                    $65,000 salary is not a $31.25 per hour cost, it is a $40.77 per hour cost. If a client engagement
                    bills that employee at $60 per hour, the gross margin is far thinner than the salary line suggests.
                </p>
                <p>
                    Run the same employee through mode two and the W-2 comparison becomes concrete. At a 32% blended
                    burden the loaded cost is $85,800, or $41.25 per hour over 2,080 hours. A contractor billing $55.00
                    per hour for 1,800 hours costs $99,000 per year, so the contractor is $13,200 more expensive and
                    also delivers 280 fewer hours. That is the calculation that ends most contractor-versus-employee
                    debates.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Employer Burden Multiplier Benchmarks by Industry
                </h2>
                <p>
                    The multiplier is the fastest sanity check in headcount planning. Use the ranges below as a starting
                    point, then replace them with your own payroll and benefits data in the calculator. A{" "}
                    <strong className="text-white">true cost of employee</strong> model that ignores industry differences
                    will understate cost in injury-heavy and turnover-heavy sectors.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Industry</th>
                                <th className="px-4 py-3">Burden Multiplier</th>
                                <th className="px-4 py-3">Main Cost Driver</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {BENCHMARK_ROWS.map((r) => (
                                <tr key={r.industry} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{r.industry}</td>
                                    <td className="px-4 py-3 font-mono text-[var(--neon-pink)]">{r.multiplier}</td>
                                    <td className="px-4 py-3 text-slate-400">{r.driver}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Two adjustments are worth making before you publish a budget. First, add a recruiting and onboarding
                    amortization line, usually 15% to 25% of first-year salary for hard-to-fill roles, spread over the
                    expected tenure. Second, subtract any refundable tax credit or training grant that applies to the
                    role. Those two adjustments are the difference between a payroll estimate and a true fully loaded
                    cost model.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Cost Per Hire and the Lines a Salary Never Shows
                </h2>
                <p>
                    The burden multiplier covers the recurring cost of an employee who is already on the team. A first
                    year carries a second layer: recruiting fees, job board spend, interview time, onboarding
                    training, and the productivity ramp before the new hire reaches full output. Industry surveys
                    commonly place the cost per hire between 15% and 25% of first-year base salary for professional
                    roles, and higher for hard-to-fill technical or clinical positions. Spread that cost over an
                    expected tenure of three years and it adds roughly 5% to 8% to the annual loaded cost, which is
                    enough to move a 1.30x multiplier to 1.38x.
                </p>
                <p>
                    Three more lines belong in a complete model. First, paid time off: a full-time employee who
                    receives three weeks of vacation plus eleven holidays is paid for roughly 208 hours per year that
                    produce no output, so the effective cost per productive hour is higher than the burdened hourly
                    rate. Second, turnover risk: replacing a departing employee restarts the recruiting and ramp cycle,
                    which is why retention spending is cheaper than replacement spending. Third, statutory and local
                    costs such as paid sick leave, commuter benefits, and payroll service fees, which are small
                    individually but never zero.
                </p>
                <p>
                    This is also why a salary-only comparison between a W-2 offer and a contractor proposal is
                    misleading. The contractor invoice carries no burden, no paid leave, and no ramp cost, but it also
                    buys no continuity and no institutional knowledge. Run both sides through mode two, add the
                    first-year hiring cost to the W-2 column, and the decision becomes a comparison of fully loaded
                    economics rather than a comparison of two headline rates.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Excel and Google Sheets Formulas for Loaded Employee Cost
                </h2>
                <p>
                    These formulas mirror the calculator logic so a finance team can audit a headcount plan without
                    rebuilding the model by hand. Replace the named references with your own cell addresses.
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
                    {costOfAnEmployeeFaqs.map((faq) => (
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
                    Related Payroll, HR, and Workforce Calculators
                </h2>
                <p>
                    Once the loaded cost per head is known, the next question is what that head produces. Use the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    to measure revenue per FTE against the burdened cost you just calculated. For premium hours, open the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay Calculator
                    </Link>
                    , which models 1.5x and 2.0x hours that raise the loaded cost of a shift. Paid leave is another
                    non-cash cost, so the{" "}
                    <Link href="/calculator/pto-accrual" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        employee PTO accrual rate calculator
                    </Link>{" "}
                    shows the balance and cash-out value of unused time. For output per hour rather than dollars per
                    hour, use the{" "}
                    <Link href="/calculator/labor" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Labor Productivity Calculator
                    </Link>
                    . Contractors pricing recurring facility contracts can plug this burdened wage straight into the{" "}
                    <Link href="/calculator/commercial-cleaning-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        janitorial labor bid calculator
                    </Link>
                    . To isolate burden rate and fully loaded hourly cost from overhead, open the{" "}
                    <Link href="/calculator/employee-burden-rate" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        employee burden rate calculator
                    </Link>
                    . For supplemental bonus withholding and tax-free IRS work-driving reimbursements, pair this budget
                    with the{" "}
                    <Link href="/calculator/bonus-tax" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        bonus tax calculator
                    </Link>{" "}
                    and{" "}
                    <Link href="/calculator/mileage-reimbursement" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        mileage reimbursement calculator
                    </Link>
                    . Hiring veterans or comparing a W-2 package against active-duty basic pay plus untaxed allowances? Open the{" "}
                    <Link href="/calculator/military-pay-2027" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        military pay chart 2027 with BAS and BAH
                    </Link>
                    . Together they turn a salary into a complete workforce economics model.
                </p>
            </div>
            <PayrollClusterLinks current="cost-of-an-employee" />
        </section>
    );
}
