/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 overtimePayFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/overtimePay.ts 为 /calculator/overtime-pay 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const overtimePayFaqs: FAQItem[] = [
    {
        question: "How do I calculate time and a half?",
        answer:
            "Multiply the regular hourly rate by 1.5. A $24.00 hourly wage becomes a $36.00 time and a half rate. Each overtime hour is then paid at $36.00 instead of $24.00, so eight overtime hours add $288.00 to gross pay on top of the regular 40-hour paycheck. Any overtime pay calculator will apply the same multiplier.",
    },
    {
        question: "What is the difference between 1.5x overtime and 2x double time?",
        answer:
            "Time and a half pays 1.5 times the regular rate, while double time pays 2.0 times the regular rate. Federal FLSA law only requires 1.5x after 40 hours in a workweek, but some state laws and union contracts add double time, such as California double time after 12 hours in a single workday or on the seventh consecutive day.",
    },
    {
        question: "When does overtime start under the FLSA?",
        answer:
            "The Fair Labor Standards Act requires overtime pay for non-exempt employees after 40 hours of work in a single workweek. There is no federal daily overtime rule. However, states such as California, Alaska, and Colorado add daily overtime thresholds, commonly after 8 hours in one workday.",
    },
    {
        question: "How is overtime calculated for a salaried non-exempt employee?",
        answer:
            "Convert the weekly salary into an implied regular hourly rate by dividing the weekly salary by the regular workweek hours, usually 40. Then pay 1.5 times that implied rate for each overtime hour. A $1,000 weekly salary implies $25.00 per hour, so each overtime hour is worth $37.50.",
    },
    {
        question: "Are bonuses included in the overtime rate?",
        answer:
            "Yes, in many cases. Non-discretionary bonuses, commissions, and incentive pay must be allocated back to the workweeks in which they were earned and included in the regular rate before the 1.5x overtime multiplier is applied. Discretionary bonuses are generally excluded. Enter the adjusted rate into the overtime pay calculator to model it.",
    },
    {
        question: "What is an effective blended hourly rate?",
        answer:
            "The effective blended hourly rate is total gross pay divided by total hours worked. It shows what you actually earn per hour once overtime premiums are included. Working 48 hours at $24.00 per hour with 8 hours at time and a half yields $1,248.00, or a $26.00 blended rate.",
    },
    {
        question: "Does this overtime pay calculator handle taxes or deductions?",
        answer:
            "No. An overtime pay calculator computes gross pay only. Federal, state, and local income taxes, FICA, 401(k) contributions, health premiums, and garnishments are withheld afterward and vary by employee. Use the gross figure as the input to your payroll system.",
    },
];
