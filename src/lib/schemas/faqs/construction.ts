/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 constructionFaqs
 * [POS]: src/lib/schemas/faqs/construction.ts 建筑工程与施工班组垂直行业 FAQPage 结构化问答
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";

export const constructionFaqs: FAQItem[] = [
    {
        question: "How do you calculate construction labor productivity?",
        answer: "Construction labor productivity is calculated as the ratio of work units completed to total labor hours expended: Productivity Rate = Output Units ÷ Total Man-Hours worked (e.g., cubic yards of concrete per man-hour, square feet of drywall per hour). Estimators also calculate the inverse Unit Rate: Man-Hours per Unit (mh/unit = Total Labor Hours ÷ Output Units), which directly dictates jobsite labor pricing.",
    },
    {
        question: "What are standard labor productivity rates in construction?",
        answer: "Standard industry benchmarks derived from RSMeans and CII (Construction Industry Institute) include: 1. Concrete Slab Pouring & Finishing: 0.8 to 1.2 man-hours per cubic yard (0.83–1.25 yd³/mh); 2. Brick & Block Masonry: 12 to 16 man-hours per 1,000 standard bricks (62–83 bricks/mh); 3. Structural Steel Erection: 8 to 14 man-hours per ton; 4. Commercial Drywall & Metal Framing: 25 to 35 square feet per man-hour (0.028–0.040 mh/sq ft).",
    },
    {
        question: "How do you measure crew productivity and daily velocity on a jobsite?",
        answer: "Crew daily velocity measures the total physical production a specialized crew completes during one standard shift: Daily Crew Output = Crew Size × Working Shift Hours × Average Productivity Rate (Units/mh). Dividing remaining project scope by daily crew velocity yields the net working days required, enabling project managers to detect schedule slippage before critical path milestones are compromised.",
    },
    {
        question: "What is the Cost Performance Index (CPI) in construction projects?",
        answer: "The Cost Performance Index (CPI) is an Earned Value Management (EVM) metric indicating labor cost efficiency: CPI = Earned Value (EV) ÷ Actual Cost (AC), where Earned Value is budgeted cost of work completed and Actual Cost is incurred payroll. A CPI greater than 1.0 indicates work is completing under budget; a CPI below 1.0 alerts superintendents that labor overruns are eroding project contingency.",
    },
    {
        question: "What are the primary causes of low productivity on construction jobsites?",
        answer: "Research by the Construction Industry Institute (CII) shows the top five productivity drains are: 1. Crew stacking and trade trade congestion (loss of 15%–30% efficiency); 2. Material handling and horizontal/vertical travel delays (up to 40% non-wrench time); 3. Rework due to drawing conflicts or design RFIs; 4. Inadequate supervisor daily planning; and 5. Adverse weather disruptions without staging contingencies.",
    },
    {
        question: "How can general contractors improve construction labor productivity using Lean Construction?",
        answer: "Contractors achieve 20% to 35% productivity gains by adopting Lean Construction principles: 1. Prefabrication and modular sub-assemblies to shift hazardous jobsite work into controlled factory conditions; 2. The Last Planner System (LPS) with daily 15-minute subcontractor huddles; 3. Just-In-Time (JIT) material delivery directly to installation floors; 4. 5S jobsite organization to minimize walking waste; and 5. Digital mobile time-tracking to record production quantities daily.",
    },
    {
        question: "What is the construction labor output ratio?",
        answer: "The labor output ratio is output units divided by total labor hours — for example, 55 cubic yards of concrete placed in 50 man-hours gives an output ratio of 1.10 yd³ per man-hour. Its inverse is the unit rate: labor hours divided by output units (50 ÷ 55 = 0.91 man-hours per cubic yard). Bidders usually price from the unit rate, while superintendents track the output ratio because it reads in the same direction as productivity gains.",
    },
    {
        question: "What are typical earthwork and masonry productivity rates?",
        answer: "Field benchmarks from RSMeans and CII place bulk excavator earthwork at roughly 10 to 18 cubic yards per man-hour, trench excavation at 2 to 4 yd³ per man-hour, cast-in-place concrete at 0.85 to 1.15 man-hours per cubic yard, CMU block laying at 12 to 16 man-hours per 100 blocks, and brick masonry at 12 to 16 man-hours per 1,000 bricks. Access, soil type, elevation and staging can move these rates by 30% or more, so treat them as a baseline and adjust for site conditions.",
    },
    {
        question: "How much should weather delays discount construction productivity?",
        answer: "Apply a weather delay discount to the baseline output rate: Weather-Adjusted Output = Baseline Output × (1 − Weather Loss %). Typical planning discounts are 0% to 5% for clear dry days, 10% to 20% for light rain, 30% to 50% for heavy rain that halts concrete or steel work, 15% to 25% for extreme heat above 95°F, 10% to 20% for freezing conditions, and up to 100% for steel erection when sustained wind exceeds 25 mph. Build the expected number of lost weather days into the schedule instead of treating them as surprises.",
    },
    {
        question: "How do you convert output per hour into crew days?",
        answer: "Multiply the crew size by the working hours in a shift to get crew man-hours per day, then multiply by the output ratio (units per man-hour) to get daily crew output. Divide the remaining scope by daily crew output to get the working days required. For example, a 6-person crew working 8 hours at 1.10 yd³ per man-hour places 52.8 yd³ per day, so a 300 yd³ pour takes about 5.7 working days before weather and staging allowances.",
    },
];
