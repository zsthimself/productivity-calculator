/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 severancePayFaqs（7 条美国遣散费公式、税率、PTO 联动与合规问答，与页面可见 FAQ 1:1 逐字同步）
 * [POS]: src/lib/schemas/faqs/severancePay.ts 供 FAQPage JSON-LD 与 SeverancePaySeoContent 共用
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/components/SeverancePaySeoContent.tsx 保持 1:1 逐字一致
 */

import { FAQItem } from "./types";

export const severancePayFaqs: FAQItem[] = [
    {
        question: "How is severance pay typically calculated in the US?",
        answer: "The most common US formula multiplies years of service by 1 to 2 weeks of base pay per year worked, sometimes plus a flat base minimum (such as 2 to 4 weeks) and subject to a maximum cap (often 16 to 26 weeks). For salaried staff, weekly pay equals annual salary divided by 52; for hourly staff, weekly pay equals hourly rate times regular weekly hours.",
    },
    {
        question: "Is severance pay taxed at 22%?",
        answer: "Lump-sum severance pay is generally treated by the IRS as supplemental wages, so employers frequently withhold a flat 22% federal income tax rate on payments up to $1 million (and a mandatory 37% on supplemental amounts exceeding $1 million), plus applicable state income tax and FICA (6.2% Social Security up to the annual cap and 1.45% Medicare). Salary continuation paid on regular pay cycles may be withheld like normal paychecks.",
    },
    {
        question: "Are employers legally required to pay severance when laying off workers?",
        answer: "No federal law (including the FLSA) requires employers to offer severance pay. Severance is generally a matter of company policy, an employment contract, or a union agreement—though mass layoffs or plant closings may trigger 60-day advance notice or pay-in-lieu rules under the federal WARN Act or stricter state mini-WARN laws.",
    },
    {
        question: "Does severance pay include unused PTO or vacation payout?",
        answer: "Unused accrued PTO is separate from severance pay, though both often appear on or near your final separation check. Whether unused PTO must be paid out depends on state labor law and your employer's written handbook. Use our PTO Payout Calculator to compute your exact unused vacation cash-out, then enter it into the PTO add-on field here for a combined net package estimate.",
    },
    {
        question: "Does receiving severance pay affect unemployment benefits?",
        answer: "It depends on your state and how the severance is paid. Some states delay or reduce unemployment insurance benefits during weeks covered by severance or salary continuation, while other states allow you to collect unemployment immediately after a lump-sum severance tied to a release agreement. Always check your state workforce agency rules before filing.",
    },
    {
        question: "Is severance pay subject to Social Security and Medicare (FICA) taxes?",
        answer: "Yes. Following the U.S. Supreme Court ruling in United States v. Quality Stores, standard severance payments are taxable wages for FICA purposes—subject to 6.2% Social Security tax up to the annual federal wage base ($184,500 in 2026) and 1.45% Medicare tax on all severance dollars (plus 0.9% Additional Medicare above high-earner thresholds).",
    },
    {
        question: "Can I negotiate a severance package before signing?",
        answer: "Often yes, especially if your employer asks you to sign a release of claims or non-disparagement agreement. Employees commonly negotiate additional weeks of pay, COBRA health insurance subsidies, extended stock-option exercise windows, pro-rated bonus payouts, or neutral reference terms—and workers age 40 or older generally receive a 21-day (or 45-day in group layoffs) OWBPA review period.",
    },
];
