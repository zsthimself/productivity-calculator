/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 holidayPayFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/holidayPay.ts 为 /calculator/holiday-pay 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const holidayPayFaqs: FAQItem[] = [
    {
        question: "What is holiday pay?",
        answer:
            "Holiday pay is compensation tied to a recognized holiday. It has two forms: pay for hours actually worked on the holiday, usually at a premium such as 1.5x or 2.0x, and paid time off for an unworked holiday, usually at the straight-time base rate. The Fair Labor Standards Act does not require either form, so the actual rule comes from an employer policy, a collective bargaining agreement, or a state or local law.",
    },
    {
        question: "Is holiday pay required by law?",
        answer:
            "No federal law requires private employers to pay a premium for work on a holiday or to give a paid day off. The FLSA only requires that hours actually worked be paid at least the minimum wage and that non-exempt employees receive 1.5x overtime after 40 hours in a workweek. States such as Massachusetts and Rhode Island have limited holiday or premium rules for certain retailers, and many union contracts add their own multipliers.",
    },
    {
        question: "Do unworked paid holiday hours count toward the 40-hour overtime threshold?",
        answer:
            "No. Unworked paid holiday hours are not hours worked, so they do not count toward the 40-hour overtime threshold under the FLSA. An employee who works 32 hours and receives 8 hours of paid holiday time is paid 40 hours at straight time and has no overtime. Overtime is triggered only by hours actually worked beyond 40 in a single workweek.",
    },
    {
        question: "How do you calculate time and a half for worked holidays?",
        answer:
            "Multiply the base hourly rate by the holiday multiplier and then by the number of hours worked on the holiday. At $24.00 per hour with a 1.5x multiplier, the holiday rate is $36.00 and eight worked holiday hours earn $288.00. If the same day also carries 8 unworked paid holiday hours at 1.0x, the day total is $480.00.",
    },
    {
        question: "What are the 11 federal holidays?",
        answer:
            "The 11 federal holidays are New Year Day, Martin Luther King Jr. Day, Presidents Day, Memorial Day, Juneteenth, Independence Day, Labor Day, Columbus Day, Veterans Day, Thanksgiving Day, and Christmas Day. Federal employees receive paid time off on these dates, and most banks, government offices, and many private employers follow the same calendar, often adding the Friday after Thanksgiving or Christmas Eve as a company holiday.",
    },
    {
        question: "What is the value of a paid holiday day off?",
        answer:
            "Multiply the daily hours by the base hourly rate. For an hourly employee at $24.00 working 8 hours, one paid holiday is worth $192.00. For a salaried employee, divide the annual salary by 2,080 hours and multiply by the daily hours. Eleven paid holidays at $192.00 each are worth $2,112.00 per year, which is roughly 1.6% of a $65,000 salary.",
    },
    {
        question: "Is holiday pay the same as overtime pay?",
        answer:
            "No. Overtime pay is a statutory 1.5x premium required after 40 hours of work in a workweek. Holiday pay is a contractual or policy premium tied to a specific calendar day, and it can apply even when the employee works fewer than 40 hours that week. A worked holiday premium is still part of the regular rate, so it must be included when overtime is calculated for that workweek.",
    },
];
