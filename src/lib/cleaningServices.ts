/**
 * [INPUT]: 无外部依赖；接收面积、清洁效率、每周频次、时薪、班组人数与利润率参数及面积单位（sqft | sqm）
 * [OUTPUT]: 导出精确公英制换算（1 m² = 10.7639104 sq ft）、3 个商用报价预设 + 4 个既有设施预设、三模式纯计算与 CSV 报价导出函数
 * [POS]: src/lib 的纯计算层，供 CleaningServicesProductivityCalculator 与 scripts/guard-bl341-tests.mjs 共用，零 React 依赖
 * [PROTOCOL]: 变更换算常数、预设数值、公式边界或 CSV 字段时同步更新本文件头部与 scripts/guard-bl341-tests.mjs
 */

/* ==================== Types & Constants ==================== */

export type AreaUnit = "sqft" | "sqm";

export const SQ_FT_PER_SQ_M = 10.7639104;
export const CLEANING_SERVICES_CSV_FILENAME = "cleaning-services-bid-estimate.csv";

export interface CleaningPresetConfig {
  key: string;
  name: string;
  desc: string;
  facilitySqFt: number;
  productionRate: number;
  cleaningsPerWeek: number;
  hourlyLaborWage: number;
  cleanedSqFt: number;
  crewSize: number;
  shiftDurationHours: number;
  facilityTargetRate: number;
  contractSqFt: number;
  monthlyLabor: number;
  suppliesPct: number;
  targetProfitMargin: number;
}

export interface CleaningDurationInput {
  facilitySqFt: number;
  productionRate: number;
  cleaningsPerWeek: number;
  hourlyLaborWage: number;
}

export interface CleaningCrewInput {
  cleanedSqFt: number;
  crewSize: number;
  shiftDurationHours: number;
  facilityTargetRate: number;
}

export interface CleaningBidInput {
  contractSqFt: number;
  monthlyLabor: number;
  suppliesPct: number;
  targetProfitMargin: number;
}

export interface CleaningDurationResult {
  hoursPerClean: number;
  cleanersFor4HrShift: number;
  weeklyHours: number;
  monthlyLaborCost: number;
  monthlyCostPerSqFt: number;
  monthlyCostPerSqM: number;
  minutesPer1kSqFt: number;
  minutesPer100SqM: number;
  paceRating: { label: string; color: string; desc: string };
}

export interface CleaningCrewResult {
  totalCrewHours: number;
  actualProductionRateSqFt: number;
  actualProductionRateSqM: number;
  variancePct: number;
  varianceRating: { label: string; color: string };
}

export interface CleaningBidResult {
  supplyCostMonthly: number;
  totalOperatingCost: number;
  recommendedMonthlyBid: number;
  annualContractValue: number;
  ratePerSqFtMonthly: number;
  ratePerSqMMonthly: number;
  monthlyProfitMarginDollars: number;
}

/** 3 个核心商用报价一键预设（与 ISSA 612 月人工公式对齐） */
export const COMMERCIAL_BID_PRESETS: CleaningPresetConfig[] = [
  {
    key: "office_10k_nightly",
    name: "10,000 sq ft Office Nightly",
    desc: "Nightly Class-A office · 5x/wk · 3,000 sq ft/hr · $20/hr",
    facilitySqFt: 10000,
    productionRate: 3000,
    cleaningsPerWeek: 5,
    hourlyLaborWage: 20.0,
    cleanedSqFt: 10000,
    crewSize: 2,
    shiftDurationHours: 2.0,
    facilityTargetRate: 3000,
    contractSqFt: 10000,
    monthlyLabor: 1444,
    suppliesPct: 8,
    targetProfitMargin: 25,
  },
  {
    key: "medical_5k_clinic",
    name: "5,000 sq ft Medical Clinic",
    desc: "Terminal sanitization · 6x/wk · 1,500 sq ft/hr · $23/hr",
    facilitySqFt: 5000,
    productionRate: 1500,
    cleaningsPerWeek: 6,
    hourlyLaborWage: 23.0,
    cleanedSqFt: 5000,
    crewSize: 2,
    shiftDurationHours: 2.0,
    facilityTargetRate: 1500,
    contractSqFt: 5000,
    monthlyLabor: 1993,
    suppliesPct: 12,
    targetProfitMargin: 28,
  },
  {
    key: "retail_20k_floor",
    name: "20,000 sq ft Retail Floor",
    desc: "High-traffic retail · 7x/wk · 4,000 sq ft/hr · $19/hr",
    facilitySqFt: 20000,
    productionRate: 4000,
    cleaningsPerWeek: 7,
    hourlyLaborWage: 19.0,
    cleanedSqFt: 20000,
    crewSize: 2,
    shiftDurationHours: 2.5,
    facilityTargetRate: 4000,
    contractSqFt: 20000,
    monthlyLabor: 2881,
    suppliesPct: 7,
    targetProfitMargin: 22,
  },
];

/** 既有 4 个设施参考预设（保持无损兼容） */
export const FACILITY_TYPE_PRESETS: CleaningPresetConfig[] = [
  {
    key: "class_a_office",
    name: "Class-A Corporate Office",
    desc: "Multi-tenant commercial office tower with carpet, cubicles & executive suites",
    facilitySqFt: 30000,
    productionRate: 3000,
    cleaningsPerWeek: 5,
    hourlyLaborWage: 20.0,
    cleanedSqFt: 30000,
    crewSize: 3,
    shiftDurationHours: 3.5,
    facilityTargetRate: 3000,
    contractSqFt: 30000,
    monthlyLabor: 3900,
    suppliesPct: 8,
    targetProfitMargin: 25,
  },
  {
    key: "medical_clinic",
    name: "Medical Healthcare Clinic",
    desc: "Outpatient clinical rooms requiring terminal cleaning, biohazard & sanitization",
    facilitySqFt: 12000,
    productionRate: 1500,
    cleaningsPerWeek: 6,
    hourlyLaborWage: 23.0,
    cleanedSqFt: 12000,
    crewSize: 2,
    shiftDurationHours: 4.0,
    facilityTargetRate: 1500,
    contractSqFt: 12000,
    monthlyLabor: 3980,
    suppliesPct: 12,
    targetProfitMargin: 28,
  },
  {
    key: "k12_school",
    name: "K-12 School Campus",
    desc: "Classrooms, cafeterias, hallways & high-traffic student restrooms",
    facilitySqFt: 65000,
    productionRate: 2600,
    cleaningsPerWeek: 5,
    hourlyLaborWage: 18.5,
    cleanedSqFt: 65000,
    crewSize: 6,
    shiftDurationHours: 4.2,
    facilityTargetRate: 2600,
    contractSqFt: 65000,
    monthlyLabor: 9800,
    suppliesPct: 9,
    targetProfitMargin: 20,
  },
  {
    key: "warehouse_floor",
    name: "Industrial Warehouse Floor",
    desc: "Open distribution center concrete floors, dock offices & break areas",
    facilitySqFt: 100000,
    productionRate: 6000,
    cleaningsPerWeek: 3,
    hourlyLaborWage: 19.0,
    cleanedSqFt: 100000,
    crewSize: 4,
    shiftDurationHours: 4.2,
    facilityTargetRate: 6000,
    contractSqFt: 100000,
    monthlyLabor: 4100,
    suppliesPct: 6,
    targetProfitMargin: 22,
  },
];

/* ==================== Pure Conversion & Math Helpers ==================== */

function safeNonNeg(n: number): number {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function sqFtToSqM(sqFt: number): number {
  return safeNonNeg(sqFt) / SQ_FT_PER_SQ_M;
}

export function sqMToSqFt(sqM: number): number {
  return safeNonNeg(sqM) * SQ_FT_PER_SQ_M;
}

export function displayAreaFromSqFt(sqFt: number, unit: AreaUnit): number {
  const safe = safeNonNeg(sqFt);
  return unit === "sqm" ? round2(safe / SQ_FT_PER_SQ_M) : round2(safe);
}

export function toCanonicalSqFt(value: number, unit: AreaUnit): number {
  const safe = safeNonNeg(value);
  return unit === "sqm" ? safe * SQ_FT_PER_SQ_M : safe;
}

export function convertAreaOrRate(value: number, from: AreaUnit, to: AreaUnit): number {
  const safe = safeNonNeg(value);
  if (from === to) return safe;
  return from === "sqft" ? safe / SQ_FT_PER_SQ_M : safe * SQ_FT_PER_SQ_M;
}

export function areaUnitLabel(unit: AreaUnit): string {
  return unit === "sqm" ? "m²" : "sq ft";
}

export function rateUnitLabel(unit: AreaUnit): string {
  return unit === "sqm" ? "m²/hr" : "sq ft/hr";
}

export function computeCleaningDuration(input: CleaningDurationInput): CleaningDurationResult {
  const areaSqFt = safeNonNeg(input.facilitySqFt);
  const rateSqFt = safeNonNeg(input.productionRate);
  const freq = Math.min(7, safeNonNeg(input.cleaningsPerWeek));
  const wage = safeNonNeg(input.hourlyLaborWage);

  const valid = areaSqFt > 0 && rateSqFt > 0;
  const hoursPerClean = valid ? areaSqFt / rateSqFt : 0;
  const cleanersFor4HrShift = hoursPerClean > 0 ? Math.ceil(hoursPerClean / 4.0) : 0;
  const weeklyHours = hoursPerClean * freq;
  const monthlyLaborCost = weeklyHours * 4.333 * wage;
  const monthlyCostPerSqFt = areaSqFt > 0 ? monthlyLaborCost / areaSqFt : 0;
  const monthlyCostPerSqM = monthlyCostPerSqFt * SQ_FT_PER_SQ_M;
  const minutesPer1kSqFt = rateSqFt > 0 ? (1000 / rateSqFt) * 60 : 0;
  const minutesPer100SqM = rateSqFt > 0 ? (100 / (rateSqFt / SQ_FT_PER_SQ_M)) * 60 : 0;

  let paceRating: { label: string; color: string; desc: string };
  if (rateSqFt >= 3500) {
    paceRating = {
      label: "High Velocity (Open Plan)",
      color: "text-emerald-400 bg-emerald-950/40 border-emerald-800",
      desc: "Ideal for wide corridors, conference halls & open layouts with backpack vacuums.",
    };
  } else if (rateSqFt >= 2400) {
    paceRating = {
      label: "Standard Commercial (ISSA 612)",
      color: "text-blue-400 bg-blue-950/40 border-blue-800",
      desc: "Standard corporate office pace covering daily trash, dusting, restrooms & vacuuming.",
    };
  } else if (rateSqFt >= 1500) {
    paceRating = {
      label: "Detailed / Medical Sanitization",
      color: "text-amber-400 bg-amber-950/40 border-amber-800",
      desc: "High touchpoint sanitization required for healthcare, lab rooms & dense cubicles.",
    };
  } else {
    paceRating = {
      label: "Heavy Disinfection / Biohazard",
      color: "text-rose-400 bg-rose-950/40 border-rose-800",
      desc: "Terminal healthcare or cleanroom cleaning with strict multi-step dwell times.",
    };
  }

  return {
    hoursPerClean,
    cleanersFor4HrShift,
    weeklyHours,
    monthlyLaborCost,
    monthlyCostPerSqFt,
    monthlyCostPerSqM,
    minutesPer1kSqFt,
    minutesPer100SqM,
    paceRating,
  };
}

export function computeCleaningCrew(input: CleaningCrewInput): CleaningCrewResult {
  const areaSqFt = safeNonNeg(input.cleanedSqFt);
  const crew = safeNonNeg(input.crewSize);
  const shift = safeNonNeg(input.shiftDurationHours);
  const target = safeNonNeg(input.facilityTargetRate);

  const totalCrewHours = crew * shift;
  const actualProductionRateSqFt = totalCrewHours > 0 ? areaSqFt / totalCrewHours : 0;
  const actualProductionRateSqM = actualProductionRateSqFt / SQ_FT_PER_SQ_M;
  const variancePct = target > 0 ? ((actualProductionRateSqFt - target) / target) * 100 : 0;

  let varianceRating: { label: string; color: string };
  if (variancePct >= 10) {
    varianceRating = { label: "Above Target (+10%+)", color: "text-emerald-400" };
  } else if (variancePct >= -10) {
    varianceRating = { label: "On Target (±10%)", color: "text-blue-400" };
  } else {
    varianceRating = { label: "Lagging Pace (-10%-)", color: "text-rose-400" };
  }

  return {
    totalCrewHours,
    actualProductionRateSqFt,
    actualProductionRateSqM,
    variancePct,
    varianceRating,
  };
}

export function computeCleaningBid(input: CleaningBidInput): CleaningBidResult {
  const areaSqFt = safeNonNeg(input.contractSqFt);
  const labor = safeNonNeg(input.monthlyLabor);
  const suppliesPct = Math.min(100, safeNonNeg(input.suppliesPct));
  const marginPct = Math.min(99, safeNonNeg(input.targetProfitMargin));

  const supplyCostMonthly = labor * (suppliesPct / 100);
  const totalOperatingCost = labor + supplyCostMonthly;
  const retentionShare = (100 - marginPct) / 100;
  const recommendedMonthlyBid = retentionShare > 0 ? totalOperatingCost / retentionShare : 0;
  const annualContractValue = recommendedMonthlyBid * 12;
  const ratePerSqFtMonthly = areaSqFt > 0 ? recommendedMonthlyBid / areaSqFt : 0;
  const ratePerSqMMonthly = ratePerSqFtMonthly * SQ_FT_PER_SQ_M;
  const monthlyProfitMarginDollars = recommendedMonthlyBid - totalOperatingCost;

  return {
    supplyCostMonthly,
    totalOperatingCost,
    recommendedMonthlyBid,
    annualContractValue,
    ratePerSqFtMonthly,
    ratePerSqMMonthly,
    monthlyProfitMarginDollars,
  };
}

export function escapeCsvField(raw: string): string {
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(raw);
  const value = needsFormulaGuard ? `'${raw}` : raw;
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildCleaningBidCsv(params: {
  unit: AreaUnit;
  durationInput: CleaningDurationInput;
  crewInput: CleaningCrewInput;
  bidInput: CleaningBidInput;
  duration: CleaningDurationResult;
  crew: CleaningCrewResult;
  bid: CleaningBidResult;
}): string {
  const { unit, durationInput, crewInput, bidInput, duration, crew, bid } = params;
  const lines: string[][] = [
    ["Section", "Metric", "Value", "Unit / Notes"],
    ["Units", "Active Display Unit", unit === "sqm" ? "m²/hr (Metric)" : "sq ft/hr (Imperial)", "1 m² = 10.7639104 sq ft"],
    ["Cleaning Time", "Facility Area (sq ft)", String(round2(safeNonNeg(durationInput.facilitySqFt))), "sq ft"],
    ["Cleaning Time", "Facility Area (m²)", String(round2(sqFtToSqM(durationInput.facilitySqFt))), "m²"],
    ["Cleaning Time", "Production Rate (sq ft/hr)", String(round2(safeNonNeg(durationInput.productionRate))), "sq ft/hr"],
    ["Cleaning Time", "Production Rate (m²/hr)", String(round2(sqFtToSqM(durationInput.productionRate))), "m²/hr"],
    ["Cleaning Time", "Time per Clean", duration.hoursPerClean.toFixed(2), "hours"],
    ["Cleaning Time", "Recommended Crew (4h shift)", String(duration.cleanersFor4HrShift), "cleaners"],
    ["Cleaning Time", "Weekly Labor Hours", duration.weeklyHours.toFixed(2), `${durationInput.cleaningsPerWeek} days/week`],
    ["Cleaning Time", "Monthly Direct Labor (USD)", duration.monthlyLaborCost.toFixed(2), `$${duration.monthlyCostPerSqFt.toFixed(3)}/sq ft | $${duration.monthlyCostPerSqM.toFixed(3)}/m²`],
    ["Crew Velocity", "Total Crew Hours", crew.totalCrewHours.toFixed(2), `${crewInput.crewSize} cleaners x ${crewInput.shiftDurationHours}h`],
    ["Crew Velocity", "Actual Output Rate", unit === "sqm" ? crew.actualProductionRateSqM.toFixed(2) : crew.actualProductionRateSqFt.toFixed(0), rateUnitLabel(unit)],
    ["Crew Velocity", "Target Variance", `${crew.variancePct >= 0 ? "+" : ""}${crew.variancePct.toFixed(1)}%`, crew.varianceRating.label],
    ["Contract Bid", "Monthly Direct Labor Input (USD)", safeNonNeg(bidInput.monthlyLabor).toFixed(2), "USD/mo"],
    ["Contract Bid", "Supplies & Chemicals (USD)", bid.supplyCostMonthly.toFixed(2), `${bidInput.suppliesPct}% of labor`],
    ["Contract Bid", "Recommended Monthly Bid (USD)", bid.recommendedMonthlyBid.toFixed(2), `$${bid.ratePerSqFtMonthly.toFixed(3)}/sq ft | $${bid.ratePerSqMMonthly.toFixed(3)}/m²`],
    ["Contract Bid", "Annual Contract Value (USD)", bid.annualContractValue.toFixed(2), "12 months"],
    ["Contract Bid", "Monthly Gross Profit (USD)", bid.monthlyProfitMarginDollars.toFixed(2), `${bidInput.targetProfitMargin}% target margin`],
    ["Notice", "Disclaimer", "Planning estimate only", "Verify site fixtures, wages, and local scope before signing."],
  ];
  return lines.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}
