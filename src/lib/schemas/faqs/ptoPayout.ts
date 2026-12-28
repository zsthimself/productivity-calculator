/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 ptoPayoutFaqs（7 条美国员工与 HR 实用 PTO 折现问答，与页面可见 FAQ 1:1 一致）
 * [POS]: src/lib/schemas/faqs/ptoPayout.ts 供 FAQPage JSON-LD 与 PtoPayoutSeoContent 共用
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/components/PtoPayoutSeoContent.tsx 保持 1:1 逐字一致
 */

import { FAQItem } from "./types";

export const ptoPayoutFaqs: FAQItem[] = [
    {
        question: "How do you calculate PTO payout from an annual salary?",
        answer: "Divide your annual salary by standard full-time annual work hours (typically 2,080 hours for a 40-hour workweek) to find your effective hourly rate, then multiply by your remaining accrued PTO hours. For example, $78,000 divided by 2,080 equals $37.50 per hour, so 80 unused PTO hours equals $3,000.00 gross.",
    },
    {
        question: "Why is PTO payout often withheld at 22% for federal income tax?",
        answer: "Payroll systems commonly classify lump-sum unused PTO cash-outs as supplemental wages rather than regular paycheck wages. Under IRS percentage-method withholding for supplemental wages up to $1 million, employers often withhold a flat 22% federal rate, though some employers use the aggregate withholding method instead.",
    },
    {
        question: "Is unused PTO payout taxed at a higher rate than regular income?",
        answer: "No. Withholding on the payout check may look higher when the 22% flat supplemental rate is applied, but unused PTO cash-out is taxed as ordinary W-2 wages on your annual federal tax return. Any excess withholding is reconciled as a refund or lower balance due when you file.",
    },
    {
        question: "Are employers required to pay out unused PTO when you leave a job?",
        answer: "There is no federal law requiring unused PTO payout upon separation. Whether you receive a cash-out depends on state labor law and your employer's written PTO policy: some states generally treat accrued vacation as earned wages that must be paid out, while many others leave payout terms to the company handbook.",
    },
    {
        question: "Do employers pay out unused paid sick leave the same way as vacation or PTO?",
        answer: "Usually not. Even in states that restrict forfeiture of accrued vacation time, standalone statutory paid sick leave is rarely required to be paid out at termination. However, if an employer combines vacation and sick time into one undifferentiated PTO bank, some states may treat the combined balance like vacation.",
    },
    {
        question: "Are Social Security and Medicare (FICA) taxes withheld from a PTO payout?",
        answer: "Yes. Unused PTO cash-outs are generally subject to FICA payroll taxes: 6.2% Social Security up to the annual federal wage base limit and 1.45% Medicare on all wages (plus the 0.9% Additional Medicare surtax above high-earner thresholds). If you have already exceeded the annual Social Security wage cap, set FICA to 1.45%.",
    },
    {
        question: "What is the difference between a PTO payout calculator and a PTO accrual calculator?",
        answer: "A PTO payout calculator estimates the gross and after-tax cash value of unused accrued hours when leaving a job or cashing out leave. A PTO accrual calculator tracks how many hours you earn per pay period or per hour worked and projects your available leave balance over the year.",
    },
];
