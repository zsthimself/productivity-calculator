/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 percentToGoalFaqs 问答数组（8 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/percentToGoal.ts 为 /calculator/percent-to-goal 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const percentToGoalFaqs: FAQItem[] = [
    {
        question: "How do you calculate percent to goal?",
        answer:
            "Percent to goal is your completed value divided by the target value, multiplied by 100. If you have 400 units against a 1,000-unit target, attainment is 40%. The calculator also compares that number with the progress you should have made at this point in the period (days elapsed ÷ total days × 100), so 40% complete on day 10 of 30 is actually ahead of the 33.33% expected pace.",
    },
    {
        question: "How do you calculate the gap to your goal?",
        answer:
            "The remaining gap is the target minus what you have completed, floored at zero so an overachieved goal never shows a negative gap. With a 1,000 target and 400 completed, the gap is 600 units. Divide that gap by the remaining days in the period to see the daily pace you need from here, and subtract your current daily average to see the acceleration required.",
    },
    {
        question: "How do I project whether I will hit my goal?",
        answer:
            "Divide completed value by days elapsed to get your current daily rate, then multiply that rate by the total days in the period. The result is your projected end-of-period value, and dividing it by the target gives the projected attainment. If the projection lands at or above 100%, you are on track; if it lands below 100%, the gap shows how much extra daily output the rest of the period needs.",
    },
    {
        question: "How do I know if I am ahead or behind pace?",
        answer:
            "Compare attainment with expected progress. Expected progress is days elapsed divided by total days, so on day 15 of a 30-day period you should be at 50%. An attainment above 50% is ahead of pace, and an attainment below 50% is behind pace. The calculator prints the pace delta in points, plus a status label (Goal Reached, Ahead of Pace, On Track or Behind Pace) so you can read the result at a glance.",
    },
    {
        question: "How much do I need to increase daily output to catch up?",
        answer:
            "Required daily rate is remaining gap divided by remaining days. With 600 units left and 20 days remaining, you need 30 units per day. If your current daily rate is 20 units, the daily acceleration is +10 units, a 50% lift. The calculator shows both the daily units and the percent increase so you can judge whether the catch-up plan is realistic.",
    },
    {
        question: "Can I track multiple goals at the same time?",
        answer:
            "Yes. The multi-goal table lets you add as many goals as you need — revenue, units shipped, signups, sessions or tasks — each with its own target, completed value, total days and elapsed days. Every row gets its own attainment, gap, required daily rate, projected attainment and status, and the full table exports to CSV for a weekly review or board update.",
    },
    {
        question: "Why is my projected attainment different from my current attainment?",
        answer:
            "Current attainment is a snapshot of what you have completed so far. Projected attainment extrapolates your current daily average across the whole period. Early in a period a strong week can push the projection above 100%, and a slow week can pull it below. Comparing both numbers tells you whether the pace is sustainable rather than just whether today looks good.",
    },
    {
        question: "What should I do when a goal is behind pace?",
        answer:
            "First check the required daily rate and acceleration — a small daily lift is easy to schedule, while a very large lift means the target or the timeline needs to change. Then break the remaining gap into weekly milestones, remove the biggest bottleneck in the daily workflow, and re-run the calculator at the end of each week so the projection reflects the new pace instead of the old one.",
    },
];
