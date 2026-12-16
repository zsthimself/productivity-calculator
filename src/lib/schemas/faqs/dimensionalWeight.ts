/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 dimensionalWeightFaqs 问答数组（7 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/dimensionalWeight.ts 为 /calculator/dimensional-weight 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const dimensionalWeightFaqs: FAQItem[] = [
    {
        question: "What is dimensional weight?",
        answer:
            "Dimensional weight (DIM weight) is a weight calculated from a package's size rather than its scale weight. Carriers multiply length, width, and height, then divide by a fixed divisor to convert cubic volume into a billable weight. If the dimensional weight is higher than the actual weight, you are billed at the dimensional weight. DIM pricing exists because a truck or aircraft runs out of space long before it runs out of weight capacity.",
    },
    {
        question: "How do I calculate dimensional weight?",
        answer:
            "Multiply length × width × height to get the cubic size, then divide by the carrier divisor. For UPS and FedEx domestic shipments the divisor is 139 cubic inches per pound, so a 12 × 10 × 8 inch box is 960 cubic inches, which becomes 6.91 lb and rounds up to 7 lb. USPS uses 166, and DHL international uses the metric formula: cubic centimeters divided by 5,000, rounded up to the next 0.5 kg. This calculator applies the divisor you choose and shows the rounding rule it used.",
    },
    {
        question: "What is billable weight?",
        answer:
            "Billable weight is whichever is greater: the actual scale weight or the dimensional weight. If your box weighs 5 lb on the scale but its dimensional weight is 7 lb, you pay for 7 lb. If it weighs 20 lb and its dimensional weight is 7 lb, you pay for 20 lb. This calculator shows all three numbers per package and totals them across a multi-package shipment, including how many pounds the DIM rule added.",
    },
    {
        question: "Does UPS round dimensional weight up?",
        answer:
            "Yes. UPS, FedEx, and USPS round the calculated dimensional weight up to the next whole pound, and they round the actual weight up the same way. International metric shipments are typically rounded up to the next 0.5 kg. That rounding is why a 6.01 lb result bills as 7 lb, and why a box that is a fraction of a pound over a threshold can cost a full pound more. Always round up when estimating, never down.",
    },
    {
        question: "Should I measure in inches or centimeters?",
        answer:
            "Use the unit system that matches the divisor you are applying. The 139 and 166 divisors expect inches and pounds; the 5,000 divisor expects centimeters and kilograms. Mixing units is the most common mistake: a box entered as 30 × 25 × 20 cm but divided by 139 produces a wildly wrong number. This calculator lets you switch units and converts internally, so you can enter a metric measurement and still see the imperial result.",
    },
    {
        question: "How do I avoid dimensional weight charges?",
        answer:
            "Reduce the box size, not just the weight. Choosing a carton that fits the item closely is usually the cheapest fix, because DIM weight is driven entirely by volume. Compare your box against the common carton sizes on this page and pick the smallest one that still protects the contents. For multi-package shipments, consolidating into fewer larger boxes can raise the DIM weight of a single package while lowering the total, so test both options before shipping.",
    },
    {
        question: "Are these dimensional weight divisors current?",
        answer:
            "They reflect the commonly published divisors — 139 for UPS and FedEx domestic, 166 for USPS, and 5,000 cm³/kg for DHL international — but carriers change divisors, rounding, and service-specific rules, and some services use different divisors entirely. Treat the result as a planning estimate and confirm the current divisor with your carrier or shipping platform before you print a label or quote a customer.",
    },
];
