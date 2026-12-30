/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 pressureWashingPricingFaqs 问答数组（6 条，与页面可见 FAQ 严格一致）
 * [POS]: src/lib/schemas/faqs/pressureWashingPricing.ts 为 /calculator/pressure-washing-pricing 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const pressureWashingPricingFaqs: FAQItem[] = [
    {
        question: "How much does pressure washing cost per square foot?",
        answer:
            "Most US pressure washing quotes start between $0.10 and $0.40 per square foot for standard residential and commercial surfaces. Open concrete driveways typically run $0.10 to $0.25 per square foot ($0.15 target), house siding soft washes sit at $0.20 to $0.30 per square foot, and commercial soft washes range from $0.25 to $0.40 per square foot. Wood decks ($0.25 to $0.55) and steep roof soft washes ($0.30 to $0.65) price higher due to dwell time, pitch, and safety setup.",
    },
    {
        question: "What is the minimum service charge for a pressure washing job?",
        answer:
            "Most operators set a minimum service charge between $150 and $200 to cover travel, setup, hose runs, and equipment depreciation. The minimum only matters on small jobs: a 300 square foot patio at $0.15 per square foot computes to $45.00, so the $175.00 minimum becomes the real quote. The calculator flags this automatically whenever the computed price falls below your minimum.",
    },
    {
        question: "How much extra does a second or third story add?",
        answer:
            "A second story typically adds about 18% to the surface price, and a third story or higher adds roughly 35%. The premium is not the water — it is ladder and lift setup, safety time, hose management, and slower production rates. A 2,500 square foot one-story siding soft wash priced at $625.00 becomes $737.50 for a two-story home with the same square footage.",
    },
    {
        question: "Why is soft washing used for siding and roofs instead of high pressure?",
        answer:
            "Soft washing pairs low pressure (under 500 PSI) with a biodegradable cleaning solution that kills algae, mold, and mildew at the root. High pressure on vinyl siding, stucco, wood, or asphalt shingles strips granules, forces water behind panels, and leaves the organic growth alive so it returns within months. Soft washing costs more per square foot because of chemical cost and dwell time, but it protects the surface and lasts longer.",
    },
    {
        question: "How do soil level and biological growth change the price?",
        answer:
            "Light dust and pollen carry no premium (1.00x). Moderate dirt with visible mildew typically adds 20%, and heavy biological growth, oil stains, or years of neglect adds about 45%. The premium reflects slower production rates, extra chemical passes, and a second rinse rather than a higher profit margin.",
    },
    {
        question: "Should I charge extra for chemical treatment or sealing?",
        answer:
            "Yes. A biocide or algaecide treatment usually adds $0.04 to $0.08 per square foot and prevents regrowth for 12 to 24 months. Sealing a cleaned concrete driveway or wood deck adds $0.15 to $0.25 per square foot and is where most operators make their best margin, because the surface is already clean and the labor is mostly application time.",
    },
];
