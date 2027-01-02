/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 militaryPay2027Faqs 问答数组（6 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/militaryPay2027.ts 为 /calculator/military-pay-2027 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，并确保与页面可见 FAQ 保持 1:1 一致
 */
import type { FAQItem } from "./types";

export const militaryPay2027Faqs: FAQItem[] = [
    {
        question: "What is the 2027 military pay raise as of January 2027?",
        answer:
            "As of January 2, 2027, Congress has not passed the FY2027 National Defense Authorization Act (H.R. 11244 failed the House vote on December 16, 2026, 205–216), and DFAS has not yet published finalized 2027 basic pay tables on dfas.mil (which still list January 1, 2026 rates). Under 37 U.S.C. § 1009, the default statutory baseline tied to the Employment Cost Index is 3.6% across the board. This calculator defaults to 3.6% and lets you switch to the unpassed H.R. 11244 compromise (6% for E-1 to O-3/W-1 to W-5, 5% for O-4+), the White House Alternative Pay Plan in H. Doc. 119-189 (7% E-1 to E-5, 6% E-6 to O-3, 5% O-4+), or any custom percentage.",
    },
    {
        question: "How much will an E-5 make in 2027?",
        answer:
            "An E-5 with more than 6 years of service earns $4,110 per month in basic pay on the 2026 DFAS table. At the 3.6% statutory ECI baseline, projected 2027 basic pay is $4,258 per month (+$148/mo, +$1,776/yr). Under the unpassed 6.0% H.R. 11244 compromise it would be $4,357 per month, and under the 7.0% H. Doc. 119-189 tier it would be $4,398 per month (rounded to whole dollars from the 2026 table). An E-5 with 2 or fewer years starts at $3,343 in 2026, or $3,463 at 3.6%. BAH and BAS are paid separately and are untaxed.",
    },
    {
        question: "When does the 2027 military pay raise take effect?",
        answer:
            "Military basic pay adjustments and annual allowance resets carry an effective date of January 1, 2027. Because the FY2027 NDAA did not pass before year-end and DFAS had not posted certified 2027 basic pay tables by January 2, 2027, service members may see updates reflected after official guidance or action by the incoming 120th Congress. Separate from basic pay, the DoD announced 2027 BAS and BAH rates effective January 1, 2027.",
    },
    {
        question: "What are the official 2027 BAS and BAH rates?",
        answer:
            "The basic pay raise percentage does not apply to allowances. For 2027 (effective January 1, 2027), DoD announced Basic Allowance for Subsistence (BAS) rates of $486.80 per month for enlisted members and $335.38 per month for officers — a 2.1% USDA food-index increase over 2026 ($476.95 and $328.48), with BAS II at $973.60. DoD also announced on December 10, 2026 that 2027 Basic Allowance for Housing (BAH) increases by 2.3% on average nationwide, with individual rate protection preventing cuts for members who remain at the same station, grade, and dependency status. Enter your ZIP-specific BAH from the official DoD lookup.",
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
