/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 takeHomePayFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/takeHomePay.ts 为 /calculator/take-home-pay 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const takeHomePayFaqs: FAQItem[] = [
    {
        question: "How much take home pay is left on a $100,000 salary?",
        answer:
            "For a single filer with no pre-tax deductions in a state with no wage income tax such as Texas, a $100,000 salary leaves about $79,180 a year after $13,170 of federal income tax and $7,650 of FICA. That works out to roughly $6,598 a month, $3,045 every two weeks, or $1,523 a week. In a high-tax state such as New York or California the same salary keeps several thousand dollars less per year, so enter your own state and filing status in the take home pay calculator above for your number.",
    },
    {
        question: "What is the difference between gross pay and net pay?",
        answer:
            "Gross pay is the salary or hourly wages before anything is taken out. Net pay, also called take home pay, is what actually reaches your bank account after federal income tax, FICA (Social Security and Medicare), state income tax, and any pre-tax deductions such as a traditional 401(k) or an HSA. This take home pay calculator shows both sides: the gross annual, monthly, biweekly and weekly figures, plus the net figures and the tax lines that explain the gap between them.",
    },
    {
        question: "How much does a 401(k) or HSA contribution change take home pay?",
        answer:
            "A traditional 401(k) deferral lowers your federal and state taxable income but does not lower FICA wages, so a $10,000 deferral cuts income tax without cutting Social Security or Medicare. An HSA contributed through payroll lowers federal and state taxable income and FICA wages, which makes it the cheaper dollar to defer. The deduction box above shows the effect immediately, and the take home pay calculator caps total deductions at your gross pay so it can never produce a negative paycheck.",
    },
    {
        question: "Why does Social Security tax stop at $176,100 of wages?",
        answer:
            "Social Security tax is 6.2% of wages only up to the annual wage base, which is $176,100 in the 2026 baseline used here. Every dollar above that cap is free of Social Security tax, while Medicare tax of 1.45% continues on all wages. High earners also pay an additional 0.9% Medicare surtax on wages above $200,000 for single and head of household filers, or above $250,000 for married couples filing jointly. That is why FICA as a share of income falls as salary climbs.",
    },
    {
        question: "Which states have no state income tax on wages?",
        answer:
            "Nine states have no wage income tax: Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming. New Hampshire still taxes interest and dividends but not wages. Workers in those states keep the same federal and FICA amounts as everyone else but pay zero state income tax, which is why they sit at the top of the 50-state comparison table on this page. Every other state and the District of Columbia taxes wage income at either a flat rate or a graduated schedule.",
    },
    {
        question: "Why does the state you live in change take home pay so much?",
        answer:
            "State income tax is layered on top of federal tax and FICA, and the spread between states is wide. Flat-tax states such as Colorado (4.4%), Illinois (4.95%) or Pennsylvania (3.07%) take a predictable slice, while progressive states such as California and New York apply top marginal rates above 10% to high earners. The take home pay calculator models no-tax states at zero, flat states at their published rate, and progressive states with a two-tier estimate: a typical effective rate up to $150,000 of taxable wages and the state's top marginal rate above it.",
    },
    {
        question: "How do you calculate biweekly pay from an annual salary?",
        answer:
            "Divide the annual figure by 26, not 24. There are 26 biweekly pay periods in a year because each paycheck covers 14 days, which is why two months a year contain three paychecks. Monthly pay is the annual figure divided by 12 and weekly pay is the annual figure divided by 52. This take home pay calculator converts gross and net annual pay into all three frequencies so the paycheck you see on payday matches the annual offer letter.",
    },
    {
        question: "Is this take home pay calculator accurate for 2026 taxes?",
        answer:
            "It is a planning estimate on a 2026 tax year baseline, not tax advice. This take home pay calculator uses a simplified 2026 federal bracket table with the standard deduction, the 2026 FICA wage base, and published state rates, and it assumes no credits, itemized deductions, other income, local taxes or pre-tax benefits beyond the ones you enter. Real payroll withholding follows IRS Publication 15-T tables and your W-4 elections, so expect small differences. Confirm your actual numbers with the IRS, your state department of revenue, or a qualified tax professional.",
    },
];
