/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 noTaxOnOvertimeFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/noTaxOnOvertime.ts 为 /calculator/no-tax-on-overtime 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const noTaxOnOvertimeFaqs: FAQItem[] = [
    {
        question: "What is the no tax on overtime deduction?",
        answer:
            "The no tax on overtime deduction is a federal above-the-line deduction created by the One Big Beautiful Bill Act and reported on IRS Schedule 1-A. For tax years 2025 through 2028, a non-exempt employee may deduct the FLSA-required overtime premium portion of overtime pay, up to an annual cap of $12,500 for Single and Head of Household filers or $25,000 for Married Filing Jointly. Married Filing Separately returns are ineligible.",
    },
    {
        question: "Does the whole 1.5x overtime payment qualify for the deduction?",
        answer:
            "No. Only the premium portion that the Fair Labor Standards Act requires qualifies — the extra 0.5x half-time amount. At a $28.00 base rate and 8 overtime hours, gross overtime at 1.5x is $336.00, but the qualifying amount is 8 x $28.00 x 0.5 = $112.00. The straight-time 1.0x base is ordinary wages and is taxed normally.",
    },
    {
        question: "What if my employer pays double time (2.0x) for overtime?",
        answer:
            "The qualifying deduction is still limited to the FLSA-required 0.5x half-time premium. Voluntary double time above 1.5x does not increase the deductible amount. At $28.00 per hour, 8 hours of double time pays $448.00 gross, but only $112.00 counts toward the Schedule 1-A deduction.",
    },
    {
        question: "How does the MAGI phaseout work?",
        answer:
            "The deduction phases out above a modified adjusted gross income threshold of $150,000 for Single and Head of Household filers, or $300,000 for Married Filing Jointly. For each full $1,000 of MAGI above the threshold, the base cap is reduced by $100, and the reduction can drive the cap to zero. The reduction applies to the cap, not to the overtime pay itself.",
    },
    {
        question: "Do I still pay Social Security and Medicare tax on overtime?",
        answer:
            "Yes. The deduction applies to federal income tax only. FICA payroll tax of 7.65% (6.2% Social Security up to the annual wage base plus 1.45% Medicare) still applies to every dollar of overtime pay, and the employer match is unchanged. State income tax treatment depends on whether a state conforms to the federal deduction.",
    },
    {
        question: "How much can I actually save with the overtime deduction?",
        answer:
            "Multiply the allowable deduction by your federal marginal bracket. A biweekly employee earning $28.00 per hour with 8 overtime hours per pay period builds $2,912.00 of qualifying premium across 26 pay periods. At a 22% marginal bracket that produces about $640.64 of annual federal income tax savings, roughly $24.64 per paycheck. The calculator above applies the cap and the MAGI phaseout before computing the number.",
    },
];
