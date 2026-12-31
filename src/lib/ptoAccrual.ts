/**
 * [INPUT]: 无外部依赖；接收年度 PTO 额度、发薪频率、已完成期数、等待期天数、年中入职按比例期数、结转与已休工时
 * [OUTPUT]: 导出三模式给假制度（Accrual / Lump-Sum / Hybrid）对比计算、3 个一键预设、Rollover Cap 速查表与 Excel 公式数组
 * [POS]: src/lib 的纯计算层，供 PtoAccrualCalculator、PtoAccrualSeoContent 与 scripts 回归单测共用，零 React 依赖
 * [PROTOCOL]: 变更公式、预设、封顶口径或 Excel 公式时同步更新本文件头部与 scripts/guard-bl336-tests.mjs
 */

/* ==================== Types & Constants ==================== */

export type PtoPolicyMode = "accrual" | "lump_sum" | "hybrid";
export type PtoAllowanceUnit = "days" | "hours";

export interface PtoPolicyInput {
    unit: PtoAllowanceUnit;
    annualDays: number;
    annualHoursInput: number;
    hoursPerDay: number;
    periods: number;
    completedPeriods: number;
    waitingPeriodDays: number;
    /** 本年度有效计薪期数（如 7 月 1 日入职且双周发薪则为 13 / 26） */
    activePeriodsInYear: number;
    carryover: number;
    used: number;
    rolloverCap: number;
    /** 混合模式年初一次性预发比例（0–100，默认 50%） */
    hybridFrontLoadPct?: number;
}

export interface PtoPolicyMetrics {
    mode: PtoPolicyMode;
    label: string;
    shortTag: string;
    frontLoadHours: number;
    perPeriodHours: number;
    earnedYtdHours: number;
    availableBalanceHours: number;
    availableBalanceDays: number;
    yearEndRawHours: number;
    yearEndProjectedHours: number;
    yearEndProjectedDays: number;
    forfeitedAtYearEndHours: number;
    waitingLocked: boolean;
}

export interface PtoComparisonResult {
    hoursPerDay: number;
    fullAnnualHours: number;
    proratedAnnualHours: number;
    periods: number;
    activePeriodsInYear: number;
    waitingPeriodDays: number;
    waitingPeriods: number;
    eligibleYtdPeriods: number;
    eligibleFullYearPeriods: number;
    policies: Record<PtoPolicyMode, PtoPolicyMetrics>;
}

export interface PtoAccrualPreset {
    key: "new_hire_90d" | "mid_year_july1" | "biweekly_15d";
    label: string;
    summary: string;
    input: PtoPolicyInput;
}

export interface PtoRolloverReferenceRow {
    policy: string;
    typicalCap: string;
    rolloverRule: string;
    bestFor: string;
    stateNote: string;
}

export interface PtoExcelFormulaItem {
    label: string;
    formula: string;
    note: string;
}

export const PAY_FREQUENCIES = [
    { label: "Weekly (52)", periods: 52 },
    { label: "Biweekly (26)", periods: 26 },
    { label: "Semi-Monthly (24)", periods: 24 },
    { label: "Monthly (12)", periods: 12 },
] as const;

export const RATIO_PRESETS = [
    { label: "1:20", earned: 1, worked: 20 },
    { label: "1:30", earned: 1, worked: 30 },
    { label: "1:40", earned: 1, worked: 40 },
] as const;

export const DEFAULT_PTO_POLICY_INPUT: PtoPolicyInput = {
    unit: "days",
    annualDays: 15,
    annualHoursInput: 120,
    hoursPerDay: 8,
    periods: 26,
    completedPeriods: 10,
    waitingPeriodDays: 0,
    activePeriodsInYear: 26,
    carryover: 0,
    used: 16,
    rolloverCap: 0,
    hybridFrontLoadPct: 50,
};

export const PTO_ACCRUAL_PRESETS: PtoAccrualPreset[] = [
    {
        key: "new_hire_90d",
        label: "New Hire 90-Day Waiting Period",
        summary: "15 days/yr, 26 biweekly checks, 90-day wait (6 periods), 10 checks elapsed",
        input: {
            unit: "days",
            annualDays: 15,
            annualHoursInput: 120,
            hoursPerDay: 8,
            periods: 26,
            completedPeriods: 10,
            waitingPeriodDays: 90,
            activePeriodsInYear: 26,
            carryover: 0,
            used: 0,
            rolloverCap: 0,
            hybridFrontLoadPct: 50,
        },
    },
    {
        key: "mid_year_july1",
        label: "Mid-Year Start July 1",
        summary: "15 days/yr prorated to 13 of 26 biweekly checks (60h), 6 checks completed, 8h used",
        input: {
            unit: "days",
            annualDays: 15,
            annualHoursInput: 120,
            hoursPerDay: 8,
            periods: 26,
            completedPeriods: 6,
            waitingPeriodDays: 0,
            activePeriodsInYear: 13,
            carryover: 0,
            used: 8,
            rolloverCap: 0,
            hybridFrontLoadPct: 50,
        },
    },
    {
        key: "biweekly_15d",
        label: "Biweekly 15-Day Vacation",
        summary: "15 days (120h)/yr, 26 biweekly checks, 16h carryover, 16h used, 80h rollover cap",
        input: {
            unit: "days",
            annualDays: 15,
            annualHoursInput: 120,
            hoursPerDay: 8,
            periods: 26,
            completedPeriods: 10,
            waitingPeriodDays: 0,
            activePeriodsInYear: 26,
            carryover: 16,
            used: 16,
            rolloverCap: 80,
            hybridFrontLoadPct: 50,
        },
    },
];

export const PTO_ROLLOVER_REFERENCE: PtoRolloverReferenceRow[] = [
    {
        policy: "Standard Accrual + 40h Cap",
        typicalCap: "40 hours (5 days)",
        rolloverRule: "Up to 40 unused hours roll to next year; excess expires at year-end",
        bestFor: "Retail, hourly operations, small teams controlling liability",
        stateNote: "Verify forfeiture rules in CA, CO, MA, IL, MT, NE, RI",
    },
    {
        policy: "Biweekly Accrual + 80h Cap",
        typicalCap: "80 hours (10 days)",
        rolloverRule: "Up to 80 hours carry over on Jan 1; balance resets to cap if higher",
        bestFor: "Salaried corporate teams on 15–20 day vacation plans",
        stateNote: "Written handbook must disclose cap clearly",
    },
    {
        policy: "1.5× Annual Bank Cap (Accrual Stop)",
        typicalCap: "180h on a 120h plan",
        rolloverRule: "Accrual pauses at the bank ceiling until hours are used",
        bestFor: "Earned-wage states where use-it-or-lose-it is prohibited",
        stateNote: "Preferred structure for California vacation plans",
    },
    {
        policy: "Lump-Sum Grant (Front-Loaded)",
        typicalCap: "0–40 hours carryover",
        rolloverRule: "Full grant arrives Jan 1 or anniversary; unused may expire",
        bestFor: "Predictable scheduling & minimal payroll admin",
        stateNote: "Watch state distinction between earned vs discretionary grants",
    },
    {
        policy: "Hybrid (50% Grant + 50% Accrual)",
        typicalCap: "40–80 hours carryover",
        rolloverRule: "Starter bank unlocked upfront; remaining half accrues per paycheck",
        bestFor: "Balancing day-1 recruiting flexibility with mid-year attrition protection",
        stateNote: "Document whether starter bank is earned upon grant or pro-rata",
    },
];

export const PTO_EXCEL_FORMULAS: PtoExcelFormulaItem[] = [
    {
        label: "Capped PTO accrual balance (Recommended)",
        formula: "=MIN(Hours_Worked*Accrual_Rate, Annual_Cap)",
        note: "Caps cumulative earned hours at the annual or bank ceiling",
    },
    {
        label: "Annual PTO hours from days",
        formula: "=DAYS_PER_YEAR*HOURS_PER_DAY",
        note: "Convert a day-based allowance into hours (e.g., 15 * 8 = 120)",
    },
    {
        label: "Accrual per pay period",
        formula: "=ANNUAL_HOURS/PERIODS",
        note: "PERIODS = 52, 26, 24, or 12",
    },
    {
        label: "Earned year to date (with waiting period)",
        formula: "=PER_PERIOD*MAX(0, COMPLETED_PERIODS-WAITING_PERIODS)",
        note: "Subtracts probation pay periods before accrual starts",
    },
    {
        label: "Available balance (net of used)",
        formula: "=MAX(0, EARNED_YTD+CARRYOVER-USED)",
        note: "Apply MIN(raw, CAP) if your plan enforces a hard bank cap",
    },
    {
        label: "Year-end rollover cap applied",
        formula: "=IF(CAP>0, MIN(PROJECTED_RAW, CAP), PROJECTED_RAW)",
        note: "CAP = 0 means unlimited carryover",
    },
    {
        label: "Hybrid policy (front-load + accrual)",
        formula: "=IF(COMPLETED>=WAIT, FRONT_LOAD, 0)+PER_PERIOD_REMAINING*MAX(0, COMPLETED-WAIT)",
        note: "Splits total allowance into starter grant + per-period accrual",
    },
    {
        label: "Unused PTO cash-out",
        formula: "=UNUSED_HOURS*RATE",
        note: "RATE = salary / 2080 for salaried staff",
    },
];

/* ==================== Pure Calculation Helpers ==================== */

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

function safeNonNeg(value: number): number {
    return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function buildMetrics(
    mode: PtoPolicyMode,
    label: string,
    shortTag: string,
    frontLoadHours: number,
    perPeriodHours: number,
    earnedYtdRaw: number,
    fullYearEarnedRaw: number,
    carryover: number,
    used: number,
    rolloverCap: number,
    hpd: number,
    waitingLocked: boolean
): PtoPolicyMetrics {
    const rawBalance = Math.max(0, earnedYtdRaw + carryover - used);
    const availableBalanceHours = rolloverCap > 0 ? Math.min(rawBalance, rolloverCap) : rawBalance;
    const yearEndRawHours = Math.max(0, fullYearEarnedRaw + carryover - used);
    const yearEndProjectedHours = rolloverCap > 0 ? Math.min(yearEndRawHours, rolloverCap) : yearEndRawHours;
    const forfeitedAtYearEndHours = rolloverCap > 0 ? Math.max(0, yearEndRawHours - rolloverCap) : 0;

    return {
        mode,
        label,
        shortTag,
        frontLoadHours: round2(frontLoadHours),
        perPeriodHours: round2(perPeriodHours),
        earnedYtdHours: round2(earnedYtdRaw),
        availableBalanceHours: round2(availableBalanceHours),
        availableBalanceDays: round2(availableBalanceHours / hpd),
        yearEndRawHours: round2(yearEndRawHours),
        yearEndProjectedHours: round2(yearEndProjectedHours),
        yearEndProjectedDays: round2(yearEndProjectedHours / hpd),
        forfeitedAtYearEndHours: round2(forfeitedAtYearEndHours),
        waitingLocked,
    };
}

/** 计算 Accrual / Lump-Sum / Hybrid 三种给假制度并排对比结果。 */
export function computePtoPolicyComparison(input: PtoPolicyInput): PtoComparisonResult {
    const hpd = Math.max(1, Number.isFinite(input.hoursPerDay) && input.hoursPerDay > 0 ? input.hoursPerDay : 8);
    const periods = Math.max(1, Number.isFinite(input.periods) && input.periods > 0 ? Math.round(input.periods) : 26);
    const fullAnnualHours =
        input.unit === "days" ? safeNonNeg(input.annualDays) * hpd : safeNonNeg(input.annualHoursInput);
    const activeRaw = Number.isFinite(input.activePeriodsInYear) && input.activePeriodsInYear > 0
        ? input.activePeriodsInYear
        : periods;
    const activePeriodsInYear = Math.min(periods, Math.max(1, Math.round(activeRaw)));
    const prorationRatio = activePeriodsInYear / periods;
    const proratedAnnualHours = fullAnnualHours * prorationRatio;

    const completedPeriods = Math.min(activePeriodsInYear, Math.round(safeNonNeg(input.completedPeriods)));
    const waitingPeriodDays = Math.min(365, safeNonNeg(input.waitingPeriodDays));
    const waitingPeriods =
        waitingPeriodDays <= 0 ? 0 : Math.min(activePeriodsInYear, Math.round((waitingPeriodDays / 365) * periods));
    const waitingLocked = waitingPeriods > 0 && completedPeriods < waitingPeriods;
    const eligibleYtdPeriods = Math.max(0, completedPeriods - waitingPeriods);
    const eligibleFullYearPeriods = Math.max(0, activePeriodsInYear - waitingPeriods);

    const carryover = safeNonNeg(input.carryover);
    const used = safeNonNeg(input.used);
    const rolloverCap = safeNonNeg(input.rolloverCap);

    // 1. Accrual: 按全额年度小时 ÷ 全年发薪期数，逐期（过等待期后）累计
    const accrualPerPeriod = fullAnnualHours / periods;
    const accrualEarnedYtd = accrualPerPeriod * eligibleYtdPeriods;
    const accrualFullYear = accrualPerPeriod * eligibleFullYearPeriods;

    // 2. Lump-Sum: 等待期满后一次性释放当年按比例年度总额
    const lumpEarnedYtd = waitingLocked ? 0 : proratedAnnualHours;
    const lumpFullYear = eligibleFullYearPeriods > 0 || waitingPeriods === 0 ? proratedAnnualHours : 0;

    // 3. Hybrid: 过等待期后释放 frontLoadPct% 启动池，其余按有效计薪期逐期累积
    const frontPct = Math.min(100, Math.max(0, Number.isFinite(input.hybridFrontLoadPct) ? (input.hybridFrontLoadPct as number) : 50));
    const hybridFrontGrant = proratedAnnualHours * (frontPct / 100);
    const hybridAccrualPool = proratedAnnualHours - hybridFrontGrant;
    const hybridPerPeriod = activePeriodsInYear > 0 ? hybridAccrualPool / activePeriodsInYear : 0;
    const hybridEarnedYtd = waitingLocked ? 0 : hybridFrontGrant + hybridPerPeriod * eligibleYtdPeriods;
    const hybridFullYear =
        eligibleFullYearPeriods > 0 || waitingPeriods === 0
            ? hybridFrontGrant + hybridPerPeriod * eligibleFullYearPeriods
            : 0;

    return {
        hoursPerDay: hpd,
        fullAnnualHours: round2(fullAnnualHours),
        proratedAnnualHours: round2(proratedAnnualHours),
        periods,
        activePeriodsInYear,
        waitingPeriodDays,
        waitingPeriods,
        eligibleYtdPeriods,
        eligibleFullYearPeriods,
        policies: {
            accrual: buildMetrics(
                "accrual",
                "Accrual",
                "Earned per paycheck",
                0,
                accrualPerPeriod,
                accrualEarnedYtd,
                accrualFullYear,
                carryover,
                used,
                rolloverCap,
                hpd,
                waitingLocked
            ),
            lump_sum: buildMetrics(
                "lump_sum",
                "Lump-Sum",
                "Front-loaded grant",
                lumpFullYear,
                0,
                lumpEarnedYtd,
                lumpFullYear,
                carryover,
                used,
                rolloverCap,
                hpd,
                waitingLocked
            ),
            hybrid: buildMetrics(
                "hybrid",
                "Hybrid",
                `${frontPct}% upfront + accrual`,
                hybridFrontGrant,
                hybridPerPeriod,
                hybridEarnedYtd,
                hybridFullYear,
                carryover,
                used,
                rolloverCap,
                hpd,
                waitingLocked
            ),
        },
    };
}
