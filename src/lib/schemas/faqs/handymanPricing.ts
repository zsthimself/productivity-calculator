/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 handymanPricingFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/handymanPricing.ts 为 /calculator/handyman-pricing 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const handymanPricingFaqs: FAQItem[] = [
    {
        question: "How should a handyman price a job?",
        answer:
            "Start from a target hourly rate, multiply by estimated hours, add helper labor if any, apply an overhead percentage, mark up materials, and add round-trip mileage. The result is your flat-rate quote before any minimum charge. This handyman pricing calculator builds that number line by line, then enforces your minimum service call fee so short jobs still cover the truck roll.",
    },
    {
        question: "What is a minimum service call fee?",
        answer:
            "A minimum service call fee is the smallest amount you charge for showing up, typically $99 to $175 in most US metros. It protects against a 20-minute job that costs 40 minutes of drive time, fuel and setup. The calculator compares your cost-based quote against the minimum and applies whichever is higher, and flags how much the floor added.",
    },
    {
        question: "How much should a handyman charge per hour in 2026?",
        answer:
            "Solo handymen commonly charge $60 to $95 per hour, while licensed and insured operators in high-cost metros reach $100 to $125. Your target rate should cover labor, insurance, tools, vehicle and non-billable admin time. The handyman pricing calculator reports effective net profit per hour after overhead and materials, so you can see whether a flat-rate quote actually pays your target.",
    },
    {
        question: "What material markup should a handyman charge?",
        answer:
            "A 20% to 35% markup on materials is standard for handyman work; 25% is a practical default. The markup covers sourcing time, warranty risk and the cash float until the customer pays. The calculator shows materials billed and the markup profit separately, so a $200 material bill at 25% adds $50 and $50 of gross margin on top of labor.",
    },
    {
        question: "How do you account for drive time and mileage?",
        answer:
            "Charge round-trip miles at a per-mile rate — the IRS standard mileage rate has run around 67 to 70 cents per mile in recent years — and make sure drive time is baked into your hourly estimate or minimum fee. The calculator multiplies round-trip miles by your mileage rate and includes it in the quote and in total cost.",
    },
    {
        question: "What overhead percentage should I apply to a handyman quote?",
        answer:
            "Most small service businesses run 15% to 25% overhead on labor — insurance, truck payment, tools, phone, software, accounting and marketing. Apply it to labor cost rather than materials so you stay competitive on parts. The calculator defaults to 20% and lets you raise it for a fully equipped van or a helper crew.",
    },
    {
        question: "Should I quote flat rate or hourly?",
        answer:
            "Flat-rate pricing is better for common repair tasks because the customer knows the price up front and you keep the upside if you finish early. Hourly billing works for open-ended punch lists and diagnostics. Use the flat-rate quote as your headline and keep the hourly equivalent visible — the handyman pricing calculator prints the effective billable hourly rate and revenue per labor hour for the same job.",
    },
    {
        question: "How long do common handyman jobs take?",
        answer:
            "Typical allowances: drywall patch 1 hour, faucet replacement 1 hour, light fixture or dimmer 1 hour, TV wall mount 1.5 hours, furniture assembly 1.5 hours, toilet replacement 2 hours, ceiling fan 2 hours, deck board replacement 2 hours, interior door and lockset 2.5 hours, and a full interior room repaint 4 hours. The reference table in the calculator pairs each task with a common flat-rate range.",
    },
];
