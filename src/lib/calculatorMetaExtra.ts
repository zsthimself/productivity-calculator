/**
 * @INPUT: 纯静态 slug 元数据（badge / H1 前后缀 / meta / keywords），无 React 依赖
 * @OUTPUT: 导出 MILITARY_PAY_2027_META / HOURS_TRACKER_META / LOTTERY_TAX_META / DIMENSIONAL_WEIGHT_META / TAKE_HOME_PAY_META / EXEMPT_STATUS_META /
 *          PERCENT_TO_GOAL_META / BILLABLE_HOURS_META / CONTRACTOR_VS_EMPLOYEE_META / EMPLOYEE_BURDEN_RATE_META /
 *          EMPLOYEE_UTILIZATION_META / WORK_EFFICIENCY_META / LAWN_MOWING_COST_META / HANDYMAN_PRICING_META，供 calculatorMeta 合并进 INDUSTRY_SUITE_META
 * @POS: src/lib 的纯数据层扩展模块；把新增套件元数据从 calculatorMeta 主表拆出，避免主表继续膨胀
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

import type { IndustrySuiteMeta } from "./calculatorMeta";

export const MILITARY_PAY_2027_META: IndustrySuiteMeta = {
    badgeText: "Military Pay & 2027 Raise Suite",
    titlePrefix: "Military Pay Chart 2027",
    titleSuffix: "Raise Calculator & Pay Table",
    subtitle:
        "Verified Jan 2, 2027 status: compare the 3.6% statutory ECI baseline, H.R. 11244 (6%/5%), and Alt. Pay Plan (7%/6%/5%) from DFAS 2026 rates plus official 2027 BAS.",
    metaTitle: "Military Pay Chart 2027: Raise Calculator & Pay Table",
    metaDescription:
        "Military pay chart 2027: compare 3.6% ECI default, 6%/5% NDAA bill, and 7%/6%/5% alt plan from DFAS 2026 rates with official 2027 BAS & CSV export.",
    keywords: [
        "military pay chart 2027",
        "2027 military pay raise",
        "military pay chart",
        "military pay calculator",
        "2027 military pay table",
        "military basic pay chart",
        "military pay raise calculator",
    ],
};

export const HOURS_TRACKER_META: IndustrySuiteMeta = {
    badgeText: "Timesheet & Work Hours Suite",
    titlePrefix: "Hours Tracker",
    titleSuffix: "Log Daily Work Hours & Export Timesheet",
    subtitle:
        "Log each day in seconds, handle overnight shifts and unpaid breaks automatically, and export a clean timesheet with total and billable hours.",
    metaTitle: "Hours Tracker – Log Daily Work Hours & Export Timesheet",
    metaDescription:
        "Free hours tracker: log daily work hours with start, end and break minutes, see total and billable hours in HH:MM and decimal, and export a CSV timesheet.",
    keywords: [
        "hours tracker",
        "work hours tracker",
        "daily hours log",
        "timesheet export",
        "work hours log template",
        "billable hours tracker",
        "hours worked tracker",
    ],
};

export const LOTTERY_TAX_META: IndustrySuiteMeta = {
    badgeText: "Lottery Payout & Tax Suite",
    titlePrefix: "Lottery Tax",
    titleSuffix: "Calculator",
    subtitle:
        "Compare a lottery lump sum against the 30-year graduated annuity, see why 24% federal withholding is not your final tax bill, and check your state's lottery tax rate.",
    metaTitle: "Lottery Tax Calculator: Lump Sum vs Annuity & State Tax",
    metaDescription:
        "Free lottery tax calculator. Compare lump sum vs 30-year annuity, see 24% federal withholding against your real federal tax, and add state lottery tax.",
    keywords: [
        "lottery tax calculator",
        "lottery lump sum vs annuity",
        "lottery winnings tax calculator",
        "how much tax on lottery winnings",
        "lottery annuity calculator",
        "state lottery tax rates",
        "lottery payout calculator",
    ],
};

export const DIMENSIONAL_WEIGHT_META: IndustrySuiteMeta = {
    badgeText: "Parcel DIM & Billable Weight Suite",
    titlePrefix: "Dimensional Weight Calculator",
    titleSuffix: "(DIM Weight) – in, cm, kg, lb",
    subtitle:
        "Calculate DIM weight from package dimensions, compare UPS, FedEx, USPS and DHL divisors, and get the billable weight for a single box or a multi-package shipment.",
    metaTitle: "Dimensional Weight Calculator: UPS, FedEx, USPS & DHL DIM",
    metaDescription:
        "Free dimensional weight calculator (DIM weight) in inches, centimeters, kilograms and pounds. Compare UPS, FedEx, USPS and DHL divisors and billable weight.",
    keywords: [
        "dimensional weight calculator",
        "dim weight calculator",
        "ups dimensional weight",
        "billable weight calculator",
        "dimensional weight formula",
        "package volume weight calculator",
    ],
};

export const TAKE_HOME_PAY_META: IndustrySuiteMeta = {
    badgeText: "Take Home Pay & 50-State Net Salary Suite",
    titlePrefix: "Take Home Pay Calculator:",
    titleSuffix: "50-State Net Salary (2026)",
    subtitle:
        "This take home pay calculator turns a salary or hourly rate into net annual, monthly, biweekly and weekly pay after 2026 federal tax, FICA and state income tax, then compares all 50 states + DC.",
    metaTitle: "Take Home Pay Calculator: 50-State Net Salary (2026)",
    metaDescription:
        "Free take home pay calculator for 2026. See net annual, monthly, biweekly and weekly pay after federal tax, FICA and state income tax in all 50 states.",
    keywords: [
        "take home pay calculator",
        "take home pay by state",
        "net pay calculator",
        "paycheck calculator 2026",
        "salary after tax calculator",
        "state income tax calculator",
        "biweekly pay calculator",
    ],
};

export const EXEMPT_STATUS_META: IndustrySuiteMeta = {
    badgeText: "FLSA Exemption Screening Suite",
    titlePrefix: "Exempt vs Non-Exempt Calculator",
    titleSuffix: "FLSA Salary & Duties Test",
    subtitle:
        "Run the FLSA salary basis, salary level and duties tests in order, compare federal and state salary thresholds, and estimate the overtime exposure of a misclassified role.",
    metaTitle: "Exempt vs Non-Exempt Calculator: FLSA Salary & Duties Test",
    metaDescription:
        "Free exempt vs non-exempt calculator. Check the FLSA salary basis, salary level and duties tests, compare state thresholds, and estimate overtime exposure.",
    keywords: [
        "exempt vs non-exempt calculator",
        "flsa exemption calculator",
        "exempt employee calculator",
        "salary threshold calculator",
        "exempt vs non exempt",
        "white collar exemption test",
        "flsa salary level test",
    ],
};

export const PERCENT_TO_GOAL_META: IndustrySuiteMeta = {
    badgeText: "Goal Tracking & Pace Suite",
    titlePrefix: "Percent to Goal",
    titleSuffix: "Calculator",
    subtitle:
        "Track target progress against expected pace, see the remaining gap, and project whether your current daily rate will hit the goal by the end of the period.",
    metaTitle: "Percent to Goal Calculator – Track Target Progress & Gap",
    metaDescription:
        "Free percent to goal calculator. Track target progress against expected pace, see the remaining gap, project end-of-period attainment, and export a multi-goal CSV.",
    keywords: [
        "percent to goal calculator",
        "goal progress calculator",
        "progress toward goal calculator",
        "percent of goal calculator",
        "goal tracking calculator",
        "target progress calculator",
        "gap to goal calculator",
    ],
};

export const BILLABLE_HOURS_META: IndustrySuiteMeta = {
    badgeText: "Billable Utilization & Realization Suite",
    titlePrefix: "Billable Hours",
    titleSuffix: "Calculator",
    subtitle:
        "Turn total, billable and invoiced hours into utilization, realization, effective hourly rate and annualized revenue, with 6-minute and 15-minute rounding comparisons.",
    metaTitle: "Billable Hours Calculator – Realization, Rate & Revenue",
    metaDescription:
        "Free billable hours calculator. Measure billable utilization, realization rate, effective hourly rate and annualized revenue, and compare 6-minute vs 15-minute billing increments.",
    keywords: [
        "billable hours calculator",
        "billable utilization calculator",
        "realization rate calculator",
        "effective hourly rate calculator",
        "billable hours tracker",
        "6 minute billing calculator",
        "attorney billable hours calculator",
    ],
};

export const CONTRACTOR_VS_EMPLOYEE_META: IndustrySuiteMeta = {
    badgeText: "W-2 vs 1099 Cost Comparison Suite",
    titlePrefix: "Contractor vs Employee Cost",
    titleSuffix: "Calculator",
    subtitle:
        "Compare a W-2 employee's fully loaded cost — salary, employer FICA, FUTA/SUTA, health, 401(k), PTO and equipment — against a 1099 contractor quote and find the breakeven hourly multiplier.",
    metaTitle: "Contractor vs Employee Cost Calculator (2026 W-2 vs 1099)",
    metaDescription:
        "Free contractor vs employee cost calculator for 2026. Compare W-2 employer FICA, FUTA/SUTA, health, 401(k) and PTO against a 1099 hourly rate and find the breakeven multiplier.",
    keywords: [
        "contractor vs employee cost calculator",
        "w2 vs 1099 calculator",
        "1099 vs w2 cost comparison",
        "contractor cost calculator",
        "employee vs contractor calculator",
        "breakeven contractor rate",
        "true cost of an employee",
    ],
};

export const EMPLOYEE_BURDEN_RATE_META: IndustrySuiteMeta = {
    badgeText: "Fully Loaded Labor Cost Suite",
    titlePrefix: "Employee Burden Rate",
    titleSuffix: "Calculator",
    subtitle:
        "Add payroll taxes, workers comp, health insurance, benefits, paid leave and training to direct wages to get burden rate, fully loaded hourly cost and the burden multiplier.",
    metaTitle: "Employee & Payroll Burden Rate Calculator (True Labor Cost)",
    metaDescription:
        "Free employee burden rate & payroll burden calculator: add FICA, FUTA/SUTA, workers comp and benefits to find true fully-burdened hourly labor cost.",
    keywords: [
        "employee burden rate calculator",
        "burden rate calculator",
        "fully loaded labor cost calculator",
        "labor burden calculator",
        "employee burden multiplier",
        "fully loaded hourly cost",
        "payroll burden rate",
    ],
};

export const EMPLOYEE_UTILIZATION_META: IndustrySuiteMeta = {
    badgeText: "Team Capacity & Utilization Suite",
    titlePrefix: "Employee Utilization",
    titleSuffix: "Calculator",
    subtitle:
        "Turn team size, weekly hours, PTO and billable hours into billable utilization, total productive utilization, the hours gap to a 75%-85% target, and the dollar opportunity cost of unused capacity.",
    metaTitle: "Employee Utilization Calculator – Capacity & Billable Rate",
    metaDescription:
        "Free employee utilization calculator. Measure individual and team billable utilization, total productive utilization, the hours gap to target and the monthly and annual dollar cost of unused capacity.",
    keywords: [
        "employee utilization calculator",
        "billable utilization calculator",
        "team utilization calculator",
        "capacity utilization calculator",
        "utilization rate calculator",
        "productive utilization calculator",
        "unused capacity cost calculator",
    ],
};

export const WORK_EFFICIENCY_META: IndustrySuiteMeta = {
    badgeText: "Standard vs Actual Time Suite",
    titlePrefix: "Work Efficiency",
    titleSuffix: "Calculator",
    subtitle:
        "Compare standard hours allowed against actual hours worked, separate rework and downtime losses, and see gross efficiency, net first-pass efficiency and hidden labor cost per batch.",
    metaTitle: "Work Efficiency Calculator – Standard vs Actual Hours",
    metaDescription:
        "Free work efficiency calculator. Compare standard hours allowed with actual hours worked, subtract rework and downtime, and get gross efficiency, net first-pass efficiency and hidden labor cost.",
    keywords: [
        "work efficiency calculator",
        "standard hours vs actual hours",
        "standard hour calculator",
        "labor efficiency calculator",
        "first pass efficiency calculator",
        "rework cost calculator",
        "downtime cost calculator",
    ],
};

export const LAWN_MOWING_COST_META: IndustrySuiteMeta = {
    badgeText: "Lawn Care Pricing & Route Suite",
    titlePrefix: "Lawn Mowing Cost",
    titleSuffix: "Calculator",
    subtitle:
        "Quote any lawn in square feet or acres with grass height, slope and obstacle multipliers, trimming, blowing and bagging add-ons, frequency discounts and a full contractor cost breakdown.",
    metaTitle: "Lawn Mowing Cost Calculator: Price Per Acre & Sq Ft",
    metaDescription:
        "Free lawn mowing cost calculator. Quote lawns per square foot or acre with grass height, slope and obstacle multipliers, add-ons and season discounts.",
    keywords: [
        "lawn mowing cost calculator",
        "lawn mowing price calculator",
        "lawn care cost per acre",
        "lawn mowing cost per square foot",
        "lawn mowing estimate calculator",
        "lawn service pricing calculator",
        "mowing quote calculator",
    ],
};

export const HANDYMAN_PRICING_META: IndustrySuiteMeta = {
    badgeText: "Flat Rate & Markup Pricing Suite",
    titlePrefix: "Handyman Pricing",
    titleSuffix: "Calculator",
    subtitle:
        "This handyman pricing calculator turns target hourly rate, estimated hours, helpers, material markup, mileage and overhead into a flat-rate quote, with a minimum service call fee floor and net profit per hour.",
    metaTitle: "Handyman Pricing Calculator: Hourly & Flat Rate Estimator",
    metaDescription:
        "Free handyman pricing calculator. Turn hourly rate, hours, helpers, material markup, mileage and overhead into a flat-rate quote with a minimum service fee.",
    keywords: [
        "handyman pricing calculator",
        "handyman hourly rate calculator",
        "handyman flat rate calculator",
        "handyman quote calculator",
        "service call fee calculator",
        "material markup calculator",
        "handyman profit calculator",
    ],
};

export const REVENUE_PER_EMPLOYEE_META: IndustrySuiteMeta = {
    badgeText: "FTE Revenue & Operating Leverage Suite",
    titlePrefix: "Revenue Per Employee",
    titleSuffix: "Calculator",
    subtitle:
        "Calculate annual revenue per employee and profit per FTE with part-time FTE conversion, operating margin, 5 industry benchmarks, and 1-click CSV export.",
    metaTitle: "Revenue Per Employee Calculator | FTE & Profit Benchmarks",
    metaDescription:
        "Free revenue per employee calculator with FTE conversion, profit per employee, operating margin, 5 industry benchmarks, and 1-click CSV export.",
    keywords: [
        "revenue per employee calculator",
        "revenue per employee formula",
        "profit per employee calculator",
        "revenue per fte calculator",
        "fte headcount calculator",
        "revenue per employee benchmarks",
        "operating leverage calculator",
    ],
};

export const BIWEEKLY_TIME_CARD_META: IndustrySuiteMeta = {
    badgeText: "Biweekly Timesheet & FLSA Pay Suite",
    titlePrefix: "Biweekly Time Card",
    titleSuffix: "Calculator",
    subtitle:
        "Log 14 days across Week 1 and Week 2 with unpaid lunch deductions, overnight shifts, independent 40-hour FLSA workweek overtime, optional double-time, and CSV export.",
    metaTitle: "Biweekly Time Card Calculator | FLSA 40-Hour Rule",
    metaDescription:
        "Free biweekly time card calculator and biweekly timesheet calculator with lunch breaks, overnight shifts, independent 40-hour workweek FLSA math, and CSV export.",
    keywords: [
        "biweekly time card calculator",
        "biweekly timesheet calculator",
        "two week time card calculator",
        "flsa biweekly hours calculator",
        "time card calculator with lunch break",
        "14 day timesheet calculator",
    ],
};

export const BIWEEKLY_PAYROLL_META: IndustrySuiteMeta = {
    badgeText: "2026 Biweekly Paycheck & Employer Cost",
    titlePrefix: "Biweekly Payroll",
    titleSuffix: "Calculator",
    subtitle:
        "Calculate 2026 biweekly gross pay, net take-home pay, federal withholding, FICA, state tax, and employer FICA plus FUTA cost across salary (26/27 periods) or hourly FLSA mode.",
    metaTitle: "Biweekly Payroll Calculator | 2026 Taxes & Net Pay",
    metaDescription:
        "Free 2026 biweekly payroll calculator for salary (26 or 27 pay periods) and hourly FLSA pay. Estimate net paycheck, pre-tax deductions, FICA, state tax, and employer cost.",
    keywords: [
        "biweekly payroll calculator",
        "biweekly paycheck calculator 2026",
        "salary to biweekly calculator",
        "26 vs 27 pay periods calculator",
        "employer payroll cost calculator",
        "biweekly tax withholding calculator",
    ],
};

export const PTO_PAYOUT_META: IndustrySuiteMeta = {
    badgeText: "Unused PTO Cash-Out & Net Payout Suite",
    titlePrefix: "PTO Payout",
    titleSuffix: "Calculator",
    subtitle:
        "Calculate gross and estimated after-tax PTO payout from your hourly rate or annual salary (÷ 2,080) and unused accrued hours — free, instant, no signup.",
    metaTitle: "PTO Payout Calculator: Gross & After-Tax Vacation Cash-Out",
    metaDescription:
        "Free PTO payout calculator for US employees & HR. Convert hourly wage or annual salary (÷ 2,080) and unused PTO hours into gross and estimated net payout.",
    keywords: [
        "pto payout calculator",
        "unused pto payout calculator",
        "pto cash out calculator",
        "vacation payout calculator",
        "accrued pto payout calculator",
        "pto payout tax calculator",
        "unused vacation payout calculator",
    ],
};

export const BONUS_TAX_META: IndustrySuiteMeta = {
    badgeText: "IRS Supplemental Wage & Bonus Withholding Suite",
    titlePrefix: "Bonus Tax",
    titleSuffix: "Calculator",
    subtitle:
        "Compare 2026 IRS percentage method (22% flat / 37% over $1M) against aggregate paycheck withholding, with FICA caps, 401(k) deferral, and state tax.",
    metaTitle: "Bonus Tax Calculator: 22% Flat vs Aggregate Method (2026)",
    metaDescription:
        "Free 2026 bonus tax calculator: compare IRS 22% percentage method (37% over $1M) vs aggregate withholding, plus FICA, Medicare, 401(k) & state tax.",
    keywords: [
        "bonus tax calculator",
        "bonus tax rate calculator",
        "supplemental tax rate calculator",
        "22 percent bonus tax calculator",
        "aggregate method bonus tax",
        "bonus paycheck calculator 2026",
        "how much tax on a bonus",
    ],
};

export const MILEAGE_REIMBURSEMENT_META: IndustrySuiteMeta = {
    badgeText: "Official IRS Standard Mileage Rate Suite",
    titlePrefix: "Mileage Reimbursement",
    titleSuffix: "Calculator",
    subtitle:
        "Calculate tax-free mileage claims using official 2025, 2026 split-year (72.5¢ H1 / 76¢ H2), and 2027 (76.5¢) IRS rates, round-trip mode, tolls, or custom $/mi.",
    metaTitle: "Mileage Reimbursement Calculator: 2026 & 2027 IRS Rates",
    metaDescription:
        "Free mileage reimbursement calculator with official 2025, 2026 (72.5¢ H1 / 76¢ H2) and 2027 (76.5¢) IRS rates, round-trip toggle, custom rates & CSV.",
    keywords: [
        "mileage reimbursement calculator",
        "irs mileage rate calculator",
        "2026 mileage reimbursement rate",
        "2027 irs mileage rate",
        "business mileage calculator",
        "mileage expense calculator",
        "tax free mileage reimbursement",
    ],
};

export const SEVERANCE_PAY_META: IndustrySuiteMeta = {
    badgeText: "Layoff & Separation Package Estimator",
    titlePrefix: "Severance Pay",
    titleSuffix: "Calculator",
    subtitle:
        "Estimate gross severance pay from years of service × weeks per year (1, 2, or custom), add unused PTO cash-out, and preview after-tax take-home at 22% federal.",
    metaTitle: "Severance Pay Calculator: Gross, After-Tax & PTO Package",
    metaDescription:
        "Free severance pay calculator: multiply years of service by weeks per year (1, 2 or custom), add unused PTO cash-out link, and estimate 22% tax.",
    keywords: [
        "severance pay calculator",
        "severance package calculator",
        "severance tax calculator",
        "layoff severance calculator",
        "how to calculate severance pay",
        "weeks per year severance",
        "after tax severance calculator",
    ],
};
