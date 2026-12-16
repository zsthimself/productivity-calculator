/**
 * @INPUT: 无外部依赖；接收 W-2 基本年薪、医保 / 401(k) 匹配 / PTO 天数 / 设备软件开销 / SUTA 税率与 1099 独立承包商时薪、年工时
 * @OUTPUT: 导出雇主 FICA（社保 6.2% 封顶 2026 工资基数 $176,100 + 医保 1.45% = 7.65%）、FUTA / SUTA、W-2 真总雇佣成本、
 *          真实时薪差、盈亏平衡 1099 时薪与倍数（典型 1.25x–1.40x）、CSV 与分享参数等纯函数
 * @POS: src/lib 的纯计算层，供 ContractorVsEmployeeCalculator 客户端组件与 scripts/verify-waveD-bl059-077.mjs 离线回归共用，零 React 依赖
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

/**
 * 口径说明（2026 基准，仅作规划估算，不构成税务建议）：
 * - 雇主 FICA = 社保 6.2% × min(年薪, $176,100) + 医保 1.45% × 年薪；年薪超过 $176,100 的部分免社保税但医保照计。
 * - FUTA = 0.6% × min(年薪, $7,000)；SUTA 默认 2.7% × min(年薪, $7,000)，可按州调整。
 * - PTO 成本 = 年薪 ÷ 260 个工作日 × 带薪假天数（W-2 带薪休假覆盖，1099 休假即零收入）。
 * - W-2 真总雇佣成本 = 基本年薪 + 雇主 FICA + FUTA + SUTA + 医保 + 401(k) 匹配 + PTO 成本 + 设备 / 软件开销。
 * - 盈亏平衡 1099 时薪 = W-2 真总雇佣成本 ÷ 1099 年工时；盈亏平衡倍数 = 盈亏平衡 1099 时薪 ÷ W-2 基础时薪（典型 1.25x–1.40x）。
 * - 1099 承包商需自行承担自雇税（15.3%）、医保与设备，因此报价低于盈亏平衡倍数即意味着实际到手更少。
 */

export interface ContractorVsEmployeeInput {
    /** W-2 基本年薪（美元）。 */
    w2Salary: number;
    /** 雇主年度医保支出（美元）。 */
    healthInsurance?: number;
    /** 401(k) 匹配比例（%，按年薪计）。 */
    retirementMatchPct?: number;
    /** 带薪假天数（PTO + 节假日折算）。 */
    ptoDays?: number;
    /** 年度设备 / 软件 / 工具开销（美元）。 */
    equipmentSoftware?: number;
    /** SUTA 税率（%，默认 2.7）。 */
    sutaRatePct?: number;
    /** 1099 独立承包商时薪（美元/小时）。 */
    contractorHourlyRate?: number;
    /** 1099 年工时（默认按 W-2 年工时）。 */
    contractorHoursPerYear?: number;
    /** W-2 每周工时（默认 40）。 */
    hoursPerWeek?: number;
    /** W-2 每年周数（默认 52）。 */
    weeksPerYear?: number;
}

export interface EmployerTaxBreakdown {
    socialSecurity: number;
    medicare: number;
    ficaTotal: number;
    futa: number;
    suta: number;
    total: number;
}

export interface ContractorVsEmployeeResult {
    w2Salary: number;
    annualHours: number;
    socialSecurity: number;
    medicare: number;
    ficaTotal: number;
    futa: number;
    suta: number;
    payrollTaxTotal: number;
    retirementMatch: number;
    healthInsurance: number;
    ptoCost: number;
    ptoHours: number;
    equipmentSoftware: number;
    indirectTotal: number;
    totalEmployerCost: number;
    burdenRatePct: number;
    multiplier: number;
    baseHourly: number;
    trueHourlyCost: number;
    productiveHours: number;
    productiveHourlyCost: number;
    contractorHourlyRate: number;
    contractorHoursPerYear: number;
    contractorAnnualCost: number;
    costDifference: number;
    cheaperOption: "w2" | "contractor" | "tie";
    breakevenContractorRate: number;
    breakevenMultiplier: number;
    rateGapPerHour: number;
    withinTypicalMultiplier: boolean;
}

export const SS_WAGE_BASE_2026 = 176100;
export const EMPLOYER_SS_RATE = 0.062;
export const EMPLOYER_MEDICARE_RATE = 0.0145;
export const EMPLOYER_FICA_RATE = 0.0765;
export const FUTA_RATE = 0.006;
export const FUTA_WAGE_BASE = 7000;
export const DEFAULT_SUTA_RATE_PCT = 2.7;
export const STANDARD_HOURS_PER_YEAR = 2080;
export const WORKDAYS_PER_YEAR = 260;
export const TYPICAL_BREAKEVEN_MULTIPLIER_LOW = 1.25;
export const TYPICAL_BREAKEVEN_MULTIPLIER_HIGH = 1.4;
export const CONTRACTOR_VS_EMPLOYEE_CSV_FILENAME = "contractor-vs-employee-cost-2026.csv";

const MAX_SALARY = 100_000_000;
const MAX_MONEY = 10_000_000;
const MAX_HOURLY_RATE = 10_000;
const MAX_HOURS = 3660;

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

export function round3(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.round(value * 1000) / 1000;
}

export function escapeCsvField(value: string): string {
    if (/[",\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

export function computeEmployerTaxes(salary: number, sutaRatePct: number = DEFAULT_SUTA_RATE_PCT): EmployerTaxBreakdown {
    const wages = clampNumber(salary, 0, MAX_SALARY, 0);
    const sutaRate = clampNumber(sutaRatePct, 0, 20, DEFAULT_SUTA_RATE_PCT);
    const socialSecurity = round2(Math.min(wages, SS_WAGE_BASE_2026) * EMPLOYER_SS_RATE);
    const medicare = round2(wages * EMPLOYER_MEDICARE_RATE);
    const ficaTotal = round2(socialSecurity + medicare);
    const futa = round2(Math.min(wages, FUTA_WAGE_BASE) * FUTA_RATE);
    const suta = round2(Math.min(wages, FUTA_WAGE_BASE) * (sutaRate / 100));
    return {
        socialSecurity,
        medicare,
        ficaTotal,
        futa,
        suta,
        total: round2(ficaTotal + futa + suta),
    };
}

export function computeContractorVsEmployee(input: ContractorVsEmployeeInput): ContractorVsEmployeeResult {
    const w2Salary = clampNumber(input.w2Salary, 0, MAX_SALARY, 0);
    const healthInsurance = clampNumber(input.healthInsurance ?? 7200, 0, MAX_MONEY, 0);
    const retirementMatchPct = clampNumber(input.retirementMatchPct ?? 4, 0, 25, 0);
    const ptoDays = clampNumber(input.ptoDays ?? 15, 0, 60, 0);
    const equipmentSoftware = clampNumber(input.equipmentSoftware ?? 1200, 0, MAX_MONEY, 0);
    const sutaRatePct = clampNumber(input.sutaRatePct ?? DEFAULT_SUTA_RATE_PCT, 0, 20, DEFAULT_SUTA_RATE_PCT);
    const hoursPerWeek = clampNumber(input.hoursPerWeek ?? 40, 1, 168, 40);
    const weeksPerYear = clampNumber(input.weeksPerYear ?? 52, 1, 52, 52);
    const annualHours = round2(hoursPerWeek * weeksPerYear);

    const taxes = computeEmployerTaxes(w2Salary, sutaRatePct);
    const retirementMatch = round2((w2Salary * retirementMatchPct) / 100);
    const ptoCost = round2((w2Salary / WORKDAYS_PER_YEAR) * ptoDays);
    const ptoHours = round2(ptoDays * 8);

    const indirectTotal = round2(
        taxes.ficaTotal + taxes.futa + taxes.suta + retirementMatch + healthInsurance + ptoCost + equipmentSoftware
    );
    const totalEmployerCost = round2(w2Salary + indirectTotal);
    const burdenRatePct = w2Salary > 0 ? round2((indirectTotal / w2Salary) * 100) : 0;
    const multiplier = w2Salary > 0 ? round3(totalEmployerCost / w2Salary) : 0;

    const baseHourly = annualHours > 0 ? round2(w2Salary / annualHours) : 0;
    const trueHourlyCost = annualHours > 0 ? round2(totalEmployerCost / annualHours) : 0;
    const productiveHours = Math.max(0, annualHours - ptoHours);
    const productiveHourlyCost = productiveHours > 0 ? round2(totalEmployerCost / productiveHours) : 0;

    const contractorHourlyRate = clampNumber(input.contractorHourlyRate ?? 60, 0, MAX_HOURLY_RATE, 0);
    const contractorHoursPerYear = clampNumber(input.contractorHoursPerYear ?? annualHours, 0, MAX_HOURS, 0);
    const contractorAnnualCost = round2(contractorHourlyRate * contractorHoursPerYear);

    const costDifference = round2(contractorAnnualCost - totalEmployerCost);
    const cheaperOption: "w2" | "contractor" | "tie" =
        costDifference > 0.005 ? "w2" : costDifference < -0.005 ? "contractor" : "tie";

    const breakevenContractorRate = contractorHoursPerYear > 0 ? round2(totalEmployerCost / contractorHoursPerYear) : 0;
    const breakevenMultiplier = baseHourly > 0 ? round3(breakevenContractorRate / baseHourly) : 0;
    const rateGapPerHour = round2(contractorHourlyRate - breakevenContractorRate);
    const withinTypicalMultiplier =
        breakevenMultiplier >= TYPICAL_BREAKEVEN_MULTIPLIER_LOW &&
        breakevenMultiplier <= TYPICAL_BREAKEVEN_MULTIPLIER_HIGH;

    return {
        w2Salary,
        annualHours,
        socialSecurity: taxes.socialSecurity,
        medicare: taxes.medicare,
        ficaTotal: taxes.ficaTotal,
        futa: taxes.futa,
        suta: taxes.suta,
        payrollTaxTotal: taxes.total,
        retirementMatch,
        healthInsurance,
        ptoCost,
        ptoHours,
        equipmentSoftware,
        indirectTotal,
        totalEmployerCost,
        burdenRatePct,
        multiplier,
        baseHourly,
        trueHourlyCost,
        productiveHours,
        productiveHourlyCost,
        contractorHourlyRate,
        contractorHoursPerYear,
        contractorAnnualCost,
        costDifference,
        cheaperOption,
        breakevenContractorRate,
        breakevenMultiplier,
        rateGapPerHour,
        withinTypicalMultiplier,
    };
}

export function buildContractorVsEmployeeCsv(result: ContractorVsEmployeeResult): string {
    const rows: [string, string][] = [
        ["W-2 Base Salary (USD)", String(result.w2Salary)],
        ["Employer Social Security 6.2% (USD)", String(result.socialSecurity)],
        ["Employer Medicare 1.45% (USD)", String(result.medicare)],
        ["Employer FICA 7.65% (USD)", String(result.ficaTotal)],
        ["FUTA 0.6% (USD)", String(result.futa)],
        ["SUTA (USD)", String(result.suta)],
        ["Employer Payroll Taxes Total (USD)", String(result.payrollTaxTotal)],
        ["401(k) Match (USD)", String(result.retirementMatch)],
        ["Health Insurance (USD)", String(result.healthInsurance)],
        ["PTO Cost (USD)", String(result.ptoCost)],
        ["Equipment & Software (USD)", String(result.equipmentSoftware)],
        ["Total Indirect Burden (USD)", String(result.indirectTotal)],
        ["Total W-2 Employer Cost (USD)", String(result.totalEmployerCost)],
        ["Employer Burden Rate (%)", String(result.burdenRatePct)],
        ["Employer Burden Multiplier", String(result.multiplier)],
        ["Annual Hours", String(result.annualHours)],
        ["Base Hourly Cost (USD)", String(result.baseHourly)],
        ["True Hourly Cost (USD)", String(result.trueHourlyCost)],
        ["Productive Hours", String(result.productiveHours)],
        ["True Hourly Cost per Productive Hour (USD)", String(result.productiveHourlyCost)],
        ["1099 Contractor Hourly Rate (USD)", String(result.contractorHourlyRate)],
        ["1099 Contractor Hours per Year", String(result.contractorHoursPerYear)],
        ["1099 Annual Cost (USD)", String(result.contractorAnnualCost)],
        ["Cost Difference vs W-2 (USD)", String(result.costDifference)],
        ["Cheaper Option", result.cheaperOption],
        ["Breakeven 1099 Hourly Rate (USD)", String(result.breakevenContractorRate)],
        ["Breakeven 1099 Multiplier", String(result.breakevenMultiplier)],
        ["Contractor Rate Gap per Hour (USD)", String(result.rateGapPerHour)],
        ["Within Typical 1.25x-1.40x Multiplier", result.withinTypicalMultiplier ? "Yes" : "No"],
    ];
    const lines = rows.map(([field, value]) => `${escapeCsvField(field)},${escapeCsvField(value)}`);
    return ["Field,Value", ...lines].join("\r\n");
}

export function buildShareQuery(input: ContractorVsEmployeeInput): string {
    const params = new URLSearchParams();
    params.set("salary", String(clampNumber(input.w2Salary, 0, MAX_SALARY, 0)));
    params.set("health", String(clampNumber(input.healthInsurance ?? 7200, 0, MAX_MONEY, 0)));
    params.set("match", String(clampNumber(input.retirementMatchPct ?? 4, 0, 25, 0)));
    params.set("pto", String(clampNumber(input.ptoDays ?? 15, 0, 60, 0)));
    params.set("equip", String(clampNumber(input.equipmentSoftware ?? 1200, 0, MAX_MONEY, 0)));
    params.set("suta", String(clampNumber(input.sutaRatePct ?? DEFAULT_SUTA_RATE_PCT, 0, 20, DEFAULT_SUTA_RATE_PCT)));
    params.set("rate", String(clampNumber(input.contractorHourlyRate ?? 60, 0, MAX_HOURLY_RATE, 0)));
    params.set("hours", String(clampNumber(input.contractorHoursPerYear ?? 2080, 0, MAX_HOURS, 0)));
    return params.toString();
}
