/**
 * [INPUT]: 无外部依赖（纯 TS 常量与函数，供浏览器客户端与 Node 离线单测共用）
 * [OUTPUT]: 导出 SHIFT_OFFER_PRESETS / TYPICAL_SHIFT_PAY_CHART / SHIFT_PAY_CHART_DISCLAIMER 及
 *          computeShiftOfferComparison 纯计算函数（含 FLSA >40h 加权加班计算）
 * [POS]: src/lib 的 /calculator/shift-differential 双班次年薪差额对比与 2026 行业参考区间真源（BL-327）
 * [PROTOCOL]: 变更对比算法、预设或行业参考表时同步更新 ShiftDifferentialSeoContent 与 test-arch-guard BL-327 用例
 */

export type PremiumType = "flat" | "percent";

export interface ShiftOfferPreset {
    key: string;
    label: string;
    baseHourlyRate: number;
    weeklyHours: number;
    weeksPerYear: number;
    premiumType: PremiumType;
    premiumValue: number;
    offerLabel: string;
}

export interface ShiftOfferInput {
    baseHourlyRate: number;
    weeklyHours: number;
    weeksPerYear: number;
    premiumType: PremiumType;
    premiumValue: number;
}

export interface ShiftOfferResult {
    dayRate: number;
    offerRate: number;
    premiumPerHour: number;
    weeklyHours: number;
    weeksPerYear: number;
    dayWeeklyGross: number;
    offerWeeklyGross: number;
    weeklyDifference: number;
    dayAnnualGross: number;
    offerAnnualGross: number;
    annualDifference: number;
    annualLiftPct: number;
}

export interface ShiftPayChartRow {
    shift: string;
    typicalFlat: string;
    typicalPercent: string;
    note: string;
}

/* ==================== 双班次对比一键预设 ==================== */

export const SHIFT_OFFER_PRESETS: ShiftOfferPreset[] = [
    {
        key: "day_vs_2nd",
        label: "Day vs 2nd Shift (+$2.00/hr)",
        baseHourlyRate: 24,
        weeklyHours: 40,
        weeksPerYear: 52,
        premiumType: "flat",
        premiumValue: 2.0,
        offerLabel: "2nd Shift (Evening)",
    },
    {
        key: "day_vs_3rd",
        label: "Day vs 3rd / Night (+15%)",
        baseHourlyRate: 24,
        weeklyHours: 40,
        weeksPerYear: 52,
        premiumType: "percent",
        premiumValue: 15,
        offerLabel: "3rd Shift (Night)",
    },
    {
        key: "day_vs_weekend",
        label: "Day vs Weekend (+20%)",
        baseHourlyRate: 24,
        weeklyHours: 24,
        weeksPerYear: 52,
        premiumType: "percent",
        premiumValue: 20,
        offerLabel: "Weekend Rotation",
    },
    {
        key: "day_vs_rn_night",
        label: "Day vs RN Night (+$4.50/hr)",
        baseHourlyRate: 42,
        weeklyHours: 36,
        weeksPerYear: 52,
        premiumType: "flat",
        premiumValue: 4.5,
        offerLabel: "Hospital RN Night (3×12h)",
    },
];

/* ==================== 2026 典型班次津贴率行业参考区间 ==================== */

export const SHIFT_PAY_CHART_DISCLAIMER =
    "Industry reference ranges only — not a legally mandated federal or state pay standard. Actual differentials depend on employer policy, location, and union agreements.";

export const TYPICAL_SHIFT_PAY_CHART: ShiftPayChartRow[] = [
    {
        shift: "2nd Shift (Evening, 3 PM–11 PM)",
        typicalFlat: "$1.50 – $3.00 / hr",
        typicalPercent: "8% – 12%",
        note: "Common in manufacturing plants, clinics, and distribution centers.",
    },
    {
        shift: "3rd Shift (Night / Overnight, 11 PM–7 AM)",
        typicalFlat: "$2.50 – $4.50 / hr",
        typicalPercent: "12% – 18%",
        note: "Night time differential pay offsets overnight schedule impact and sleep disruption.",
    },
    {
        shift: "Weekend Shift (Saturday–Sunday)",
        typicalFlat: "$2.00 – $5.00 / hr",
        typicalPercent: "10% – 20%",
        note: "Often stacks with evening or night differential rates in 24/7 operations.",
    },
    {
        shift: "Hospital RN Night Shift (12-Hour)",
        typicalFlat: "$3.50 – $6.00 / hr",
        typicalPercent: "15% – 20%",
        note: "Widely used across acute-care nursing; 36 hr/wk (3×12h) still earns full annual impact.",
    },
];

/* ==================== 双班次年薪差额纯计算函数 ==================== */

function safeNonNegative(n: number): number {
    return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

function weeklyWithFlsaOvertime(hourlyRate: number, hours: number): number {
    const regHours = Math.min(hours, 40);
    const otHours = Math.max(0, hours - 40);
    return regHours * hourlyRate + otHours * hourlyRate * 1.5;
}

export function computeShiftOfferComparison(input: ShiftOfferInput): ShiftOfferResult {
    const dayRate = safeNonNegative(input.baseHourlyRate);
    const weeklyHours = Math.min(168, safeNonNegative(input.weeklyHours));
    const weeksPerYear = Math.min(52, safeNonNegative(input.weeksPerYear));
    const rawPremium = safeNonNegative(input.premiumValue);

    const premiumPerHour = input.premiumType === "percent" ? (dayRate * rawPremium) / 100 : rawPremium;
    const offerRate = dayRate + premiumPerHour;

    // 超过 40 小时/周按 FLSA 1.5x 自动计入津贴常规费率加成
    const dayWeeklyGross = weeklyWithFlsaOvertime(dayRate, weeklyHours);
    const offerWeeklyGross = weeklyWithFlsaOvertime(offerRate, weeklyHours);
    const weeklyDifference = offerWeeklyGross - dayWeeklyGross;

    const dayAnnualGross = dayWeeklyGross * weeksPerYear;
    const offerAnnualGross = offerWeeklyGross * weeksPerYear;
    const annualDifference = offerAnnualGross - dayAnnualGross;
    const annualLiftPct = dayAnnualGross > 0 ? (annualDifference / dayAnnualGross) * 100 : 0;

    return {
        dayRate: round2(dayRate),
        offerRate: round2(offerRate),
        premiumPerHour: round2(premiumPerHour),
        weeklyHours: round2(weeklyHours),
        weeksPerYear: round2(weeksPerYear),
        dayWeeklyGross: round2(dayWeeklyGross),
        offerWeeklyGross: round2(offerWeeklyGross),
        weeklyDifference: round2(weeklyDifference),
        dayAnnualGross: round2(dayAnnualGross),
        offerAnnualGross: round2(offerAnnualGross),
        annualDifference: round2(annualDifference),
        annualLiftPct: round2(annualLiftPct),
    };
}
