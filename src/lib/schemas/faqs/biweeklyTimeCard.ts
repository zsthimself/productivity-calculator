/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 biweeklyTimeCardFaqs（8 条双周考勤与 FLSA 加班问答，与页面可见 FAQ 1:1 一致）
 * [POS]: src/lib/schemas/faqs/biweeklyTimeCard.ts 供 FAQPage JSON-LD 与 BiweeklyTimeCardSeoContent 共用
 * [PROTOCOL]: 变更时更新此头部，并确保与页面可见 FAQ 保持 1:1 一致
 */

import { FAQItem } from "./types";

export const biweeklyTimeCardFaqs: FAQItem[] = [
    {
        question: "Can an employer average 80 hours over a two-week biweekly pay period to avoid overtime?",
        answer: "No. Under the federal Fair Labor Standards Act (FLSA), each 7-day workweek stands alone. Working 45 hours in Week 1 and 35 hours in Week 2 totals 80 hours, yet a non-exempt employee must still receive 75 regular hours and 5 overtime hours at 1.5x pay.",
    },
    {
        question: "How is a biweekly timesheet calculator different from a weekly time card?",
        answer: "A biweekly timesheet calculator captures 14 consecutive days split into Week 1 (Mon–Sun) and Week 2 (Mon–Sun), computes regular, overtime, and optional double-time hours separately for each week, and then sums both weeks into one gross paycheck total ready for biweekly payroll.",
    },
    {
        question: "How are unpaid lunch breaks deducted on a daily time card?",
        answer: "Enter unpaid meal minutes (such as 30 or 60 minutes) on each row. The calculator subtracts that break from gross shift minutes and clamps negative or oversized breaks so daily net hours can never drop below zero.",
    },
    {
        question: "Does this biweekly time card handle overnight shifts crossing midnight?",
        answer: "Yes. In Clock In / Out mode, any clock-out time earlier than the clock-in time is treated as an overnight shift crossing midnight, adding 24 hours before subtracting the start time and unpaid lunch break.",
    },
    {
        question: "When should I enable the optional double-time threshold?",
        answer: "Use double-time when your company policy, union contract, or state law pays 2.0x above a higher weekly threshold (such as 60 hours in a workweek). Hours between the overtime and double-time thresholds remain at the 1.5x rate.",
    },
    {
        question: "How do I convert HH:MM shift totals into decimal hours for payroll?",
        answer: "Divide minutes by 60. For example, 8 hours 30 minutes becomes 8.50 decimal hours, and 7 hours 45 minutes becomes 7.75 decimal hours. This tool displays both HH:MM and decimal totals automatically and exports both columns to CSV.",
    },
    {
        question: "Does the CSV export preserve commas or quotes in timesheet labels?",
        answer: "Yes. The exported biweekly-time-card-flsa.csv follows RFC 4180 escaping so commas, quotation marks, and line breaks open cleanly in Excel, Google Sheets, and payroll import templates.",
    },
    {
        question: "Should I check net take-home pay separately after calculating biweekly gross pay?",
        answer: "Yes. This time card calculates gross earnings before taxes and deductions. To estimate federal withholding, FICA, state taxes, 401(k) deferrals, and employer payroll cost on that biweekly paycheck, continue to the Biweekly Payroll Calculator.",
    },
];
