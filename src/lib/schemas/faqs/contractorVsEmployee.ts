/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 contractorVsEmployeeFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/contractorVsEmployee.ts 为 /calculator/contractor-vs-employee-cost 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const contractorVsEmployeeFaqs: FAQItem[] = [
    {
        question: "Is a 1099 contractor cheaper than a W-2 employee?",
        answer:
            "Only when the contractor's total annual cost is below the W-2 employee's fully loaded cost. A $100,000 W-2 salary typically costs the employer about $126,000 once FICA, FUTA, SUTA, health insurance, 401(k) match, paid time off and equipment are added. A 1099 contractor at $60 per hour for 2,080 hours costs $124,800, so the two are close — and the contractor carries their own self-employment tax and benefits.",
    },
    {
        question: "What is the true cost of a W-2 employee in 2026?",
        answer:
            "Start with base salary, then add employer FICA of 7.65% (6.2% Social Security capped at the $176,100 wage base plus 1.45% Medicare on all wages), FUTA at 0.6% of the first $7,000, state unemployment tax (SUTA), health insurance, 401(k) match, paid time off and equipment or software. For a $100,000 salary that bundle adds roughly 26% to the payroll, producing a true annual cost near $126,000.",
    },
    {
        question: "How much employer FICA do you pay in 2026?",
        answer:
            "Employers pay 7.65% of wages: 6.2% for Social Security up to the 2026 wage base of $176,100 and 1.45% for Medicare on every dollar. On a $100,000 salary that is $6,200 plus $1,450, or $7,650. Above $176,100 only the 1.45% Medicare portion continues, so employer FICA on a $300,000 salary is $10,918.20 plus $4,350, or $15,268.20.",
    },
    {
        question: "What is the breakeven 1099 hourly rate multiplier?",
        answer:
            "The breakeven multiplier is the W-2 fully loaded hourly cost divided by the W-2 base hourly rate. Most employers land between 1.25x and 1.40x once taxes, health insurance, 401(k) match, paid leave and equipment are included. A contractor billing below that multiplier costs less than the employee; billing above it costs more. The calculator prints the exact breakeven hourly rate and multiplier for your inputs.",
    },
    {
        question: "What is the difference between W-2 and 1099 taxes?",
        answer:
            "A W-2 employer withholds income tax and pays half of FICA (7.65%). A 1099 independent contractor is responsible for both halves of FICA through self-employment tax (15.3% on net earnings, with the Social Security portion also capped at $176,100) plus estimated quarterly income tax. That tax gap is one of the reasons contractors need a higher gross rate for the same take-home pay.",
    },
    {
        question: "Should a 1099 contractor charge 1.25x to 1.40x the employee hourly rate?",
        answer:
            "As a starting rule of thumb, yes. The 1.25x to 1.40x range covers the employer taxes, health insurance, 401(k) match and paid time off the contractor no longer receives. Contractors who also buy their own insurance, software, equipment and unpaid vacation often need the upper half of that range or more, so run your own numbers rather than copying a rule of thumb.",
    },
    {
        question: "Do PTO, health insurance and 401(k) count in the W-2 cost comparison?",
        answer:
            "Yes. The employer pays for health premiums, a 401(k) match and paid days off that a 1099 contractor never receives. The calculator prices paid leave as daily salary (annual salary ÷ 260 workdays) times PTO days and adds health insurance and retirement match as separate cost lines, then shows a productive-hours hourly cost so you can see the cost per hour actually worked.",
    },
    {
        question: "Is this contractor vs employee cost calculator tax advice?",
        answer:
            "No. It is a 2026 planning estimate built on standard federal rates and typical benefit costs, not tax or legal advice. Worker classification also depends on IRS and state control tests, not on cost. Confirm the current federal and state rules with the IRS, your state labor agency and a qualified CPA or attorney before changing a worker's classification.",
    },
];
