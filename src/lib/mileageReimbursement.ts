/**
 * [INPUT]: 复用 biweeklyTimeCard.ts 的 clampRange、escapeCsvField 与 round2 辅助函数；零 React/DOM 依赖
 * [OUTPUT]: 导出官方 IRS 标准里程费率表（2025 Notice 2025-5、2026 H1 Notice 2026-10、2026 H2 Announcement 2026-11、2027 Notice 2027-2）与纯计算函数 computeMileageReimbursement、往返程开关、自定义费率及免税安全港/超额应税拆分、CSV 与分享参数
 * [POS]: src/lib 的 /calculator/mileage-reimbursement 纯计算层，供 MileageReimbursementCalculator 与 scripts/guard-bl325-tests.mjs 离线单测共用
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/components/MileageReimbursementCalculator.tsx 及单测同步
 */

import { clampRange, escapeCsvField, round2 } from "./biweeklyTimeCard";

/* ==================== Official IRS Standard Mileage Rates ==================== */

export const MILEAGE_REIMBURSEMENT_CSV_FILENAME = "mileage-reimbursement-estimate.csv";

export type MileageTaxPeriod = "2026_h2" | "2027" | "2026_h1" | "2025";
export type MileagePurpose = "business" | "medical" | "charity";
export type MileageRateMode = "irs" | "custom";

export interface IrsMileagePeriodRates {
    id: MileageTaxPeriod;
    label: string;
    effectiveWindow: string;
    irsCitation: string;
    business: number;
    medical: number;
    charity: number;
}

/**
 * 官方 IRS.gov 标准里程费率表（美元/英里）：
 * - 2025 (Notice 2025-5): Business $0.70, Medical/Moving $0.21, Charity $0.14
 * - 2026 H1 (Notice 2026-10, Jan 1 – Jun 30, 2026): Business $0.725, Medical/Moving $0.205, Charity $0.14
 * - 2026 H2 (Announcement 2026-11, Jul 1 – Dec 31, 2026): Business $0.76, Medical/Moving $0.235, Charity $0.14
 * - 2027 (Notice 2027-2, eff. Jan 1, 2027): Business $0.765, Medical/Moving $0.225, Charity $0.14
 */
export const IRS_MILEAGE_RATES: Record<MileageTaxPeriod, IrsMileagePeriodRates> = {
    "2026_h2": {
        id: "2026_h2",
        label: "2026 H2 (Jul–Dec 2026)",
        effectiveWindow: "July 1 – December 31, 2026",
        irsCitation: "IRS Announcement 2026-11",
        business: 0.76,
        medical: 0.235,
        charity: 0.14,
    },
    "2027": {
        id: "2027",
        label: "2027 (Eff. Jan 1, 2027)",
        effectiveWindow: "Effective January 1, 2027",
        irsCitation: "IRS Notice 2027-2",
        business: 0.765,
        medical: 0.225,
        charity: 0.14,
    },
    "2026_h1": {
        id: "2026_h1",
        label: "2026 H1 (Jan–Jun 2026)",
        effectiveWindow: "January 1 – June 30, 2026",
        irsCitation: "IRS Notice 2026-10",
        business: 0.725,
        medical: 0.205,
        charity: 0.14,
    },
    "2025": {
        id: "2025",
        label: "2025 Full Year",
        effectiveWindow: "January 1 – December 31, 2025",
        irsCitation: "IRS Notice 2025-5",
        business: 0.7,
        medical: 0.21,
        charity: 0.14,
    },
};

export const MAX_ONE_WAY_MILES = 1_000_000;
export const MAX_TRIPS = 10_000;
export const MAX_CUSTOM_RATE = 10;
export const MAX_TOLLS_AND_PARKING = 1_000_000;

/* ==================== Types ==================== */

export interface MileageReimbursementInput {
    taxPeriod: MileageTaxPeriod;
    purpose: MileagePurpose;
    rateMode: MileageRateMode;
    customRatePerMile: number;
    milesPerLeg: number;
    roundTrip: boolean;
    numberOfTrips: number;
    tollsAndParking: number;
}

export interface MileageReimbursementResult {
    taxPeriod: MileageTaxPeriod;
    periodMeta: IrsMileagePeriodRates;
    purpose: MileagePurpose;
    rateMode: MileageRateMode;
    irsBenchmarkRate: number;
    appliedRatePerMile: number;
    milesPerLeg: number;
    roundTrip: boolean;
    numberOfTrips: number;
    milesPerTrip: number;
    totalMiles: number;
    mileageReimbursement: number;
    tollsAndParking: number;
    totalExpenseClaim: number;
    taxFreeSafeHarbor: number;
    taxableExcessAmount: number;
    rateExceedsIrsLimit: boolean;
    reimbursementPerTrip: number;
}

/* ==================== Presets ==================== */

export const DEFAULT_MILEAGE_INPUT: MileageReimbursementInput = {
    taxPeriod: "2026_h2",
    purpose: "business",
    rateMode: "irs",
    customRatePerMile: 0.76,
    milesPerLeg: 45,
    roundTrip: true,
    numberOfTrips: 4,
    tollsAndParking: 24,
};

export const SAMPLE_2027_FIELD_INPUT: MileageReimbursementInput = {
    taxPeriod: "2027",
    purpose: "business",
    rateMode: "irs",
    customRatePerMile: 0.765,
    milesPerLeg: 125,
    roundTrip: true,
    numberOfTrips: 2,
    tollsAndParking: 35,
};

export const SAMPLE_MEDICAL_CHARITY_INPUT: MileageReimbursementInput = {
    taxPeriod: "2026_h2",
    purpose: "medical",
    rateMode: "irs",
    customRatePerMile: 0.235,
    milesPerLeg: 30,
    roundTrip: true,
    numberOfTrips: 6,
    tollsAndParking: 18,
};

/* ==================== Core Math ==================== */

function normalizeZero(value: number): number {
    return Object.is(value, -0) ? 0 : value;
}

function sanitizePeriod(period: MileageTaxPeriod): MileageTaxPeriod {
    return Object.hasOwn(IRS_MILEAGE_RATES, period) ? period : "2026_h2";
}

function sanitizePurpose(purpose: MileagePurpose): MileagePurpose {
    return purpose === "medical" || purpose === "charity" ? purpose : "business";
}

export function getIrsRate(period: MileageTaxPeriod, purpose: MileagePurpose): number {
    const safePeriod = sanitizePeriod(period);
    const safePurpose = sanitizePurpose(purpose);
    return IRS_MILEAGE_RATES[safePeriod][safePurpose];
}

/**
 * 计算美国官方 IRS 里程报销/扣除额、免税安全港额度与超标应税差额。
 * - 当自定义费率超过所选年份官方 IRS 费率时，按 Accountable Plan 原则拆分免税上限与应税超额部分。
 * - 所有负值、0、NaN、Infinity 输入均安全兜底。
 */
export function computeMileageReimbursement(input: MileageReimbursementInput): MileageReimbursementResult {
    const taxPeriod = sanitizePeriod(input.taxPeriod);
    const periodMeta = IRS_MILEAGE_RATES[taxPeriod];
    const purpose = sanitizePurpose(input.purpose);
    const rateMode: MileageRateMode = input.rateMode === "custom" ? "custom" : "irs";
    const irsBenchmarkRate = periodMeta[purpose];

    const safeCustomRate = clampRange(input.customRatePerMile, 0, MAX_CUSTOM_RATE, 0);
    const appliedRatePerMile = rateMode === "custom" ? safeCustomRate : irsBenchmarkRate;

    const milesPerLeg = normalizeZero(round2(clampRange(input.milesPerLeg, 0, MAX_ONE_WAY_MILES, 0)));
    const roundTrip = Boolean(input.roundTrip);
    const numberOfTrips = Math.floor(clampRange(input.numberOfTrips, 0, MAX_TRIPS, 0));
    const tollsAndParking = normalizeZero(round2(clampRange(input.tollsAndParking, 0, MAX_TOLLS_AND_PARKING, 0)));

    const milesPerTrip = normalizeZero(round2(milesPerLeg * (roundTrip ? 2 : 1)));
    const totalMiles = normalizeZero(round2(milesPerTrip * numberOfTrips));
    const mileageReimbursement = normalizeZero(round2(totalMiles * appliedRatePerMile));
    const totalExpenseClaim = normalizeZero(round2(mileageReimbursement + tollsAndParking));

    const safeHarborRate = Math.min(appliedRatePerMile, irsBenchmarkRate);
    const taxFreeSafeHarbor = normalizeZero(round2(totalMiles * safeHarborRate));
    const taxableExcessAmount = normalizeZero(round2(Math.max(0, mileageReimbursement - taxFreeSafeHarbor)));
    const rateExceedsIrsLimit = appliedRatePerMile > irsBenchmarkRate + 1e-9;
    const reimbursementPerTrip =
        numberOfTrips > 0 ? normalizeZero(round2(totalExpenseClaim / numberOfTrips)) : 0;

    return {
        taxPeriod,
        periodMeta,
        purpose,
        rateMode,
        irsBenchmarkRate,
        appliedRatePerMile,
        milesPerLeg,
        roundTrip,
        numberOfTrips,
        milesPerTrip,
        totalMiles,
        mileageReimbursement,
        tollsAndParking,
        totalExpenseClaim,
        taxFreeSafeHarbor,
        taxableExcessAmount,
        rateExceedsIrsLimit,
        reimbursementPerTrip,
    };
}

/* ==================== CSV & Share Query ==================== */

export function buildMileageReimbursementCsv(result: MileageReimbursementResult): string {
    const rows: [string, string][] = [
        ["Field", "Value"],
        ["Tax Period", `${result.periodMeta.label} (${result.periodMeta.irsCitation})`],
        ["Trip Purpose", result.purpose.toUpperCase()],
        ["Rate Mode", result.rateMode === "custom" ? "Custom Rate" : "Official IRS Standard Rate"],
        ["IRS Benchmark Rate (USD/mile)", result.irsBenchmarkRate.toFixed(3)],
        ["Applied Rate (USD/mile)", result.appliedRatePerMile.toFixed(3)],
        ["One-Way Miles per Leg", result.milesPerLeg.toFixed(2)],
        ["Round Trip", result.roundTrip ? "Yes (2x)" : "No (1x)"],
        ["Number of Trips", String(result.numberOfTrips)],
        ["Total Reimbursable Miles", result.totalMiles.toFixed(2)],
        ["Mileage Reimbursement (USD)", result.mileageReimbursement.toFixed(2)],
        ["Tolls & Parking (USD)", result.tollsAndParking.toFixed(2)],
        ["Total Expense Claim (USD)", result.totalExpenseClaim.toFixed(2)],
        ["Tax-Free IRS Safe Harbor (USD)", result.taxFreeSafeHarbor.toFixed(2)],
        ["Taxable Excess Over IRS Rate (USD)", result.taxableExcessAmount.toFixed(2)],
        ["Disclaimer", "Planning estimate only; not tax or legal advice."],
    ];
    return rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}

export function buildMileageShareQuery(input: MileageReimbursementInput): string {
    const params = new URLSearchParams();
    params.set("period", sanitizePeriod(input.taxPeriod));
    params.set("purpose", sanitizePurpose(input.purpose));
    params.set("rmode", input.rateMode === "custom" ? "custom" : "irs");
    if (input.rateMode === "custom") {
        params.set("crate", String(clampRange(input.customRatePerMile, 0, MAX_CUSTOM_RATE, 0)));
    }
    params.set("miles", String(clampRange(input.milesPerLeg, 0, MAX_ONE_WAY_MILES, 0)));
    params.set("rt", input.roundTrip ? "1" : "0");
    params.set("trips", String(Math.floor(clampRange(input.numberOfTrips, 0, MAX_TRIPS, 0))));
    params.set("tolls", String(clampRange(input.tollsAndParking, 0, MAX_TOLLS_AND_PARKING, 0)));
    return params.toString();
}
