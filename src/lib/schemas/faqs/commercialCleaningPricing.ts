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
            "Most US janitorial contracts land between $0.05 and $0.40 per square foot per visit, with the national office average near $0.12. Warehouses and open industrial floors price at the bottom of that range because a ride-on machine covers ground quickly, while medical clinics and restaurant kitchens price at the top because of disinfection protocols, grease, and fixture density. Multiply the per-visit rate by visits per week and 4.333 to convert it into a monthly contract figure.",
    },
    {
        question: "How do I calculate a monthly janitorial contract price?",
        answer:
            "Start with the direct cost per visit: square footage multiplied by your effective rate per square foot. Convert that cost to a price by dividing by one minus the supply percentage and the target gross margin, because supplies and margin are percentages of revenue rather than of cost. Then multiply the per-visit price by visits per week and by 4.333 weeks per month. A 5,000 square foot office cleaned three times a week at a $0.12 rate with 6% supplies and a 30% margin prices at about $12,187 per month, because 3 x 4.333 visits is roughly 13 full cleans a month. Many published per-square-foot figures are monthly rather than per visit, which is the biggest single source of confusion in janitorial bids.",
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
