/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 paidSickLeaveFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * [POS]: src/lib/schemas/faqs/paidSickLeave.ts 为 /calculator/paid-sick-leave 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const paidSickLeaveFaqs: FAQItem[] = [
    {
        question: "How is paid sick leave accrued under most state laws?",
        answer:
            "The most common statutory formula is one hour of paid sick leave for every 30 hours worked (used by California, New York, New Jersey, Massachusetts, Colorado, Oregon, Arizona, Maryland, Connecticut, and Michigan under ESTA). Washington and Illinois use one hour per 40 hours worked. A full-time employee at 2,080 hours per year therefore accrues 69.33 hours in a 1-per-30 state and 52.00 hours in a 1-per-40 state — before any statutory cap is applied.",
    },
    {
        question: "What is the difference between an accrual cap and a usage cap?",
        answer:
            "An accrual cap limits how many hours can sit in the balance at one time; once the balance reaches the cap, the employee stops earning new hours until they use some. A usage cap limits how many hours can actually be taken in a single year. New York, for example, allows larger employers to cap accrual at 56 hours while smaller employers cap at 40 hours, and both still require the hours to be usable within the year.",
    },
    {
        question: "What does carryover versus frontloading mean for sick leave?",
        answer:
            "Carryover means unused hours roll into the next year, usually up to a statutory carryover cap such as 40 hours. Frontloading means the employer grants the full annual allotment on day one instead of accruing it, which is allowed in several states as long as the frontloaded amount is at least as generous as the accrual would have been. Frontloading removes the waiting-period problem but creates a cash-flow spike if several employees leave early in the year.",
    },
    {
        question: "Can an employer impose a waiting period before new hires use sick leave?",
        answer:
            "It depends on the state. New York and Colorado allow use as soon as hours accrue with no waiting period. California, Washington, Illinois, Massachusetts, Oregon, and Arizona allow a waiting period of up to 90 days; Maryland allows up to 106 days; and New Jersey, Connecticut, and Michigan allow up to 120 days. The calculator displays the statutory waiting period for each jurisdiction so an HR reviewer can verify onboarding eligibility.",
    },
    {
        question: "Do city ordinances change the state sick leave rules?",
        answer:
            "Yes, and they usually apply only to employees who physically work inside the city. New York City, Seattle, San Francisco, and Chicago each layer their own accrual, cap, and paid-time-off rules on top of the state baseline. An employee who works in San Francisco follows the city ordinance even if the employer is headquartered elsewhere, so a multi-state payroll has to map each worksite to the strictest applicable rule.",
    },
    {
        question: "Does employer size change the sick leave obligation?",
        answer:
            "In several states it does. New York distinguishes employers with 5 to 99 employees (40 hours) from those with 100 or more (56 hours); Arizona distinguishes under 15 employees (24 hours) from 15 or more (40 hours); Michigan ESTA distinguishes 10 or fewer (40 hours) from 11 or more (72 hours); and Maryland (15+), Massachusetts (11+), Oregon (10+, or 6+ in Portland), and Connecticut (11+ in 2026) set headcount thresholds for paid coverage. Always confirm how each statute counts employees.",
    },
    {
        question: "How many hours of sick leave do you accrue in a year?",
        answer:
            "A full-time employee working 2,080 hours a year accrues 69.33 hours in a state that grants 1 hour per 30 hours worked, and 52.00 hours in a state that grants 1 hour per 40 hours worked — before any statutory cap is applied. Part-time employees accrue proportionally: 1,040 hours worked in a 1-per-30 state produces 34.67 hours. Once the balance reaches the annual accrual cap, additional hours stop accruing until the employee uses some.",
    },
    {
        question: "Is paid sick leave the same as paid time off?",
        answer:
            "No. Statutory paid sick leave is a job-protected entitlement with a required accrual rate, accrual cap, usage cap, carryover rule, and new-hire waiting period set by state law, and it can generally be used only for qualifying health or safety reasons. Paid time off (PTO) is a broader employer-designed bank that may combine vacation, personal, and sick time under one balance with no statutory accrual formula. Where a state requires statutory sick leave, a combined PTO bank is only compliant if it is at least as generous as the statutory sick leave entitlement.",
    },
];
