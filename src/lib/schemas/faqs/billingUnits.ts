/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 billingUnitsFaqs（13 条，与页面可见 FAQ 严格 1:1；BL-155 精简答复控词数）
 * [POS]: src/lib/schemas/faqs/billingUnits.ts 医疗与康复计费单元 FAQPage 结构化问答
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";

export const billingUnitsFaqs: FAQItem[] = [
    {
        question: "How is a billing units calculator used under the Medicare 8-Minute Rule?",
        answer:
            "A billing units calculator totals direct timed minutes and applies Medicare's 8-minute threshold: 8+ minutes bill 1 unit, then each 15-minute midpoint adds one more via Units = FLOOR((Minutes + 7) / 15).",
    },
    {
        question: "How many billing units is 55 minutes or 60 minutes?",
        answer:
            "Both equal 4 billable units: the 4-unit bracket spans 53 to 67 timed minutes. A fifth unit unlocks at 68 minutes.",
    },
    {
        question: "How many units is 55 minutes?",
        answer:
            "55 minutes equals 4 billing units. The 4-unit bracket runs 53 to 67 minutes; the 10 minutes past 45 clear the 8-minute threshold for a fourth unit.",
    },
    {
        question: "How many units is 55 minutes for insurance reimbursement?",
        answer:
            "Under the Medicare 8-Minute Rule, 55 timed minutes bill as 4 units. Commercial payers using AMA rules may reimburse fewer, so confirm the rule first.",
    },
    {
        question: "What is the 8-minute rule cheat sheet?",
        answer:
            "8-22 minutes = 1 unit, 23-37 = 2, 38-52 = 3, 53-67 = 4, 68-82 = 5, 83-97 = 6, 98-112 = 7, 113-127 = 8. In a spreadsheet: =IF(A2<8,0,INT((A2+7)/15)).",
    },
    {
        question: "What is the Medicare 8-minute rule formula for Excel?",
        answer:
            "Enter =IF(A2<8,0,INT((A2+7)/15)) with timed minutes in A2: 7 returns 0 units, 8 returns 1, 38 returns 3, 55 returns 4. Multiply units by 0.25 for billing hours.",
    },
    {
        question: "What is the difference between the Medicare 8-Minute Rule and the AMA rule?",
        answer:
            "Medicare pools all timed CPT minutes to set allowed units and spreads leftovers across codes; commercial AMA substantial portion rules evaluate each CPT code separately.",
    },
    {
        question: "How do remainder minutes work when billing multiple CPT codes?",
        answer:
            "Pool the total first: 20 minutes of 97110 plus 18 minutes of 97140 is 38 minutes, or 3 units. Give each code one unit, then bill the third under 97110 for its 5-minute remainder.",
    },
    {
        question: "Do untimed evaluation codes count toward timed billing units?",
        answer:
            "No. Untimed codes such as evaluations (97161-97163) and mechanical traction (97012) bill one flat unit; only timed one-on-one procedures count toward the 8-minute pool.",
    },
    {
        question: "How many units is 55 minutes for Medicare billing?",
        answer:
            "4 units. Under Medicare billing, 55 timed minutes fall inside the 53-67 minute bracket, so the claim supports 4 billable units.",
    },
    {
        question: "How many units is 23 minutes?",
        answer:
            "2 units. 23 minutes is the first minute of the 23-37 minute bracket, which unlocks the second billable unit.",
    },
    {
        question: "How many units is 38 minutes?",
        answer: "3 units. 38 minutes opens the 38-52 minute bracket, which allows 3 billable units.",
    },
    {
        question: "What is the minimum time for 3 units?",
        answer: "38 minutes. You need at least 38 timed minutes to bill 3 units; 37 minutes still bills only 2 units.",
    },
];
