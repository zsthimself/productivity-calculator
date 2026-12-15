/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 paidSickLeaveFaqs 问答数组（6 条，与页面可见 FAQ 严格一致）
 * [POS]: src/lib/schemas/faqs/paidSickLeave.ts 为 /calculator/paid-sick-leave 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const paidSickLeaveFaqs: FAQItem[] = [
    {
        question: "How is paid sick leave accrued under most state laws?",
        answer:
            "The most common statutory formula is one hour of paid sick leave for every 30 hours worked. Washington and Illinois use one hour per 40 hours worked, and Michigan uses one hour per 35 hours worked. A full-time employee at 2,080 hours per year therefore accrues roughly 69 hours in a one-per-30 state, 52 hours in a one-per-40 state, and 59 hours in a one-per-35 state — before any annual accrual cap is applied.",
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
            "It depends on the state. California, Colorado, and Connecticut allow accrual from the first hour worked with no waiting period. Washington, Illinois, Massachusetts, Oregon, Arizona, and Michigan allow a waiting period of up to 90 days, and Maryland allows up to 106 days. The calculator prints the waiting period for the selected jurisdiction so an HR reviewer can check the onboarding policy against it.",
    },
    {
        question: "Do city ordinances change the state sick leave rules?",
        answer:
            "Yes, and they usually apply only to employees who physically work inside the city. New York City, Seattle, San Francisco, and Chicago each layer their own accrual, cap, and paid-time-off rules on top of the state baseline. An employee who works in San Francisco follows the city ordinance even if the employer is headquartered elsewhere, so a multi-state payroll has to map each worksite to the strictest applicable rule.",
    },
    {
        question: "Does employer size change the sick leave obligation?",
        answer:
            "In several states it does. New York differentiates employers with 5 to 99 employees from those with 100 or more, Maryland's law applies to employers with 15 or more employees, and Connecticut's threshold is 50 or more. Washington lets employers with fewer than 10 employees cap accrual at 24 hours instead of 40. Always confirm the headcount definition — it is usually based on employees employed in the state, not total global headcount.",
    },
];
