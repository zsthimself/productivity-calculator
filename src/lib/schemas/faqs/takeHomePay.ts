/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 takeHomePayFaqs 问答数组（8 条，与页面可见 FAQ 严格一致；BL-155 精简答复控词数）
 * @POS: src/lib/schemas/faqs/takeHomePay.ts 为 /calculator/take-home-pay 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const takeHomePayFaqs: FAQItem[] = [
    {
        question: "How much take home pay is left on a $100,000 salary?",
        answer:
            "A single filer with no pre-tax deductions in Texas keeps about $79,180 of a $100,000 salary — $6,598 a month or $3,045 biweekly — after $13,170 federal income tax and $7,650 FICA.",
    },
    {
        question: "What is the difference between gross pay and net pay?",
        answer:
            "Gross pay is wages before deductions. Net pay, or take home pay, is what reaches your bank account after federal income tax, FICA, state income tax and pre-tax deductions such as a 401(k) or HSA.",
    },
    {
        question: "How much does a 401(k) or HSA contribution change take home pay?",
        answer:
            "A traditional 401(k) deferral lowers federal and state taxable income but not FICA wages; a payroll HSA contribution lowers both. Total deductions are capped at gross pay.",
    },
    {
        question: "Why does Social Security tax stop at $176,100 of wages?",
        answer:
            "Social Security is 6.2% up to the $176,100 wage base; above it only 1.45% Medicare continues, plus a 0.9% surtax over $200,000 single or $250,000 joint.",
    },
    {
        question: "Which states have no state income tax on wages?",
        answer:
            "Nine states: Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington and Wyoming. New Hampshire taxes interest, not wages.",
    },
    {
        question: "Why does the state you live in change take home pay so much?",
        answer:
            "State income tax stacks on federal tax and FICA. Flat states such as Colorado (4.4%) or Illinois (4.95%) take a fixed slice; California and New York apply top marginal rates above 10%.",
    },
    {
        question: "How do you calculate biweekly pay from an annual salary?",
        answer:
            "Divide the annual figure by 26, not 24, because each paycheck covers 14 days; monthly pay is annual ÷ 12 and weekly is annual ÷ 52.",
    },
    {
        question: "Is this take home pay calculator accurate for 2026 taxes?",
        answer:
            "It is a planning estimate on a 2026 tax year baseline, not tax advice: simplified federal brackets, the 2026 FICA wage base and published state rates. Real withholding follows IRS Publication 15-T.",
    },
];
