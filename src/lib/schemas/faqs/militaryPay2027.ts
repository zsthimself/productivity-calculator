/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 militaryPay2027Faqs 问答数组（6 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/militaryPay2027.ts 为 /calculator/military-pay-2027 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const militaryPay2027Faqs: FAQItem[] = [
    {
        question: "What is the 2027 military pay raise?",
        answer:
            "The 2027 raise is set by the FY2027 National Defense Authorization Act and is not final until that bill is signed into law. This page therefore does not hard-code a single number: it starts from the published 2026 DFAS monthly basic pay table and applies the raise assumption you choose (3.8%, 4.0%, 4.5%, or a custom percentage) so you can model the outcome before the official table exists. Because basic pay is a percentage of the 2026 rate, every grade and every longevity step moves by the same percentage.",
    },
    {
        question: "How much will an E-5 make in 2027?",
        answer:
            "An E-5 with more than 6 years of service earns $4,110 per month in basic pay on the 2026 DFAS table. At a 4.0% raise assumption that becomes $4,274 per month, a $164 monthly and $1,968 annual increase. An E-5 under 2 years starts at $3,343 per month in 2026, or about $3,477 per month at 4.0%. Basic pay is only part of the paycheck — BAH and BAS are separate, untaxed allowances.",
    },
    {
        question: "When does the 2027 military pay raise take effect?",
        answer:
            "Military pay raises take effect on January 1 of the calendar year. The 2027 raise would apply to basic pay earned from January 1, 2027 onward, and it appears on the January 1, 2027 paycheck. Allowances such as BAH are reset on their own schedule — BAH rates are typically updated each January 1 as well, but they are calculated from local housing costs, not from the basic pay raise percentage.",
    },
    {
        question: "Does the military pay raise apply to BAH and BAS?",
        answer:
            "No. The pay raise percentage applies to basic pay only. Basic Allowance for Housing (BAH) is set by duty-station ZIP code, pay grade, and dependency status, and Basic Allowance for Subsistence (BAS) is set from food prices measured by the Department of Agriculture. For 2026, BAS is $476.95 per month for enlisted members and $328.48 per month for officers. This calculator scales BAS by your chosen raise purely as a planning estimate and leaves BAH as a value you enter from the official DoD BAH lookup.",
    },
    {
        question: "How do I read a military pay chart?",
        answer:
            "Find your pay grade in the left column (E-1 through E-9 for enlisted, W-1 through W-5 for warrant officers, O-1 through O-10 for commissioned officers, plus O-1E through O-3E for officers with more than four years of prior enlisted or warrant service). Then move across to the longevity column that matches your creditable years of service — the columns are labeled '2 or less', 'Over 2', 'Over 3', and so on up to 'Over 30'. The cell where the row and column meet is your monthly basic pay before taxes and before allowances.",
    },
    {
        question: "What is the difference between O-1E and O-1 on the pay chart?",
        answer:
            "O-1E, O-2E, and O-3E are commissioned officers who had more than four years of active service as an enlisted member or warrant officer before commissioning. They are paid on a separate longevity track that starts at the 'Over 4' column instead of the '2 or less' column, so an O-1E at 6 years earns $5,577 per month in 2026 while a regular O-1 at 6 years earns $5,222. The E-designated rows are blank below the 'Over 4' column because the special rate does not exist below that longevity step.",
    },
];
