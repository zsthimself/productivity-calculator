/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 ptoAccrualFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/ptoAccrual.ts 为 /calculator/pto-accrual 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const ptoAccrualFaqs: FAQItem[] = [
    {
        question: "How does a PTO accrual calculator work?",
        answer:
            "A PTO accrual calculator divides your annual paid time off allowance by the number of pay periods in the year to find the hours earned per pay period. It then multiplies that rate by the number of completed pay periods, adds carryover hours, subtracts hours already used, and shows your current available balance.",
    },
    {
        question: "How much PTO do I accrue per biweekly pay period with 15 days a year?",
        answer:
            "Fifteen days at an 8-hour workday equals 120 hours per year. Dividing 120 hours by 26 biweekly pay periods gives 4.615 hours of PTO per paycheck, or about 0.577 days. After 10 completed pay periods you have earned 46.15 hours, roughly 5.77 days.",
    },
    {
        question: "What is the difference between a lump-sum and an accrual PTO policy?",
        answer:
            "A lump-sum policy grants the entire annual allowance on a single date, usually January 1 or the employment anniversary, while an accrual policy earns hours gradually each pay period or hour worked. Accrual policies protect employers from paying unearned leave when an employee resigns mid-year, and most states require payout of accrued but unused vacation at termination.",
    },
    {
        question: "How do I calculate PTO accrual per hour worked?",
        answer:
            "Divide the annual PTO hours by the annual hours worked. A common ratio is 1 hour of PTO per 30 hours worked. At 2,080 hours per year that ratio yields 69.33 hours, or 8.67 days of PTO annually. Hour-based accrual is common for part-time and variable-schedule employees.",
    },
    {
        question: "What is a PTO rollover cap?",
        answer:
            "A rollover cap limits how many unused hours can carry from one plan year into the next. If the cap is 40 hours and you finish the year with 62 hours unused, only 40 hours roll forward and 22 hours are forfeited. Caps must be disclosed in the written policy and are restricted in some states.",
    },
    {
        question: "How is unused PTO cash-out calculated?",
        answer:
            "Multiply unused PTO hours by your final regular hourly rate. A salaried employee is converted to an hourly rate by dividing annual salary by 2,080. An employee with 32 unused hours at $31.25 per hour receives a gross payout of $1,000.00, which is taxable wages in most jurisdictions.",
    },
    {
        question: "How many vacation days does the average US employee earn?",
        answer:
            "Bureau of Labor Statistics data shows that after one year of tenure, private industry workers typically receive around 10 to 11 paid vacation days per year. After five years the average rises to roughly 15 days, and after ten years to about 17 to 18 days. Actual allowances vary widely by employer, industry, and region.",
    },
];
