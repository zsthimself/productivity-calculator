/**
 * @INPUT: 无外部依赖；接收包裹长宽高（in / cm）、实际重量（lb / kg）、承运商体积重除数与取整规则
 * @OUTPUT: 导出单位换算、DIM 体积重、计费重、多包裹汇总、4 大承运商除数速查、3 个电商一键箱规预设、常用箱型与 CSV 的纯函数
 * @POS: src/lib 的纯计算层，供 DimensionalWeightCalculator 客户端组件与 scripts 回归测试共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明（务必与页面免责一致）：
 * - 体积重 = 长 × 宽 × 高 ÷ 除数；英制除数为 in³/lb（UPS / FedEx 139、USPS 166），公制除数为 cm³/kg（DHL 国际 5000）。
 * - 计费重 = max(实际重量, 体积重量)，两者都按承运商规则向上取整（英制整磅、公制 0.5 kg）。
 * - 各承运商的除数与取整规则会调整，发货前请以承运商官网公布的最新规则为准。
 */

export type LengthUnit = "in" | "cm";
export type WeightUnit = "lb" | "kg";
export type RoundingRule = "ceil-lb" | "ceil-half-kg";

export interface DivisorSpec {
    id: string;
    label: string;
    divisor: number;
    /** 除数对应的单位制：in3-lb = 立方英寸每磅；cm3-kg = 立方厘米每公斤。 */
    divisorUnit: "in3-lb" | "cm3-kg";
    rounding: RoundingRule;
}

export interface PackageInput {
    id: string;
    label: string;
    length: number;
    width: number;
    height: number;
    lengthUnit: LengthUnit;
    actualWeight: number;
    weightUnit: WeightUnit;
}

export interface PackageResult {
    id: string;
    label: string;
    cubicInches: number;
    cubicCentimeters: number;
    dimWeightLb: number;
    dimWeightKg: number;
    actualWeightLb: number;
    actualWeightKg: number;
    billableWeightLb: number;
    billableWeightKg: number;
    /** 体积重是否超过实际重（即触发体积重加价）。 */
    dimTriggered: boolean;
    /** 计费重比实际重多出的磅数。 */
    extraLb: number;
}

export interface ShipmentResult {
    rows: PackageResult[];
    packageCount: number;
    totalActualLb: number;
    totalDimLb: number;
    totalBillableLb: number;
    totalExtraLb: number;
    totalBillableKg: number;
    dimTriggeredCount: number;
}

export const CM_PER_INCH = 2.54;
export const LB_PER_KG = 2.20462262;

export const DIM_DIVISOR_PRESETS: DivisorSpec[] = [
    { id: "ups-domestic", label: "UPS Domestic (139 in³/lb)", divisor: 139, divisorUnit: "in3-lb", rounding: "ceil-lb" },
    { id: "fedex-domestic", label: "FedEx Domestic (139 in³/lb)", divisor: 139, divisorUnit: "in3-lb", rounding: "ceil-lb" },
    { id: "usps", label: "USPS (166 in³/lb)", divisor: 166, divisorUnit: "in3-lb", rounding: "ceil-lb" },
    { id: "dhl-international", label: "DHL International (5000 cm³/kg)", divisor: 5000, divisorUnit: "cm3-kg", rounding: "ceil-half-kg" },
    { id: "custom", label: "Custom divisor", divisor: 139, divisorUnit: "in3-lb", rounding: "ceil-lb" },
];

export const DIMENSIONAL_WEIGHT_CSV_FILENAME = "dimensional-weight-shipment.csv";

export interface BoxPreset {
    name: string;
    lengthIn: number;
    widthIn: number;
    heightIn: number;
    cubicInches: number;
    dimWeightLbAt139: number;
}

/** 常用箱型尺寸速查（英制，体积重按 UPS / FedEx 139 除数向上取整）。 */
export const BOX_PRESETS: BoxPreset[] = [
    { name: "Small mailer", lengthIn: 8, widthIn: 6, heightIn: 4, cubicInches: 192, dimWeightLbAt139: 2 },
    { name: "UPS small box", lengthIn: 12, widthIn: 10, heightIn: 8, cubicInches: 960, dimWeightLbAt139: 7 },
    { name: "Medium carton", lengthIn: 16, widthIn: 12, heightIn: 10, cubicInches: 1920, dimWeightLbAt139: 14 },
    { name: "Large carton", lengthIn: 18, widthIn: 14, heightIn: 12, cubicInches: 3024, dimWeightLbAt139: 22 },
    { name: "Extra large carton", lengthIn: 24, widthIn: 18, heightIn: 16, cubicInches: 6912, dimWeightLbAt139: 50 },
    { name: "Freight cube", lengthIn: 36, widthIn: 24, heightIn: 24, cubicInches: 20736, dimWeightLbAt139: 150 },
];

function safeDimension(value: number): number {
    if (!Number.isFinite(value) || value <= 0) return 0;
    return Math.min(value, 100_000);
}

export function toInches(value: number, unit: LengthUnit): number {
    const safe = safeDimension(value);
    return unit === "cm" ? safe / CM_PER_INCH : safe;
}

export function toPounds(value: number, unit: WeightUnit): number {
    const safe = safeDimension(value);
    return unit === "kg" ? safe * LB_PER_KG : safe;
}

/** 按承运商规则向上取整：英制整磅，公制 0.5 kg。 */
export function roundUpWeight(valueLb: number, rounding: RoundingRule): number {
    if (!Number.isFinite(valueLb) || valueLb <= 0) return 0;
    if (rounding === "ceil-half-kg") {
        const kg = valueLb / LB_PER_KG;
        return (Math.ceil(kg * 2 - 1e-9) / 2) * LB_PER_KG;
    }
    return Math.ceil(valueLb - 1e-9);
}

export function resolveDivisor(id: string): DivisorSpec {
    const found = DIM_DIVISOR_PRESETS.find((preset) => preset.id === id);
    return found ?? DIM_DIVISOR_PRESETS[0];
}

/** 单件包裹的体积重 / 实际重 / 计费重。 */
export function computePackage(input: PackageInput, spec: DivisorSpec): PackageResult {
    const divisor = safeDimension(spec.divisor) > 0 ? safeDimension(spec.divisor) : 139;
    const lengthIn = toInches(input.length, input.lengthUnit);
    const widthIn = toInches(input.width, input.lengthUnit);
    const heightIn = toInches(input.height, input.lengthUnit);
    const cubicInches = lengthIn * widthIn * heightIn;
    const cubicCentimeters = cubicInches * CM_PER_INCH * CM_PER_INCH * CM_PER_INCH;

    const rawDimLb =
        spec.divisorUnit === "cm3-kg" ? (cubicCentimeters / divisor) * LB_PER_KG : cubicInches / divisor;
    const dimWeightLb = roundUpWeight(rawDimLb, spec.rounding);
    const actualWeightLb = roundUpWeight(toPounds(input.actualWeight, input.weightUnit), spec.rounding);
    const billableWeightLb = Math.max(actualWeightLb, dimWeightLb);

    return {
        id: input.id,
        label: input.label ?? "",
        cubicInches: Math.round(cubicInches * 100) / 100,
        cubicCentimeters: Math.round(cubicCentimeters * 100) / 100,
        dimWeightLb: Math.round(dimWeightLb * 100) / 100,
        dimWeightKg: Math.round((dimWeightLb / LB_PER_KG) * 100) / 100,
        actualWeightLb: Math.round(actualWeightLb * 100) / 100,
        actualWeightKg: Math.round((actualWeightLb / LB_PER_KG) * 100) / 100,
        billableWeightLb: Math.round(billableWeightLb * 100) / 100,
        billableWeightKg: Math.round((billableWeightLb / LB_PER_KG) * 100) / 100,
        dimTriggered: dimWeightLb > actualWeightLb,
        extraLb: Math.max(0, Math.round((billableWeightLb - actualWeightLb) * 100) / 100),
    };
}

export function computeShipment(packages: PackageInput[], spec: DivisorSpec): ShipmentResult {
    const list = Array.isArray(packages) ? packages : [];
    const rows = list.map((item) => computePackage(item, spec));

    let totalActualLb = 0;
    let totalDimLb = 0;
    let totalBillableLb = 0;
    let totalExtraLb = 0;
    let dimTriggeredCount = 0;

    for (const row of rows) {
        totalActualLb += row.actualWeightLb;
        totalDimLb += row.dimWeightLb;
        totalBillableLb += row.billableWeightLb;
        totalExtraLb += row.extraLb;
        if (row.dimTriggered) dimTriggeredCount += 1;
    }

    const round2 = (value: number) => Math.round(value * 100) / 100;

    return {
        rows,
        packageCount: rows.length,
        totalActualLb: round2(totalActualLb),
        totalDimLb: round2(totalDimLb),
        totalBillableLb: round2(totalBillableLb),
        totalExtraLb: round2(totalExtraLb),
        totalBillableKg: round2(totalBillableLb / LB_PER_KG),
        dimTriggeredCount,
    };
}

export function escapeCsvField(value: string | number | boolean | null | undefined): string {
    const raw = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(raw)) {
        return `"${raw.replace(/"/g, '""')}"`;
    }
    return raw;
}

/** 多包裹批量 CSV：一行一件 + TOTAL 行。 */
export function buildShipmentCsv(shipment: ShipmentResult, spec: DivisorSpec): string {
    const header = [
        "Package",
        "Cubic Inches",
        "Cubic Centimeters",
        "DIM Weight (lb)",
        "Actual Weight (lb)",
        "Billable Weight (lb)",
        "Billable Weight (kg)",
        "DIM Surcharge Triggered",
        "Extra Billable (lb)",
        "Divisor",
    ];
    const lines = [header.map(escapeCsvField).join(",")];
    for (const row of shipment.rows) {
        lines.push(
            [
                row.label || row.id,
                row.cubicInches,
                row.cubicCentimeters,
                row.dimWeightLb,
                row.actualWeightLb,
                row.billableWeightLb,
                row.billableWeightKg,
                row.dimTriggered ? "yes" : "no",
                row.extraLb,
                `${spec.divisor} ${spec.divisorUnit === "cm3-kg" ? "cm3/kg" : "in3/lb"}`,
            ]
                .map(escapeCsvField)
                .join(",")
        );
    }
    lines.push(
        [
            "TOTAL",
            "",
            "",
            shipment.totalDimLb,
            shipment.totalActualLb,
            shipment.totalBillableLb,
            shipment.totalBillableKg,
            `${shipment.dimTriggeredCount} of ${shipment.packageCount}`,
            shipment.totalExtraLb,
            "",
        ]
            .map(escapeCsvField)
            .join(",")
    );
    return lines.join("\r\n");
}

export interface EcommerceBoxPreset {
    key: "cube_12" | "standard_18_12_10" | "shoebox_14_10_4";
    label: string;
    lengthIn: number;
    widthIn: number;
    heightIn: number;
    sampleActualLb: number;
    cubicInches: number;
}

/** 3 个常见电商箱规一键预设（填入后立即刷新当前与四承运商计费重）。 */
export const ECOMMERCE_BOX_PRESETS: EcommerceBoxPreset[] = [
    { key: "cube_12", label: "12×12×12 Cube", lengthIn: 12, widthIn: 12, heightIn: 12, sampleActualLb: 4, cubicInches: 1728 },
    { key: "standard_18_12_10", label: "18×12×10 Standard", lengthIn: 18, widthIn: 12, heightIn: 10, sampleActualLb: 6, cubicInches: 2160 },
    { key: "shoebox_14_10_4", label: "14×10×4 Shoebox", lengthIn: 14, widthIn: 10, heightIn: 4, sampleActualLb: 2, cubicInches: 560 },
];

export interface CarrierComparisonSpec {
    id: string;
    carrier: "UPS" | "FedEx" | "USPS" | "DHL";
    serviceScope: string;
    imperialDivisor: string;
    metricDivisor: string;
    roundingLabel: string;
    billableRule: string;
    spec: DivisorSpec;
}

/** 4 大承运商 DIM 系数对比真源（复用 DIM_DIVISOR_PRESETS 单一真源，杜绝除数双写漂移）。 */
export const CARRIER_DIM_COMPARISON: CarrierComparisonSpec[] = [
    {
        id: "ups-domestic",
        carrier: "UPS",
        serviceScope: "Domestic Daily / Retail",
        imperialDivisor: "139 in³/lb",
        metricDivisor: "5,000 cm³/kg",
        roundingLabel: "Next whole lb",
        billableRule: "max(Actual lb, DIM lb)",
        spec: resolveDivisor("ups-domestic"),
    },
    {
        id: "fedex-domestic",
        carrier: "FedEx",
        serviceScope: "Ground / Express",
        imperialDivisor: "139 in³/lb",
        metricDivisor: "5,000 cm³/kg",
        roundingLabel: "Next whole lb",
        billableRule: "max(Actual lb, DIM lb)",
        spec: resolveDivisor("fedex-domestic"),
    },
    {
        id: "usps",
        carrier: "USPS",
        serviceScope: "Priority (>1 cu ft)",
        imperialDivisor: "166 in³/lb",
        metricDivisor: "6,000 cm³/kg",
        roundingLabel: "Next whole lb",
        billableRule: "max(Actual lb, DIM lb)",
        spec: resolveDivisor("usps"),
    },
    {
        id: "dhl-international",
        carrier: "DHL",
        serviceScope: "Express Worldwide",
        imperialDivisor: "139 in³/lb*",
        metricDivisor: "5,000 cm³/kg",
        roundingLabel: "Next 0.5 kg",
        billableRule: "max(Actual kg, DIM kg)",
        spec: resolveDivisor("dhl-international"),
    },
];

export interface CarrierComparisonResultRow extends CarrierComparisonSpec {
    totalDimLb: number;
    totalBillableLb: number;
    totalBillableKg: number;
    dimTriggeredCount: number;
}

/** 用当前包裹列表一次性横向计算 UPS / FedEx / USPS / DHL 四家计费重。 */
export function computeCarrierComparison(packages: PackageInput[]): CarrierComparisonResultRow[] {
    return CARRIER_DIM_COMPARISON.map((entry) => {
        const result = computeShipment(packages, entry.spec);
        return {
            ...entry,
            totalDimLb: result.totalDimLb,
            totalBillableLb: result.totalBillableLb,
            totalBillableKg: result.totalBillableKg,
            dimTriggeredCount: result.dimTriggeredCount,
        };
    });
}

export function createEmptyPackage(id: string): PackageInput {
    return {
        id,
        label: "",
        length: 12,
        width: 10,
        height: 8,
        lengthUnit: "in",
        actualWeight: 5,
        weightUnit: "lb",
    };
}
