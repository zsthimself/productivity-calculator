/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 generalFaqs
 * [POS]: src/lib/schemas/faqs/general.ts 通用生产力（产出÷工时、班次效率、每工时营收）FAQPage 结构化问答
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";

export const generalFaqs: FAQItem[] = [
    {
        question: "What does a general productivity calculator measure?",
        answer: "A general productivity calculator measures how much output a workplace produces for each unit of input. The baseline formula is Productivity = Total Output ÷ Total Input, where output is units, tasks, or revenue and input is usually worked hours. The result is an output-per-hour rate that can be compared across teams, shifts, and weeks without any industry-specific assumptions.",
    },
    {
        question: "What is the difference between output per hour and efficiency ratio?",
        answer: "Output per hour is a volume measure: units produced divided by hours worked. An efficiency ratio is a comparison measure: actual output divided by a standard or target output for the same hours. A crew that produces 90 units in 8 hours has an output rate of 11.25 units per hour, and if the standard is 100 units for that shift, the efficiency ratio is 90%. Both numbers are useful because the rate shows capacity while the ratio shows performance against a plan.",
    },
    {
        question: "How do I calculate revenue per worked hour?",
        answer: "Divide revenue attributed to the work by the total hours worked to produce it. A team that generates $6,000 of billable revenue across 52 total hours, including review calls and rework, earns $115.38 per worked hour rather than the $150 per hour that the billable scope alone suggests. Include every hour that the work consumed, not only the hours that were invoiced.",
    },
    {
        question: "Should I use paid hours or productive hours as the input?",
        answer: "Pick one definition and keep it consistent. Gross paid hours include paid breaks, training, and huddles, while net productive hours count only direct production time. Mixing the two across periods creates phantom efficiency spikes. For client-billing work, track unbillable documentation separately so capacity planning stays honest.",
    },
    {
        question: "What is a good output per hour benchmark?",
        answer: "There is no universal number because the unit of output changes by industry. Warehouse teams track units per hour, support teams track tickets per hour, and agencies track revenue per worked hour. The useful benchmark is your own trailing average for the same work type, then an improvement target such as 5% to 10% per quarter. Comparing against an unrelated industry average tells you nothing actionable.",
    },
    {
        question: "When should I switch to a multifactor or total factor model?",
        answer: "Stay with output per worked hour while labor is the dominant input and the output unit is stable. Move to a multifactor or total factor model when capital, materials, or software costs change materially between periods, or when you need to separate efficiency gains from simply adding equipment. Our dedicated Total Factor Productivity Calculator covers Cobb-Douglas and index-based models for that case.",
    },
];
