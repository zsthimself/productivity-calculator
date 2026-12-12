/**
 * @INPUT: 各垂直行业计算器与 SEO 内容组件的动态 import() 映射（按 slug 懒加载）
 * @OUTPUT: 导出 loadIndustrySuiteComponents(slug) -> Promise<{ Calculator, SeoContent } | null>
 * @POS: src/lib 的代码分割层：把 36 个客户端计算器拆成按 slug 独立的 chunk，根治 835KB 单体 JS
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */

import type React from "react";

export interface IndustrySuiteComponents {
    Calculator: React.ComponentType;
    SeoContent: React.ComponentType;
}

type SuiteLoader = () => Promise<IndustrySuiteComponents>;

const LOADERS: Record<string, SuiteLoader> = {
    "physical-therapy": async () => ({
        Calculator: (await import("@/components/PhysicalTherapyCalculator")).default,
        SeoContent: (await import("@/components/PhysicalTherapySeoContent")).default,
    }),
    manufacturing: async () => ({
        Calculator: (await import("@/components/ManufacturingCalculator")).default,
        SeoContent: (await import("@/components/ManufacturingSeoContent")).default,
    }),
    labor: async () => ({
        Calculator: (await import("@/components/LaborProductivityCalculator")).default,
        SeoContent: (await import("@/components/LaborProductivitySeoContent")).default,
    }),
    employee: async () => ({
        Calculator: (await import("@/components/EmployeeProductivityCalculator")).default,
        SeoContent: (await import("@/components/EmployeeProductivitySeoContent")).default,
    }),
    "video-production": async () => ({
        Calculator: (await import("@/components/VideoProductionCalculator")).default,
        SeoContent: (await import("@/components/VideoProductionSeoContent")).default,
    }),
    "call-center": async () => ({
        Calculator: (await import("@/components/CallCenterProductivityCalculator")).default,
        SeoContent: (await import("@/components/CallCenterProductivitySeoContent")).default,
    }),
    logistics: async () => ({
        Calculator: (await import("@/components/LogisticsProductivityCalculator")).LogisticsProductivityCalculator,
        SeoContent: (await import("@/components/LogisticsProductivitySeoContent")).default,
    }),
    "cleaning-services": async () => ({
        Calculator: (await import("@/components/CleaningServicesProductivityCalculator")).CleaningServicesProductivityCalculator,
        SeoContent: (await import("@/components/CleaningServicesProductivitySeoContent")).default,
    }),
    healthcare: async () => ({
        Calculator: (await import("@/components/HealthcareProductivityCalculator")).HealthcareProductivityCalculator,
        SeoContent: (await import("@/components/HealthcareProductivitySeoContent")).default,
    }),
    welding: async () => ({
        Calculator: (await import("@/components/WeldingProductivityCalculator")).default,
        SeoContent: (await import("@/components/WeldingProductivitySeoContent")).default,
    }),
    technician: async () => ({
        Calculator: (await import("@/components/TechnicianProductivityCalculator")).default,
        SeoContent: (await import("@/components/TechnicianProductivitySeoContent")).default,
    }),
    machine: async () => ({
        Calculator: (await import("@/components/MachineProductivityCalculator")).default,
        SeoContent: (await import("@/components/MachineProductivitySeoContent")).default,
    }),
    construction: async () => ({
        Calculator: (await import("@/components/ConstructionProductivityCalculator")).default,
        SeoContent: (await import("@/components/ConstructionProductivitySeoContent")).default,
    }),
    sales: async () => ({
        Calculator: (await import("@/components/SalesProductivityCalculator")).default,
        SeoContent: (await import("@/components/SalesProductivitySeoContent")).default,
    }),
    "data-entry": async () => ({
        Calculator: (await import("@/components/DataEntryProductivityCalculator")).default,
        SeoContent: (await import("@/components/DataEntryProductivitySeoContent")).default,
    }),
    marketing: async () => ({
        Calculator: (await import("@/components/MarketingProductivityCalculator")).default,
        SeoContent: (await import("@/components/MarketingProductivitySeoContent")).default,
    }),
    retail: async () => ({
        Calculator: (await import("@/components/RetailProductivityCalculator")).default,
        SeoContent: (await import("@/components/RetailProductivitySeoContent")).default,
    }),
    agriculture: async () => ({
        Calculator: (await import("@/components/AgricultureProductivityCalculator")).default,
        SeoContent: (await import("@/components/AgricultureProductivitySeoContent")).default,
    }),
    restaurant: async () => ({
        Calculator: (await import("@/components/RestaurantProductivityCalculator")).default,
        SeoContent: (await import("@/components/RestaurantProductivitySeoContent")).default,
    }),
    "software-development": async () => ({
        Calculator: (await import("@/components/SoftwareDevelopmentProductivityCalculator")).default,
        SeoContent: (await import("@/components/SoftwareDevelopmentSeoContent")).default,
    }),
    "real-estate": async () => ({
        Calculator: (await import("@/components/RealEstateProductivityCalculator")).default,
        SeoContent: (await import("@/components/RealEstateProductivitySeoContent")).default,
    }),
    education: async () => ({
        Calculator: (await import("@/components/EducationProductivityCalculator")).default,
        SeoContent: (await import("@/components/EducationProductivitySeoContent")).default,
    }),
    "customer-support": async () => ({
        Calculator: (await import("@/components/CustomerSupportProductivityCalculator")).default,
        SeoContent: (await import("@/components/CustomerSupportProductivitySeoContent")).default,
    }),
    "graphic-design": async () => ({
        Calculator: (await import("@/components/GraphicDesignProductivityCalculator")).default,
        SeoContent: (await import("@/components/GraphicDesignProductivitySeoContent")).default,
    }),
    writing: async () => ({
        Calculator: (await import("@/components/WritingProductivityCalculator")).default,
        SeoContent: (await import("@/components/WritingProductivitySeoContent")).default,
    }),
    general: async () => ({
        Calculator: (await import("@/components/GeneralProductivityCalculator")).default,
        SeoContent: (await import("@/components/GeneralProductivitySeoContent")).default,
    }),
    "billing-units": async () => ({
        Calculator: (await import("@/components/BillingUnitsCalculator")).default,
        SeoContent: (await import("@/components/BillingUnitsSeoContent")).default,
    }),
    "time-efficiency": async () => ({
        Calculator: (await import("@/components/TimeEfficiencyCalculator")).default,
        SeoContent: (await import("@/components/TimeEfficiencySeoContent")).default,
    }),
    "total-factor-productivity": async () => ({
        Calculator: (await import("@/components/TotalFactorProductivityCalculator")).default,
        SeoContent: (await import("@/components/TotalFactorProductivitySeoContent")).default,
    }),
    "snf-productivity": async () => ({
        Calculator: (await import("@/components/SnfProductivityCalculator")).default,
        SeoContent: (await import("@/components/SnfProductivitySeoContent")).default,
    }),
    "productivity-percentage": async () => ({
        Calculator: (await import("@/components/ProductivityPercentageCalculator")).default,
        SeoContent: (await import("@/components/ProductivityPercentageSeoContent")).default,
    }),
    "productivity-with-lunch-break": async () => ({
        Calculator: (await import("@/components/ProductivityLunchBreakCalculator")).default,
        SeoContent: (await import("@/components/ProductivityLunchBreakSeoContent")).default,
    }),
    "productivity-index": async () => ({
        Calculator: (await import("@/components/ProductivityIndexCalculator")).default,
        SeoContent: (await import("@/components/ProductivityIndexSeoContent")).default,
    }),
    "rehab-productivity": async () => ({
        Calculator: (await import("@/components/RehabProductivityCalculator")).default,
        SeoContent: (await import("@/components/RehabProductivitySeoContent")).default,
    }),
    "net-primary-productivity": async () => ({
        Calculator: (await import("@/components/NetPrimaryProductivityCalculator")).default,
        SeoContent: (await import("@/components/NetPrimaryProductivitySeoContent")).default,
    }),
    "8-minute-rule": async () => ({
        Calculator: (await import("@/components/EightMinuteRuleCalculator")).default,
        SeoContent: (await import("@/components/EightMinuteRuleSeoContent")).default,
    }),
};

export async function loadIndustrySuiteComponents(
    slug: string
): Promise<IndustrySuiteComponents | null> {
    const loader = LOADERS[slug];
    if (!loader) {
        return null;
    }
    return loader();
}
