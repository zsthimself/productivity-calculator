/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 workEfficiencyFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/workEfficiency.ts 为 /calculator/work-efficiency 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const workEfficiencyFaqs: FAQItem[] = [
    {
        question: "How do you calculate work efficiency from standard and actual hours?",
        answer:
            "Gross efficiency = standard hours allowed ÷ actual hours worked × 100. If a job is allowed 8 standard hours and the technician logs 10 actual hours, gross efficiency is 80%. The calculator shows the same math per batch, plus the hours variance (standard minus actual) so you can see whether the job ran ahead of or behind the allowance.",
    },
    {
        question: "What is net first-pass efficiency?",
        answer:
            "Net first-pass efficiency discounts gross efficiency by the share of actual hours that produced first-pass work. First-pass hours = actual hours − rework hours − downtime hours; net first-pass efficiency = gross efficiency × (first-pass hours ÷ actual hours). A job at 80% gross efficiency with 1.5 rework hours and 1.0 downtime hour in a 10-hour shift keeps 7.5 first-pass hours, so net first-pass efficiency is 60%.",
    },
    {
        question: "Are rework and downtime hours counted inside actual hours?",
        answer:
            "Yes. Rework and downtime are treated as subsets of the actual hours worked, which is how a time clock records them. The calculator clamps rework to the actual hours and clamps downtime to the remaining actual hours after rework, so first-pass hours can never go negative even if someone enters an impossible number.",
    },
    {
        question: "How do I turn wasted hours into a labor cost?",
        answer:
            "Multiply wasted hours (rework + downtime) by your loaded hourly labor cost. A batch that wastes 2.5 hours at $35 per hour burns $87.50 of hidden labor. Enter how many batches you run per month and the calculator annualizes the waste into monthly and yearly figures, alongside a separate rework-only cost so you can prioritize first-pass quality.",
    },
    {
        question: "What is a good gross efficiency score?",
        answer:
            "In standard-time work, 100% means the job finished exactly at the standard allowance. The calculator labels 100% or higher as at or above standard, 85% to 99% as near standard, and anything below 85% as below standard. Sustained scores above 110% usually mean the standard itself is loose and should be re-timed rather than celebrated.",
    },
    {
        question: "What is the difference between work efficiency and labor productivity?",
        answer:
            "Efficiency compares hours used against hours allowed for the same output — it is a time ratio. Labor productivity compares output against labor input — it is an output ratio. A crew can be 100% efficient against a standard and still have low productivity if the standard itself is slow. Use this calculator for standard-vs-actual time and the Labor Productivity Calculator for output per labor hour.",
    },
    {
        question: "How does effective cost per standard hour work?",
        answer:
            "Divide the labor cost of the batch (actual hours × hourly labor cost) by the standard hours allowed. If a 10-hour job at $35 per hour earns 8 standard hours, the effective cost is $350 ÷ 8 = $43.75 per standard hour — 25% above the posted labor rate. That gap is exactly what erodes job margins when quoting from the standard allowance.",
    },
    {
        question: "Can I compare efficiency across several jobs or batches?",
        answer:
            "Yes. Add each job to the batch table with its own standard hours, actual hours, rework and downtime. The calculator reports gross efficiency, net first-pass efficiency, wasted hours and hidden labor cost per row, and the CSV export includes every batch so you can sort by worst offender in a spreadsheet.",
    },
];
