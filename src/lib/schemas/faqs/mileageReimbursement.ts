/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 mileageReimbursementFaqs（7 条官方 IRS 2025/2026/2027 里程报销问答，与页面可见 FAQ 1:1 逐字同步）
 * [POS]: src/lib/schemas/faqs/mileageReimbursement.ts 供 FAQPage JSON-LD 与 MileageReimbursementSeoContent 共用
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/components/MileageReimbursementSeoContent.tsx 保持 1:1 逐字一致
 */

import { FAQItem } from "./types";

export const mileageReimbursementFaqs: FAQItem[] = [
    {
        question: "What is the official IRS standard mileage rate for 2026 and 2027?",
        answer: "For 2026, the IRS issued a split-year adjustment: January 1 to June 30, 2026 is 72.5 cents per mile for business and 20.5 cents for medical/active-duty military moving (Notice 2026-10); July 1 to December 31, 2026 rises to 76 cents per mile for business and 23.5 cents for medical/moving (Announcement 2026-11). Effective January 1, 2027, the IRS rate is 76.5 cents per mile for business and 22.5 cents for medical/moving (Notice 2027-2). The statutory charitable rate remains 14 cents per mile across all years.",
    },
    {
        question: "What was the IRS mileage rate for 2025?",
        answer: "Under IRS Notice 2025-5, the 2025 standard mileage rates were 70 cents per mile for business driving, 21 cents per mile for medical care and active-duty military moving, and 14 cents per mile for charitable service.",
    },
    {
        question: "Is employer mileage reimbursement tax-free?",
        answer: "Yes, when paid under an IRS Accountable Plan that requires business purpose substantiation and timely mileage logs, employer reimbursements up to the active IRS standard business mileage rate are tax-free to the employee and excluded from W-2 wages. Any amount reimbursed above the IRS standard rate is generally treated as taxable wages.",
    },
    {
        question: "Can W-2 employees deduct unreimbursed work mileage on federal taxes?",
        answer: "Most W-2 employees cannot deduct unreimbursed business mileage on federal income tax returns, because miscellaneous itemized deductions for employee business expenses remain generally disallowed for typical W-2 staff (with narrow statutory exceptions such as Armed Forces reservists or eligible educators). Self-employed filers and 1099 contractors can deduct qualifying business miles on Schedule C.",
    },
    {
        question: "Are tolls and parking fees included in the IRS standard mileage rate?",
        answer: "No. The IRS standard mileage rate covers fuel, depreciation, insurance, maintenance, and tires, but business-related tolls and parking fees (excluding commuting parking at your regular workplace) can be reimbursed or deducted separately on top of mileage.",
    },
    {
        question: "Does daily commuting between home and a regular office count for mileage reimbursement?",
        answer: "No. Normal commuting between your residence and regular place of work is personal travel under IRS rules. Reimbursable business miles generally cover travel between work sites, client visits, temporary work locations, or errands directly tied to business duties.",
    },
    {
        question: "What documentation do I need for an IRS-compliant mileage log?",
        answer: "Keep a contemporaneous log showing the date of each trip, starting and ending locations (or odometer readings), exact business miles driven, business purpose, and any receipts for separate tolls or parking fees. Use the Export CSV button above to archive trip totals for expense reports.",
    },
];
