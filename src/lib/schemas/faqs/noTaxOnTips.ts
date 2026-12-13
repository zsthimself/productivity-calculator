/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 noTaxOnTipsFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/noTaxOnTips.ts 为 /calculator/no-tax-on-tips 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const noTaxOnTipsFaqs: FAQItem[] = [
    {
        question: "What is the no tax on tips deduction?",
        answer:
            "The no tax on tips deduction is a federal above-the-line deduction created by the One Big Beautiful Bill Act under IRC § 224 and reported on IRS Schedule 1-A. For tax years 2025 through 2028, a worker may deduct qualified tips received in a tipped trade, up to an annual cap of $25,000 per return for Single, Head of Household, and Married Filing Jointly filers. Married Filing Separately returns are ineligible.",
    },
    {
        question: "Which tips qualify and which do not?",
        answer:
            "Voluntary tips reported by the worker qualify, whether paid in cash or charged to a card. Mandatory service charges and automatic gratuities added by the employer do not qualify, because they are treated as wages rather than tips. A self-employed worker is also limited to the net income from the tipped trade.",
    },
    {
        question: "How does the MAGI phaseout reduce the tip deduction?",
        answer:
            "The $25,000 cap is reduced by $100 for each full $1,000 of modified adjusted gross income above $150,000 for Single and Head of Household filers, which produces a full phaseout at $400,000. For Married Filing Jointly the threshold is $300,000 and the full phaseout lands at $550,000. The reduction applies to the cap, not to the tips themselves.",
    },
    {
        question: "Do I still owe Social Security and Medicare tax on tips?",
        answer:
            "Yes. The deduction reduces federal income tax only. FICA payroll tax of 7.65% (6.2% Social Security up to the annual wage base plus 1.45% Medicare) still applies to reported tips, and the employer match is unchanged. State income tax treatment depends on state conformity to the federal deduction.",
    },
    {
        question: "What is the federal tipped minimum wage and tip credit?",
        answer:
            "The FLSA permits a cash wage as low as $2.13 per hour for tipped employees, provided tips bring total compensation to at least the federal minimum wage of $7.25 per hour. The difference, up to $5.12 per hour, is the employer tip credit. If tips fall short in a shift, the employer owes make-up pay so that the worker reaches the applicable minimum wage.",
    },
    {
        question: "How much can a tipped worker save with the deduction?",
        answer:
            "Multiply the allowable deduction by your federal marginal bracket. A server reporting $450.00 of voluntary tips per biweekly pay period accumulates $11,700.00 over 26 periods, which is below the $25,000 cap. At a 12% bracket that produces $1,404.00 of annual federal income tax savings, roughly $54.00 per paycheck. The calculator applies the cap, the MAGI phaseout, and the self-employed net income limit before computing the number.",
    },
];
