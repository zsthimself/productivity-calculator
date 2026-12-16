/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 lotteryTaxFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/lotteryTax.ts 为 /calculator/lottery-tax 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const lotteryTaxFaqs: FAQItem[] = [
    {
        question: "How much tax do you pay on lottery winnings?",
        answer:
            "The IRS withholds 24% of any lottery prize above $5,000 at the moment of payout, and that withholding is not your final tax bill. A large lump sum lands in the 37% top federal bracket, so most winners owe additional federal tax at filing time. On top of that, most states tax lottery winnings at their own rate, while states with no income tax (Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, Wyoming) and states that explicitly exempt lottery prizes (California and Delaware) take nothing. This calculator shows the 24% withholding, the estimated actual federal tax, the state tax, and the net cash for both payout options.",
    },
    {
        question: "Is 24% federal withholding the final tax on a lottery prize?",
        answer:
            "No. The 24% is only a withholding rate, similar to the federal withholding on a paycheck. Your actual federal tax is calculated on your total taxable income for the year using the marginal brackets, and a large prize pushes most of it into the 32%, 35%, or 37% bracket. On a $100 million jackpot taken as a 52% cash option, 24% withholding covers roughly $12.5 million while the estimated federal tax is closer to $19.2 million, leaving a shortfall of about $6.7 million due with the return. Plan for that gap before spending the money.",
    },
    {
        question: "Which states do not tax lottery winnings?",
        answer:
            "Nine states have no state income tax at all — Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming — so lottery prizes are not taxed by the state. California and Delaware do have income tax but explicitly exempt lottery winnings. Every other state and the District of Columbia taxes lottery prizes, generally at the state's top marginal rate. Use the searchable 50-state table on this page to check your state, and confirm with your state department of revenue because rates and exemptions change.",
    },
    {
        question: "Is a lottery lump sum taxed more than the annuity?",
        answer:
            "A lump sum is taxed all at once, so the entire cash option is added to your income in a single year and taxed at the highest brackets. A 30-year graduated annuity spreads the same advertised jackpot across thirty smaller payments, and each payment is taxed in the year you receive it, which usually means a lower marginal rate per year. The trade-off is that the annuity pays more total nominal dollars over time while the lump sum gives you immediate control of the money. This calculator shows both side by side so you can compare net cash, not just headline numbers.",
    },
    {
        question: "How does the 30-year lottery annuity work?",
        answer:
            "The advertised jackpot is the total of thirty annual payments, not a lump of cash sitting in a vault. Payments typically increase about 5% per year to keep pace with inflation, so the first payment is the smallest and the last is the largest. Because the total is fixed, a larger annual increase means a smaller first payment. This calculator solves the first payment so the thirty payments add up exactly to the advertised jackpot, then applies federal withholding, estimated federal tax, and state tax to each payment.",
    },
    {
        question: "What percentage of a lottery jackpot do you actually keep?",
        answer:
            "For a lump sum, expect to keep roughly 55% to 65% of the cash option after federal and state tax, depending on your state and filing status. The cash option itself is typically 45% to 52% of the advertised jackpot, so the net amount can be around 30% to 35% of the headline figure. A tax-free state keeps noticeably more than a high-tax state such as New York or New Jersey. Run your own numbers above and compare the net cash column rather than the advertised jackpot.",
    },
    {
        question: "Does the lottery withhold state tax automatically?",
        answer:
            "In many states the lottery operator withholds state tax at payout, but not in all of them, and the withholding rate may differ from your actual state liability. Some states also add local or county tax, and a few require you to make estimated payments yourself. Treat any state withholding as a prepayment and reconcile it on your state return. This calculator estimates the state tax at the top marginal rate for the state you pick, which is the conservative planning number.",
    },
    {
        question: "Is this lottery tax calculator tax advice?",
        answer:
            "No. It is an estimation tool built on a simplified 2026 federal bracket table and published state top marginal rates. It does not know your other income, deductions, credits, dependents, local taxes, or the residency rules that apply if you move after winning. Federal and state rates change, and the numbers here can be out of date. Use it to understand the shape of the tax bill, then have a CPA or tax attorney review your actual situation before you claim the prize.",
    },
];
