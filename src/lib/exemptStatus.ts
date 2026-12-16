/**
 * @INPUT: 无外部依赖；接收计薪方式（hourly / salary / fee）、薪资、州代码、豁免类别、已勾选的职责核对项、HCE 声明与每周实际工时
 * @OUTPUT: 导出三步 FLSA 判定引擎（Salary Basis / Salary Level / Duties）、联邦与州薪资门槛表（CA/NY/WA/CO/AK/ME）、
 *          判定结论与每关 Pass/Fail 理由、门槛差额、误分类加班费敞口、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 ExemptStatusCalculator 客户端组件与 scripts/verify-bl093-bl054.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明（务必与页面免责一致）：
 * - 联邦门槛：$684/周（≈ $35,568/年）薪资基准线，以及 HCE（Highly Compensated Employee）$107,432/年快速通道。
 * - 州门槛：CA / NY / WA / CO / AK / ME 的 2026 基准高于联邦线，实际执行以州法为准；门槛每年调整，页面标注核对日。
 * - 职责测试：六大白领豁免类别（Executive / Administrative / Learned Professional / Creative Professional / Computer Employee / Outside Sales）各列必选核对项。
 * - 加班费敞口：按 FLSA 常规费率估算（时薪制按 1.5× 未付加班工时；月薪制按「周薪 ÷ 实际总工时」的 0.5× 半薪溢价），不含州法罚金与违约金。
 * - 本模块是初筛辅助工具，不构成法律意见；真实分类需逐案核对职责与州法。
 */

export type PayBasis = "hourly" | "salary" | "fee";
export type ExemptionCategory =
    | "executive"
    | "administrative"
    | "learned-professional"
    | "creative-professional"
    | "computer-employee"
    | "outside-sales";
export type ExemptVerdict = "non-exempt" | "borderline" | "potentially-exempt";

export interface DutyItem {
    id: string;
    label: string;
}

export interface StateSalaryThreshold {
    code: string;
    name: string;
    weekly: number;
    annual: number;
    note: string;
    asOf: string;
}

export interface ExemptInput {
    payBasis: PayBasis;
    annualSalary?: number;
    hourlyRate?: number;
    hoursPerWeek?: number;
    stateCode?: string;
    category?: ExemptionCategory;
    checkedDuties?: string[];
    hceAcknowledged?: boolean;
    hoursWorkedPerWeek?: number;
}

export interface StepResult {
    step: "salary-basis" | "salary-level" | "duties";
    title: string;
    passed: boolean;
    detail: string;
}

export interface ExemptEvaluation {
    verdict: ExemptVerdict;
    verdictLabel: string;
    payBasis: PayBasis;
    category: ExemptionCategory | null;
    steps: { salaryBasis: StepResult; salaryLevel: StepResult; duties: StepResult };
    annualSalary: number;
    weeklySalaryEquivalent: number;
    federalThresholdWeekly: number;
    federalThresholdAnnual: number;
    federalShortfallWeekly: number;
    federalShortfallAnnual: number;
    stateCode: string | null;
    stateName: string | null;
    stateThresholdWeekly: number | null;
    stateThresholdAnnual: number | null;
    stateShortfallWeekly: number | null;
    stateShortfallAnnual: number | null;
    meetsFederal: boolean;
    meetsState: boolean;
    hceApplies: boolean;
    dutiesRequired: number;
    dutiesChecked: number;
    regularRate: number;
    overtimeHoursPerWeek: number;
    overtimeExposureWeekly: number;
    overtimeExposureAnnual: number;
    reasons: string[];
}

export const FEDERAL_SALARY_THRESHOLD_WEEK = 684;
export const FEDERAL_SALARY_THRESHOLD_ANNUAL = 35568;
export const HCE_THRESHOLD_WEEK = 2066;
export const HCE_THRESHOLD_ANNUAL = 107432;
export const STANDARD_WORK_WEEK = 40;
export const MAX_SALARY = 10_000_000;
export const THRESHOLD_BASELINE_LABEL =
    "2026–2027 FLSA & state threshold baseline — verify the current DOL and state thresholds before relying on this screening";
export const THRESHOLD_VERIFY_DATE = "2026-01-01";
export const EXEMPT_CSV_FILENAME = "flsa-exempt-check-summary.csv";

/** 高于联邦 $684/周 薪资基准线的州（2026 基准，核对日见 asOf）。 */
export const STATE_SALARY_THRESHOLDS: StateSalaryThreshold[] = [
    {
        code: "CA",
        name: "California",
        weekly: 1320,
        annual: 68640,
        note: "Adjusts every October 1 with the state wage index",
        asOf: "2026 baseline",
    },
    {
        code: "NY",
        name: "New York",
        weekly: 1282.5,
        annual: 66690,
        note: "Scheduled annual increases continue through 2026",
        asOf: "2026 schedule",
    },
    {
        code: "WA",
        name: "Washington",
        weekly: 1499.1,
        annual: 77953.2,
        note: "Indexed to the state minimum wage each January",
        asOf: "2026 baseline",
    },
    {
        code: "CO",
        name: "Colorado",
        weekly: 1057.69,
        annual: 54999.88,
        note: "Indexed to the state minimum wage",
        asOf: "2026 baseline",
    },
    {
        code: "AK",
        name: "Alaska",
        weekly: 1021.6,
        annual: 53123.2,
        note: "Twice the state minimum wage",
        asOf: "2026 baseline",
    },
    {
        code: "ME",
        name: "Maine",
        weekly: 796.21,
        annual: 41402.92,
        note: "Indexed to the federal poverty line",
        asOf: "2026 baseline",
    },
];

export const DUTY_CHECKLISTS: Record<ExemptionCategory, DutyItem[]> = {
    executive: [
        { id: "exec-primary", label: "Primary duty is managing the enterprise or a recognized department or subdivision" },
        { id: "exec-directs", label: "Customarily and regularly directs the work of two or more employees" },
        { id: "exec-hiring", label: "Authority to hire or fire, or recommendations on hiring, firing and promotion given particular weight" },
    ],
    administrative: [
        { id: "admin-office", label: "Primary duty is office or non-manual work directly related to management or general business operations" },
        { id: "admin-discretion", label: "Exercises discretion and independent judgment on matters of significance" },
    ],
    "learned-professional": [
        { id: "prof-advanced", label: "Work requires advanced knowledge in a field of science or learning" },
        { id: "prof-instruction", label: "Knowledge is acquired through prolonged specialized intellectual instruction (typically a degree)" },
    ],
    "creative-professional": [
        { id: "creative-invention", label: "Work requires invention, imagination, originality or talent in a recognized creative field" },
        { id: "creative-output", label: "Primary duty depends on the employee's own creative interpretation rather than routine work" },
    ],
    "computer-employee": [
        { id: "computer-skilled", label: "Employed as a computer systems analyst, programmer, software engineer or similarly skilled worker" },
        { id: "computer-design", label: "Primary duty is systems analysis, design, development, testing or a combination of those duties" },
    ],
    "outside-sales": [
        { id: "sales-primary", label: "Primary duty is making sales or obtaining orders or contracts for services" },
        { id: "sales-away", label: "Customarily and regularly works away from the employer's place of business" },
    ],
};

export const CATEGORY_LABELS: Record<ExemptionCategory, string> = {
    executive: "Executive",
    administrative: "Administrative",
    "learned-professional": "Learned Professional",
    "creative-professional": "Creative Professional",
    "computer-employee": "Computer Employee",
    "outside-sales": "Outside Sales",
};

export const VERDICT_LABELS: Record<ExemptVerdict, string> = {
    "non-exempt": "Likely Non-Exempt (Overtime Eligible)",
    borderline: "Borderline — Review Required",
    "potentially-exempt": "Potentially Exempt (Verify Duties)",
};

function clampNumber(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
}

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

function normalizeBasis(basis: PayBasis): PayBasis {
    return basis === "hourly" || basis === "fee" ? basis : "salary";
}

function normalizeCategory(category?: ExemptionCategory): ExemptionCategory | null {
    if (!category) return null;
    return category in DUTY_CHECKLISTS ? category : null;
}

/** 查州高门槛记录；没有高于联邦线的州返回 null（按联邦基准处理）。 */
export function resolveStateThreshold(code?: string): StateSalaryThreshold | null {
    if (typeof code !== "string" || code.trim() === "") return null;
    const normalized = code.trim().toUpperCase();
    return STATE_SALARY_THRESHOLDS.find((state) => state.code === normalized) ?? null;
}

/** 取某豁免类别下的必选职责核对项。 */
export function dutiesForCategory(category: ExemptionCategory | null): DutyItem[] {
    if (!category) return [];
    return DUTY_CHECKLISTS[category] ?? [];
}

/** 三步 FLSA 判定引擎：薪资基准 → 薪资门槛 → 职责测试。 */
export function evaluateExemptStatus(input: ExemptInput): ExemptEvaluation {
    const basis = normalizeBasis(input.payBasis);
    const category = normalizeCategory(input.category);
    const hoursPerWeek = clampNumber(input.hoursPerWeek ?? STANDARD_WORK_WEEK, 1, 168, STANDARD_WORK_WEEK);

    const hourlyRate = clampNumber(input.hourlyRate ?? 0, 0, 10000, 0);
    const salaryInput = clampNumber(input.annualSalary ?? 0, 0, MAX_SALARY, 0);
    const annualSalary = basis === "hourly" ? round2(hourlyRate * hoursPerWeek * 52) : salaryInput;
    const weeklySalaryEquivalent = basis === "hourly" ? round2(hourlyRate * hoursPerWeek) : round2(annualSalary / 52);

    /* ---------- Step 1: Salary basis test ---------- */
    const salaryBasisPassed = basis === "salary";
    const salaryBasisDetail = salaryBasisPassed
        ? "Paid on a predetermined salary basis that is not reduced for quality or quantity of work."
        : basis === "hourly"
          ? "Paid hourly. Hourly pay fails the salary basis test, so the employee is overtime eligible regardless of duties."
          : "Paid on a fee basis. Fee-basis pay fails the salary basis test and is treated as overtime eligible.";

    /* ---------- Step 2: Salary level test ---------- */
    const hceApplies = basis === "salary" && input.hceAcknowledged === true && annualSalary >= HCE_THRESHOLD_ANNUAL;
    const meetsFederal = weeklySalaryEquivalent >= FEDERAL_SALARY_THRESHOLD_WEEK;
    const stateThreshold = resolveStateThreshold(input.stateCode);
    const stateThresholdWeekly = stateThreshold ? stateThreshold.weekly : null;
    const stateThresholdAnnual = stateThreshold ? stateThreshold.annual : null;
    const meetsState =
        stateThresholdWeekly === null ? meetsFederal : weeklySalaryEquivalent >= stateThresholdWeekly;

    const federalShortfallWeekly = round2(Math.max(0, FEDERAL_SALARY_THRESHOLD_WEEK - weeklySalaryEquivalent));
    const federalShortfallAnnual = round2(Math.max(0, FEDERAL_SALARY_THRESHOLD_ANNUAL - annualSalary));
    const stateShortfallWeekly =
        stateThresholdWeekly === null ? null : round2(Math.max(0, stateThresholdWeekly - weeklySalaryEquivalent));
    const stateShortfallAnnual =
        stateThresholdAnnual === null ? null : round2(Math.max(0, stateThresholdAnnual - annualSalary));

    const salaryLevelPassed = meetsFederal && meetsState;
    let salaryLevelDetail: string;
    if (!meetsFederal) {
        salaryLevelDetail = `Weekly equivalent $${weeklySalaryEquivalent.toFixed(2)} is $${federalShortfallWeekly.toFixed(
            2
        )} below the federal $${FEDERAL_SALARY_THRESHOLD_WEEK}/week threshold (HCE fast track requires $${HCE_THRESHOLD_ANNUAL.toLocaleString(
            "en-US"
        )}/year).`;
    } else if (!meetsState) {
        salaryLevelDetail = `Meets the federal floor but is $${(stateShortfallWeekly ?? 0).toFixed(
            2
        )}/week below the ${stateThreshold?.name} threshold of $${(stateThresholdWeekly ?? 0).toFixed(2)}/week.`;
    } else if (hceApplies) {
        salaryLevelDetail = `Clears the federal $${FEDERAL_SALARY_THRESHOLD_WEEK}/week threshold and the $${HCE_THRESHOLD_ANNUAL.toLocaleString(
            "en-US"
        )} highly compensated employee track, so only one exempt duty has to be confirmed.`;
    } else {
        salaryLevelDetail = `Clears the federal $${FEDERAL_SALARY_THRESHOLD_WEEK}/week threshold${
            stateThreshold ? ` and the ${stateThreshold.name} threshold of $${stateThresholdWeekly?.toFixed(2)}/week` : ""
        }.`;
    }

    /* ---------- Step 3: Duties test ---------- */
    const requiredDuties = dutiesForCategory(category);
    const checked = new Set(Array.isArray(input.checkedDuties) ? input.checkedDuties : []);
    const dutiesChecked = requiredDuties.filter((item) => checked.has(item.id)).length;
    const dutiesPassed =
        salaryBasisPassed &&
        requiredDuties.length > 0 &&
        (hceApplies ? dutiesChecked >= 1 : dutiesChecked === requiredDuties.length);
    const dutiesDetail = !category
        ? "No exemption category selected, so the duties test cannot be met."
        : dutiesPassed
          ? hceApplies
              ? `HCE track: ${dutiesChecked} of ${requiredDuties.length} ${CATEGORY_LABELS[category]} duties confirmed, which satisfies the reduced HCE duties test.`
              : `All ${requiredDuties.length} required ${CATEGORY_LABELS[category]} duties are confirmed.`
          : `${dutiesChecked} of ${requiredDuties.length} required ${CATEGORY_LABELS[category]} duties confirmed. Every required duty must be met.`;

    /* ---------- Verdict ---------- */
    let verdict: ExemptVerdict;
    if (!salaryBasisPassed) {
        verdict = "non-exempt";
    } else if (!meetsFederal) {
        verdict = "non-exempt";
    } else if (!dutiesPassed) {
        verdict = "non-exempt";
    } else if (!meetsState) {
        verdict = "borderline";
    } else {
        verdict = "potentially-exempt";
    }

    /* ---------- Overtime exposure if misclassified ---------- */
    const hoursWorked = clampNumber(input.hoursWorkedPerWeek ?? STANDARD_WORK_WEEK, 1, 168, STANDARD_WORK_WEEK);
    const overtimeHours = Math.max(0, round2(hoursWorked - STANDARD_WORK_WEEK));
    const regularRate = basis === "hourly" ? hourlyRate : round2(weeklySalaryEquivalent / Math.max(hoursWorked, 1));
    const overtimeExposureWeekly =
        overtimeHours <= 0
            ? 0
            : basis === "hourly"
              ? round2(hourlyRate * 1.5 * overtimeHours)
              : round2(regularRate * 0.5 * overtimeHours);
    const overtimeExposureAnnual = round2(overtimeExposureWeekly * 52);

    const reasons: string[] = [];
    reasons.push(
        salaryBasisPassed
            ? "Salary basis: PASS — paid on a predetermined salary."
            : `Salary basis: FAIL — ${basis} pay is overtime eligible.`
    );
    reasons.push(
        meetsFederal
            ? "Federal salary level: PASS — at or above $684/week."
            : `Federal salary level: FAIL — $${federalShortfallWeekly.toFixed(2)}/week short of $${FEDERAL_SALARY_THRESHOLD_WEEK}.`
    );
    if (hceApplies) {
        reasons.push("HCE track: PASS — above $107,432/year, so one exempt duty is enough.");
    }
    if (stateThreshold) {
        reasons.push(
            meetsState
                ? `State salary level (${stateThreshold.code}): PASS — at or above $${stateThresholdWeekly?.toFixed(2)}/week.`
                : `State salary level (${stateThreshold.code}): FAIL — $${(stateShortfallWeekly ?? 0).toFixed(
                      2
                  )}/week below $${stateThresholdWeekly?.toFixed(2)}.`
        );
    }
    reasons.push(
        dutiesPassed
            ? "Duties test: PASS — every required duty for the selected category is confirmed."
            : `Duties test: FAIL — ${dutiesChecked} of ${requiredDuties.length} required duties confirmed.`
    );

    return {
        verdict,
        verdictLabel: VERDICT_LABELS[verdict],
        payBasis: basis,
        category,
        steps: {
            salaryBasis: {
                step: "salary-basis",
                title: "Salary Basis Test",
                passed: salaryBasisPassed,
                detail: salaryBasisDetail,
            },
            salaryLevel: {
                step: "salary-level",
                title: "Salary Level Test",
                passed: salaryLevelPassed,
                detail: salaryLevelDetail,
            },
            duties: {
                step: "duties",
                title: "Duties Test",
                passed: dutiesPassed,
                detail: dutiesDetail,
            },
        },
        annualSalary,
        weeklySalaryEquivalent,
        federalThresholdWeekly: FEDERAL_SALARY_THRESHOLD_WEEK,
        federalThresholdAnnual: FEDERAL_SALARY_THRESHOLD_ANNUAL,
        federalShortfallWeekly,
        federalShortfallAnnual,
        stateCode: stateThreshold ? stateThreshold.code : null,
        stateName: stateThreshold ? stateThreshold.name : null,
        stateThresholdWeekly,
        stateThresholdAnnual,
        stateShortfallWeekly,
        stateShortfallAnnual,
        meetsFederal,
        meetsState,
        hceApplies,
        dutiesRequired: requiredDuties.length,
        dutiesChecked,
        regularRate,
        overtimeHoursPerWeek: overtimeHours,
        overtimeExposureWeekly,
        overtimeExposureAnnual,
        reasons,
    };
}

export function escapeCsvField(value: string | number | boolean | null | undefined): string {
    const raw = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(raw)) {
        return `"${raw.replace(/"/g, '""')}"`;
    }
    return raw;
}

/** 单页筛查结果摘要 CSV（逐项键值对 + 三关结果）。 */
export function buildExemptSummaryCsv(evaluation: ExemptEvaluation): string {
    const lines = ["Field,Value"];
    const push = (field: string, value: string | number | boolean | null | undefined) => {
        lines.push([field, value].map(escapeCsvField).join(","));
    };
    push("Verdict", evaluation.verdictLabel);
    push("Pay Basis", evaluation.payBasis);
    push("Annual Salary (USD)", evaluation.annualSalary);
    push("Weekly Salary Equivalent (USD)", evaluation.weeklySalaryEquivalent);
    push("Federal Threshold Weekly (USD)", evaluation.federalThresholdWeekly);
    push("Federal Threshold Annual (USD)", evaluation.federalThresholdAnnual);
    push("Federal Shortfall Weekly (USD)", evaluation.federalShortfallWeekly);
    push("Federal Shortfall Annual (USD)", evaluation.federalShortfallAnnual);
    push("State", evaluation.stateName ?? "Federal baseline only");
    push("State Threshold Weekly (USD)", evaluation.stateThresholdWeekly);
    push("State Threshold Annual (USD)", evaluation.stateThresholdAnnual);
    push("State Shortfall Weekly (USD)", evaluation.stateShortfallWeekly);
    push("State Shortfall Annual (USD)", evaluation.stateShortfallAnnual);
    push("HCE Track Applies", evaluation.hceApplies ? "yes" : "no");
    push("Salary Basis Test", evaluation.steps.salaryBasis.passed ? "PASS" : "FAIL");
    push("Salary Level Test", evaluation.steps.salaryLevel.passed ? "PASS" : "FAIL");
    push("Duties Test", evaluation.steps.duties.passed ? "PASS" : "FAIL");
    push("Duties Confirmed", `${evaluation.dutiesChecked} of ${evaluation.dutiesRequired}`);
    push("Overtime Hours Per Week", evaluation.overtimeHoursPerWeek);
    push("Estimated Overtime Exposure Weekly (USD)", evaluation.overtimeExposureWeekly);
    push("Estimated Overtime Exposure Annual (USD)", evaluation.overtimeExposureAnnual);
    push("Threshold Baseline", THRESHOLD_BASELINE_LABEL);
    return lines.join("\r\n");
}

/** 供可分享 URL 使用的参数序列化（仅在浏览器调用）。 */
export function buildShareQuery(input: ExemptInput): string {
    const params = new URLSearchParams();
    params.set("basis", normalizeBasis(input.payBasis));
    params.set("salary", String(clampNumber(input.annualSalary ?? 0, 0, MAX_SALARY, 0)));
    params.set("rate", String(clampNumber(input.hourlyRate ?? 0, 0, 10000, 0)));
    params.set("hours", String(clampNumber(input.hoursPerWeek ?? STANDARD_WORK_WEEK, 1, 168, STANDARD_WORK_WEEK)));
    params.set("worked", String(clampNumber(input.hoursWorkedPerWeek ?? STANDARD_WORK_WEEK, 1, 168, STANDARD_WORK_WEEK)));
    params.set("state", (input.stateCode ?? "").toUpperCase());
    if (input.category) params.set("category", input.category);
    if (input.hceAcknowledged) params.set("hce", "1");
    const duties = Array.isArray(input.checkedDuties) ? input.checkedDuties : [];
    if (duties.length > 0) params.set("duties", duties.join(","));
    return params.toString();
}
