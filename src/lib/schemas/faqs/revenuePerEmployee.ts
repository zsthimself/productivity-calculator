/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 revenuePerEmployeeFaqs（8 条，与页面可见 FAQ 严格 1:1 对齐）
 * [POS]: src/lib/schemas/faqs/revenuePerEmployee.ts 为 /calculator/revenue-per-employee 提供 FAQPage 结构化问答
 * [PROTOCOL]: 变更时更新此头部，并保持与 RevenuePerEmployeeSeoContent 可见 FAQ 同步
 */

import { FAQItem } from "./types";

export const revenuePerEmployeeFaqs: FAQItem[] = [
    {
        question: "What is the revenue per employee formula?",
        answer: "Revenue per employee equals total annual revenue divided by full-time equivalent (FTE) headcount: Revenue per Employee = Total Annual Revenue ÷ Total FTE. Use trailing twelve-month revenue and average FTE over the same period for an apples-to-apples ratio.",
    },
    {
        question: "How do I convert part-time staff into FTE?",
        answer: "Multiply the number of part-time workers by their average weekly hours, then divide by your standard full-time workweek (usually 40 hours). For example, four part-time staff working 20 hours per week equal (4 × 20) ÷ 40 = 2.0 FTE.",
    },
    {
        question: "What is a good revenue per employee benchmark?",
        answer: "Benchmarks vary by business model. SaaS firms typically target $250,000 to $750,000 per FTE, technology hardware runs $320,000 to $1,200,000, manufacturing averages $220,000 to $480,000, retail lands around $180,000 to $400,000, and professional services average $150,000 to $320,000.",
    },
    {
        question: "What is profit per employee and why pair it with revenue?",
        answer: "Profit per employee divides operating profit by total FTE headcount. Pairing both metrics reveals whether high revenue per employee actually translates into bottom-line leverage rather than low-margin pass-through sales.",
    },
    {
        question: "Can profit per employee be negative?",
        answer: "Yes. If operating profit is negative during a growth investment phase or downturn, profit per employee displays as a negative dollar amount, indicating the net operating loss per FTE.",
    },
    {
        question: "Should contractors be included in FTE headcount?",
        answer: "Include ongoing contractors who perform core delivery work so outsourcing does not artificially inflate revenue per employee. Exclude one-off vendors such as auditors or legal counsel billed sporadically.",
    },
    {
        question: "How often should companies track revenue per employee?",
        answer: "Most leadership teams review revenue and profit per FTE quarterly alongside hiring plans and operating margin. Fast-growing SaaS and services teams also monitor monthly annualized run-rate revenue per FTE.",
    },
    {
        question: "Why do retail companies show higher sales per FTE than services firms?",
        answer: "Retailers sell physical inventory whose wholesale value passes through top-line revenue, pushing sales per FTE higher while operating margins stay thin. Services firms carry lower pass-through spend, so revenue per FTE is lower but profit per FTE can still exceed retail.",
    },
];
