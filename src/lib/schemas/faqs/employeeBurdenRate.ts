/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 employeeBurdenRateFaqs 问答数组（10 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/employeeBurdenRate.ts 为 /calculator/employee-burden-rate 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const employeeBurdenRateFaqs: FAQItem[] = [
    {
        question: "What is an employee burden rate?",
        answer:
            "An employee burden rate is the total indirect cost of employing someone — payroll taxes, workers comp, health insurance, benefits, paid leave and training — expressed as a percent of their direct wages. If a $100,000 salary carries $32,000 of indirect costs, the burden rate is 32% and the fully loaded multiplier is 1.32x.",
    },
    {
        question: "How do you calculate burden rate and the fully loaded multiplier?",
        answer:
            "Add every indirect cost line to get total burden, divide it by direct annual wages and multiply by 100 for the burden rate. Add direct wages back to total burden and divide by direct wages for the multiplier. With $100,000 in wages and $26,619 in indirect costs, the burden rate is 26.62% and the multiplier is 1.266x — the multiplier always includes the 1.0 base wage, which is why it is never just the burden rate divided by 100.",
    },
    {
        question: "What is a typical burden rate by industry?",
        answer:
            "Typical ranges are roughly 18% to 30% in technology and retail, 25% to 40% in professional services, 28% to 42% in healthcare, 30% to 45% in manufacturing, and 35% to 50% in construction where workers comp is the largest single burden. The benchmark table on this page shows each range and flags whether your burden rate sits below, within or above the band.",
    },
    {
        question: "What is included in fully loaded labor cost?",
        answer:
            "Fully loaded labor cost includes direct wages plus employer payroll taxes (FICA at 7.65% and unemployment taxes), workers comp insurance, health insurance, retirement or 401(k) match, other benefits such as dental and life insurance, paid leave (PTO and holidays), and training or tools. Some teams also add facility and software allocations as overhead on top of burden.",
    },
    {
        question: "How do you calculate fully loaded hourly cost?",
        answer:
            "Divide fully loaded annual cost by annual hours. A $126,619 fully loaded employee working 40 hours a week for 52 weeks costs $60.87 per hour, versus $48.08 for the base wage alone. The $12.79 difference is the burden per hour — the number to use when pricing a contract, a bid or a billable rate.",
    },
    {
        question: "Should paid time off and benefits be included in burden rate?",
        answer:
            "Yes, for a fully loaded cost model. Paid leave is a real cost: the employer pays for days the employee is not producing, and the burden rate reflects that. Health insurance, 401(k) match and other benefits are cash outlays on top of wages. Some analysts separate paid leave into a 'productive hours' view instead, which is why the calculator also shows the fully loaded hourly cost on annual hours.",
    },
    {
        question: "What is the difference between burden rate and overhead rate?",
        answer:
            "Burden rate covers costs tied directly to employing a person: payroll taxes, insurance, benefits, paid leave and training. Overhead rate covers business costs shared across the company, such as rent, utilities, software licenses, management salaries and marketing. Fully loaded labor cost typically includes burden, while a fully burdened billing rate adds overhead and profit on top.",
    },
    {
        question: "Why is the fully loaded multiplier above 1.0x?",
        answer:
            "Because the multiplier compares total employer cost to direct wages. Direct wages are 1.0x by definition, and every indirect cost adds to the numerator, so the multiplier is always greater than 1.0x whenever there is any burden at all. A 32% burden rate produces a 1.32x multiplier; a 26.62% burden rate produces 1.266x.",
    },
    {
        question: "What is a typical payroll burden rate in the US?",
        answer:
            "Most US employers land in a 22% to 35% payroll burden range on top of direct wages: roughly 22% to 28% for office and professional roles, 28% to 35% for healthcare and manufacturing, and 35% to 50% for construction where workers comp is the largest line. A $25/hr employee at a 28% burden rate costs $32.00 per hour fully burdened.",
    },
    {
        question: "Labor burden vs payroll tax: what is the difference?",
        answer:
            "Payroll tax is only the statutory slice — employer FICA at 7.65% plus FUTA and SUTA. Labor burden is the full indirect cost of employment: payroll taxes, workers comp, health insurance, 401(k) match, paid leave and training. That is why a 7.65% FICA rate sits far below a typical 22% to 35% total burden rate.",
    },
];
