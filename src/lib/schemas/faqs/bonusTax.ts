/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 bonusTaxFaqs（7 条美国奖金税 IRS Pub. 15 问答，与页面可见 FAQ 1:1 逐字同步）
 * [POS]: src/lib/schemas/faqs/bonusTax.ts 供 FAQPage JSON-LD 与 BonusTaxSeoContent 共用
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/components/BonusTaxSeoContent.tsx 保持 1:1 逐字一致
 */

import { FAQItem } from "./types";

export const bonusTaxFaqs: FAQItem[] = [
    {
        question: "Why is my bonus taxed at 22% federal withholding?",
        answer: "Under IRS Publication 15 (Section 7), bonuses are classified as supplemental wages. When an employer pays a bonus separately or identifies it separately from regular wages, payroll can withhold a flat 22% federal income tax rate on cumulative supplemental wages up to $1 million in the calendar year.",
    },
    {
        question: "What happens if my annual bonuses exceed $1 million?",
        answer: "IRS Publication 15 requires mandatory 37% federal income tax withholding on any supplemental wages exceeding $1 million paid to an employee during the same calendar year, regardless of Form W-4 elections. Only the portion above $1 million is withheld at 37%; the first $1 million uses the 22% percentage method or aggregate method.",
    },
    {
        question: "What is the difference between the percentage method and the aggregate method?",
        answer: "The percentage method withholds a flat 22% (and 37% over $1 million) on the bonus alone. The aggregate method adds your bonus to your regular paycheck for that pay period, computes withholding on the combined amount as if you earned that much every period, and subtracts the tax already withheld on regular wages—often causing higher upfront withholding on large checks.",
    },
    {
        question: "Are bonuses taxed at a higher rate than regular salary on my tax return?",
        answer: "No. Bonus withholding often looks higher on the paycheck, but bonuses are taxed as ordinary W-2 income at your marginal federal and state tax brackets when you file Form 1040. If your employer over-withheld using the 22% flat or aggregate method, you receive the difference as a tax refund or lower balance due.",
    },
    {
        question: "Are Social Security and Medicare (FICA) taxes withheld from a bonus?",
        answer: "Yes. Bonuses are subject to 6.2% Social Security tax until your cumulative year-to-date wages reach the 2026 Social Security wage base of $184,500 ($176,100 in 2025), plus 1.45% Medicare tax on all bonus dollars. Once YTD wages cross $200,000, employers must also withhold the 0.9% Additional Medicare Tax (reconciled on Form 8959 based on filing status: $200,000 Single, $250,000 Married Filing Jointly, or $125,000 Married Filing Separately).",
    },
    {
        question: "Does contributing my bonus to a traditional 401(k) reduce bonus taxes?",
        answer: "Yes for federal and most state income taxes, but no for FICA payroll taxes. A traditional pre-tax 401(k) deferral lowers the federal and state taxable portion of your bonus immediately (subject to annual IRS contribution limits), while Social Security and Medicare taxes still apply to the full gross bonus before 401(k) deductions.",
    },
    {
        question: "How do state taxes apply to bonuses?",
        answer: "State rules vary: nine states levy no wage income tax (0%), while others either publish their own flat supplemental withholding rate (such as California or New York) or withhold using regular payroll brackets. Enter your state's supplemental or marginal rate in the calculator to estimate net take-home pay.",
    },
];
