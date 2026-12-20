/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 biweeklyPayrollFaqs（8 条双周发薪、26 vs 27 期、预扣税与雇主成本问答，与页面可见 FAQ 1:1 一致）
 * [POS]: src/lib/schemas/faqs/biweeklyPayroll.ts 供 FAQPage JSON-LD 与 BiweeklyPayrollSeoContent 共用
 * [PROTOCOL]: 变更时更新此头部，并确保与页面可见 FAQ 保持 1:1 一致
 */

import { FAQItem } from "./types";

export const biweeklyPayrollFaqs: FAQItem[] = [
    {
        question: "How many biweekly pay periods are in a year — 26 or 27?",
        answer: "Standard years have 26 biweekly pay periods (52 weeks ÷ 2). Roughly every 11 years, calendar alignment creates a 27-pay-period year when the first payday falls on January 1 or January 2, slightly lowering each paycheck if an annual salary is split by 27.",
    },
    {
        question: "How do I calculate biweekly gross pay for a $78,000 salary?",
        answer: "Divide $78,000 by 26 pay periods to get $3,000.00 gross per biweekly paycheck. In a 27-pay-period year, splitting the same annual salary produces $2,888.89 per paycheck.",
    },
    {
        question: "How does pre-tax 401(k) differ from Section 125 health insurance on payroll taxes?",
        answer: "Traditional 401(k) deferrals reduce federal and state taxable wages, yet remain subject to Social Security and Medicare (FICA). Section 125 health insurance premiums reduce federal, state, and FICA taxable wages simultaneously.",
    },
    {
        question: "What is the 2026 Social Security wage base limit and Additional Medicare tax?",
        answer: "This calculator uses the 2026 Social Security wage base cap of $176,100 at 6.2%. Medicare is 1.45% on all wages, plus an employee-only 0.9% Additional Medicare surtax above $200,000 (Single/HOH) or $250,000 (Married Filing Jointly).",
    },
    {
        question: "How is employer true biweekly labor cost calculated?",
        answer: "Beyond gross wages, employers owe matching FICA of 7.65% (6.2% Social Security up to the annual wage base plus 1.45% Medicare) and federal unemployment tax (FUTA) of 0.6% on the first $7,000 in annual wages per employee.",
    },
    {
        question: "Does hourly mode follow the FLSA independent workweek overtime rule?",
        answer: "Yes. Week 1 and Week 2 hours are evaluated separately against the 40-hour federal threshold, so working 44 hours in Week 1 and 38 hours in Week 2 yields 78 regular hours and 4 overtime hours rather than averaging to 82 hours.",
    },
    {
        question: "What is the difference between this page and the Take Home Pay Calculator?",
        answer: "The Biweekly Payroll Calculator focuses on single biweekly paycheck math, 26 vs. 27 pay periods, hourly FLSA inputs, and employer FICA + FUTA cost. The Take Home Pay Calculator compares annual net salary across all 50 states plus DC.",
    },
    {
        question: "Are local city taxes, bonuses, or state unemployment (SUTA) included?",
        answer: "No. This estimator covers 2026 federal withholding, employee and employer FICA, FUTA, pre-tax 401(k) and health deductions, and a custom state income tax rate. Add local taxes, workers comp, and state SUTA inside your payroll provider.",
    },
];
