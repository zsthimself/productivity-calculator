/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 exemptStatusFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/exemptStatus.ts 为 /calculator/exempt-vs-non-exempt 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const exemptStatusFaqs: FAQItem[] = [
    {
        question: "What makes an employee exempt or non-exempt under the FLSA?",
        answer:
            "The Fair Labor Standards Act uses a three-part screen. The employee must be paid on a salary basis, the salary must clear the salary level threshold, and the job must satisfy the duties test for one of the white-collar exemptions (executive, administrative, learned professional, creative professional, computer employee, or outside sales). Fail any one of the three and the employee is non-exempt, which means overtime pay at 1.5 times the regular rate is owed for hours over 40 in a workweek. This calculator walks through all three tests in order and shows which one blocks the exemption.",
    },
    {
        question: "What is the federal FLSA salary threshold for 2026?",
        answer:
            "The federal salary level floor used in this screening is $684 per week, which is about $35,568 per year. There is also a highly compensated employee (HCE) track at $107,432 per year for employees who meet a reduced duties test. The 2026–2027 baseline is flagged on this page because federal thresholds are set by regulation and can be revised; confirm the current figure with the U.S. Department of Labor before you rely on it for a payroll decision.",
    },
    {
        question: "Can a salaried employee still be non-exempt?",
        answer:
            "Yes. Being paid a salary does not by itself make someone exempt. A salaried employee whose weekly salary is below the threshold, or whose job does not meet the duties test, is still non-exempt and still owed overtime. This is the most common and most expensive misclassification: the employer assumes salary means exempt, stops tracking hours, and later owes unpaid overtime, back pay, liquidated damages and attorney fees. Enter the salary and the duties above to see which test the role fails.",
    },
    {
        question: "Does a high salary alone make an employee exempt?",
        answer:
            "No. The salary level test is necessary but not sufficient. An employee earning $150,000 a year who does routine production work that fails the duties test is non-exempt, and the calculator returns Likely Non-Exempt in that case. Only the highly compensated employee track relaxes the duties test, and even then the employee must still customarily and regularly perform at least one exempt duty. High pay without exempt duties is exactly the fact pattern that produces wage-and-hour claims.",
    },
    {
        question: "Which states set a higher salary threshold than the federal floor?",
        answer:
            "California, New York, Washington, Colorado, Alaska and Maine all set salary thresholds above the federal $684 per week, and several are indexed so they change every year. Washington is the highest of the group, followed by California and New York. Where a state threshold is higher, the employee must clear both the federal floor and the state threshold to be exempt under state law, so this calculator compares your weekly salary against both and returns Borderline when the federal floor is met but the state threshold is not.",
    },
    {
        question: "Are hourly employees always non-exempt?",
        answer:
            "For practical screening purposes, yes. Hourly pay fails the salary basis test, so the employee is overtime eligible no matter how senior the role or how high the hourly rate. The same is true for fee-basis pay in most cases. Very few exemptions apply to hourly workers, and the narrow ones (such as certain outside sales or computer employee arrangements) still require careful legal review. The calculator stops at the first test and returns Likely Non-Exempt for any hourly or fee-basis input.",
    },
    {
        question: "What does misclassification cost if an employee is wrongly treated as exempt?",
        answer:
            "The exposure is the unpaid overtime premium plus penalties. A salaried non-exempt employee's regular rate is the weekly salary divided by the hours actually worked, and the employer owes an extra half-time premium for every hour over 40 in a workweek. At 50 hours a week on a $1,000 weekly salary that is about $100 a week, roughly $5,200 a year, before liquidated damages, interest and attorney fees. The calculator estimates that weekly and annual exposure so you can see the size of the risk before an audit or a claim arrives.",
    },
    {
        question: "Is this exempt vs non-exempt calculator legal advice?",
        answer:
            "No. It is an informational screening aid built on a 2026–2027 FLSA and state threshold baseline. Real exemption analysis turns on the specific duties actually performed, the state where the employee works, salary-basis deductions that are permitted, and collective bargaining or industry rules. Federal and state thresholds change, and the numbers here can go out of date. Use the result to frame the conversation, then have an employment attorney or a qualified HR compliance professional confirm the classification before you change payroll.",
    },
];
