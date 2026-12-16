/**
 * @INPUT: 无外部依赖；接收草坪面积（sq ft 或 acres，可双向换算）、草高 / 坡度 / 障碍物难度选项、修边 / 吹扫 / 装袋附加项、
 *         作业频次（单次 / 双周季节包 / 每周季节包）、人工时薪、燃油与设备折旧每小时成本、耗材、通勤分钟与目标净毛利率
 * @OUTPUT: 导出面积换算、难度系数、客户报价区间（低 / 中 / 高）、承包商作业时长与成本拆解（人工 / 燃油 / 折旧 / 耗材）、
 *          净毛利率、季节合同折扣表、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 LawnMowingCostCalculator 客户端组件与 scripts/verify-waveF-suites59-62.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明：
 * - 面积统一换算为平方英尺：1 acre = 43,560 sq ft（SQFT_PER_ACRE 为唯一换算常量）。
 * - 基础割草产能 12,000 sq ft / 小时（21 英寸手推机含掉头与重叠的实测中位），
 *   有效产能 = 基础产能 ÷ 难度系数，难度系数 = 草高系数 × 坡度系数 × 障碍物系数。
 * - 作业时长 = 割草分钟 × 难度系数 + 附加项分钟 + 通勤分钟；燃油只按割草小时计，设备折旧按全部作业小时计。
 * - 成本 = 人工 + 燃油 + 设备折旧 + 耗材 + 附加项耗材；报价 = 基础成本 ÷（1 − 目标毛利率）+ 附加项零售价。
 * - 报价区间：低 = 中位 × 0.9，高 = 中位 × 1.15；频次折扣（单次 0% / 双周 5% / 每周 10%）在区间上统一打折。
 */

export const SQFT_PER_ACRE = 43560;
export const BASE_SQFT_PER_HOUR = 12000;
export const LAWN_MOWING_CSV_FILENAME = "lawn-mowing-cost-season.csv";
export const MAX_AREA_SQFT = 2000000;
export const MAX_AREA_ACRES = 100;
export const MAX_MARGIN_PCT = 90;

export type AreaUnit = "sqft" | "acres";
export type GrassHeightId = "short" | "medium" | "tall";
export type SlopeId = "flat" | "moderate" | "steep";
export type ObstacleId = "none" | "some" | "many";
export type MowingFrequencyId = "single" | "weekly" | "biweekly";
export type MowingAddOnId = "trim" | "blow" | "bag";

export interface MowingOption<T extends string> {
    id: T;
    label: string;
    multiplier: number;
}

export const GRASS_HEIGHT_OPTIONS: MowingOption<GrassHeightId>[] = [
    { id: "short", label: "Short (under 3 in)", multiplier: 1 },
    { id: "medium", label: "Medium (3-5 in)", multiplier: 1.15 },
    { id: "tall", label: "Tall / overgrown (5+ in)", multiplier: 1.35 },
];

export const SLOPE_OPTIONS: MowingOption<SlopeId>[] = [
    { id: "flat", label: "Flat (under 5 degrees)", multiplier: 1 },
    { id: "moderate", label: "Moderate slope", multiplier: 1.12 },
    { id: "steep", label: "Steep slope", multiplier: 1.3 },
];

export const OBSTACLE_OPTIONS: MowingOption<ObstacleId>[] = [
    { id: "none", label: "Open lawn, no obstacles", multiplier: 1 },
    { id: "some", label: "Some trees and beds", multiplier: 1.1 },
    { id: "many", label: "Many obstacles / narrow gates", multiplier: 1.25 },
];

export interface MowingAddOn {
    id: MowingAddOnId;
    label: string;
    minutes: number;
    priceUsd: number;
    costUsd: number;
}

export const MOWING_ADD_ONS: MowingAddOn[] = [
    { id: "trim", label: "String trimming & edging", minutes: 10, priceUsd: 10, costUsd: 0 },
    { id: "blow", label: "Blow off drives & walks", minutes: 6, priceUsd: 5, costUsd: 0 },
    { id: "bag", label: "Bagging & haul-away", minutes: 12, priceUsd: 12, costUsd: 4 },
];

export interface MowingFrequency {
    id: MowingFrequencyId;
    label: string;
    visitsPerSeason: number;
    discountPct: number;
}

export const MOWING_FREQUENCIES: MowingFrequency[] = [
    { id: "single", label: "One-time cut", visitsPerSeason: 1, discountPct: 0 },
    { id: "biweekly", label: "Every two weeks (15-visit season)", visitsPerSeason: 15, discountPct: 5 },
    { id: "weekly", label: "Weekly (30-visit season)", visitsPerSeason: 30, discountPct: 10 },
];

export interface SeasonDiscountTier {
    label: string;
    minVisits: number;
    maxVisits: number;
    discountPct: number;
}

export const SEASON_DISCOUNT_TIERS: SeasonDiscountTier[] = [
    { label: "One-time visit", minVisits: 1, maxVisits: 1, discountPct: 0 },
    { label: "2-9 visits", minVisits: 2, maxVisits: 9, discountPct: 5 },
    { label: "10-19 visits", minVisits: 10, maxVisits: 19, discountPct: 8 },
    { label: "20+ visits", minVisits: 20, maxVisits: 60, discountPct: 12 },
];

export interface LawnMowingInput {
    area: number;
    unit: AreaUnit;
    grassHeight: GrassHeightId;
    slope: SlopeId;
    obstacles: ObstacleId;
    addOns: MowingAddOnId[];
    frequency: MowingFrequencyId;
    laborRatePerHour: number;
    fuelPerHour: number;
    equipmentPerHour: number;
    suppliesPerVisit: number;
    driveMinutes: number;
    targetMarginPct: number;
}

export interface SeasonContractRow {
    label: string;
    discountPct: number;
    perVisitPrice: number;
    seasonTotal: number;
}

export interface LawnMowingResult {
    areaSqFt: number;
    areaAcres: number;
    unit: AreaUnit;
    difficultyMultiplier: number;
    effectiveSqFtPerHour: number;
    mowMinutes: number;
    addOnMinutes: number;
    driveMinutes: number;
    totalMinutes: number;
    jobHours: number;
    mowHours: number;
    addOnIds: MowingAddOnId[];
    addOnPriceTotal: number;
    addOnCostTotal: number;
    laborCost: number;
    fuelCost: number;
    equipmentCost: number;
    suppliesCost: number;
    totalCost: number;
    priceLow: number;
    priceMid: number;
    priceHigh: number;
    frequency: MowingFrequency;
    discountPct: number;
    quoteLow: number;
    quoteMid: number;
    quoteHigh: number;
    perVisitProfit: number;
    perVisitMarginPct: number;
    pricePer1000SqFt: number;
    pricePerAcre: number;
    visitsPerSeason: number;
    seasonRevenue: number;
    seasonCost: number;
    seasonProfit: number;
    seasonMarginPct: number;
    seasonContractRows: SeasonContractRow[];
}

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
}

export function round2(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.round(value * 100) / 100;
}

export function round4(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.round(value * 10000) / 10000;
}

export function escapeCsvField(value: string): string {
    if (/[",\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

/** 面积双向换算：sqft ↔ acres（1 acre = 43,560 sq ft）。 */
export function convertArea(value: number, from: AreaUnit, to: AreaUnit): number {
    const safeValue = clampNumber(value, 0, from === "acres" ? MAX_AREA_ACRES : MAX_AREA_SQFT, 0);
    if (from === to) {
        return from === "acres" ? round4(safeValue) : round2(safeValue);
    }
    if (from === "acres" && to === "sqft") {
        return round2(Math.min(MAX_AREA_SQFT, safeValue * SQFT_PER_ACRE));
    }
    return round4(Math.min(MAX_AREA_ACRES, safeValue / SQFT_PER_ACRE));
}

function resolveOption<T extends string>(
    options: MowingOption<T>[],
    id: T
): MowingOption<T> {
    return options.find((item) => item.id === id) ?? options[0];
}

function resolveFrequency(id: MowingFrequencyId): MowingFrequency {
    return MOWING_FREQUENCIES.find((item) => item.id === id) ?? MOWING_FREQUENCIES[0];
}

function resolveAddOns(ids: MowingAddOnId[]): MowingAddOn[] {
    const unique = new Set<MowingAddOnId>(Array.isArray(ids) ? ids : []);
    return MOWING_ADD_ONS.filter((item) => unique.has(item.id));
}

export function computeLawnMowingCost(input: LawnMowingInput): LawnMowingResult {
    const unit: AreaUnit = input.unit === "acres" ? "acres" : "sqft";
    const areaSqFt =
        unit === "acres"
            ? round2(clampNumber(input.area, 0, MAX_AREA_ACRES, 0) * SQFT_PER_ACRE)
            : round2(clampNumber(input.area, 0, MAX_AREA_SQFT, 0));
    const areaAcres = round4(areaSqFt / SQFT_PER_ACRE);

    const grass = resolveOption(GRASS_HEIGHT_OPTIONS, input.grassHeight);
    const slope = resolveOption(SLOPE_OPTIONS, input.slope);
    const obstacles = resolveOption(OBSTACLE_OPTIONS, input.obstacles);
    const difficultyMultiplier = round4(grass.multiplier * slope.multiplier * obstacles.multiplier);
    const effectiveSqFtPerHour = round2(BASE_SQFT_PER_HOUR / difficultyMultiplier);

    const mowMinutes = round2(areaSqFt > 0 ? (areaSqFt / effectiveSqFtPerHour) * 60 : 0);
    const addOns = resolveAddOns(input.addOns);
    const addOnIds = addOns.map((item) => item.id);
    const addOnMinutes = addOns.reduce((sum, item) => sum + item.minutes, 0);
    const addOnPriceTotal = round2(addOns.reduce((sum, item) => sum + item.priceUsd, 0));
    const addOnCostTotal = round2(addOns.reduce((sum, item) => sum + item.costUsd, 0));

    const driveMinutes = clampNumber(input.driveMinutes, 0, 240, 15);
    const totalMinutes = round2(mowMinutes + addOnMinutes + driveMinutes);
    const jobHours = round2(totalMinutes / 60);
    const mowHours = round2(mowMinutes / 60);

    const laborRatePerHour = clampNumber(input.laborRatePerHour, 0, 500, 25);
    const fuelPerHour = clampNumber(input.fuelPerHour, 0, 100, 3.5);
    const equipmentPerHour = clampNumber(input.equipmentPerHour, 0, 100, 4);
    const suppliesPerVisit = clampNumber(input.suppliesPerVisit, 0, 1000, 2.5);
    const targetMarginPct = clampNumber(input.targetMarginPct, 0, MAX_MARGIN_PCT, 35);

    const laborCost = round2(jobHours * laborRatePerHour);
    const fuelCost = round2(mowHours * fuelPerHour);
    const equipmentCost = round2(jobHours * equipmentPerHour);
    const suppliesCost = round2(suppliesPerVisit + addOnCostTotal);
    const totalCost = round2(laborCost + fuelCost + equipmentCost + suppliesCost);

    const costPlusBase = round2(totalCost / (1 - targetMarginPct / 100));
    const priceMid = round2(costPlusBase + addOnPriceTotal);
    const priceLow = round2(priceMid * 0.9);
    const priceHigh = round2(priceMid * 1.15);

    const frequency = resolveFrequency(input.frequency);
    const discountPct = frequency.discountPct;
    const discountFactor = 1 - discountPct / 100;
    const quoteLow = round2(priceLow * discountFactor);
    const quoteMid = round2(priceMid * discountFactor);
    const quoteHigh = round2(priceHigh * discountFactor);

    const perVisitProfit = round2(quoteMid - totalCost);
    const perVisitMarginPct = quoteMid > 0 ? round2((perVisitProfit / quoteMid) * 100) : 0;
    const pricePer1000SqFt = areaSqFt > 0 ? round2((quoteMid / areaSqFt) * 1000) : 0;
    const pricePerAcre = areaAcres > 0 ? round2(quoteMid / areaAcres) : 0;

    const visitsPerSeason = frequency.visitsPerSeason;
    const seasonRevenue = round2(quoteMid * visitsPerSeason);
    const seasonCost = round2(totalCost * visitsPerSeason);
    const seasonProfit = round2(seasonRevenue - seasonCost);
    const seasonMarginPct = seasonRevenue > 0 ? round2((seasonProfit / seasonRevenue) * 100) : 0;

    const seasonContractRows: SeasonContractRow[] = SEASON_DISCOUNT_TIERS.map((tier) => {
        const perVisitPrice = round2(priceMid * (1 - tier.discountPct / 100));
        return {
            label: tier.label,
            discountPct: tier.discountPct,
            perVisitPrice,
            seasonTotal: round2(perVisitPrice * visitsPerSeason),
        };
    });

    return {
        areaSqFt,
        areaAcres,
        unit,
        difficultyMultiplier,
        effectiveSqFtPerHour,
        mowMinutes,
        addOnMinutes,
        driveMinutes,
        totalMinutes,
        jobHours,
        mowHours,
        addOnIds,
        addOnPriceTotal,
        addOnCostTotal,
        laborCost,
        fuelCost,
        equipmentCost,
        suppliesCost,
        totalCost,
        priceLow,
        priceMid,
        priceHigh,
        frequency,
        discountPct,
        quoteLow,
        quoteMid,
        quoteHigh,
        perVisitProfit,
        perVisitMarginPct,
        pricePer1000SqFt,
        pricePerAcre,
        visitsPerSeason,
        seasonRevenue,
        seasonCost,
        seasonProfit,
        seasonMarginPct,
        seasonContractRows,
    };
}

export function buildLawnMowingCsv(result: LawnMowingResult): string {
    const rows: [string, string][] = [
        ["Area (sq ft)", String(result.areaSqFt)],
        ["Area (acres)", String(result.areaAcres)],
        ["Difficulty Multiplier", String(result.difficultyMultiplier)],
        ["Effective Mowing Rate (sq ft/hr)", String(result.effectiveSqFtPerHour)],
        ["Mow Time (minutes)", String(result.mowMinutes)],
        ["Add-On Time (minutes)", String(result.addOnMinutes)],
        ["Drive Time (minutes)", String(result.driveMinutes)],
        ["Total Job Time (minutes)", String(result.totalMinutes)],
        ["Total Job Time (hours)", String(result.jobHours)],
        ["Labor Cost (USD)", String(result.laborCost)],
        ["Fuel Cost (USD)", String(result.fuelCost)],
        ["Equipment Depreciation (USD)", String(result.equipmentCost)],
        ["Supplies Cost (USD)", String(result.suppliesCost)],
        ["Total Cost per Visit (USD)", String(result.totalCost)],
        ["Add-On Retail Total (USD)", String(result.addOnPriceTotal)],
        ["Quote Low per Visit (USD)", String(result.quoteLow)],
        ["Quote Mid per Visit (USD)", String(result.quoteMid)],
        ["Quote High per Visit (USD)", String(result.quoteHigh)],
        ["Net Profit per Visit (USD)", String(result.perVisitProfit)],
        ["Net Margin (%)", String(result.perVisitMarginPct)],
        ["Price per 1,000 sq ft (USD)", String(result.pricePer1000SqFt)],
        ["Price per Acre (USD)", String(result.pricePerAcre)],
        ["Frequency", result.frequency.label],
        ["Season Visits", String(result.visitsPerSeason)],
        ["Season Discount (%)", String(result.discountPct)],
        ["Season Revenue (USD)", String(result.seasonRevenue)],
        ["Season Cost (USD)", String(result.seasonCost)],
        ["Season Net Profit (USD)", String(result.seasonProfit)],
        ["Season Net Margin (%)", String(result.seasonMarginPct)],
    ];
    for (const tier of result.seasonContractRows) {
        rows.push([
            `Season Discount Tier: ${tier.label}`,
            `${tier.discountPct}% off, $${tier.perVisitPrice}/visit, $${tier.seasonTotal}/season`,
        ]);
    }
    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}

export function buildShareQuery(input: LawnMowingInput): string {
    const unit: AreaUnit = input.unit === "acres" ? "acres" : "sqft";
    const params = new URLSearchParams();
    params.set("area", String(unit === "acres" ? clampNumber(input.area, 0, MAX_AREA_ACRES, 0) : clampNumber(input.area, 0, MAX_AREA_SQFT, 0)));
    params.set("unit", unit);
    params.set("grass", resolveOption(GRASS_HEIGHT_OPTIONS, input.grassHeight).id);
    params.set("slope", resolveOption(SLOPE_OPTIONS, input.slope).id);
    params.set("obstacles", resolveOption(OBSTACLE_OPTIONS, input.obstacles).id);
    params.set("addons", resolveAddOns(input.addOns).map((item) => item.id).join(","));
    params.set("freq", resolveFrequency(input.frequency).id);
    params.set("labor", String(clampNumber(input.laborRatePerHour, 0, 500, 25)));
    params.set("fuel", String(clampNumber(input.fuelPerHour, 0, 100, 3.5)));
    params.set("equip", String(clampNumber(input.equipmentPerHour, 0, 100, 4)));
    params.set("supplies", String(clampNumber(input.suppliesPerVisit, 0, 1000, 2.5)));
    params.set("drive", String(clampNumber(input.driveMinutes, 0, 240, 15)));
    params.set("margin", String(clampNumber(input.targetMarginPct, 0, MAX_MARGIN_PCT, 35)));
    return params.toString();
}
