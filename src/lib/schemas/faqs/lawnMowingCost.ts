/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 lawnMowingCostFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/lawnMowingCost.ts 为 /calculator/lawn-mowing-cost 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const lawnMowingCostFaqs: FAQItem[] = [
    {
        question: "How much does lawn mowing cost per square foot?",
        answer:
            "Residential lawn mowing typically prices between $0.004 and $0.012 per square foot per visit, with small lots priced higher per square foot because drive time and minimum charges dominate. A quarter-acre lot (10,890 sq ft) usually quotes $45 to $80 per visit, while a one-acre lot (43,560 sq ft) runs roughly $130 to $260 depending on obstacles, slope and trimming. Enter your own costs in the calculator to see where your quote lands per 1,000 sq ft and per acre.",
    },
    {
        question: "How do you convert acres to square feet for mowing quotes?",
        answer:
            "Multiply acres by 43,560 to get square feet. A 0.25-acre lot is 10,890 sq ft; 0.5 acre is 21,780 sq ft; 1 acre is 43,560 sq ft. The calculator has a square feet / acres switch that converts both ways, so you can quote a lot listed in acres and still report price per 1,000 sq ft.",
    },
    {
        question: "How long does it take to mow an acre?",
        answer:
            "With a 21-inch walk-behind mower and average conditions, expect roughly 3.5 to 4 hours per acre including turns and overlap; a 36-inch or larger mower cuts that roughly in half. The calculator starts from a 12,000 sq ft per hour base rate and slows it down with grass height, slope and obstacle multipliers, then adds trimming, blowing, bagging and drive time to give total job hours.",
    },
    {
        question: "How do grass height, slope and obstacles change the price?",
        answer:
            "Each condition multiplies mowing time. Medium grass adds 15% and overgrown grass 35%; a moderate slope adds 12% and a steep slope 30%; some trees and beds add 10% and heavy obstacles 25%. The multipliers compound — tall grass on a steep, cluttered yard is 1.35 × 1.30 × 1.25 = 2.19× the base mow time — which is why two quarter-acre lawns can quote 40% apart.",
    },
    {
        question: "What should a weekly vs biweekly mowing contract cost?",
        answer:
            "Weekly service keeps grass shorter, so each visit takes less time and the customer gets a lower per-visit price. The calculator applies a 10% season discount to a 30-visit weekly contract and 5% to a 15-visit biweekly contract, then shows season revenue, season cost and net margin. A one-time cut carries no discount because drive time and setup cannot be spread across the season.",
    },
    {
        question: "What costs should a lawn mowing quote cover?",
        answer:
            "Labor is the largest line, followed by fuel, equipment depreciation (blades, belts, engine hours, trailer) and consumables such as string line and bag disposal. The calculator breaks out labor, fuel, equipment depreciation, supplies and add-on disposal costs per visit, then solves for the price that hits your target net margin after any frequency discount.",
    },
    {
        question: "What is a healthy net margin for a lawn mowing business?",
        answer:
            "Solo operators typically target 30% to 40% net margin on recurring residential routes, while crews with higher overhead run 15% to 25%. Below 15% leaves no cushion for equipment replacement or rain days. Enter your target margin and the calculator shows the resulting quote range and the actual margin you get after the season discount.",
    },
    {
        question: "Should trimming, blowing and bagging be priced separately?",
        answer:
            "Price them as explicit add-ons so customers see the value and you get paid for the extra minutes. This calculator adds 10 minutes and $10 for string trimming and edging, 6 minutes and $5 for blowing hard surfaces, and 12 minutes and $12 for bagging and haul-away (including $4 of disposal cost). Add-on time also flows into labor, fuel and equipment costs so margin stays honest.",
    },
];
