/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 productivityLunchBreakFaqs 数组
 * [POS]: src/lib/schemas/faqs/productivityLunchBreak.ts 为 /calculator/productivity-with-lunch-break 提供结构化 FAQPage 问答
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";

export const productivityLunchBreakFaqs: FAQItem[] = [
    {
        question: "How does a productivity calculator with lunch break work?",
        answer: "A productivity calculator with lunch break subtracts your unpaid meal period (typically 30, 45, or 60 minutes) from your total clock-in-to-clock-out shift length to find net paid minutes, then divides your billable or productive minutes by that net paid denominator and multiplies by 100.",
    },
    {
        question: "Why must unpaid lunch breaks be deducted from productivity calculations?",
        answer: "Under US Department of Labor (DOL 29 CFR § 785.19) guidance, bona fide meal periods where an employee is completely relieved from duty are unpaid work-free intervals. Including an unpaid 30-minute lunch in the denominator artificially lowers your productivity percentage by 5 to 6 percentage points.",
    },
    {
        question: "How do I calculate my clock-out time with a 30-minute lunch break?",
        answer: "Divide your completed billable minutes by your target productivity percentage (e.g., 408 ÷ 0.85 = 480 net paid minutes), add your 30-minute unpaid lunch (510 gross minutes), and add 510 minutes to your clock-in time. Clocking in at 8:00 AM gives a 4:30 PM target clock-out.",
    },
    {
        question: "What if I take a 45-minute or 60-minute lunch break instead of 30 minutes?",
        answer: "Select 45 min or 60 min in the lunch break preset buttons inside the calculator. Longer unpaid meal breaks extend your gross clock-in-to-clock-out window by 15 or 30 minutes to preserve the same 8.00 net paid hours.",
    },
    {
        question: "What is the Excel formula for productivity with a lunch break?",
        answer: "If A2 is Clock-In, B2 is Clock-Out, C2 is unpaid lunch in minutes, and D2 is productive minutes, use =D2/(((B2-A2)*1440)-C2) and format the result cell as Percentage.",
    },
    {
        question: "Does a 12-hour shift with a 60-minute lunch change the target billable minutes?",
        answer: "Yes. A 12-hour shift with a 60-minute unpaid lunch leaves 660 net paid minutes, so an 85% target requires 561 productive minutes instead of the 408 minutes required on an 8-hour paid shift. Longer shifts also make the deduction proportionally smaller, because the same 30-minute lunch removes 6.25% of an 8-hour day but only 4.2% of a 12-hour day.",
    },
    {
        question: "Should paid rest breaks be deducted from the productivity denominator?",
        answer: "No. Short rest breaks of 5 to 20 minutes are compensable work time under DOL guidance and stay inside the denominator. Only bona fide meal periods of 30 minutes or more, where the employee is completely relieved of duty, are deducted. Deducting paid rest breaks understates productivity.",
    },
    {
        question: "How do I compare an 8-hour shift against a 10-hour shift on the same 85% target?",
        answer: "Convert both to net paid minutes first. An 8-hour paid shift is 480 net minutes and needs 408 productive minutes at 85%. A 10-hour shift with a 30-minute lunch is 570 net paid minutes and needs 484.5 productive minutes. Comparing gross clock spans without removing lunch is what makes the longer shift look artificially unproductive.",
    },
    {
        question: "What is a 30 minute lunch break calculator?",
        answer: "A 30 minute lunch break calculator subtracts a 30-minute unpaid meal period from the clock-in-to-clock-out span before computing productivity. On an 8:00 AM to 4:30 PM shift (510 minutes), deducting 30 minutes leaves 480 net paid minutes, so 408 billable minutes scores 408 ÷ 480 × 100 = 85.0% instead of 80.0%.",
    },
    {
        question: "How do you calculate productivity with lunch break?",
        answer: "Productivity with lunch break = (Billable or Productive Minutes ÷ (Clock-Out − Clock-In − Unpaid Lunch Minutes)) × 100. For a 450-minute workday with a 30-minute unpaid lunch and 306 billable minutes: 306 ÷ (450 − 30) × 100 = 72.9%.",
    },
    {
        question: "Is lunch deducted from productivity?",
        answer: "Yes, when the lunch break is an unpaid bona fide meal period of 30 minutes or more under DOL 29 CFR § 785.19. The unpaid lunch is removed from the denominator before productivity is calculated; paid rest breaks of 5 to 20 minutes stay in paid time and are not deducted.",
    },
];
