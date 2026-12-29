/**
 * @INPUT: 纯静态 slug 元数据（badge / 标题 / 副标题 / meta / keywords），无任何 React 组件依赖；数据本体来自 calculatorMetaCore.ts / calculatorMetaExtended.ts / calculatorMetaExtra.ts
 * @OUTPUT: 导出 IndustrySuiteMeta 接口、INDUSTRY_SUITE_META 注册表（合并三个数据子模块）、LIVE_CALCULATOR_COUNT 动态工具总数真源与 getIndustrySuiteMeta(slug)
 * @POS: src/lib 的纯数据层汇总出口，供 generateMetadata、首页动态计数与页面骨架使用，避免把客户端计算器打进同一个 JS chunk
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 _META.md。
 */

import {
    MILITARY_PAY_2027_META,
    HOURS_TRACKER_META,
    LOTTERY_TAX_META,
    DIMENSIONAL_WEIGHT_META,
    TAKE_HOME_PAY_META,
    EXEMPT_STATUS_META,
    PERCENT_TO_GOAL_META,
    BILLABLE_HOURS_META,
    CONTRACTOR_VS_EMPLOYEE_META,
    EMPLOYEE_BURDEN_RATE_META,
    EMPLOYEE_UTILIZATION_META,
    WORK_EFFICIENCY_META,
    LAWN_MOWING_COST_META,
    HANDYMAN_PRICING_META,
    REVENUE_PER_EMPLOYEE_META,
    BIWEEKLY_TIME_CARD_META,
    BIWEEKLY_PAYROLL_META,
    PTO_PAYOUT_META,
    BONUS_TAX_META,
    MILEAGE_REIMBURSEMENT_META,
    SEVERANCE_PAY_META,
} from "./calculatorMetaExtra";
import { INDUSTRY_SUITE_META_CORE } from "./calculatorMetaCore";
import { INDUSTRY_SUITE_META_EXTENDED } from "./calculatorMetaExtended";

export interface IndustrySuiteMeta {
    badgeText: string;
    titlePrefix: string;
    titleSuffix?: string;
    subtitle: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
}

export const INDUSTRY_SUITE_META: Record<string, IndustrySuiteMeta> = {
    ...INDUSTRY_SUITE_META_CORE,
    ...INDUSTRY_SUITE_META_EXTENDED,
    "military-pay-2027": MILITARY_PAY_2027_META,
    "hours-tracker": HOURS_TRACKER_META,
    "lottery-tax": LOTTERY_TAX_META,
    "dimensional-weight": DIMENSIONAL_WEIGHT_META,
    "take-home-pay": TAKE_HOME_PAY_META,
    "exempt-vs-non-exempt": EXEMPT_STATUS_META,
    "percent-to-goal": PERCENT_TO_GOAL_META,
    "billable-hours": BILLABLE_HOURS_META,
    "contractor-vs-employee-cost": CONTRACTOR_VS_EMPLOYEE_META,
    "employee-burden-rate": EMPLOYEE_BURDEN_RATE_META,
    "employee-utilization": EMPLOYEE_UTILIZATION_META,
    "work-efficiency": WORK_EFFICIENCY_META,
    "lawn-mowing-cost": LAWN_MOWING_COST_META,
    "handyman-pricing": HANDYMAN_PRICING_META,
    "revenue-per-employee": REVENUE_PER_EMPLOYEE_META,
    "biweekly-time-card": BIWEEKLY_TIME_CARD_META,
    "biweekly-payroll": BIWEEKLY_PAYROLL_META,
    "pto-payout": PTO_PAYOUT_META,
    "bonus-tax": BONUS_TAX_META,
    "mileage-reimbursement": MILEAGE_REIMBURSEMENT_META,
    "severance-pay": SEVERANCE_PAY_META,
};

/** 全站在线计算器数量动态真源（与非重定向套件注册表 1:1 绑定，杜绝过期硬编码计数）。 */
export const LIVE_CALCULATOR_COUNT = Object.keys(INDUSTRY_SUITE_META).length;

export function getIndustrySuiteMeta(slug: string): IndustrySuiteMeta | undefined {
    return INDUSTRY_SUITE_META[slug];
}
