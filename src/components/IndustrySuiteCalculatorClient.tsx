/**
 * @INPUT: slug 字符串（来自服务端页面），以及 64 个客户端计算器的 next/dynamic 懒加载映射
 * @OUTPUT: 导出 IndustrySuiteCalculatorClient —— 按 slug 只加载本行业那一个计算器 chunk
 * @POS: src/components 的客户端懒加载边界：把 64 个 "use client" 计算器拆成 64 个独立 async chunk，
 *       根治 /calculator/[slug] 每页都要下载 835KB 单体 JS 的 CWV 根因；ssr 默认开启，SSR HTML 仍完整
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */

"use client";

import React from "react";
import dynamic from "next/dynamic";
import CalculatorTelemetryBoundary from "@/components/CalculatorTelemetryBoundary";

type Calc = React.ComponentType;

const CALCULATORS: Record<string, Calc> = {
    "physical-therapy": dynamic(() => import("@/components/PhysicalTherapyCalculator")),
    manufacturing: dynamic(() => import("@/components/ManufacturingCalculator")),
    labor: dynamic(() => import("@/components/LaborProductivityCalculator")),
    employee: dynamic(() => import("@/components/EmployeeProductivityCalculator")),
    "video-production": dynamic(() => import("@/components/VideoProductionCalculator")),
    "call-center": dynamic(() => import("@/components/CallCenterProductivityCalculator")),
    logistics: dynamic(() =>
        import("@/components/LogisticsProductivityCalculator").then((m) => ({
            default: m.LogisticsProductivityCalculator,
        }))
    ),
    "cleaning-services": dynamic(() =>
        import("@/components/CleaningServicesProductivityCalculator").then((m) => ({
            default: m.CleaningServicesProductivityCalculator,
        }))
    ),
    healthcare: dynamic(() =>
        import("@/components/HealthcareProductivityCalculator").then((m) => ({
            default: m.HealthcareProductivityCalculator,
        }))
    ),
    welding: dynamic(() => import("@/components/WeldingProductivityCalculator")),
    technician: dynamic(() => import("@/components/TechnicianProductivityCalculator")),
    machine: dynamic(() => import("@/components/MachineProductivityCalculator")),
    construction: dynamic(() => import("@/components/ConstructionProductivityCalculator")),
    sales: dynamic(() => import("@/components/SalesProductivityCalculator")),
    "data-entry": dynamic(() => import("@/components/DataEntryProductivityCalculator")),
    marketing: dynamic(() => import("@/components/MarketingProductivityCalculator")),
    retail: dynamic(() => import("@/components/RetailProductivityCalculator")),
    agriculture: dynamic(() => import("@/components/AgricultureProductivityCalculator")),
    restaurant: dynamic(() => import("@/components/RestaurantProductivityCalculator")),
    "software-development": dynamic(() => import("@/components/SoftwareDevelopmentProductivityCalculator")),
    "real-estate": dynamic(() => import("@/components/RealEstateProductivityCalculator")),
    education: dynamic(() => import("@/components/EducationProductivityCalculator")),
    "customer-support": dynamic(() => import("@/components/CustomerSupportProductivityCalculator")),
    "graphic-design": dynamic(() => import("@/components/GraphicDesignProductivityCalculator")),
    writing: dynamic(() => import("@/components/WritingProductivityCalculator")),
    general: dynamic(() => import("@/components/GeneralProductivityCalculator")),
    "billing-units": dynamic(() => import("@/components/BillingUnitsCalculator")),
    "time-efficiency": dynamic(() => import("@/components/TimeEfficiencyCalculator")),
    "total-factor-productivity": dynamic(() => import("@/components/TotalFactorProductivityCalculator")),
    "snf-productivity": dynamic(() => import("@/components/SnfProductivityCalculator")),
    "productivity-percentage": dynamic(() => import("@/components/ProductivityPercentageCalculator")),
    "productivity-with-lunch-break": dynamic(() => import("@/components/ProductivityLunchBreakCalculator")),
    "productivity-index": dynamic(() => import("@/components/ProductivityIndexCalculator")),
    "rehab-productivity": dynamic(() => import("@/components/RehabProductivityCalculator")),
    "net-primary-productivity": dynamic(() => import("@/components/NetPrimaryProductivityCalculator")),
    "8-minute-rule": dynamic(() => import("@/components/EightMinuteRuleCalculator")),
    "time-card-with-lunch": dynamic(() => import("@/components/TimeCardWithLunchCalculator")),
    "overtime-pay": dynamic(() => import("@/components/OvertimePayCalculator")),
    "pto-accrual": dynamic(() => import("@/components/PtoAccrualCalculator")),
    "cost-of-an-employee": dynamic(() => import("@/components/CostOfAnEmployeeCalculator")),
    "shift-differential": dynamic(() => import("@/components/ShiftDifferentialCalculator")),
    "holiday-pay": dynamic(() => import("@/components/HolidayPayCalculator")),
    "no-tax-on-overtime": dynamic(() => import("@/components/NoTaxOnOvertimeCalculator")),
    "no-tax-on-tips": dynamic(() => import("@/components/NoTaxOnTipsCalculator")),
    "commercial-cleaning-pricing": dynamic(() => import("@/components/CommercialCleaningPricingCalculator")),
    "house-cleaning-price": dynamic(() => import("@/components/HouseCleaningPriceCalculator")),
    "pressure-washing-pricing": dynamic(() => import("@/components/PressureWashingPricingCalculator")),
    "paid-sick-leave": dynamic(() => import("@/components/PaidSickLeaveCalculator")),
    "military-pay-2027": dynamic(() => import("@/components/MilitaryPay2027Calculator")),
    "hours-tracker": dynamic(() => import("@/components/HoursTrackerCalculator")),
    "lottery-tax": dynamic(() => import("@/components/LotteryTaxCalculator")),
    "dimensional-weight": dynamic(() => import("@/components/DimensionalWeightCalculator")),
    "take-home-pay": dynamic(() => import("@/components/TakeHomePayCalculator")),
    "exempt-vs-non-exempt": dynamic(() => import("@/components/ExemptStatusCalculator")),
    "percent-to-goal": dynamic(() => import("@/components/PercentToGoalCalculator")),
    "billable-hours": dynamic(() => import("@/components/BillableHoursCalculator")),
    "contractor-vs-employee-cost": dynamic(() => import("@/components/ContractorVsEmployeeCalculator")),
    "employee-burden-rate": dynamic(() => import("@/components/EmployeeBurdenRateCalculator")),
    "employee-utilization": dynamic(() => import("@/components/EmployeeUtilizationCalculator")),
    "work-efficiency": dynamic(() => import("@/components/WorkEfficiencyCalculator")),
    "lawn-mowing-cost": dynamic(() => import("@/components/LawnMowingCostCalculator")),
    "handyman-pricing": dynamic(() => import("@/components/HandymanPricingCalculator")),
    "revenue-per-employee": dynamic(() => import("@/components/RevenuePerEmployeeCalculator")),
    "biweekly-time-card": dynamic(() => import("@/components/BiweeklyTimeCardCalculator")),
    "biweekly-payroll": dynamic(() => import("@/components/BiweeklyPayrollCalculator")),
    "pto-payout": dynamic(() => import("@/components/PtoPayoutCalculator")),
    "bonus-tax": dynamic(() => import("@/components/BonusTaxCalculator")),
    "mileage-reimbursement": dynamic(() => import("@/components/MileageReimbursementCalculator")),
    "severance-pay": dynamic(() => import("@/components/SeverancePayCalculator")),
};

export default function IndustrySuiteCalculatorClient({ slug }: { slug: string }) {
    const Calculator = CALCULATORS[slug];
    if (!Calculator) {
        return null;
    }
    return (
        <CalculatorTelemetryBoundary slug={slug}>
            <Calculator />
        </CalculatorTelemetryBoundary>
    );
}
