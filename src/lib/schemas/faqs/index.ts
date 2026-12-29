/**
 * [INPUT]: 依赖 ./types 的 FAQItem 及各垂直行业 FAQ 模块
 * [OUTPUT]: 导出 getIndustryFaqs 函数
 * [POS]: src/lib/schemas/faqs/index.ts 作为 FAQPage 结构化问答总路由器
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { FAQItem } from "./types";
import { physicalTherapyFaqs } from "./physicalTherapy";
import { manufacturingFaqs } from "./manufacturing";
import { laborFaqs } from "./labor";
import { employeeFaqs } from "./employee";
import { videoProductionFaqs } from "./videoProduction";
import { callCenterFaqs } from "./callCenter";
import { logisticsFaqs } from "./logistics";
import { cleaningServicesFaqs } from "./cleaningServices";
import { healthcareFaqs } from "./healthcare";
import { weldingFaqs } from "./welding";
import { technicianFaqs } from "./technician";
import { machineFaqs } from "./machine";
import { salesFaqs } from "./sales";
import { constructionFaqs } from "./construction";
import { dataEntryFaqs } from "./dataEntry";
import { marketingFaqs } from "./marketing";
import { retailFaqs } from "./retail";
import { agricultureFaqs } from "./agriculture";
import { restaurantFaqs } from "./restaurant";
import { softwareDevelopmentFaqs } from "./softwareDevelopment";
import { realEstateFaqs } from "./realEstate";
import { educationFaqs } from "./education";
import { customerSupportFaqs } from "./customerSupport";
import { graphicDesignFaqs } from "./graphicDesign";
import { writingFaqs } from "./writing";
import { generalFaqs } from "./general";
import { billingUnitsFaqs } from "./billingUnits";
import { timeEfficiencyFaqs } from "./timeEfficiency";
import { totalFactorProductivityFaqs } from "./totalFactorProductivity";
import { snfProductivityFaqs } from "./snfProductivity";
import { productivityPercentageFaqs } from "./productivityPercentage";
import { productivityLunchBreakFaqs } from "./productivityLunchBreak";
import { productivityIndexFaqs } from "./productivityIndex";
import { rehabProductivityFaqs } from "./rehabProductivity";
import { netPrimaryProductivityFaqs } from "./netPrimaryProductivity";
import { eightMinuteRuleFaqs } from "./eightMinuteRule";
import { timeCardWithLunchFaqs } from "./timeCardWithLunch";
import { overtimePayFaqs } from "./overtimePay";
import { ptoAccrualFaqs } from "./ptoAccrual";
import { costOfAnEmployeeFaqs } from "./costOfAnEmployee";
import { shiftDifferentialFaqs } from "./shiftDifferential";
import { holidayPayFaqs } from "./holidayPay";
import { noTaxOnOvertimeFaqs } from "./noTaxOnOvertime";
import { noTaxOnTipsFaqs } from "./noTaxOnTips";
import { commercialCleaningPricingFaqs } from "./commercialCleaningPricing";
import { houseCleaningPriceFaqs } from "./houseCleaningPrice";
import { pressureWashingPricingFaqs } from "./pressureWashingPricing";
import { paidSickLeaveFaqs } from "./paidSickLeave";
import { militaryPay2027Faqs } from "./militaryPay2027";
import { hoursTrackerFaqs } from "./hoursTracker";
import { lotteryTaxFaqs } from "./lotteryTax";
import { dimensionalWeightFaqs } from "./dimensionalWeight";
import { takeHomePayFaqs } from "./takeHomePay";
import { exemptStatusFaqs } from "./exemptStatus";
import { percentToGoalFaqs } from "./percentToGoal";
import { billableHoursFaqs } from "./billableHours";
import { contractorVsEmployeeFaqs } from "./contractorVsEmployee";
import { employeeBurdenRateFaqs } from "./employeeBurdenRate";
import { employeeUtilizationFaqs } from "./employeeUtilization";
import { workEfficiencyFaqs } from "./workEfficiency";
import { lawnMowingCostFaqs } from "./lawnMowingCost";
import { handymanPricingFaqs } from "./handymanPricing";
import { revenuePerEmployeeFaqs } from "./revenuePerEmployee";
import { biweeklyTimeCardFaqs } from "./biweeklyTimeCard";
import { biweeklyPayrollFaqs } from "./biweeklyPayroll";
import { ptoPayoutFaqs } from "./ptoPayout";
import { bonusTaxFaqs } from "./bonusTax";
import { mileageReimbursementFaqs } from "./mileageReimbursement";
import { severancePayFaqs } from "./severancePay";

export function getIndustryFaqs(slug: string): FAQItem[] {
    switch (slug) {
        case "general":
            return generalFaqs;
        case "writing":
            return writingFaqs;
        case "graphic-design":
            return graphicDesignFaqs;
        case "restaurant":
            return restaurantFaqs;
        case "software-development":
            return softwareDevelopmentFaqs;
        case "real-estate":
            return realEstateFaqs;
        case "education":
            return educationFaqs;
        case "customer-support":
            return customerSupportFaqs;
        case "physical-therapy":
            return physicalTherapyFaqs;
        case "manufacturing":
            return manufacturingFaqs;
        case "labor":
            return laborFaqs;
        case "employee":
            return employeeFaqs;
        case "video-production":
            return videoProductionFaqs;
        case "call-center":
            return callCenterFaqs;
        case "logistics":
            return logisticsFaqs;
        case "cleaning-services":
            return cleaningServicesFaqs;
        case "healthcare":
            return healthcareFaqs;
        case "welding":
            return weldingFaqs;
        case "technician":
            return technicianFaqs;
        case "machine":
            return machineFaqs;
        case "sales":
            return salesFaqs;
        case "construction":
            return constructionFaqs;
        case "data-entry":
            return dataEntryFaqs;
        case "marketing":
            return marketingFaqs;
        case "retail":
            return retailFaqs;
        case "agriculture":
            return agricultureFaqs;
        case "billing-units":
            return billingUnitsFaqs;
        case "time-efficiency":
            return timeEfficiencyFaqs;
        case "total-factor-productivity":
            return totalFactorProductivityFaqs;
        case "snf-productivity":
            return snfProductivityFaqs;
        case "productivity-percentage":
            return productivityPercentageFaqs;
        case "productivity-with-lunch-break":
            return productivityLunchBreakFaqs;
        case "productivity-index":
            return productivityIndexFaqs;
        case "rehab-productivity":
            return rehabProductivityFaqs;
        case "net-primary-productivity":
            return netPrimaryProductivityFaqs;
        case "8-minute-rule":
            return eightMinuteRuleFaqs;
        case "time-card-with-lunch":
            return timeCardWithLunchFaqs;
        case "overtime-pay":
            return overtimePayFaqs;
        case "pto-accrual":
            return ptoAccrualFaqs;
        case "cost-of-an-employee":
            return costOfAnEmployeeFaqs;
        case "shift-differential":
            return shiftDifferentialFaqs;
        case "holiday-pay":
            return holidayPayFaqs;
        case "no-tax-on-overtime":
            return noTaxOnOvertimeFaqs;
        case "no-tax-on-tips":
            return noTaxOnTipsFaqs;
        case "commercial-cleaning-pricing":
            return commercialCleaningPricingFaqs;
        case "house-cleaning-price":
            return houseCleaningPriceFaqs;
        case "pressure-washing-pricing":
            return pressureWashingPricingFaqs;
        case "paid-sick-leave":
            return paidSickLeaveFaqs;
        case "military-pay-2027":
            return militaryPay2027Faqs;
        case "hours-tracker":
            return hoursTrackerFaqs;
        case "lottery-tax":
            return lotteryTaxFaqs;
        case "dimensional-weight":
            return dimensionalWeightFaqs;
        case "take-home-pay":
            return takeHomePayFaqs;
        case "exempt-vs-non-exempt":
            return exemptStatusFaqs;
        case "percent-to-goal":
            return percentToGoalFaqs;
        case "billable-hours":
            return billableHoursFaqs;
        case "contractor-vs-employee-cost":
            return contractorVsEmployeeFaqs;
        case "employee-burden-rate":
            return employeeBurdenRateFaqs;
        case "employee-utilization":
            return employeeUtilizationFaqs;
        case "work-efficiency":
            return workEfficiencyFaqs;
        case "lawn-mowing-cost":
            return lawnMowingCostFaqs;
        case "handyman-pricing":
            return handymanPricingFaqs;
        case "revenue-per-employee":
            return revenuePerEmployeeFaqs;
        case "biweekly-time-card":
            return biweeklyTimeCardFaqs;
        case "biweekly-payroll":
            return biweeklyPayrollFaqs;
        case "pto-payout":
            return ptoPayoutFaqs;
        case "bonus-tax":
            return bonusTaxFaqs;
        case "mileage-reimbursement":
            return mileageReimbursementFaqs;
        case "severance-pay":
            return severancePayFaqs;
        default:
            return [];
    }
}
