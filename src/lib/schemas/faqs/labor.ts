/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 laborFaqs
 * [POS]: src/lib/schemas/faqs/labor.ts 人工工时垂直行业 FAQPage 结构化问答
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";

export const laborFaqs: FAQItem[] = [
    {
        question: "How is labor productivity calculated?",
        answer: "Labor productivity is calculated by dividing total output by the labor hours invested: Labor Productivity = Total Output Units (or Revenue) ÷ Total Labor Hours Worked. For example, producing 500 units in 50 labor hours yields a productivity rate of 10 units per labor hour.",
    },
    {
        question: "What is a good labor productivity ratio?",
        answer: "For financial productivity (Revenue-to-Labor ratio), a healthy target is 2.5x to 4.0x: generating at least $2.50 to $4.00 of gross revenue for every $1.00 spent on labor payroll. In professional services and consulting, a billable workforce utilization rate between 75% and 85% is considered top-tier.",
    },
    {
        question: "What is the difference between direct and indirect labor?",
        answer: "Direct labor refers to workers and hours directly involved in producing goods or delivering billable client services (e.g., assembly technicians, developers, treating clinicians). Indirect labor refers to support and administrative functions (e.g., HR, accounting, facility maintenance) that support operations but do not directly generate units of output.",
    },
    {
        question: "How do you calculate labor cost per unit?",
        answer: "Labor cost per unit is calculated by dividing total labor payroll costs by the number of units produced: Labor Cost Per Unit = Total Labor Cost ($) ÷ Total Units Produced. Alternatively, divide the hourly wage by your hourly productivity rate.",
    },
    {
        question: "What causes low labor productivity in an organization?",
        answer: "The primary causes of low labor productivity include excessive administrative meetings, inadequate tooling or legacy software, poor onboarding processes, unaddressed process bottlenecks, lack of standardized work procedures, and employee burnout or misalignment with organizational goals.",
    },
    {
        question: "How does workforce labor utilization impact profitability?",
        answer: "Higher direct utilization directly converts fixed payroll expenses into recognized output per hour. For example, increasing a 10-person crew's billable utilization from 70% to 80% unlocks 40 additional direct labor hours per week—lowering labor cost per unit without adding headcount.",
    },
    {
        question: "How do you calculate labor utilization?",
        answer: "Labor utilization is calculated as Labor Utilization (%) = (Direct Productive Labor Hours ÷ Total Paid Available Hours) × 100. Direct productive hours are the hours spent on billable client work, fabrication, or value-adding tasks; total paid available hours are the scheduled paid hours before any non-productive deductions. Most professional services and manufacturing organizations benchmark a healthy utilization rate between 75% and 85%. The remaining 15% to 25% absorbs non-productive losses such as internal meetings, administrative compliance, paid breaks, travel, tool calibration, training, and equipment downtime.",
    },
    {
        question: "How do you find average labor productivity?",
        answer: "Average labor productivity is found by dividing total output by the total labor input used across the whole period: Average Labor Productivity = Total Output Produced ÷ Total Labor Hours (or Total Workers). For example, if a plant produces 9,600 units in a month using 800 total labor hours, average labor productivity is 9,600 ÷ 800 = 12.0 units per labor hour. Average labor productivity is a period-wide ratio for the entire workforce, whereas marginal labor productivity measures only the additional output created by adding one more labor hour or one more worker—marginal figures are usually lower because of diminishing returns and fixed capital constraints.",
    },
];
