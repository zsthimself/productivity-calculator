/**
 * [INPUT]: 无外部依赖（纯 TS 常量与函数，供浏览器客户端与 Node 离线单测共用）
 * [OUTPUT]: 导出 PRESSURE_WASHING_SURFACES / PRESSURE_WASHING_PRESETS / SOIL_LEVELS / STORY_LEVELS / REGION_TIERS /
 *          CHEMICAL_PER_SQFT / SEALER_PER_SQFT 及 computePressureWashingQuote 纯计算函数
 * [POS]: src/lib 的 /calculator/pressure-washing-pricing 纯数学内核与行业单价/预设真源（BL-327）
 * [PROTOCOL]: 变更单价、乘数、预设或报价公式时同步更新 PressureWashingPricingSeoContent 与 test-arch-guard BL-327 用例
 */

export interface SurfacePricingTier {
    value: string;
    label: string;
    low: number;
    target: number;
    high: number;
    sqftPerHour: number;
    method: string;
    note: string;
}

export interface MultiplierOption {
    value: string;
    label: string;
    mult: number;
}

export interface PressureWashingJobPreset {
    key: string;
    label: string;
    rateHint: string;
    surface: string;
    area: number;
    soil: string;
    stories: string;
    region: string;
    minimum: number;
    crewRate: number;
    chemical: boolean;
    sealer: boolean;
}

export interface PressureWashingInput {
    surface: string;
    area: number;
    soil: string;
    stories: string;
    region: string;
    minimum: number;
    crewRate: number;
    chemical: boolean;
    sealer: boolean;
}

export interface PressureWashingResult {
    preset: SurfacePricingTier;
    sqFt: number;
    minCharge: number;
    laborRate: number;
    soilMult: number;
    storyMult: number;
    regionMult: number;
    multiplier: number;
    addOnPerSqFt: number;
    addOnTotal: number;
    rawLow: number;
    rawTarget: number;
    rawHigh: number;
    lowQuote: number;
    targetQuote: number;
    highQuote: number;
    minimumTriggered: boolean;
    perSqFtLow: number;
    perSqFtTarget: number;
    perSqFtHigh: number;
    estimatedHours: number;
    effectiveHourly: number;
    crewCost: number;
    grossMargin: number;
    marginPct: number;
}

/* ==================== 2026-2027 单价基准与乘数表 ==================== */

export const PRESSURE_WASHING_SURFACES: SurfacePricingTier[] = [
    {
        value: "driveway",
        label: "Driveway / Concrete",
        low: 0.1,
        target: 0.15,
        high: 0.25,
        sqftPerHour: 350,
        method: "Surface cleaner, 3,000–4,000 PSI",
        note: "Flat, open, and fast; heavy oil or rust pushes total quotes up to $0.40/sq ft.",
    },
    {
        value: "siding",
        label: "House Siding (Soft Wash)",
        low: 0.2,
        target: 0.25,
        high: 0.3,
        sqftPerHour: 250,
        method: "Soft wash under 500 PSI + biocide",
        note: "Vinyl, stucco, and brick need low pressure and chemical dwell time; 2–3 stories add 18%–35%.",
    },
    {
        value: "commercial",
        label: "Commercial Soft Wash",
        low: 0.25,
        target: 0.32,
        high: 0.4,
        sqftPerHour: 300,
        method: "Commercial soft wash + runoff control",
        note: "Storefronts, walkways, and building facades priced for insurance and scheduling.",
    },
    {
        value: "deck",
        label: "Wood / Composite Deck & Fence",
        low: 0.25,
        target: 0.38,
        high: 0.55,
        sqftPerHour: 200,
        method: "Low pressure, wood-safe nozzle",
        note: "Furring risk requires slower pace and careful board-by-board passes.",
    },
    {
        value: "roof",
        label: "Roof Soft Wash",
        low: 0.3,
        target: 0.45,
        high: 0.65,
        sqftPerHour: 180,
        method: "Soft wash only, no surface cleaner",
        note: "Steep pitch, harness setup, and higher chemical volume drive the premium.",
    },
];

export const SOIL_LEVELS: MultiplierOption[] = [
    { value: "light", label: "Light (dust, pollen)", mult: 1.0 },
    { value: "moderate", label: "Moderate (visible mildew)", mult: 1.2 },
    { value: "heavy", label: "Heavy (algae, oil, neglect)", mult: 1.45 },
];

export const STORY_LEVELS: MultiplierOption[] = [
    { value: "1", label: "1-Story", mult: 1.0 },
    { value: "2", label: "2-Story", mult: 1.18 },
    { value: "3", label: "3-Story+", mult: 1.35 },
];

export const REGION_TIERS: MultiplierOption[] = [
    { value: "low", label: "Low Cost Metro (0.88x)", mult: 0.88 },
    { value: "us", label: "US Average (1.00x)", mult: 1.0 },
    { value: "high", label: "High-Cost Metro (1.25x)", mult: 1.25 },
];

export const CHEMICAL_PER_SQFT = 0.05;
export const SEALER_PER_SQFT = 0.18;

/* ==================== 三档典型工况一键预设 ==================== */

export const PRESSURE_WASHING_PRESETS: PressureWashingJobPreset[] = [
    {
        key: "driveway_2000",
        label: "2,000 sq ft Driveway",
        rateHint: "$0.15/sq ft",
        surface: "driveway",
        area: 2000,
        soil: "light",
        stories: "1",
        region: "us",
        minimum: 175,
        crewRate: 60,
        chemical: false,
        sealer: false,
    },
    {
        key: "siding_2500",
        label: "2,500 sq ft Siding",
        rateHint: "$0.20–$0.30/sq ft",
        surface: "siding",
        area: 2500,
        soil: "light",
        stories: "1",
        region: "us",
        minimum: 175,
        crewRate: 60,
        chemical: false,
        sealer: false,
    },
    {
        key: "commercial_softwash",
        label: "Commercial Soft Wash",
        rateHint: "$0.25–$0.40/sq ft",
        surface: "commercial",
        area: 4000,
        soil: "light",
        stories: "1",
        region: "us",
        minimum: 250,
        crewRate: 75,
        chemical: false,
        sealer: false,
    },
];

/* ==================== 纯计算内核 ==================== */

function safeNonNegative(n: number): number {
    return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function clamp(n: number, lo: number, hi: number): number {
    if (!Number.isFinite(n)) return lo;
    return Math.min(hi, Math.max(lo, n));
}

export function computePressureWashingQuote(input: PressureWashingInput): PressureWashingResult {
    const preset = PRESSURE_WASHING_SURFACES.find((s) => s.value === input.surface) ?? PRESSURE_WASHING_SURFACES[0];
    const soilMult = (SOIL_LEVELS.find((s) => s.value === input.soil) ?? SOIL_LEVELS[0]).mult;
    const storyMult = (STORY_LEVELS.find((s) => s.value === input.stories) ?? STORY_LEVELS[0]).mult;
    const regionMult = (REGION_TIERS.find((r) => r.value === input.region) ?? REGION_TIERS[1]).mult;

    const sqFt = safeNonNegative(input.area);
    const minCharge = clamp(input.minimum, 0, 2000);
    const laborRate = clamp(input.crewRate, 0, 2000);

    const multiplier = soilMult * storyMult * regionMult;
    const addOnPerSqFt = (input.chemical ? CHEMICAL_PER_SQFT : 0) + (input.sealer ? SEALER_PER_SQFT : 0);
    const addOnTotal = sqFt * addOnPerSqFt;

    const rawLow = sqFt * preset.low * multiplier + addOnTotal;
    const rawTarget = sqFt * preset.target * multiplier + addOnTotal;
    const rawHigh = sqFt * preset.high * multiplier + addOnTotal;

    const lowQuote = sqFt > 0 ? Math.max(rawLow, minCharge) : 0;
    const targetQuote = sqFt > 0 ? Math.max(rawTarget, minCharge) : 0;
    const highQuote = sqFt > 0 ? Math.max(rawHigh, minCharge) : 0;
    const minimumTriggered = sqFt > 0 && rawTarget < minCharge;

    const perSqFtLow = sqFt > 0 ? lowQuote / sqFt : 0;
    const perSqFtTarget = sqFt > 0 ? targetQuote / sqFt : 0;
    const perSqFtHigh = sqFt > 0 ? highQuote / sqFt : 0;

    // 施工工时：受污渍等级与楼层影响，单次上门保底 0.25 小时
    const paceFactor = soilMult * (storyMult > 1 ? storyMult : 1);
    const estimatedHours = sqFt > 0 ? Math.max(0.25, (sqFt / preset.sqftPerHour) * paceFactor) : 0;
    const effectiveHourly = estimatedHours > 0 ? targetQuote / estimatedHours : 0;
    const crewCost = estimatedHours * laborRate;
    const grossMargin = targetQuote - crewCost - addOnTotal;
    const marginPct = targetQuote > 0 ? (grossMargin / targetQuote) * 100 : 0;

    return {
        preset,
        sqFt,
        minCharge,
        laborRate,
        soilMult,
        storyMult,
        regionMult,
        multiplier,
        addOnPerSqFt,
        addOnTotal,
        rawLow,
        rawTarget,
        rawHigh,
        lowQuote,
        targetQuote,
        highQuote,
        minimumTriggered,
        perSqFtLow,
        perSqFtTarget,
        perSqFtHigh,
        estimatedHours,
        effectiveHourly,
        crewCost,
        grossMargin,
        marginPct,
    };
}
