/**
 * [INPUT]: 无外部依赖；接收剧本页数、成片时长、素材与剪辑工时、分项预算（前期/团队日薪/器材/后期/不可预见费）与排期参数
 * [OUTPUT]: 导出剧本页数转时长规则（1 页 ≈ 1 分钟）、3 个剧本速算预设 + 4 个既有项目预设、五项明细预算模型、排期预测与 CSV 导出纯函数
 * [POS]: src/lib 的纯计算层，供 VideoProductionCalculator（自 833 行瘦身至 <= 800 行）与 scripts/guard-bl341-tests.mjs 共用，零 React 依赖
 * [PROTOCOL]: 变更预设、分项公式、Contingency 边界或 CSV 字段时同步更新本文件头部与 scripts/guard-bl341-tests.mjs
 */

/* ==================== Types & Constants ==================== */

export interface VideoProductionPreset {
  key: string;
  name: string;
  desc: string;
  scriptPages: number;
  finishedMinutes: number;
  rawHours: number;
  editHours: number;
  shootDays: number;
  preProductionCost: number;
  crewDayRate: number;
  crewCount: number;
  gearRentalCost: number;
  postEditingCost: number;
  contingencyPct: number;
  totalPostHours: number;
  editorCount: number;
  hoursPerDay: number;
  revisionRounds: number;
}

export interface VideoEfficiencyInput {
  finishedMinutes: number;
  rawHours: number;
  editHours: number;
  shootDays: number;
}

export interface VideoEfficiencyResult {
  shootingRatio: number;
  editHoursPerFinishedMin: number;
  editToRawRatio: number;
  totalLaborHours: number;
  efficiencyRating: string;
  badgeColor: string;
}

export interface VideoBudgetInput {
  scriptPages: number;
  targetMins: number;
  shootDays: number;
  preProductionCost: number;
  crewDayRate: number;
  crewCount: number;
  gearRentalCost: number;
  postEditingCost: number;
  contingencyPct: number;
}

export interface VideoBudgetLineItem {
  key: "pre_production" | "crew_day_rates" | "gear" | "post_editing" | "contingency";
  label: string;
  basis: string;
  amount: number;
  sharePct: number;
}

export interface VideoBudgetResult {
  preProduction: number;
  crewTotal: number;
  gearTotal: number;
  postEditing: number;
  subtotal: number;
  contingencyPct: number;
  contingencyAmount: number;
  totalCost: number;
  costPerFinishedMin: number;
  costPerSecond: number;
  prePct: number;
  prodPct: number;
  postPct: number;
  contingencySharePct: number;
  tierLabel: string;
  tierColor: string;
  lineItems: VideoBudgetLineItem[];
}

export interface VideoScheduleInput {
  totalPostHours: number;
  editorCount: number;
  hoursPerDay: number;
  revisionRounds: number;
}

export interface VideoScheduleResult {
  netWorkingDays: string;
  businessDays: number;
  calendarDays: number;
  formattedDate: string;
}

export const SCRIPT_PAGE_MINUTES_FACTOR = 1;
export const VIDEO_PRODUCTION_CSV_FILENAME = "video-production-budget-estimate.csv";

/** 3 个剧本页数 → 成片时长速算预设（对标 1 页 ≈ 1 分钟行业口径） */
export const VIDEO_SCRIPT_PRESETS: VideoProductionPreset[] = [
  {
    key: "explainer_1_2p",
    name: "1–2p Explainer",
    desc: "~1.5 min product/explainer script · lean 2-person half-day shoot",
    scriptPages: 1.5,
    finishedMinutes: 1.5,
    rawHours: 3.0,
    editHours: 12,
    shootDays: 0.5,
    preProductionCost: 800,
    crewDayRate: 1200,
    crewCount: 2,
    gearRentalCost: 600,
    postEditingCost: 1400,
    contingencyPct: 10,
    totalPostHours: 12,
    editorCount: 1,
    hoursPerDay: 8,
    revisionRounds: 2,
  },
  {
    key: "brand_film_5p",
    name: "5p Brand Film",
    desc: "~5 min brand film script · 2 shoot days, 3-person crew",
    scriptPages: 5,
    finishedMinutes: 5,
    rawHours: 10.0,
    editHours: 32,
    shootDays: 2,
    preProductionCost: 2200,
    crewDayRate: 1400,
    crewCount: 3,
    gearRentalCost: 2000,
    postEditingCost: 3800,
    contingencyPct: 12,
    totalPostHours: 32,
    editorCount: 1,
    hoursPerDay: 8,
    revisionRounds: 2,
  },
  {
    key: "documentary_10p",
    name: "10p Documentary",
    desc: "~10 min narrative documentary · 4 shoot days, 15% contingency",
    scriptPages: 10,
    finishedMinutes: 10,
    rawHours: 24.0,
    editHours: 80,
    shootDays: 4,
    preProductionCost: 4500,
    crewDayRate: 1500,
    crewCount: 3,
    gearRentalCost: 4000,
    postEditingCost: 9500,
    contingencyPct: 15,
    totalPostHours: 80,
    editorCount: 2,
    hoursPerDay: 8,
    revisionRounds: 3,
  },
];

/** 既有 4 个项目预设（映射至五项明细模型） */
export const VIDEO_PROJECT_PRESETS: VideoProductionPreset[] = [
  {
    key: "corporate_promo",
    name: "Corporate Brand Promo",
    desc: "3-minute cinematic brand explainer with interview + B-roll",
    scriptPages: 3,
    finishedMinutes: 3,
    rawHours: 4.5,
    editHours: 24,
    shootDays: 1,
    preProductionCost: 1200,
    crewDayRate: 1400,
    crewCount: 2,
    gearRentalCost: 1000,
    postEditingCost: 2200,
    contingencyPct: 10,
    totalPostHours: 24,
    editorCount: 1,
    hoursPerDay: 8,
    revisionRounds: 2,
  },
  {
    key: "youtube_review",
    name: "YouTube Creator Review",
    desc: "10-minute in-depth tech review / tutorial with graphics",
    scriptPages: 10,
    finishedMinutes: 10,
    rawHours: 3.0,
    editHours: 12,
    shootDays: 0.5,
    preProductionCost: 150,
    crewDayRate: 500,
    crewCount: 1,
    gearRentalCost: 150,
    postEditingCost: 650,
    contingencyPct: 10,
    totalPostHours: 12,
    editorCount: 1,
    hoursPerDay: 6,
    revisionRounds: 1,
  },
  {
    key: "social_shorts",
    name: "Social Shorts Batch",
    desc: "15 x 60s viral TikTok/Reels batch shot in a half-day session",
    scriptPages: 15,
    finishedMinutes: 15,
    rawHours: 5.0,
    editHours: 18,
    shootDays: 1,
    preProductionCost: 300,
    crewDayRate: 450,
    crewCount: 2,
    gearRentalCost: 300,
    postEditingCost: 1500,
    contingencyPct: 10,
    totalPostHours: 18,
    editorCount: 1,
    hoursPerDay: 8,
    revisionRounds: 1,
  },
  {
    key: "broadcast_30s",
    name: "Commercial Broadcast (30s)",
    desc: "30-second broadcast television commercial with color grading & VFX",
    scriptPages: 0.5,
    finishedMinutes: 0.5,
    rawHours: 8.0,
    editHours: 36,
    shootDays: 2,
    preProductionCost: 4500,
    crewDayRate: 1500,
    crewCount: 3,
    gearRentalCost: 3500,
    postEditingCost: 7500,
    contingencyPct: 15,
    totalPostHours: 36,
    editorCount: 2,
    hoursPerDay: 8,
    revisionRounds: 3,
  },
];

/* ==================== Pure Calculation Helpers ==================== */

function safeNonNeg(n: number): number {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function scriptPagesToMinutes(pages: number): number {
  return round2(safeNonNeg(pages) * SCRIPT_PAGE_MINUTES_FACTOR);
}

export function computeVideoEfficiency(input: VideoEfficiencyInput): VideoEfficiencyResult {
  const rawHours = safeNonNeg(input.rawHours);
  const finished = safeNonNeg(input.finishedMinutes);
  const editHours = safeNonNeg(input.editHours);
  const shootDays = safeNonNeg(input.shootDays);

  const shootingRatio = finished > 0 ? (rawHours * 60) / finished : 0;
  const editHoursPerFinishedMin = finished > 0 ? editHours / finished : 0;
  const editToRawRatio = rawHours > 0 ? editHours / rawHours : 0;
  const totalLaborHours = shootDays * 8 + editHours;

  let efficiencyRating = "Standard Commercial Flow";
  let badgeColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  if (editHoursPerFinishedMin > 0 && editHoursPerFinishedMin < 3) {
    efficiencyRating = "Rapid Turnaround / High Velocity";
    badgeColor = "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
  } else if (editHoursPerFinishedMin > 12) {
    efficiencyRating = "Premium Craft / Heavy VFX & Color";
    badgeColor = "text-purple-400 bg-purple-500/10 border-purple-500/20";
  }

  return {
    shootingRatio,
    editHoursPerFinishedMin,
    editToRawRatio,
    totalLaborHours,
    efficiencyRating,
    badgeColor,
  };
}

export function computeVideoBudget(input: VideoBudgetInput): VideoBudgetResult {
  const preProduction = round2(safeNonNeg(input.preProductionCost));
  const crewDayRate = safeNonNeg(input.crewDayRate);
  const crewCount = safeNonNeg(input.crewCount);
  const shootDays = safeNonNeg(input.shootDays);
  const crewTotal = round2(crewDayRate * crewCount * shootDays);
  const gearTotal = round2(safeNonNeg(input.gearRentalCost));
  const postEditing = round2(safeNonNeg(input.postEditingCost));
  const subtotal = round2(preProduction + crewTotal + gearTotal + postEditing);
  const contingencyPct = Math.min(50, safeNonNeg(input.contingencyPct));
  const contingencyAmount = round2(subtotal * (contingencyPct / 100));
  const totalCost = round2(subtotal + contingencyAmount);

  const mins = safeNonNeg(input.targetMins);
  const costPerFinishedMin = mins > 0 ? round2(totalCost / mins) : 0;
  const costPerSecond = mins > 0 ? round2(costPerFinishedMin / 60) : 0;

  const pct = (amount: number) => (totalCost > 0 ? round2((amount / totalCost) * 100) : 0);
  const lineItems: VideoBudgetLineItem[] = [
    {
      key: "pre_production",
      label: "Pre-Production",
      basis: "Script, casting, scouting & storyboards",
      amount: preProduction,
      sharePct: pct(preProduction),
    },
    {
      key: "crew_day_rates",
      label: "Crew Day Rates",
      basis: `${crewCount} crew × $${crewDayRate.toLocaleString("en-US")}/day × ${shootDays} shoot day(s)`,
      amount: crewTotal,
      sharePct: pct(crewTotal),
    },
    {
      key: "gear",
      label: "Gear",
      basis: "Cinema camera, lenses, lighting, audio & grip",
      amount: gearTotal,
      sharePct: pct(gearTotal),
    },
    {
      key: "post_editing",
      label: "Post & Editing",
      basis: "Assembly, edit, color grade, mix & music licensing",
      amount: postEditing,
      sharePct: pct(postEditing),
    },
    {
      key: "contingency",
      label: "Contingency",
      basis: `${contingencyPct}% reserve on $${subtotal.toLocaleString("en-US")} subtotal`,
      amount: contingencyAmount,
      sharePct: pct(contingencyAmount),
    },
  ];

  let tierLabel = "Professional Corporate Tier";
  let tierColor = "text-blue-400";
  if (costPerFinishedMin < 500) {
    tierLabel = "Creator / Lean Indie Tier";
    tierColor = "text-cyan-400";
  } else if (costPerFinishedMin > 4000) {
    tierLabel = "Broadcast Commercial / Premium Agency Tier";
    tierColor = "text-purple-400";
  }

  return {
    preProduction,
    crewTotal,
    gearTotal,
    postEditing,
    subtotal,
    contingencyPct,
    contingencyAmount,
    totalCost,
    costPerFinishedMin,
    costPerSecond,
    prePct: pct(preProduction),
    prodPct: pct(crewTotal + gearTotal),
    postPct: pct(postEditing),
    contingencySharePct: pct(contingencyAmount),
    tierLabel,
    tierColor,
    lineItems,
  };
}

export function computeVideoSchedule(
  input: VideoScheduleInput,
  referenceDate: Date = new Date()
): VideoScheduleResult {
  const validEditors = Math.max(1, safeNonNeg(input.editorCount));
  const validDailyHours = Math.max(1, safeNonNeg(input.hoursPerDay));
  const validHours = safeNonNeg(input.totalPostHours);
  const revisions = safeNonNeg(input.revisionRounds);

  const rawWorkDays = validHours > 0 ? validHours / (validEditors * validDailyHours) : 0;
  const revisionBufferDays = revisions * 2.0;
  const businessDays = Math.ceil(rawWorkDays + revisionBufferDays);
  const calendarDays = Math.ceil(businessDays * 1.35);

  const deliveryDate = new Date(referenceDate.getTime());
  deliveryDate.setDate(deliveryDate.getDate() + calendarDays);
  const formattedDate = deliveryDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return {
    netWorkingDays: rawWorkDays.toFixed(1),
    businessDays,
    calendarDays,
    formattedDate,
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

export function buildVideoProductionCsv(params: {
  budgetInput: VideoBudgetInput;
  efficiency: VideoEfficiencyResult;
  budget: VideoBudgetResult;
  schedule: VideoScheduleResult;
}): string {
  const { budgetInput, efficiency, budget, schedule } = params;
  const lines: string[][] = [
    ["Line Item", "Basis", "Amount (USD)", "Share %"],
    ...budget.lineItems.map((row) => [row.label, row.basis, row.amount.toFixed(2), `${row.sharePct.toFixed(1)}%`]),
    ["Subtotal (Pre-Contingency)", "Pre + Crew + Gear + Post", budget.subtotal.toFixed(2), ""],
    ["Total Project Budget", `Script ~${budgetInput.scriptPages}p / ${budgetInput.targetMins} min runtime`, budget.totalCost.toFixed(2), "100.0%"],
    ["Cost Per Finished Minute", "Total Budget ÷ Delivered Minutes", budget.costPerFinishedMin.toFixed(2), budget.tierLabel],
    ["Cost Per Second", "Cost Per Minute ÷ 60", budget.costPerSecond.toFixed(2), ""],
    ["Shooting Ratio", "Raw Footage ÷ Finished Video", `${efficiency.shootingRatio.toFixed(1)}:1`, efficiency.efficiencyRating],
    ["Estimated Delivery", `${schedule.businessDays} business days`, `${schedule.calendarDays} calendar days`, schedule.formattedDate],
    ["Notice", "Planning estimate only", "Verify local crew rates & permits", "1 script page ≈ 1 finished minute rule of thumb"],
  ];
  return lines.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}
