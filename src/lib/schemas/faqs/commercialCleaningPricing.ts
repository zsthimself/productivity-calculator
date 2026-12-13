/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 commercialCleaningPricingFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/commercialCleaningPricing.ts 为 /calculator/commercial-cleaning-pricing 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const commercialCleaningPricingFaqs: FAQItem[] = [
    {
        question: "How much does commercial cleaning cost per square foot?",
        answer:
            "Most ongoing US monthly janitorial contracts (3x/week baseline) price between $0.06 and $0.45 per square foot per month, with standard offices clustering around $0.10 to $0.22 per square foot per month (roughly $0.18 average). One-time or per-visit cleans typically run $0.07 to $0.30 per square foot per visit. Warehouses price at the bottom because ride-on machines cover ground rapidly, while medical clinics and restaurant kitchens sit at the top because of disinfection protocols and grease removal.",
    },
    {
        question: "How do I calculate a monthly janitorial contract price?",
        answer:
            "Start with the market billing basis: in Monthly Contract mode, multiply square footage by the effective monthly rate per square foot (base rate times regional tier) and by the weekly frequency scale factor (0.55x at 1x/week, 1.00x at 3x/week, 1.45x at 5x/week). A 5,000 square foot office cleaned three times a week at $0.18 per square foot per month prices at $900.00 per month ($69.24 per visit across 13 visits and $10,800.00 per year). With 6% supplies ($54.00) and 30% gross margin ($270.00), $576.00 per month remains for crew labor and overhead — always verify that labor budget against Mode 2 crew hours.",
    },
    {
        question: "What is the ISSA 612 production rate and why does it matter for bids?",
        answer:
            "ISSA 612 Cleaning Times is the industry time-and-motion reference used to convert cleaning tasks into labor minutes. For standard office work the widely used production band is 2,500 to 4,500 square feet per labor hour. If your bid implies a rate below 2,500 square feet per hour, the crew is either overstaffed or the scope is heavier than you priced. Above 4,500, the scope is probably lighter than the client expects and quality complaints become likely.",
    },
    {
        question: "Should I price commercial cleaning by square foot or by labor hours?",
        answer:
            "Price by square foot when the scope is predictable, the building is mostly open floor, and the client wants a simple monthly number. Price by burdened labor hours when the scope is task-based, the site has heavy restroom or kitchen work, or you need to defend every dollar of the quote. Most contractors quote by square foot and then validate the number with a labor-hour build so the margin survives a scope change.",
    },
    {
        question: "What payroll burden rate should I use for a cleaning crew?",
        answer:
            "A loaded burden of 20% to 28% on top of base wages is normal for janitorial work: 7.65% employer FICA, federal and state unemployment tax, workers compensation that can run high for cleaning classifications, plus any health, PTO, or 401(k) benefits. A $20.00 base wage with a 22% burden becomes a $24.40 loaded hourly cost before a single supply or overhead dollar is added.",
    },
    {
        question: "What gross margin should a commercial cleaning bid carry?",
        answer:
            "Owner-operated residential work often runs 35% to 50% gross margin, while commercial janitorial contracts typically target 20% to 35% because the accounts are larger and the competition is tougher. Below 15% a contract rarely survives a wage increase, a workers compensation audit, or a lost account that has to be replaced. The calculator clamps margin at 80% so an extreme input can never produce a divide-by-zero or a negative price.",
    },
];
