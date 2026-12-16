/**
 * @INPUT: FAQItem 类型
 * @OUTPUT: 导出 hoursTrackerFaqs 问答数组（6 条，与页面可见 FAQ 严格一致）
 * @POS: src/lib/schemas/faqs/hoursTracker.ts 为 /calculator/hours-tracker 提供 FAQPage 结构化数据
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const hoursTrackerFaqs: FAQItem[] = [
    {
        question: "What is an hours tracker?",
        answer:
            "An hours tracker is a log where you record when you started work, when you stopped, and how long you were on break, so the tool can total your worked hours for a day, a week, or a pay period. This hours tracker keeps every row in your browser, shows total and billable hours in both HH:MM and decimal formats, and exports the whole log as a CSV timesheet you can hand to payroll or a client.",
    },
    {
        question: "How do I calculate work hours from start and end times?",
        answer:
            "Subtract the start time from the end time to get the gross shift length, then subtract the unpaid break minutes to get net worked time. A 09:00 to 17:00 shift is 480 gross minutes; deduct a 30-minute break and you have 450 net minutes, which is 7.5 decimal hours or 07:30 on the clock. This tracker does that math for every row automatically.",
    },
    {
        question: "How do I track a shift that crosses midnight?",
        answer:
            "Enter the start and end times exactly as they appear on the clock. When the end time is earlier than the start time, the tracker treats the shift as an overnight shift and adds a full 24 hours before subtracting, so a 22:00 to 02:30 shift is 270 minutes (4.5 hours) rather than a negative number. Overnight rows are flagged so you can spot them before exporting.",
    },
    {
        question: "How do I convert HH:MM to decimal hours?",
        answer:
            "Divide the minutes by 60 and add them to the whole hours. 07:30 becomes 7 + 30/60 = 7.5 decimal hours, and 07:45 becomes 7.75. Payroll systems and invoice templates usually want decimal hours because they multiply cleanly by an hourly rate, which is why this tracker shows both formats side by side.",
    },
    {
        question: "Can I export my hours tracker to Excel?",
        answer:
            "Yes. The Export timesheet button downloads hours-tracker-timesheet.csv with one row per log entry — date, task, start, end, break minutes, net hours in HH:MM, net hours in decimal, billable flag, hourly rate, and amount — plus a TOTAL row. CSV files open directly in Excel, Google Sheets, and Numbers, and task labels containing commas or quotation marks are escaped correctly so the columns stay aligned.",
    },
    {
        question: "Is my hours tracker data private?",
        answer:
            "Yes. Every row you enter stays in this browser's localStorage and is never sent to a server, so the log survives a page refresh but does not sync across devices or browsers. Clearing the log, clearing site data, or using a private browsing window removes it. Use the CSV export if you need a durable copy or want to move the log to another machine.",
    },
];
