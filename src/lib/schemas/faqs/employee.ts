/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 employeeFaqs
 * [POS]: src/lib/schemas/faqs/employee.ts 员工绩效垂直行业 FAQPage 结构化问答
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";

export const employeeFaqs: FAQItem[] = [
    {
        question: "How is employee productivity calculated?",
        answer: "Employee productivity is calculated using Revenue Per Employee: Total Gross Revenue ÷ Total Full-Time Equivalents (FTEs). In high-performance software and financial firms, Profit Per Employee (Operating Income ÷ FTEs) is also tracked to measure operational leverage.",
    },
    {
        question: "What is a good revenue per employee benchmark?",
        answer: "For S&P 500 public companies, the average revenue per employee is approximately $320,000. Big tech companies frequently achieve $1,200,000 to $2,500,000 per employee. In professional services and agencies, $150,000 to $250,000 per FTE represents a healthy standard.",
    },
    {
        question: "What is the difference between employee productivity and labor productivity?",
        answer: "Labor productivity measures micro output per worked hour (such as units produced per man-hour in a factory or warehouse). Employee productivity evaluates macro economic leverage per full-time equivalent (FTE) headcount—covering annual revenue per employee, net profit per FTE, compensation ROI, and department quotas.",
    },
    {
        question: "How do part-time workers and contractors factor into FTE calculations?",
        answer: "Part-time workers and contractors are converted into Full-Time Equivalents (FTE) based on a standard 40-hour workweek. Two 20-hour part-time employees equal 1.0 FTE, so a company with 10 full-time staff and 4 half-time contractors has 12.0 total FTEs.",
    },
    {
        question: "What is a good employee ROI ratio?",
        answer: "A healthy employee ROI multiplier is between 3.0x and 5.0x, meaning each worker generates $3.00 to $5.00 in gross value or revenue per $1.00 of fully loaded compensation (base salary plus 25%–40% for payroll taxes, benefits, and software). Ratios below 2.0x leave thin margin for overhead.",
    },
    {
        question: "Why can high revenue per employee be misleading?",
        answer: "Revenue per employee can mask profitability if cost of goods sold (COGS) or third-party contractor expenses are high. Always analyze Profit Per Employee alongside Revenue Per Employee to evaluate true productivity.",
    },
];
