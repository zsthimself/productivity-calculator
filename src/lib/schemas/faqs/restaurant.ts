/**
 * [INPUT]: 依赖 ./types 的 FAQItem
 * [OUTPUT]: 导出 restaurantFaqs（10 条，页面可见 FAQ 直接 map 本数组，保证与 FAQPage JSON-LD 1:1；BL-155 精简答复控词数）
 * [POS]: src/lib/schemas/faqs/restaurant.ts 餐饮门店经营、RevPASH 与餐厅人工成本垂直行业 FAQPage 结构化问答
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";

export const restaurantFaqs: FAQItem[] = [
    {
        question: "What is the formula for calculating restaurant productivity and RevPASH?",
        answer: "RevPASH = Total Food & Beverage Revenue ÷ Available Seat Hours, where Available Seat Hours = Dining Seats × Operating Hours. An 80-seat room open 4 hours with $4,800 in sales earns $15.00 per seat hour. SPLH = Gross Sales ÷ Labor Hours and table turns = Covers ÷ Seats.",
    },
    {
        question: "How do you calculate restaurant labor cost percentage and prime cost?",
        answer: "Labor Cost % = Total Payroll & Benefits ÷ Gross Sales × 100. Prime Cost = Total Labor + Food & Beverage COGS; keep prime cost under 55% to 60% of sales.",
    },
    {
        question: "What is RevPASH and what is a good restaurant benchmark?",
        answer: "RevPASH (Revenue Per Available Seat Hour) comes from Cornell hospitality research. Benchmarks: fast casual $22–$45, casual dining $16–$28, fine dining $12–$22 per seat hour.",
    },
    {
        question: "How do table turn times affect restaurant seating productivity and daily covers?",
        answer: "Cutting turn time by 12 minutes adds 0.4 to 0.7 turns per table at peak. In an 80-seat room with a $35 check, half a turn adds 40 covers a night — about $1,400 daily.",
    },
    {
        question: "What are standard restaurant labor cost benchmarks for front-of-house and back-of-house staff?",
        answer: "NRA surveys put labor at 28% to 34% of sales: back of house 14% to 18%, front of house 10% to 13%, salaried management 4% to 6%. Above 35% signals overstaffing or low volume.",
    },
    {
        question: "How can restaurant operators increase kitchen ticket throughput and reduce food waste?",
        answer: "Use kitchen display timers, prep batches tied to POS forecasts, cross-trained line cooks, weekly plate-waste audits and standard portion scoops to hold cook times under 10 to 14 minutes and waste below 3% to 4%.",
    },
    {
        question: "How do you calculate RevPASH step by step?",
        answer: "Count seats, multiply by service hours to get available seat hours, then divide window revenue by seat hours. A 60-seat room open 5 hours has 300 seat hours; $6,300 yields $21.00.",
    },
    {
        question: "What is the difference between RevPASH and RevPAR?",
        answer: "RevPASH divides dining revenue by available seat hours for restaurants and venues; RevPAR divides room revenue by available room nights for hotels.",
    },
    {
        question: "How often should a restaurant track RevPASH?",
        answer: "By service window daily, by weekday weekly, and by season quarterly; re-measure for two to four weeks after any menu, turn-time or reservation change.",
    },
    {
        question: "How do you improve RevPASH without adding seats?",
        answer: "Shorten turn time, raise average check with high-margin add-ons, and fill slow windows with a bar menu or early-dining pricing.",
    },
];
