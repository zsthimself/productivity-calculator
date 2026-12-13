/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 houseCleaningPriceFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/houseCleaningPrice.ts 为 /calculator/house-cleaning-price 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const houseCleaningPriceFaqs: FAQItem[] = [
    {
        question: "How much does house cleaning cost per square foot?",
        answer:
            "Standard maintenance cleaning usually prices between $0.04 and $0.10 per square foot per visit at national average rates, which puts a 2,000 square foot home near $110 to $190 for a recurring visit. Deep cleans and first-time heavy cleans add 45% and 70% on top of that base because of buildup, detail work, and the extra hours they consume. Regional labor cost moves the whole range by roughly 15% down in rural markets and 25% up in high-cost metros.",
    },
    {
        question: "How much does a move out cleaning cost?",
        answer:
            "A move-out clean on a vacant 2,000 square foot home typically runs $260 to $420 at a $45 per hour cleaner rate, because the job adds inside cabinets, baseboards, door frames, appliance interiors, and blind tracks that a maintenance clean never touches. A furnished or occupied property adds about 20% for the extra time spent working around furniture. Adding a second cleaner cuts wall-clock time in half but does not reduce total labor cost.",
    },
    {
        question: "What is the difference between a standard clean and a deep clean?",
        answer:
            "A standard maintenance clean covers surfaces, floors, bathrooms, and kitchen exteriors on a recurring schedule. A deep clean adds hand-wiped baseboards, door frames, light fixtures, cabinet fronts, tile grout, and the areas behind and under movable items. The industry convention is roughly 45% more labor for a deep clean and 70% more for a first-time heavy clean on a home that has not been professionally cleaned in months.",
    },
    {
        question: "How much should I charge for an Airbnb turnover?",
        answer:
            "Build the turnover cost from the cleaner payout, laundry for each linen set, consumables restocked for the stay, and any same-day rush premium, then compare that total with the cleaning fee the platform charges the guest. A two-bedroom, two-bath turnover with two linen sets, $15 of restock, and a $75 cleaner payout costs about $114 per stay. Charging a $125 cleaning fee leaves roughly $11 of margin, which is why many hosts price the fee to break even and recover the rest through the nightly rate.",
    },
    {
        question: "How much do recurring cleaning discounts usually cost you?",
        answer:
            "The common ladder is 5% for monthly service, 10% for biweekly, and 15% for weekly. On a $160 base price that is $8, $16, and $24 per visit. The discount is worth it only if the schedule density lets you fill the gaps between stops; a biweekly route with three homes on the same street usually beats a weekly route with one. Always compute the discount against the base price, never against the price after add-ons.",
    },
    {
        question: "What add-ons should a house cleaning quote list separately?",
        answer:
            "Inside oven, inside fridge, interior windows, pet hair removal, and laundry folding are the five add-ons that most often get forgotten and most often cause disputes. Typical national pricing is $35 for an oven, $35 for a fridge, $45 for interior windows, $40 for pet hair, and $25 for a laundry fold. Move-out work adds cabinets and drawers, baseboards and doors, full appliance interiors, blinds and tracks, and carpet pre-treatment at $40 to $65 each.",
    },
];
