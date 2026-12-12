/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 timeCardWithLunchFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/timeCardWithLunch.ts 为 /calculator/time-card-with-lunch 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const timeCardWithLunchFaqs: FAQItem[] = [
    {
        question: "How does a time card calculator with lunch break deduction work?",
        answer:
            "A time card calculator with lunch break deduction converts each daily clock-in and clock-out pair into elapsed minutes, subtracts the unpaid meal period, and sums the net minutes across the week. The weekly total is split into regular and overtime hours, then multiplied by your hourly rate and overtime multiplier to produce gross pay.",
    },
    {
        question: "Should an unpaid lunch break be deducted from hours worked?",
        answer:
            "Yes. Under the federal Fair Labor Standards Act, bona fide meal periods of 30 minutes or more are unpaid and excluded from hours worked when the employee is completely relieved of duties. Short rest breaks of 5 to 20 minutes are paid and should not be deducted, which is why a time card calculator with lunch keeps a separate lunch field.",
    },
    {
        question: "How do I convert minutes to decimal hours for payroll?",
        answer:
            "Divide the minutes by 60. Fifteen minutes equals 0.25 hours, 30 minutes equals 0.50 hours, 45 minutes equals 0.75 hours, and 8 minutes equals 0.13 hours. Payroll systems store time as decimal hours rather than HH:MM, so converting before entry prevents rounding disputes.",
    },
    {
        question: "What is a standard 8:00 AM to 5:00 PM shift with a 30-minute lunch in decimal hours?",
        answer:
            "An 8:00 AM to 5:00 PM shift spans 9.00 gross hours. Subtracting a 30-minute unpaid lunch leaves 8.50 net paid hours. Across five identical days that equals 42.50 net hours: 40.00 regular hours plus 2.50 overtime hours.",
    },
    {
        question: "How is overtime calculated on a weekly time card?",
        answer:
            "The time card calculator with lunch compares total net weekly hours against your overtime threshold, which defaults to 40 hours per workweek under the FLSA. Hours at or below the threshold are paid at the base rate, and every hour above it is paid at the base rate times the overtime factor, usually 1.5.",
    },
    {
        question: "Does this timecard calculator handle overnight shifts?",
        answer:
            "Yes. When the clock-out time is earlier than the clock-in time, the calculator assumes the shift crosses midnight and adds 24 hours to the elapsed duration. A 10:00 PM to 6:00 AM punch is treated as an 8.00-hour shift before lunch deduction.",
    },
    {
        question: "What is the difference between this time card calculator and a clinical productivity calculator?",
        answer:
            "This page totals payable hours and gross wages for payroll and timekeeping. It does not measure billable output against paid shift time. For a clinical productivity percentage after lunch deduction, use the productivity calculator with lunch break instead.",
    },
];
