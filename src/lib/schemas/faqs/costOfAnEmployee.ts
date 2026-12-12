/**
 * [INPUT]: FAQItem 类型
 * [OUTPUT]: 导出 costOfAnEmployeeFaqs 问答数组
 * [POS]: src/lib/schemas/faqs/costOfAnEmployee.ts 为 /calculator/cost-of-an-employee 提供 FAQPage 结构化数据
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { FAQItem } from "./types";

export const costOfAnEmployeeFaqs: FAQItem[] = [
    {
        question: "What is the true cost of an employee?",
        answer:
            "The true cost of an employee is base pay plus every employer-side expense required to keep that person on payroll: employer FICA (7.65%), FUTA and SUTA unemployment taxes, workers compensation insurance, health insurance, retirement match, and overhead such as equipment, software, and workspace. For most US employers the total lands between 1.25x and 1.40x base pay, so a $65,000 salary often costs $81,000 to $91,000 per year.",
    },
    {
        question: "How do you calculate the employer burden multiplier?",
        answer:
            "Divide the total annual employee cost by the annual base pay. If a $65,000 salary carries $20,475 in taxes, benefits, and overhead, the total is $85,475 and the burden multiplier is 1.32x. That multiplier is the number finance teams use to convert a salary line into a fully loaded budget line.",
    },
    {
        question: "What is included in employer FICA?",
        answer:
            "Employer FICA is 7.65% of taxable wages: 6.2% for Social Security up to the annual wage base and 1.45% for Medicare on all wages. An additional 0.9% Medicare surtax applies to employee wages above $200,000, and that surtax is withheld from the employee rather than paid by the employer. A $65,000 salary produces about $4,972.50 in employer FICA.",
    },
    {
        question: "How much do FUTA and SUTA cost per employee?",
        answer:
            "Federal FUTA is 6.0% on the first $7,000 of wages per employee, but the standard 5.4% credit for state unemployment tax reduces the effective federal rate to 0.6%, or $42.00 per employee per year at most. State unemployment tax (SUTA) is charged on a wage base that varies by state, commonly $7,000 to $30,000, at an experience-rated rate that can run from under 1% to over 6%. Many employers budget a blended 1.0% to 2.0% of total wages for both taxes.",
    },
    {
        question: "Is a 1099 contractor cheaper than a W-2 employee?",
        answer:
            "Not always. A contractor invoice rate looks higher, but the contractor absorbs their own taxes, insurance, and downtime, and the employer avoids payroll taxes, benefits, and overhead. The break-even test is simple: compare the fully burdened W-2 cost per productive hour with the contractor rate per billable hour. A $65,000 W-2 employee at a 1.32x multiplier costs about $41.09 per hour at 2,080 hours, so a $55.00 contractor rate is more expensive per hour and carries misclassification risk if the worker is actually supervised like an employee.",
    },
    {
        question: "What is a typical burden rate by industry?",
        answer:
            "Professional services and software employers often run 1.20x to 1.30x because benefits are generous and workers compensation is cheap. Manufacturing, warehousing, and healthcare run 1.30x to 1.45x because workers compensation rates, shift premiums, and safety costs are higher. Retail and hospitality can exceed 1.45x once high turnover, training time, and statutory sick leave are counted.",
    },
    {
        question: "Does this cost of an employee calculator include employee-side taxes?",
        answer:
            "No. The calculator measures employer cost only. Employee federal, state, and local income taxes, the employee half of FICA, and employee benefit contributions are withheld from gross pay and never reach the employer budget line. Use the total annual employee cost output as the loaded cost for budgeting, pricing, and headcount planning.",
    },
];
