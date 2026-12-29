/**
 * @INPUT: 各垂直行业 SEO 内容组件（纯服务端组件）的动态 import() 映射
 * @OUTPUT: 导出 loadIndustrySuiteSeoContent(slug) -> Promise<React.ComponentType | null>
 * @POS: src/lib 的服务端代码分割层：SEO 内容不进客户端 bundle，页面只在构建期按 slug 拉取对应模块
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */

import type React from "react";

type SeoLoader = () => Promise<React.ComponentType>;

const SEO_LOADERS: Record<string, SeoLoader> = {
    "physical-therapy": async () => (await import("@/components/PhysicalTherapySeoContent")).default,
    manufacturing: async () => (await import("@/components/ManufacturingSeoContent")).default,
    labor: async () => (await import("@/components/LaborProductivitySeoContent")).default,
    employee: async () => (await import("@/components/EmployeeProductivitySeoContent")).default,
    "video-production": async () => (await import("@/components/VideoProductionSeoContent")).default,
    "call-center": async () => (await import("@/components/CallCenterProductivitySeoContent")).default,
    logistics: async () => (await import("@/components/LogisticsProductivitySeoContent")).default,
    "cleaning-services": async () => (await import("@/components/CleaningServicesProductivitySeoContent")).default,
    healthcare: async () => (await import("@/components/HealthcareProductivitySeoContent")).default,
    welding: async () => (await import("@/components/WeldingProductivitySeoContent")).default,
    technician: async () => (await import("@/components/TechnicianProductivitySeoContent")).default,
    machine: async () => (await import("@/components/MachineProductivitySeoContent")).default,
    construction: async () => (await import("@/components/ConstructionProductivitySeoContent")).default,
    sales: async () => (await import("@/components/SalesProductivitySeoContent")).default,
    "data-entry": async () => (await import("@/components/DataEntryProductivitySeoContent")).default,
    marketing: async () => (await import("@/components/MarketingProductivitySeoContent")).default,
    retail: async () => (await import("@/components/RetailProductivitySeoContent")).default,
    agriculture: async () => (await import("@/components/AgricultureProductivitySeoContent")).default,
    restaurant: async () => (await import("@/components/RestaurantProductivitySeoContent")).default,
    "software-development": async () => (await import("@/components/SoftwareDevelopmentSeoContent")).default,
    "real-estate": async () => (await import("@/components/RealEstateProductivitySeoContent")).default,
    education: async () => (await import("@/components/EducationProductivitySeoContent")).default,
    "customer-support": async () => (await import("@/components/CustomerSupportProductivitySeoContent")).default,
    "graphic-design": async () => (await import("@/components/GraphicDesignProductivitySeoContent")).default,
    writing: async () => (await import("@/components/WritingProductivitySeoContent")).default,
    general: async () => (await import("@/components/GeneralProductivitySeoContent")).default,
    "billing-units": async () => (await import("@/components/BillingUnitsSeoContent")).default,
    "time-efficiency": async () => (await import("@/components/TimeEfficiencySeoContent")).default,
    "total-factor-productivity": async () => (await import("@/components/TotalFactorProductivitySeoContent")).default,
    "snf-productivity": async () => (await import("@/components/SnfProductivitySeoContent")).default,
    "productivity-percentage": async () => (await import("@/components/ProductivityPercentageSeoContent")).default,
    "productivity-with-lunch-break": async () => (await import("@/components/ProductivityLunchBreakSeoContent")).default,
    "productivity-index": async () => (await import("@/components/ProductivityIndexSeoContent")).default,
    "rehab-productivity": async () => (await import("@/components/RehabProductivitySeoContent")).default,
    "net-primary-productivity": async () => (await import("@/components/NetPrimaryProductivitySeoContent")).default,
    "8-minute-rule": async () => (await import("@/components/EightMinuteRuleSeoContent")).default,
    "time-card-with-lunch": async () => (await import("@/components/TimeCardWithLunchSeoContent")).default,
    "overtime-pay": async () => (await import("@/components/OvertimePaySeoContent")).default,
    "pto-accrual": async () => (await import("@/components/PtoAccrualSeoContent")).default,
    "cost-of-an-employee": async () => (await import("@/components/CostOfAnEmployeeSeoContent")).default,
    "shift-differential": async () => (await import("@/components/ShiftDifferentialSeoContent")).default,
    "holiday-pay": async () => (await import("@/components/HolidayPaySeoContent")).default,
    "no-tax-on-overtime": async () => (await import("@/components/NoTaxOnOvertimeSeoContent")).default,
    "no-tax-on-tips": async () => (await import("@/components/NoTaxOnTipsSeoContent")).default,
    "commercial-cleaning-pricing": async () =>
        (await import("@/components/CommercialCleaningPricingSeoContent")).default,
    "house-cleaning-price": async () => (await import("@/components/HouseCleaningPriceSeoContent")).default,
    "pressure-washing-pricing": async () =>
        (await import("@/components/PressureWashingPricingSeoContent")).default,
    "paid-sick-leave": async () => (await import("@/components/PaidSickLeaveSeoContent")).default,
    "military-pay-2027": async () => (await import("@/components/MilitaryPay2027SeoContent")).default,
    "hours-tracker": async () => (await import("@/components/HoursTrackerSeoContent")).default,
    "lottery-tax": async () => (await import("@/components/LotteryTaxSeoContent")).default,
    "dimensional-weight": async () => (await import("@/components/DimensionalWeightSeoContent")).default,
    "take-home-pay": async () => (await import("@/components/TakeHomePaySeoContent")).default,
    "exempt-vs-non-exempt": async () => (await import("@/components/ExemptStatusSeoContent")).default,
    "percent-to-goal": async () => (await import("@/components/PercentToGoalSeoContent")).default,
    "billable-hours": async () => (await import("@/components/BillableHoursSeoContent")).default,
    "contractor-vs-employee-cost": async () => (await import("@/components/ContractorVsEmployeeSeoContent")).default,
    "employee-burden-rate": async () => (await import("@/components/EmployeeBurdenRateSeoContent")).default,
    "employee-utilization": async () => (await import("@/components/EmployeeUtilizationSeoContent")).default,
    "work-efficiency": async () => (await import("@/components/WorkEfficiencySeoContent")).default,
    "lawn-mowing-cost": async () => (await import("@/components/LawnMowingCostSeoContent")).default,
    "handyman-pricing": async () => (await import("@/components/HandymanPricingSeoContent")).default,
    "revenue-per-employee": async () => (await import("@/components/RevenuePerEmployeeSeoContent")).default,
    "biweekly-time-card": async () => (await import("@/components/BiweeklyTimeCardSeoContent")).default,
    "biweekly-payroll": async () => (await import("@/components/BiweeklyPayrollSeoContent")).default,
    "pto-payout": async () => (await import("@/components/PtoPayoutSeoContent")).default,
    "bonus-tax": async () => (await import("@/components/BonusTaxSeoContent")).default,
    "mileage-reimbursement": async () => (await import("@/components/MileageReimbursementSeoContent")).default,
    "severance-pay": async () => (await import("@/components/SeverancePaySeoContent")).default,
};

export async function loadIndustrySuiteSeoContent(slug: string): Promise<React.ComponentType | null> {
    const loader = SEO_LOADERS[slug];
    if (!loader) {
        return null;
    }
    return loader();
}
