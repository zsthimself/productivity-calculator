/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 employeeUtilizationFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/employeeUtilization.ts 为 /calculator/employee-utilization 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const employeeUtilizationFaqs: FAQItem[] = [
    {
        question: "How do you calculate employee utilization?",
        answer:
            "Billable utilization is billable hours divided by available hours, multiplied by 100. Annualize both sides first: available hours per person = weekly hours × (52 − paid leave and holiday weeks), and billable hours = weekly billable hours × the same worked weeks. A 10-person team working 40-hour weeks with 5 weeks off has 18,800 available hours a year; if each person bills 25 hours per week, the team bills 11,750 hours and utilization is 62.5%.",
    },
    {
        question: "What is a good utilization target for a team?",
        answer:
            "Most professional services teams plan between 75% and 85% billable utilization. Below 70% usually signals too much internal work, admin or bench time; above 85% is rarely sustainable because it crowds out training, sales and vacation. The calculator lets you set any target from 0% to 100% and compares your team against consulting, agency, SaaS, engineering and law firm benchmark bands.",
    },
    {
        question: "What is the difference between billable utilization and total productive utilization?",
        answer:
            "Billable utilization counts only hours a client can be invoiced for: billable hours ÷ available hours. Total productive utilization adds internal project hours — product work, onboarding, marketing, process improvement — before dividing by available hours, capped at 100%. A team at 65% billable and 20% internal shows 65% billable utilization and 85% total productive utilization, which tells you whether the gap is idle time or valuable non-billable work.",
    },
    {
        question: "How do paid time off and holidays change utilization?",
        answer:
            "Paid leave shrinks the denominator. If you divide billable hours by 52 weeks of capacity, every team looks underutilized because vacation and holidays are never billable. This calculator subtracts your PTO and holiday weeks from 52 first, so 5 weeks off leaves 47 worked weeks. Removing that distortion typically lifts measured utilization by 8 to 12 points and makes targets comparable across teams with different leave policies.",
    },
    {
        question: "How do I calculate the dollar opportunity cost of unused capacity?",
        answer:
            "Multiply unused hours by your average billable rate. Unused capacity hours = team available hours − team billable hours; the calculator reports both an annual and a monthly figure (annual ÷ 12). If a 10-person team leaves 7,050 hours on the table at $150 per hour, that is $1,057,500 a year in unrealized billable capacity — not lost profit, but the revenue ceiling the current schedule cannot reach.",
    },
    {
        question: "What is the hours gap to target utilization?",
        answer:
            "Target billable hours = team available hours × target utilization %. The hours gap is the positive difference between target billable hours and actual billable hours. At 62.5% utilization against an 80% target, the same 10-person team is 3,290 billable hours short each year, or about $493,500 at a $150 average rate. That gap is the concrete number to close through scheduling, scoping or pricing.",
    },
    {
        question: "Which industries run the highest billable utilization targets?",
        answer:
            "Law firms and consulting firms usually plan 75% to 85% billable utilization, engineering and SaaS professional services 65% to 80%, and marketing agencies 55% to 70% because internal creative, pitching and account work consumes a large share of the week. The benchmark table in the calculator marks whether your team sits below, within or above each band.",
    },
    {
        question: "Does utilization alone tell me whether a team is profitable?",
        answer:
            "No. Utilization measures capacity converted into billable hours, not whether those hours are billed at a profitable rate or collected. Pair this calculator with the Billable Hours Calculator for realization and effective hourly rate, and with the Employee Burden Rate Calculator to see what each available hour really costs. High utilization at an underpriced rate can still lose money.",
    },
];
