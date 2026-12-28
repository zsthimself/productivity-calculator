/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 salesFaqs
 * [POS]: src/lib/schemas/faqs/sales.ts 销售与业务拓展垂直行业 FAQPage 结构化问答
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";

export const salesFaqs: FAQItem[] = [
    {
        question: "What is the best productivity calculator for sales teams?",
        answer: "The best productivity calculator for sales teams measures three metrics together: Quota Attainment = (Actual Revenue ÷ Quota) × 100, Revenue per Rep = Closed Revenue ÷ Sales Reps, and Sales Velocity = (Opps × Win Rate % × ACV) ÷ Cycle Days, plus Sales per Selling Hour to spot CRM drag.",
    },
    {
        question: "What is Sales Velocity and why is it superior to static quota attainment?",
        answer: "Sales Velocity measures how quickly qualified opportunities move through your pipeline into closed-won revenue: Sales Velocity ($/Day) = (Number of Qualified Opportunities × Overall Win Rate % × Average Deal Size in $) ÷ Sales Cycle Length in Days. Unlike lagging quota metrics, sales velocity provides a predictive, real-time formula that highlights whether adjusting deal size, win rates, or sales cycle duration will yield the highest incremental ARR.",
    },
    {
        question: "How do you calculate sales per hour and sales labor efficiency?",
        answer: "Sales per hour evaluates the direct revenue productivity of rep selling time: Sales Per Hour ($/hr) = Total Closed Revenue ($) ÷ Total Active Selling Hours Worked. Because typical B2B account executives spend only 33% to 36% of their week on live selling activities (the remainder lost to CRM data entry, prospecting, and internal meetings), measuring sales per hour reveals whether automation or SDR support can unlock higher rep capacity.",
    },
    {
        question: "What is a healthy quota attainment percentage for B2B sales organizations?",
        answer: "According to standard SaaS benchmarks from the Bridge Group and Pavilion, a healthy sales organization targets 65% to 75% of sales reps meeting or exceeding 100% of their annual quota. If over 85% of reps hit quota, targets are likely set too low, capping enterprise potential; if fewer than 50% hit quota, territory design, lead qualification, or pricing structures are misaligned.",
    },
    {
        question: "How does sales rep ramp time impact quarterly productivity calculations?",
        answer: "Ramp time—the months required for a new sales hire to reach 100% quota capacity—typically averages 3.2 months for SMB inside sales, 4.8 months for Mid-Market reps, and 6 to 9 months for Enterprise AEs. During ramp periods, RevOps calculations must discount headcount capacity (e.g., month 1 at 0%, month 2 at 25%, month 3 at 50%, month 4 at 75%) to prevent inflated quota targets and unrealistic revenue forecasting.",
    },
    {
        question: "How do top revenue operations teams increase sales productivity without burning out reps?",
        answer: "Top RevOps leaders boost sales productivity by: 1) Streamlining CRM administrative overhead through automated logging and AI meeting summaries to expand active selling time beyond 40%; 2) Implementing strict ICP qualification gates to avoid wasting time on low-probability deals; 3) Standardizing playbooks and collateral for mid-stage pipeline velocity; and 4) Aligning compensation accelerators with high-margin multi-year contracts.",
    },
    {
        question: "What inputs does a sales productivity calculator need?",
        answer: "Six inputs cover almost every sales model: closed revenue for the period, the quota target, quota-carrying headcount, active selling hours, win rate, and average deal size with sales cycle length. Optional ramp discounts and fully loaded rep cost turn the raw ratio into a capacity and return-on-payroll decision.",
    },
    {
        question: "How do you calculate revenue per sales rep?",
        answer: "Revenue per rep = Total Closed Revenue ÷ Quota-Carrying Headcount. A team closing $6.4M with 8 AEs produces $800,000 per rep. Discount headcount for reps still in ramp so the ratio reflects true productive capacity rather than a hiring plan.",
    },
    {
        question: "What is the difference between sales per hour and revenue per rep?",
        answer: "Revenue per rep divides by people; sales per hour divides by active selling hours. The first answers a capacity question (how much revenue does one seat produce), the second answers a time-allocation question (how much revenue does one selling hour produce). Teams often improve the second without changing the first by removing CRM and meeting overhead.",
    },
    {
        question: "How does ramp time change revenue per rep?",
        answer: "A ramping rep contributes partial capacity. Applying a 0% / 25% / 50% / 75% monthly ramp curve to a new hire turns 4 nominal headcount into roughly 2.5 effective reps in the first quarter, which raises revenue per effective rep and prevents quota targets from being set against phantom capacity.",
    },
    {
        question: "Which sales productivity metrics should a small team track first?",
        answer: "Start with three: revenue per rep, sales per selling hour, and pipeline velocity. They are computable from a CRM export without a data team, and together they separate a capacity problem from a time-allocation problem or a pipeline-quality problem. Add quota attainment spread once the team exceeds about ten reps.",
    },
    {
        question: "How do you calculate sales productivity?",
        answer: "Sales productivity = Closed Revenue ÷ Active Selling Hours. A team closing $1,200,000 across 6 reps × 12 weeks × 40 hours × 35% active selling time (1,008 selling hours) produces $1,190.48 per selling hour; divide closed revenue by quota to read quota attainment, or by quota-carrying reps to read revenue per rep.",
    },
    {
        question: "What is a good sales productivity score?",
        answer: "A good sales productivity score is quota attainment of 100% or more for at least 65% to 75% of quota-carrying reps, paired with revenue per rep at or above the assigned quota and a payroll ROI multiple of 4x to 6x. Attainment below 80% signals a pipeline capacity deficit, while above 105% suggests quotas are set too low.",
    },
];
