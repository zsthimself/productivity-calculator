/**
 * @INPUT: 无外部依赖；接收目标时薪、上门最低起步费（Minimum Service Call Fee）、预计工时、帮工人数与帮工小时工资、材料费与材料加价率（Markup %）、
 *         往返通勤里程与每英里油费、固定运营摊销（Overhead %）
 * @OUTPUT: 导出客户一口价（Flat Rate）报价、最低起步费保底触发标记、单小时有效净利、每劳动小时收入、毛利率、材料加价利润、
 *          10 类常见维修工种参考工时表、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 HandymanPricingCalculator 客户端组件与 scripts/verify-waveF-suites59-62.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明：
 * - 主人工成本 = 目标时薪 × 预计工时；帮工成本 = 帮工小时工资 × 帮工人数 × 预计工时。
 * - 固定运营摊销 =（主人工成本 + 帮工成本）× Overhead %。
 * - 材料计费 = 材料费 ×（1 + 材料加价率 %）；材料加价利润 = 材料计费 − 材料费。
 * - 往返通勤成本 = 往返里程 × 每英里油费（默认 0.70 美元/英里，对齐 IRS 标准里程费率量级）。
 * - 未保底一口价 = 主人工 + 帮工 + 运营摊销 + 材料计费 + 通勤成本；最终一口价 = max(最低起步费, 未保底一口价)。
 * - 成本合计 = 帮工成本 + 运营摊销 + 材料成本 + 通勤成本（个体经营者自己的目标时薪是利润目标，不计入成本）。
 * - 净利 = 一口价 − 成本合计（等于主人工目标 + 材料加价利润）；单小时有效净利 = 净利 ÷ 预计工时。
 * - 参考工时表为常见北美住宅维修项目的经验中位区间，仅用于快速对价，不替代现场查勘。
 */

export const DEFAULT_TARGET_HOURLY_RATE = 75;
export const DEFAULT_MINIMUM_SERVICE_CALL_FEE = 125;
export const DEFAULT_HELPER_HOURLY_RATE = 35;
export const DEFAULT_MATERIAL_MARKUP_PCT = 25;
export const DEFAULT_MILEAGE_RATE = 0.7;
export const DEFAULT_OVERHEAD_PCT = 20;
export const HANDYMAN_PRICING_CSV_FILENAME = "handyman-pricing-flat-rate.csv";

export interface HandymanTradeReference {
    id: string;
    trade: string;
    typicalHours: number;
    flatRateLow: number;
    flatRateHigh: number;
}

export const HANDYMAN_TRADE_REFERENCES: HandymanTradeReference[] = [
    { id: "drywall-patch", trade: "Drywall patch (small hole)", typicalHours: 1, flatRateLow: 125, flatRateHigh: 225 },
    { id: "room-paint", trade: "Interior room painting", typicalHours: 4, flatRateLow: 350, flatRateHigh: 650 },
    { id: "faucet", trade: "Faucet replacement", typicalHours: 1, flatRateLow: 150, flatRateHigh: 275 },
    { id: "toilet", trade: "Toilet replacement", typicalHours: 2, flatRateLow: 250, flatRateHigh: 450 },
    { id: "ceiling-fan", trade: "Ceiling fan installation", typicalHours: 2, flatRateLow: 225, flatRateHigh: 400 },
    { id: "door-lockset", trade: "Interior door & lockset", typicalHours: 2.5, flatRateLow: 275, flatRateHigh: 500 },
    { id: "tv-mount", trade: "TV wall mount (drywall)", typicalHours: 1.5, flatRateLow: 150, flatRateHigh: 325 },
    { id: "furniture", trade: "Furniture assembly (per item)", typicalHours: 1.5, flatRateLow: 100, flatRateHigh: 200 },
    { id: "light-fixture", trade: "Light fixture / dimmer switch", typicalHours: 1, flatRateLow: 125, flatRateHigh: 250 },
    { id: "deck-board", trade: "Deck board replacement", typicalHours: 2, flatRateLow: 200, flatRateHigh: 400 },
];

export interface HandymanPricingInput {
    /** 目标时薪（美元/小时）。 */
    targetHourlyRate: number;
    /** 上门最低起步费 Minimum Service Call Fee（美元）。 */
    minimumServiceCallFee: number;
    /** 预计工时（小时）。 */
    estimatedHours: number;
    /** 帮工人数。 */
    helpers: number;
    /** 帮工小时工资（美元/小时）。 */
    helperHourlyRate: number;
    /** 材料费（美元）。 */
    materialsCost: number;
    /** 材料加价率 %。 */
    materialMarkupPct: number;
    /** 往返通勤里程（英里）。 */
    roundTripMiles: number;
    /** 每英里油费（美元）。 */
    mileageRate: number;
    /** 固定运营摊销 %。 */
    overheadPct: number;
}

export interface HandymanPricingResult {
    targetHourlyRate: number;
    minimumServiceCallFee: number;
    estimatedHours: number;
    helpers: number;
    helperHourlyRate: number;
    materialsCost: number;
    materialMarkupPct: number;
    roundTripMiles: number;
    mileageRate: number;
    overheadPct: number;
    laborBase: number;
    helperLabor: number;
    overheadCost: number;
    materialBilled: number;
    materialProfit: number;
    travelCost: number;
    rawQuote: number;
    flatRateQuote: number;
    minimumApplied: boolean;
    minimumFloorGap: number;
    totalCost: number;
    netProfit: number;
    effectiveHourlyProfit: number;
    effectiveBillableHourlyRate: number;
    revenuePerLaborHour: number;
    laborHoursTotal: number;
    marginPct: number;
    belowTargetHourly: boolean;
    tradeReferences: HandymanTradeReference[];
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

export function escapeCsvField(value: string): string {
    if (/[",\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

export function computeHandymanPricing(input: HandymanPricingInput): HandymanPricingResult {
    const targetHourlyRate = clampNumber(input.targetHourlyRate, 0, 1000, DEFAULT_TARGET_HOURLY_RATE);
    const minimumServiceCallFee = clampNumber(
        input.minimumServiceCallFee,
        0,
        5000,
        DEFAULT_MINIMUM_SERVICE_CALL_FEE
    );
    const estimatedHours = clampNumber(input.estimatedHours, 0, 500, 0);
    const helpers = clampNumber(input.helpers, 0, 20, 0);
    const helperHourlyRate = clampNumber(input.helperHourlyRate, 0, 500, DEFAULT_HELPER_HOURLY_RATE);
    const materialsCost = clampNumber(input.materialsCost, 0, 1000000, 0);
    const materialMarkupPct = clampNumber(input.materialMarkupPct, 0, 500, DEFAULT_MATERIAL_MARKUP_PCT);
    const roundTripMiles = clampNumber(input.roundTripMiles, 0, 2000, 0);
    const mileageRate = clampNumber(input.mileageRate, 0, 5, DEFAULT_MILEAGE_RATE);
    const overheadPct = clampNumber(input.overheadPct, 0, 200, DEFAULT_OVERHEAD_PCT);

    const laborBase = round2(targetHourlyRate * estimatedHours);
    const helperLabor = round2(helperHourlyRate * helpers * estimatedHours);
    const overheadCost = round2((laborBase + helperLabor) * (overheadPct / 100));
    const materialBilled = round2(materialsCost * (1 + materialMarkupPct / 100));
    const materialProfit = round2(materialBilled - materialsCost);
    const travelCost = round2(roundTripMiles * mileageRate);

    const rawQuote = round2(laborBase + helperLabor + overheadCost + materialBilled + travelCost);
    const flatRateQuote = round2(Math.max(minimumServiceCallFee, rawQuote));
    const minimumApplied = flatRateQuote > rawQuote;
    const minimumFloorGap = round2(Math.max(0, minimumServiceCallFee - rawQuote));

    const totalCost = round2(helperLabor + overheadCost + materialsCost + travelCost);
    const netProfit = round2(flatRateQuote - totalCost);
    const effectiveHourlyProfit = estimatedHours > 0 ? round2(netProfit / estimatedHours) : 0;
    const effectiveBillableHourlyRate = estimatedHours > 0 ? round2(flatRateQuote / estimatedHours) : 0;
    const laborHoursTotal = round2(estimatedHours * (1 + helpers));
    const revenuePerLaborHour = laborHoursTotal > 0 ? round2(flatRateQuote / laborHoursTotal) : 0;
    const marginPct = flatRateQuote > 0 ? round2((netProfit / flatRateQuote) * 100) : 0;
    const belowTargetHourly = effectiveHourlyProfit < targetHourlyRate;

    return {
        targetHourlyRate,
        minimumServiceCallFee,
        estimatedHours,
        helpers,
        helperHourlyRate,
        materialsCost,
        materialMarkupPct,
        roundTripMiles,
        mileageRate,
        overheadPct,
        laborBase,
        helperLabor,
        overheadCost,
        materialBilled,
        materialProfit,
        travelCost,
        rawQuote,
        flatRateQuote,
        minimumApplied,
        minimumFloorGap,
        totalCost,
        netProfit,
        effectiveHourlyProfit,
        effectiveBillableHourlyRate,
        revenuePerLaborHour,
        laborHoursTotal,
        marginPct,
        belowTargetHourly,
        tradeReferences: HANDYMAN_TRADE_REFERENCES,
    };
}

export function buildHandymanPricingCsv(result: HandymanPricingResult): string {
    const rows: [string, string][] = [
        ["Target Hourly Rate (USD)", String(result.targetHourlyRate)],
        ["Minimum Service Call Fee (USD)", String(result.minimumServiceCallFee)],
        ["Estimated Hours", String(result.estimatedHours)],
        ["Helpers", String(result.helpers)],
        ["Helper Hourly Rate (USD)", String(result.helperHourlyRate)],
        ["Materials Cost (USD)", String(result.materialsCost)],
        ["Material Markup (%)", String(result.materialMarkupPct)],
        ["Round-Trip Miles", String(result.roundTripMiles)],
        ["Mileage Rate (USD/mile)", String(result.mileageRate)],
        ["Overhead (%)", String(result.overheadPct)],
        ["Labor Base (USD)", String(result.laborBase)],
        ["Helper Labor (USD)", String(result.helperLabor)],
        ["Overhead Allocation (USD)", String(result.overheadCost)],
        ["Materials Billed (USD)", String(result.materialBilled)],
        ["Material Markup Profit (USD)", String(result.materialProfit)],
        ["Travel Cost (USD)", String(result.travelCost)],
        ["Unfloored Quote (USD)", String(result.rawQuote)],
        ["Flat Rate Quote (USD)", String(result.flatRateQuote)],
        ["Minimum Service Call Applied", result.minimumApplied ? "Yes" : "No"],
        ["Minimum Floor Gap (USD)", String(result.minimumFloorGap)],
        ["Job Cost Excluding Owner Pay (USD)", String(result.totalCost)],
        ["Net Profit to Owner (USD)", String(result.netProfit)],
        ["Effective Net Profit per Hour (USD)", String(result.effectiveHourlyProfit)],
        ["Effective Billable Hourly Rate (USD)", String(result.effectiveBillableHourlyRate)],
        ["Revenue per Labor Hour (USD)", String(result.revenuePerLaborHour)],
        ["Margin (%)", String(result.marginPct)],
        ["Below Target Hourly Profit", result.belowTargetHourly ? "Yes" : "No"],
    ];
    for (const ref of result.tradeReferences) {
        rows.push([
            `Trade Reference: ${ref.trade}`,
            `${ref.typicalHours} h typical, flat rate $${ref.flatRateLow}-$${ref.flatRateHigh}`,
        ]);
    }
    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}

export function buildShareQuery(input: HandymanPricingInput): string {
    const params = new URLSearchParams();
    params.set("rate", String(clampNumber(input.targetHourlyRate, 0, 1000, DEFAULT_TARGET_HOURLY_RATE)));
    params.set("min", String(clampNumber(input.minimumServiceCallFee, 0, 5000, DEFAULT_MINIMUM_SERVICE_CALL_FEE)));
    params.set("hours", String(clampNumber(input.estimatedHours, 0, 500, 0)));
    params.set("helpers", String(clampNumber(input.helpers, 0, 20, 0)));
    params.set("helper", String(clampNumber(input.helperHourlyRate, 0, 500, DEFAULT_HELPER_HOURLY_RATE)));
    params.set("materials", String(clampNumber(input.materialsCost, 0, 1000000, 0)));
    params.set("markup", String(clampNumber(input.materialMarkupPct, 0, 500, DEFAULT_MATERIAL_MARKUP_PCT)));
    params.set("miles", String(clampNumber(input.roundTripMiles, 0, 2000, 0)));
    params.set("mileage", String(clampNumber(input.mileageRate, 0, 5, DEFAULT_MILEAGE_RATE)));
    params.set("overhead", String(clampNumber(input.overheadPct, 0, 200, DEFAULT_OVERHEAD_PCT)));
    return params.toString();
}
