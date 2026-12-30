/**
 * [INPUT]: 接收 slug 字符串及默认回退 title / desc
 * [OUTPUT]: 导出 getIndustryMeta 函数与 IndustryMeta 契约
 * [POS]: src/lib/schemas/meta.ts 维护各垂直行业的结构化数据元信息与标题映射
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export interface IndustryMeta {
    name: string;
    description: string;
}

export function getIndustryMeta(
    slug: string,
    fallbackTitle: string,
    fallbackDesc: string
): IndustryMeta {
    switch (slug) {
        case "physical-therapy":
            return {
                name: "Physical Therapy Productivity Calculator",
                description:
                    "Free clinical physical therapy productivity calculator for PT, OT, and SLP therapists. Calculate daily productivity percentage, reverse clock-out time with lunch break, and Medicare 8-minute rule billing units.",
            };
        case "manufacturing":
            return {
                name: "Manufacturing Productivity Calculator",
                description:
                    "Free industrial manufacturing productivity calculator. Calculate gross and net production rates per hour, factory shift capacity projections, and Overall Equipment Effectiveness (OEE) with standard industry benchmarks.",
            };
        case "labor":
            return {
                name: "Labor Productivity Calculator",
                description:
                    "Free workforce labor productivity calculator. Measure physical output per labor hour, revenue-to-labor cost ratios, blended team hourly rates, and workforce capacity utilization.",
            };
        case "employee":
            return {
                name: "Employee Productivity Calculator",
                description:
                    "Free employee productivity calculator. Measure revenue per employee, net profit per FTE, employee ROI compensation multipliers, and department performance targets.",
            };
        case "video-production":
            return {
                name: "Video Production Calculator",
                description:
                    "Free video production calculator. Estimate cost per finished minute, post-production editing turnaround time, shooting ratio, and crew labor efficiency.",
            };
        case "call-center":
            return {
                name: "Call Center Productivity Calculator",
                description:
                    "Free call center productivity calculator. Measure agent occupancy rate, calls per hour (CPH), average handle time (AHT), and shrinkage-adjusted staffing requirements.",
            };
        case "logistics":
            return {
                name: "Logistics Productivity Calculator",
                description:
                    "Free warehouse UPH calculator: enter units picked, labor hours and shifts to calculate units per hour, pick rate benchmarks and labor cost per order.",
            };
        case "cleaning-services":
            return {
                name: "Cleaning Services Productivity Calculator",
                description:
                    "Free cleaning services productivity calculator for janitorial crews. Estimate square feet per hour, labor hours per 1,000 sq ft, and bid margins with ISSA 612.",
            };
        case "healthcare":
            return {
                name: "Healthcare Productivity Calculator",
                description:
                    "Free clinical healthcare productivity calculator. Measure physician wRVU production, inpatient nursing HPPD staffing, and ambulatory patient encounter velocity.",
            };
        case "welding":
            return {
                name: "Welding Productivity Calculator",
                description:
                    "Free welding productivity calculator to measure filler metal deposition rate, arc-on operating factor, joint volume consumption, and fabrication cost per foot.",
            };
        case "technician":
            return {
                name: "Technician Productivity Calculator",
                description:
                    "Free technician productivity calculator to measure automotive flat-rate efficiency, labor productivity, wrench-time utilization, and shop billable gross margin.",
            };
        case "machine":
            return {
                name: "Machine Productivity Calculator",
                description:
                    "Free machine productivity calculator to measure OEE (Availability x Performance x Quality), cycle time vs takt time, throughput, and equipment downtime cost.",
            };
        case "construction":
            return {
                name: "Construction Productivity Calculator",
                description:
                    "Free construction productivity calculator to measure labor output rate, man-hours per unit, crew daily velocity, project duration, and CPI cost efficiency.",
            };
        case "sales":
            return {
                name: "Best Productivity Calculator for Sales Teams",
                description:
                    "What is the best productivity calculator for sales teams? Enter quota, revenue and hours to get revenue per rep-hour, quota attainment and reps needed. Free.",
            };
        case "data-entry":
            return {
                name: "Data Entry Productivity Calculator",
                description:
                    "Data entry productivity calculator: convert KPH and WPM into accuracy-adjusted net speed and estimate batch completion time for any queue.",
            };
        case "marketing":
            return {
                name: "Marketing Productivity Calculator",
                description:
                    "Free marketing productivity calculator to measure marketing ROI, LTV:CAC ratio, pipeline velocity, cost per opportunity, and campaign labor efficiency.",
            };
        case "retail":
            return {
                name: "Retail Productivity Calculator",
                description:
                    "Free retail productivity calculator to measure sales per labor hour (SPLH), sales per square foot (SPSF), payroll cost percentage, GMROI, and store shrinkage.",
            };
        case "agriculture":
            return {
                name: "Agriculture Productivity Calculator",
                description:
                    "Free agriculture productivity calculator. Measure crop yield per acre, machinery effective field capacity (EFC), fuel efficiency, and operating gross margins.",
            };
        case "restaurant":
            return {
                name: "Restaurant Productivity Calculator",
                description:
                    "Free restaurant productivity calculator. Measure RevPASH, table turnover velocity, prime cost ratios, and kitchen ticket output with industry benchmarks.",
            };
        case "software-development":
            return {
                name: "Software Development Productivity Calculator",
                description:
                    "Free software development productivity calculator. Measure DORA cycle velocity, sprint point throughput, and developer revenue ROI with industry benchmarks.",
            };
        case "real-estate":
            return {
                name: "Real Estate Productivity Calculator",
                description:
                    "Free real estate productivity calculator. Measure realtor commission splits, buyer showing conversion rates, and annual GCI per working hour with NAR standards.",
            };
        case "education":
            return {
                name: "Education Productivity Calculator",
                description:
                    "Free education productivity calculator. Measure student-teacher ratios, instructional hours per student, and academic tuition ROI with NCES benchmarks.",
            };
        case "customer-support":
            return {
                name: "Customer Support Productivity Calculator",
                description:
                    "Free customer support productivity calculator. Measure tickets per agent hour, first contact resolution (FCR), CSAT yield, and support staffing with HDI data.",
            };
        case "graphic-design":
            return {
                name: "Graphic Design Productivity Calculator",
                description:
                    "Graphic design productivity calculator: turn billable hours into your real hourly rate, billable ratio and effective income per project.",
            };
        case "writing":
            return {
                name: "Writing Productivity Calculator",
                description:
                    "Writing productivity calculator: turn words per hour, draft-to-publish velocity and editing hours into your effective hourly rate per article.",
            };
        case "general":
            return {
                name: "General Productivity Calculator",
                description:
                    "Free general productivity calculator to measure output per worked hour, task efficiency ratio, units per shift, and revenue per labor hour across teams and daily shifts.",
            };
        case "billing-units":
            return {
                name: "8 Minute Rule Billing Units Calculator",
                description:
                    "8 minute rule billing units calculator: 55 minutes equals 4 billing units under Medicare. See the full minutes-to-units chart, rounding table and FAQ.",
            };
        case "time-efficiency":
            return {
                name: "Time Efficiency Calculator",
                description:
                    "Free time efficiency calculator: compare standard vs actual shift hours, calculate weekly time saved and utilization percentage with instant CSV export.",
            };
        case "total-factor-productivity":
            return {
                name: "Total Factor Productivity Calculator",
                description:
                    "Free total factor productivity calculator and multifactor productivity calculator. Solve Cobb-Douglas TFP, KLEMS MFP index, and Solow Residual growth.",
            };
        case "snf-productivity":
            return {
                name: "SNF Productivity Calculator",
                description:
                    "Free SNF productivity calculator for PT, PTA, OT, COTA & SLP. Enter billable minutes, shift hours and lunch break to get target clock-out & PDPM 25% check.",
            };
        case "productivity-percentage":
            return {
                name: "Productivity Percentage Calculator",
                description:
                    "Free productivity percentage calculator: score actual output vs target, with 2026 industry percentile benchmarks for SNF, PT, warehouse and call center.",
            };
        case "productivity-with-lunch-break":
            return {
                name: "Productivity Calculator With Lunch Break",
                description:
                    "Enter start time, end time and lunch minutes to get paid hours and productivity %. Free, 30/45/60-min presets, no signup.",
            };
        case "productivity-index":
            return {
                name: "Productivity Index Calculator",
                description:
                    "Free productivity index calculator (Base = 100.0). Compare current vs. base period output-to-input ratios and multi-factor labor + capital efficiency.",
            };
        case "rehab-productivity":
            return {
                name: "Rehab Productivity Calculator",
                description:
                    "Free rehab productivity calculator for PT, OT, and SLP therapists. Deduct unpaid lunch, check Medicare PDPM 25% group/concurrent caps, and solve clock-out time.",
            };
        case "net-primary-productivity":
            return {
                name: "Net Primary Productivity Calculator",
                description:
                    "Free net primary productivity calculator. Solve NPP = GPP - R, Carbon Use Efficiency %, and AP Biology Light/Dark Bottle dissolved oxygen formulas instantly.",
            };
        case "8-minute-rule":
            return {
                name: "8 Minute Rule Calculator",
                description:
                    "Free 8 minute rule calculator for physical therapy, OT, and speech billing. Convert treatment minutes into Medicare CPT units with 8, 15, and 23-min tables.",
            };
        case "time-card-with-lunch":
            return {
                name: "Time Card Calculator with Lunch Break",
                description:
                    "Free time card calculator with lunch break deduction. Enter daily clock-in, clock-out, and meal minutes to total regular hours, overtime, and weekly pay.",
            };
        case "overtime-pay":
            return {
                name: "Overtime Pay and Time and a Half Calculator",
                description:
                    "Free overtime pay calculator and time and a half calculator. Compute 1.5x overtime rates, 2.0x double time, salaried non-exempt overtime, and blended hourly pay.",
            };
        case "pto-accrual":
            return {
                name: "PTO Accrual Calculator",
                description:
                    "Free PTO accrual calculator for HR and employees. Compute paid time off earned per pay period or hour worked, current balance, and unused PTO cash-out.",
            };
        case "cost-of-an-employee":
            return {
                name: "Cost of an Employee Calculator",
                description:
                    "Free cost of an employee calculator. Compute the true cost of employee burden including FICA, FUTA, SUTA, workers comp, health insurance, 401(k) match, and overhead.",
            };
        case "shift-differential":
            return {
                name: "Shift Differential Calculator",
                description:
                    "Free shift differential calculator: compare day vs night, weekend & RN pay offers with a 2026 shift differential pay chart and FLSA overtime math.",
            };
        case "holiday-pay":
            return {
                name: "Holiday Pay Calculator",
                description:
                    "Free holiday pay calculator. Compute worked holiday pay at 1.5x or 2.0x, paid holiday day value, and FLSA weekly checks with holiday hours.",
            };
        case "no-tax-on-overtime":
            return {
                name: "No Tax on Overtime Calculator",
                description:
                    "Free no tax on overtime calculator for 2025-2028 IRS Schedule 1-A rules. Estimate the FLSA 0.5x half-time premium deduction, the $12,500 and $25,000 caps, and the MAGI phaseout.",
            };
        case "no-tax-on-tips":
            return {
                name: "No Tax on Tips Calculator (2026–2027)",
                description:
                    "Free 2026–2027 no tax on tips calculator: estimate federal savings under the $25,000 Schedule 1-A cap, MAGI phase-out, and tipped minimum wage rules.",
            };
        case "commercial-cleaning-pricing":
            return {
                name: "Commercial Cleaning Pricing Calculator",
                description:
                    "Free commercial cleaning pricing & cost calculator: estimate per sq ft janitorial bids, ISSA 612 labor hours, burdened payroll cost and monthly contracts.",
            };
        case "house-cleaning-price":
            return {
                name: "House Cleaning Price Calculator",
                description:
                    "Free house cleaning price calculator for standard, deep, move-out, and Airbnb turnovers. Estimate crew hours, add-ons, quote ranges, and host net margin.",
            };
        case "pressure-washing-pricing":
            return {
                name: "Pressure Washing Pricing & Cost Calculator",
                description:
                    "Free pressure washing pricing & cost calculator: estimate driveways ($0.15/sq ft), siding & soft wash bids ($0.10–$0.40/sq ft) with minimum fee math.",
            };
        case "paid-sick-leave":
            return {
                name: "Paid Sick Leave Calculator",
                description:
                    "Free paid sick leave calculator by state and employer size. Compute accrual rate, annual caps, carryover, and new-hire waiting period.",
            };
        case "military-pay-2027":
            return {
                name: "Military Pay Chart 2027",
                description:
                    "Military pay chart 2027 projected from the 2026 DFAS table. Switch the raise assumption, compare 2026 vs 2027 by grade and years of service, and export CSV.",
            };
        case "hours-tracker":
            return {
                name: "Hours Tracker",
                description:
                    "Free hours tracker for daily work logs. Enter start, end and break minutes, handle overnight shifts, see total and billable hours in HH:MM and decimal, and export a CSV timesheet.",
            };
        case "lottery-tax":
            return {
                name: "Lottery Tax Calculator",
                description:
                    "Free lottery tax calculator. Compare lump sum vs 30-year annuity, see 24% federal withholding against your real federal tax, and add state lottery tax.",
            };
        case "dimensional-weight":
            return {
                name: "Dimensional Weight Calculator",
                description:
                    "Free dimensional weight calculator (DIM weight) in inches, centimeters, kilograms and pounds. Compare UPS, FedEx, USPS and DHL divisors and billable weight.",
            };
        case "take-home-pay":
            return {
                name: "Take Home Pay Calculator",
                description:
                    "Free take home pay calculator for 2026. See net annual, monthly, biweekly and weekly pay after federal tax, FICA and state income tax in all 50 states.",
            };
        case "exempt-vs-non-exempt":
            return {
                name: "Exempt vs Non-Exempt Calculator",
                description:
                    "Free exempt vs non-exempt calculator. Check the FLSA salary basis, salary level and duties tests, compare state thresholds, and estimate overtime exposure.",
            };
        case "percent-to-goal":
            return {
                name: "Percent to Goal Calculator",
                description:
                    "Free percent to goal calculator. Track target progress against expected pace, see the remaining gap, project end-of-period attainment from your daily rate, and export a multi-goal CSV.",
            };
        case "billable-hours":
            return {
                name: "Billable Hours Calculator",
                description:
                    "Free billable hours calculator. Measure billable utilization, realization rate, effective hourly rate and annualized revenue, and compare 6-minute vs 15-minute billing increments.",
            };
        case "contractor-vs-employee-cost":
            return {
                name: "Contractor vs Employee Cost Calculator",
                description:
                    "Free contractor vs employee cost calculator for 2026. Compare W-2 employer FICA, FUTA/SUTA, health insurance, 401(k) match, PTO and equipment against a 1099 hourly quote and find the breakeven multiplier.",
            };
        case "employee-burden-rate":
            return {
                name: "Employee Burden Rate Calculator",
                description:
                    "Free employee burden rate & payroll burden calculator: add FICA, FUTA/SUTA, workers comp and benefits to find true fully-burdened hourly labor cost.",
            };
        case "employee-utilization":
            return {
                name: "Employee Utilization Calculator",
                description:
                    "Free employee utilization calculator. Measure individual and team billable utilization, total productive utilization, the hours gap to a 75%-85% target, and the dollar opportunity cost of unused capacity.",
            };
        case "work-efficiency":
            return {
                name: "Work Efficiency Calculator",
                description:
                    "Free work efficiency calculator. Compare standard hours allowed against actual hours worked, separate rework and downtime, and see gross efficiency, net first-pass efficiency and hidden labor cost.",
            };
        case "lawn-mowing-cost":
            return {
                name: "Lawn Mowing Cost Calculator",
                description:
                    "Free lawn mowing cost calculator. Quote lawns per square foot or acre with grass height, slope and obstacle multipliers, add-ons and season discounts.",
            };
        case "handyman-pricing":
            return {
                name: "Handyman Pricing Calculator",
                description:
                    "Free handyman pricing calculator. Turn hourly rate, hours, helpers, material markup, mileage and overhead into a flat-rate quote with a minimum service fee.",
            };
        case "revenue-per-employee":
            return {
                name: "Revenue Per Employee Calculator",
                description:
                    "Free revenue per employee calculator with FTE conversion, profit per employee, operating margin, 5 industry benchmarks, and 1-click CSV export.",
            };
        case "biweekly-time-card":
            return {
                name: "Biweekly Time Card Calculator",
                description:
                    "Free biweekly time card calculator and biweekly timesheet calculator with lunch breaks, overnight shifts, independent 40-hour workweek FLSA math, and CSV export.",
            };
        case "biweekly-payroll":
            return {
                name: "Biweekly Payroll Calculator",
                description:
                    "Free 2026 biweekly payroll calculator for salary (26 or 27 pay periods) and hourly FLSA pay. Estimate net paycheck, pre-tax deductions, FICA, state tax, and employer cost.",
            };
        case "pto-payout":
            return {
                name: "PTO Payout Calculator",
                description:
                    "Free PTO payout calculator for US employees & HR. Convert hourly wage or annual salary (÷ 2,080) and unused PTO hours into gross and estimated net payout.",
            };
        case "bonus-tax":
            return {
                name: "Bonus Tax Calculator",
                description:
                    "Free 2026 bonus tax calculator: compare IRS 22% percentage method (37% over $1M) vs aggregate withholding, plus FICA, Medicare, 401(k) & state tax.",
            };
        case "mileage-reimbursement":
            return {
                name: "Mileage Reimbursement Calculator",
                description:
                    "Free mileage reimbursement calculator with official 2025, 2026 (72.5¢ H1 / 76¢ H2) and 2027 (76.5¢) IRS rates, round-trip toggle, custom rates & CSV.",
            };
        case "severance-pay":
            return {
                name: "Severance Pay Calculator",
                description:
                    "Free severance pay calculator: multiply years of service by weeks per year (1, 2 or custom), add unused PTO cash-out link, and estimate 22% tax.",
            };
        default:
            return {
                name: fallbackTitle,
                description: fallbackDesc,
            };
    }
}
