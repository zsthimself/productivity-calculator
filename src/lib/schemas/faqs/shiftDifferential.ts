/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 shiftDifferentialFaqs 问答数组（9 条，与页面可见 FAQ 严格 1:1 一致，覆盖 night differential / night time differential pay / shift differential pay chart）
 * [POS]: src/lib/schemas/faqs/shiftDifferential.ts 为 /calculator/shift-differential 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const shiftDifferentialFaqs: FAQItem[] = [
    {
        question: "What is a shift differential?",
        answer:
            "A shift differential is extra pay for working an undesirable shift, usually evenings, nights, weekends, or holidays. It is expressed either as a percentage of the base hourly rate, such as 10% or 15%, or as a flat dollar amount added per hour, such as $2.50 per hour. The differential is a wage premium, not a bonus, so it is paid on every hour of the qualifying shift.",
    },
    {
        question: "How do you calculate a percentage shift differential?",
        answer:
            "Multiply the base hourly rate by the differential percentage to get the premium per hour, then add it to the base rate. At $24.00 per hour with a 15% night differential, the premium is $3.60 and the effective shift rate is $27.60. For 24 night hours in a week the differential bonus pay is $86.40 on top of base earnings.",
    },
    {
        question: "Is a flat dollar differential or a percentage differential better?",
        answer:
            "A flat dollar differential is simpler to audit and costs the same for every employee, but it shrinks as a share of pay as wages rise. A percentage differential scales automatically with the base rate, which keeps the incentive proportional across job grades. Most hospitals and manufacturers use percentages for graded roles and flat dollars for entry-level roles, and either form must be included in the regular rate for overtime purposes.",
    },
    {
        question: "Does shift differential count toward overtime pay?",
        answer:
            "Yes. Under the FLSA, shift differentials and other non-discretionary premiums are part of the regular rate. When an employee works more than 40 hours in a workweek, overtime is calculated on the weighted regular rate, which is total straight-time earnings divided by total hours worked. Only the half-time premium on top of that rate is added for overtime hours.",
    },
    {
        question: "How is the FLSA weighted regular rate calculated for a split shift?",
        answer:
            "Add all straight-time earnings for the workweek, including base pay and shift premiums, and divide by total hours worked. A 44-hour week with 24 day hours at $24.00 and 20 night hours at $27.60 produces $1,128.00 in straight-time earnings and a weighted regular rate of $25.64. Overtime pay for the 4 hours above 40 is 0.5 times $25.64 times 4, or $51.27, because the straight-time value of those hours is already inside the $1,128.00.",
    },
    {
        question: "What are typical shift differential rates?",
        answer:
            "Hospitals commonly pay 10% to 20% for evening and night nursing shifts, sometimes as a flat $2.00 to $5.00 per hour. Manufacturing and warehouse operations often use $1.50 to $3.50 per hour for second and third shift. Weekend differentials in retail and logistics usually run 5% to 15%, and holiday differentials can reach double time under a collective bargaining agreement.",
    },
    {
        question: "Are shift differentials taxable and reported separately?",
        answer:
            "Yes, shift differentials are taxable wages and are subject to federal, state, and local income tax plus FICA. Many payroll systems report them on a separate earnings code so the premium can be tracked for costing and for the regular rate calculation. Keep the differential on a distinct code so the overtime regular rate can be rebuilt during an audit.",
    },
    {
        question: "How does night differential or night time differential pay work?",
        answer:
            "Night differential (also called night time differential pay) adds a percentage or flat dollar premium to hours worked during late-evening or overnight windows, commonly 11 PM to 7 AM. Employers set the rate by policy or union contract—federal FLSA law does not require night differential, but once offered, it must be included in the weighted regular rate whenever total hours exceed 40 in a workweek.",
    },
    {
        question: "What does a typical 2026 shift differential pay chart look like?",
        answer:
            "On a typical 2026 shift differential pay chart, 2nd shift (evening) averages $1.50 to $3.00/hr (8%–12%), 3rd shift (night) runs $2.50 to $4.50/hr (12%–18%), weekend shifts run $2.00 to $5.00/hr (10%–20%), and hospital RN night shifts average $3.50 to $6.00/hr (15%–20%). These figures are industry reference ranges only, not legally mandated pay standards.",
    },
];
