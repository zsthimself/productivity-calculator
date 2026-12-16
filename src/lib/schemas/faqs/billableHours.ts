/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 billableHoursFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/billableHours.ts 为 /calculator/billable-hours 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const billableHoursFaqs: FAQItem[] = [
    {
        question: "What is a good billable utilization rate?",
        answer:
            "Billable utilization is billable hours divided by total worked hours. Professional services firms commonly target 65% to 80% for consultants and 70% to 85% for attorneys, while agencies often run 55% to 70% once internal work is counted. Utilization above 85% is rarely sustainable because it leaves no time for training, business development or admin.",
    },
    {
        question: "What is the difference between utilization and realization?",
        answer:
            "Utilization measures how much of your total time is billable: billable hours ÷ total hours. Realization measures how much of the billable time actually turns into an invoice: invoiced hours ÷ billable hours. A firm can have 80% utilization and still collect only 70% realization if write-offs, fixed fees and unapproved overtime erode the billed hours. The calculator reports both rates side by side.",
    },
    {
        question: "How do you calculate effective hourly rate?",
        answer:
            "Effective hourly rate is the revenue you actually collect divided by the hours you spent. Divided by billable hours, it is hourly rate × realization rate — a $150 rate at 90% realization earns $135 per billable hour. Divided by total hours, it is weekly revenue ÷ total hours, which shows what every hour on the clock really earns after non-billable time.",
    },
    {
        question: "How does 6-minute billing rounding work?",
        answer:
            "Six-minute rounding is the 0.1-hour increment used by most law firms and consultants. Any time entry is rounded up to the next tenth of an hour: 1 minute becomes 0.1 hour, 7 minutes becomes 0.2 hours, and 1 hour 1 minute becomes 1.1 hours. The calculator applies ceiling rounding with a floating-point tolerance so exactly 1.1 hours stays 1.1 instead of drifting to 1.2.",
    },
    {
        question: "How does 15-minute billing rounding differ from 6-minute rounding?",
        answer:
            "Fifteen-minute rounding uses 0.25-hour increments: 1 to 15 minutes becomes 0.25 hours, 16 to 30 minutes becomes 0.5 hours, and so on. It is common for agencies, trades and field service work. Because the minimum slice is 15 minutes instead of 6, it produces a larger uplift on short entries — the increment comparison table shows the weekly and annual revenue difference between exact time, 6-minute and 15-minute rules.",
    },
    {
        question: "What realization rate should a law firm or agency expect?",
        answer:
            "Well-run law firms typically realize 85% to 95% of standard rates, while agencies often see 75% to 90% because fixed-fee projects and scope creep create write-downs. A realization rate below 80% is a signal to audit discounting, fixed-fee scoping and unapproved overtime before raising rates.",
    },
    {
        question: "How do you annualize billable hours revenue?",
        answer:
            "Multiply weekly invoiced revenue by the number of working weeks in the year. This calculator defaults to 46 weeks so vacation, holidays and sick days are not treated as billable capacity. If you bill all 52 weeks, change the weeks-per-year field and the annualized revenue, annual billable hours and rounding uplift all recalculate.",
    },
    {
        question: "Should I use 46 or 52 weeks for annual revenue projections?",
        answer:
            "Use 46 weeks for a realistic net capacity plan — that assumes roughly 4 weeks of vacation and 2 weeks of holidays and sick time — and 52 weeks only for a theoretical ceiling. The gap between the two is often 10% to 13% of annual revenue, which is exactly the difference between a plan that survives the year and one that misses.",
    },
];
