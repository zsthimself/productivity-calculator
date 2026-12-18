/**
 * @INPUT: src/lib/takeHomePay.ts 与 src/lib/exemptStatus.ts（经 tsc 编译到系统临时目录后动态 import）；支持 --src <目录> / --lib-only / --mutation / --html <目录>
 * @OUTPUT: 退出码 0 = 全部断言通过，非 0 = 至少一条断言失败；--mutation 输出 16 个变异点的 KILLED/SURVIVED 表并核验 0 残留
 * @POS: scripts/ 的离线回归测试，不进入线上 bundle；覆盖 2026 联邦税表 / FICA 封顶 / 51 州模型 / 50 州对比 / 边界夹紧 /
 *        三步 FLSA 判定 / 州门槛 / HCE / 职责核对 / 加班敞口 / CSV 转义 / 构建产物 HTML 断言，并内置变异测试体检；
 *        BL-155 起 numeric input 断言改按 A02/A07 契约检查 inputMode=(decimal|numeric)（type="number" 已被 arch-guard A07 禁止）
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释。
 */

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const valueOf = (name, fallback) => {
    const index = args.indexOf(name);
    return index > -1 && args[index + 1] ? args[index + 1] : fallback;
};
const libOnly = flag("--lib-only");
const srcDir = path.resolve(valueOf("--src", path.join(root, "src", "lib")));
const htmlDir = path.resolve(valueOf("--html", path.join(root, "out")));

/* ---------- Mutation audit mode (runs first; every file restored in finally) ---------- */

const MUTATIONS = [
    { id: "THP-1", file: "takeHomePay.ts", label: "Remove the Social Security wage base cap", from: "Math.min(wages, SS_WAGE_BASE) * SS_RATE", to: "wages * SS_RATE" },
    { id: "THP-2", file: "takeHomePay.ts", label: "Wrong Social Security rate (6.2% -> 6.5%)", from: "export const SS_RATE = 0.062;", to: "export const SS_RATE = 0.065;" },
    { id: "THP-3", file: "takeHomePay.ts", label: "Drop the negative/NaN salary clamp in annual mode", from: "return round2(clampNumber(input.annualSalary ?? 0, 0, MAX_ANNUAL_INCOME, 0));", to: "return round2(input.annualSalary ?? 0);" },
    { id: "THP-4", file: "takeHomePay.ts", label: "Lower the married additional Medicare threshold to $200,000", from: "married: 250000,", to: "married: 200000," },
    { id: "THP-5", file: "takeHomePay.ts", label: "Let pre-tax 401(k) exceed gross pay (deduction cap removed)", from: "const preTax401k = Math.min(raw401k, grossAnnual);", to: "const preTax401k = raw401k;" },
    { id: "THP-6", file: "takeHomePay.ts", label: "Stop payroll HSA from reducing FICA wages", from: "const fica = computeFica(Math.max(0, grossAnnual - preTaxHsa), status);", to: "const fica = computeFica(Math.max(0, grossAnnual), status);" },
    { id: "THP-7", file: "takeHomePay.ts", label: "Charge progressive states the top marginal rate from dollar one", from: "const blended = Math.min(taxable, STATE_BLEND_LIMIT) * state.effectiveRate;", to: "const blended = Math.min(taxable, STATE_BLEND_LIMIT) * state.topRate;" },
    { id: "THP-8", file: "takeHomePay.ts", label: "Make no-income-tax states charge 1% anyway", from: 'if (state.type === "none") return 0;', to: 'if (state.type === "none") return round2(taxable * 0.01);' },
    { id: "EXM-1", file: "exemptStatus.ts", label: "Skip the hourly/fee salary-basis interception", from: 'const salaryBasisPassed = basis === "salary";', to: "const salaryBasisPassed = true;" },
    { id: "EXM-2", file: "exemptStatus.ts", label: "Flip the federal $684/week floor to a strict greater-than", from: "const meetsFederal = weeklySalaryEquivalent >= FEDERAL_SALARY_THRESHOLD_WEEK;", to: "const meetsFederal = weeklySalaryEquivalent > FEDERAL_SALARY_THRESHOLD_WEEK;" },
    { id: "EXM-3", file: "exemptStatus.ts", label: "Skip the duties test entirely", from: "(hceApplies ? dutiesChecked >= 1 : dutiesChecked === requiredDuties.length);", to: "true;" },
    { id: "EXM-4", file: "exemptStatus.ts", label: "Flip the state salary threshold comparison", from: "stateThresholdWeekly === null ? meetsFederal : weeklySalaryEquivalent >= stateThresholdWeekly;", to: "stateThresholdWeekly === null ? meetsFederal : weeklySalaryEquivalent <= stateThresholdWeekly;" },
    { id: "EXM-5", file: "exemptStatus.ts", label: "Disable the HCE fast track", from: 'const hceApplies = basis === "salary" && input.hceAcknowledged === true && annualSalary >= HCE_THRESHOLD_ANNUAL;', to: "const hceApplies = false;" },
    { id: "EXM-6", file: "exemptStatus.ts", label: "Pass the duties test on a single confirmed duty", from: ": dutiesChecked === requiredDuties.length);", to: ": dutiesChecked >= 1);" },
    { id: "EXM-7", file: "exemptStatus.ts", label: "Overstate salaried overtime exposure (0.5x -> 1.5x premium)", from: "round2(regularRate * 0.5 * overtimeHours);", to: "round2(regularRate * 1.5 * overtimeHours);" },
    { id: "EXM-8", file: "exemptStatus.ts", label: "Drop the negative/NaN salary clamp in exempt screening", from: "const salaryInput = clampNumber(input.annualSalary ?? 0, 0, MAX_SALARY, 0);", to: "const salaryInput = input.annualSalary ?? 0;" },
];

const sha256 = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");

function runMutationAudit() {
    const scriptPath = path.resolve(process.argv[1]);
    const snapshots = new Map();
    for (const file of ["takeHomePay.ts", "exemptStatus.ts"]) {
        const filePath = path.join(root, "src", "lib", file);
        snapshots.set(file, { filePath, original: fs.readFileSync(filePath, "utf8") });
    }
    const rows = [];
    let killed = 0;
    for (const mutation of MUTATIONS) {
        const snapshot = snapshots.get(mutation.file);
        const occurrences = snapshot.original.split(mutation.from).length - 1;
        if (occurrences !== 1) {
            rows.push({ id: mutation.id, label: mutation.label, status: "INVALID", detail: `pattern matched ${occurrences} times` });
            continue;
        }
        let status = "SURVIVED";
        let detail = "suite still passed with the bug injected";
        try {
            fs.writeFileSync(snapshot.filePath, snapshot.original.replace(mutation.from, mutation.to), "utf8");
            try {
                execFileSync(process.execPath, [scriptPath, "--lib-only"], { cwd: root, stdio: "pipe" });
            } catch (error) {
                status = "KILLED";
                const stderr = error.stderr ? error.stderr.toString() : "";
                const lines = stderr.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith("- "));
                detail = lines.length > 0 ? lines[0].slice(0, 160) : "non-zero exit";
            }
        } finally {
            fs.writeFileSync(snapshot.filePath, snapshot.original, "utf8");
        }
        if (sha256(fs.readFileSync(snapshot.filePath, "utf8")) !== sha256(snapshot.original)) {
            throw new Error(`restore failed for ${mutation.file} after ${mutation.id}`);
        }
        if (status === "KILLED") killed += 1;
        rows.push({ id: mutation.id, label: mutation.label, status, detail });
    }
    console.log("\n=== Mutation audit (SOP-13 §2) ===");
    for (const row of rows) console.log(`| ${row.id} | ${row.label} | ${row.status} | ${row.detail} |`);
    console.log(`MUTATION AUDIT: KILLED ${killed}/${MUTATIONS.length}`);
    let residueClean = true;
    for (const [file, snapshot] of snapshots.entries()) {
        if (sha256(fs.readFileSync(snapshot.filePath, "utf8")) !== sha256(snapshot.original)) {
            residueClean = false;
            console.error(`RESIDUE DETECTED in ${file}`);
        }
    }
    console.log(`0 residue check: ${residueClean ? "clean (both lib files byte-identical to pre-mutation snapshot)" : "FAILED"}`);
    if (!residueClean) process.exit(1);
    execFileSync(process.execPath, [scriptPath, "--lib-only"], { cwd: root, stdio: "inherit" });
    console.log("post-restore suite: OK");
    if (killed < MUTATIONS.length) {
        console.error(`\nSURVIVED mutations detected: ${MUTATIONS.length - killed}`);
        process.exit(1);
    }
    process.exit(0);
}

if (flag("--mutation")) runMutationAudit();

/* ---------- Compile the pure TS modules into a temp dir and import them ---------- */

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "bl093-bl054-verify-"));
const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");
execFileSync(
    process.execPath,
    [tsc, "--module", "esnext", "--target", "es2022", "--moduleResolution", "bundler", "--strict", "--skipLibCheck", "--outDir", outDir, path.join(srcDir, "takeHomePay.ts"), path.join(srcDir, "exemptStatus.ts")],
    { stdio: "inherit" }
);
fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "module" }));
const thp = await import(pathToFileURL(path.join(outDir, "takeHomePay.js")).href);
const exm = await import(pathToFileURL(path.join(outDir, "exemptStatus.js")).href);

let passed = 0;
const failures = [];

function check(name, actual, expected) {
    if (JSON.stringify(actual) === JSON.stringify(expected)) passed += 1;
    else failures.push(`${name}: expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
}
function checkTrue(name, value) {
    check(name, Boolean(value), true);
}
function checkApprox(name, actual, expected, tolerance = 0.01) {
    if (Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance) passed += 1;
    else failures.push(`${name}: expected ~${expected} (+/-${tolerance}) but got ${actual}`);
}

/* ---------- takeHomePay: state table ---------- */

check("states: 50 states plus DC", thp.STATE_INCOME_TAXES.length, 51);
check("states: codes are unique", new Set(thp.STATE_INCOME_TAXES.map((s) => s.code)).size, 51);
check("states: nine no-wage-tax states", thp.NO_INCOME_TAX_STATES.length, 9);
check("states: no-wage-tax set is exact", [...thp.NO_INCOME_TAX_STATES].sort().join(","), "AK,FL,NH,NV,SD,TN,TX,WA,WY");
check("states: tax year constant", thp.TAX_YEAR, 2026);
check("state: TX type is none", thp.resolveState("TX").type, "none");
check("state: TX rate is zero", thp.resolveState("TX").topRate, 0);
check("state: lowercase lookup works", thp.resolveState("ny").code, "NY");
check("state: CA top marginal rate", thp.resolveState("CA").topRate, 0.133);
check("state: NY top marginal rate", thp.resolveState("NY").topRate, 0.109);
check("state: CO is flat 4.4%", thp.resolveState("CO").type, "flat");
check("state: CO flat rate", thp.resolveState("CO").topRate, 0.044);
check("state: unknown code returns null", thp.resolveState("ZZ"), null);
check("state: non-string returns null", thp.resolveState(42), null);

/* ---------- takeHomePay: federal brackets ---------- */

check("federal: standard deduction single", thp.STANDARD_DEDUCTION.single, 16100);
check("federal: standard deduction married", thp.STANDARD_DEDUCTION.married, 32200);
check("federal: standard deduction hoh", thp.STANDARD_DEDUCTION.hoh, 24150);
check("federal: zero taxable income", thp.federalIncomeTax(0, "single"), 0);
check("federal: negative taxable income", thp.federalIncomeTax(-500, "single"), 0);
check("federal: NaN taxable income", thp.federalIncomeTax(Number.NaN, "single"), 0);
check("federal: 83900 single is 13170", thp.federalIncomeTax(83900, "single"), 13170);
check("federal: 75850 hoh is 9588", thp.federalIncomeTax(75850, "hoh"), 9588);
check("federal: 283900 single is 68134.25", thp.federalIncomeTax(283900, "single"), 68134.25);
checkTrue("federal: married pays less than single at 100000", thp.federalIncomeTax(100000, "married") < thp.federalIncomeTax(100000, "single"));
check("marginal: zero taxable", thp.federalMarginalRate(0, "single"), 0);
check("marginal: 83900 single is 22%", thp.federalMarginalRate(83900, "single"), 0.22);
check("marginal: 1M single is 37%", thp.federalMarginalRate(1000000, "single"), 0.37);
check("marginal: negative taxable", thp.federalMarginalRate(-100, "single"), 0);

/* ---------- takeHomePay: FICA ---------- */

const fica100k = thp.computeFica(100000, "single");
check("fica: 100k social security", fica100k.socialSecurity, 6200);
check("fica: 100k medicare", fica100k.medicare, 1450);
check("fica: 100k no additional medicare", fica100k.additionalMedicare, 0);
check("fica: 100k total", fica100k.total, 7650);
const fica300kSingle = thp.computeFica(300000, "single");
check("fica: 300k social security is capped", fica300kSingle.socialSecurity, 10918.2);
check("fica: 300k medicare", fica300kSingle.medicare, 4350);
check("fica: 300k additional medicare single", fica300kSingle.additionalMedicare, 900);
check("fica: 300k total single", fica300kSingle.total, 16168.2);
const fica300kMarried = thp.computeFica(300000, "married");
check("fica: 300k additional medicare married", fica300kMarried.additionalMedicare, 450);
check("fica: 300k social security married is still capped", fica300kMarried.socialSecurity, 10918.2);
check("fica: cap boundary at 176100", thp.computeFica(176100, "single").socialSecurity, 10918.2);
check("fica: just above cap stays capped", thp.computeFica(176100.01, "single").socialSecurity, 10918.2);
check("fica: just below cap is proportional", thp.computeFica(100000, "single").socialSecurity, 6200);
check("fica: negative wages clamp to zero", thp.computeFica(-500, "single").total, 0);
check("fica: NaN wages clamp to zero", thp.computeFica(Number.NaN, "single").total, 0);
check("fica: zero wages", thp.computeFica(0, "single").total, 0);

/* ---------- takeHomePay: main computation ---------- */

const baseInput = { mode: "annual", annualSalary: 100000, filingStatus: "single", stateCode: "TX", preTax401k: 0, preTaxHsa: 0, payFrequency: "annual" };
const base = thp.computeTakeHome(baseInput);
check("takehome 100k TX: federal tax", base.federalTax, 13170);
check("takehome 100k TX: fica total", base.ficaTotal, 7650);
check("takehome 100k TX: state tax", base.stateTax, 0);
check("takehome 100k TX: total tax", base.totalTax, 20820);
check("takehome 100k TX: net annual", base.netAnnual, 79180);
check("takehome 100k TX: net monthly", base.netMonthly, 6598.33);
check("takehome 100k TX: net biweekly", base.netBiweekly, 3045.38);
check("takehome 100k TX: net weekly", base.netWeekly, 1522.69);
check("takehome 100k TX: effective tax rate", base.effectiveTaxRate, 0.2082);
check("takehome 100k TX: take-home ratio", base.takeHomeRatio, 0.7918);
check("takehome 100k TX: marginal federal rate", base.marginalFederalRate, 0.22);
check("takehome 100k TX: state name", base.stateName, "Texas");
check("takehome 100k TX: paychecks per year (annual)", base.paychecksPerYear, 1);
check("takehome 100k TX: per paycheck net (annual)", base.perPaycheckNet, 79180);

const biweekly = thp.computeTakeHome({ ...baseInput, payFrequency: "biweekly" });
check("frequency: biweekly paychecks", biweekly.paychecksPerYear, 26);
check("frequency: biweekly per paycheck net", biweekly.perPaycheckNet, 3045.38);
const monthly = thp.computeTakeHome({ ...baseInput, payFrequency: "monthly" });
check("frequency: monthly paychecks", monthly.paychecksPerYear, 12);
check("frequency: monthly per paycheck net", monthly.perPaycheckNet, 6598.33);
const weekly = thp.computeTakeHome({ ...baseInput, payFrequency: "weekly" });
check("frequency: weekly paychecks", weekly.paychecksPerYear, 52);
check("frequency: weekly per paycheck net", weekly.perPaycheckNet, 1522.69);

const ca100k = thp.computeTakeHome({ ...baseInput, stateCode: "CA" });
check("takehome 100k CA: state tax", ca100k.stateTax, 4800);
check("takehome 100k CA: net annual", ca100k.netAnnual, 74380);
const ny100k = thp.computeTakeHome({ ...baseInput, stateCode: "NY" });
check("takehome 100k NY: state tax", ny100k.stateTax, 5200);
check("takehome 100k NY: net annual", ny100k.netAnnual, 73980);
const co100k = thp.computeTakeHome({ ...baseInput, stateCode: "CO" });
check("takehome 100k CO: flat state tax", co100k.stateTax, 4400);
checkTrue("takehome: NY net below CA net", ny100k.netAnnual < ca100k.netAnnual);
checkTrue("takehome: CA net below TX net", ca100k.netAnnual < base.netAnnual);

const highEarner = thp.computeTakeHome({ ...baseInput, annualSalary: 300000, stateCode: "CA" });
check("takehome 300k CA: federal tax", highEarner.federalTax, 68134.25);
check("takehome 300k CA: social security capped", highEarner.socialSecurity, 10918.2);
check("takehome 300k CA: additional medicare", highEarner.additionalMedicare, 900);
check("takehome 300k CA: fica total", highEarner.ficaTotal, 16168.2);
check("takehome 300k CA: state tax", highEarner.stateTax, 27150);
check("takehome 300k CA: net annual", highEarner.netAnnual, 188547.55);
check("takehome 300k CA: marginal federal rate", highEarner.marginalFederalRate, 0.35);
check("takehome 300k CA: state marginal rate", highEarner.marginalStateRate, 0.133);

const preTax = thp.computeTakeHome({ ...baseInput, preTax401k: 10000, preTaxHsa: 4000 });
check("pretax: federal taxable income", preTax.federalTaxable, 69900);
check("pretax: federal tax", preTax.federalTax, 10090);
check("pretax: fica wages exclude HSA but include 401k", preTax.ficaWages, 96000);
check("pretax: social security", preTax.socialSecurity, 5952);
check("pretax: medicare", preTax.medicare, 1392);
check("pretax: fica total", preTax.ficaTotal, 7344);
check("pretax: state taxable income", preTax.stateTaxable, 86000);
check("pretax: net annual", preTax.netAnnual, 68566);
check("pretax: pre-tax total", preTax.preTaxTotal, 14000);

const cappedDeduction = thp.computeTakeHome({ ...baseInput, annualSalary: 10000, preTax401k: 50000, preTaxHsa: 5000 });
check("guard: 401k clamped to gross", cappedDeduction.preTax401k, 10000);
check("guard: hsa clamped to remaining gross", cappedDeduction.preTaxHsa, 0);
check("guard: federal taxable never negative", cappedDeduction.federalTaxable, 0);
check("guard: federal tax zero at zero taxable", cappedDeduction.federalTax, 0);
check("guard: fica still withheld on 401k dollars", cappedDeduction.ficaTotal, 765);
check("guard: net pay never negative", cappedDeduction.netAnnual, 0);

const negativeSalary = thp.computeTakeHome({ ...baseInput, annualSalary: -50000 });
check("guard: negative salary clamps to zero", negativeSalary.grossAnnual, 0);
check("guard: negative salary net zero", negativeSalary.netAnnual, 0);
check("guard: negative salary tax zero", negativeSalary.totalTax, 0);
check("guard: negative salary effective rate zero", negativeSalary.effectiveTaxRate, 0);
check("guard: negative salary ratio zero", negativeSalary.takeHomeRatio, 0);
const nanSalary = thp.computeTakeHome({ ...baseInput, annualSalary: Number.NaN, preTax401k: Number.NaN });
check("guard: NaN salary clamps to zero", nanSalary.grossAnnual, 0);
check("guard: NaN salary net zero", nanSalary.netAnnual, 0);
check("guard: NaN deduction clamps to zero", nanSalary.preTaxTotal, 0);

const hourly = thp.computeTakeHome({ ...baseInput, mode: "hourly", hourlyRate: 25, hoursPerWeek: 40, weeksPerYear: 52 });
check("hourly: gross annual", hourly.grossAnnual, 52000);
check("hourly: federal tax", hourly.federalTax, 4060);
check("hourly: fica total", hourly.ficaTotal, 3978);
check("hourly: net annual", hourly.netAnnual, 43962);
check("hourly: default hours per week", thp.computeTakeHome({ ...baseInput, mode: "hourly", hourlyRate: 25 }).grossAnnual, 52000);
check("hourly: zero hours clamp to one", thp.computeTakeHome({ ...baseInput, mode: "hourly", hourlyRate: 25, hoursPerWeek: 0 }).grossAnnual, 1300);
check("hourly: NaN rate clamps to zero", thp.computeTakeHome({ ...baseInput, mode: "hourly", hourlyRate: Number.NaN }).grossAnnual, 0);

const unknownState = thp.computeTakeHome({ ...baseInput, stateCode: "ZZ" });
check("guard: unknown state falls back to US", unknownState.stateCode, "US");
check("guard: unknown state pays no state tax", unknownState.stateTax, 0);
check("guard: lowercase state resolves", thp.computeTakeHome({ ...baseInput, stateCode: "ny" }).stateCode, "NY");

/* ---------- takeHomePay: 50-state comparison, CSV and share query ---------- */

const comparison = thp.buildStateComparison(baseInput);
check("comparison: 51 rows", comparison.length, 51);
const txRow = comparison.find((row) => row.code === "TX");
check("comparison: TX state tax zero", txRow.stateTax, 0);
check("comparison: TX net annual", txRow.netAnnual, 79180);
check("comparison: TX delta zero", txRow.deltaVsSelected, 0);
check("comparison: TX selected flag", txRow.selected, true);
const caRow = comparison.find((row) => row.code === "CA");
check("comparison: CA state tax", caRow.stateTax, 4800);
check("comparison: CA net annual", caRow.netAnnual, 74380);
check("comparison: CA delta vs TX", caRow.deltaVsSelected, -4800);
check("comparison: CA not selected", caRow.selected, false);
check("comparison: zero-tax rows count", comparison.filter((row) => row.stateTax === 0).length, 9);
checkTrue("comparison: every net annual below gross", comparison.every((row) => row.netAnnual <= 100000));
const unknownComparison = thp.buildStateComparison({ ...baseInput, stateCode: "ZZ" });
check("comparison: unknown selected state selects nothing", unknownComparison.filter((row) => row.selected).length, 0);
check("comparison: unknown selected state deltas are relative", unknownComparison.find((row) => row.code === "TX").deltaVsSelected, 0);

/* ---------- takeHomePay: SSR summary filter (BL-155) ---------- */

const summaryRows = thp.selectComparisonRows(comparison, { showAll: false, filter: "" });
check("summary: default 6 representative rows", summaryRows.length, 6);
check("summary: representative codes", summaryRows.map((row) => row.code).sort().join(","), "CA,FL,IL,NY,TX,WA");
check("summary: selected TX stays visible", summaryRows.some((row) => row.selected), true);
const ohioSummary = thp.selectComparisonRows(thp.buildStateComparison({ ...baseInput, stateCode: "OH" }), { showAll: false, filter: "" });
check("summary: selected state outside summary is kept", ohioSummary.length, 7);
check("summary: OH row selected", ohioSummary.find((row) => row.code === "OH").selected, true);
check("summary: showAll returns all 51", thp.selectComparisonRows(comparison, { showAll: true, filter: "" }).length, 51);
check("summary: filter searches all 51", thp.selectComparisonRows(comparison, { showAll: false, filter: "cal" }).map((row) => row.code).join(","), "CA");
check("summary: filter no match returns empty", thp.selectComparisonRows(comparison, { showAll: false, filter: "zzz" }).length, 0);
check("summary: SUMMARY_STATE_CODES length", thp.SUMMARY_STATE_CODES.length, 6);

const stateCsv = thp.buildStateComparisonCsv(comparison).split("\r\n");
check("csv: header", stateCsv[0], "State Code,State,Income Tax Type,Top Marginal Rate,Effective Rate Estimate,State Tax (USD),Net Annual (USD),Net Monthly (USD),Delta vs Selected State (USD)");
check("csv: 51 data rows", stateCsv.length - 1, 51);
check("csv: TX row", stateCsv.find((line) => line.startsWith("TX,")), "TX,Texas,none,0.00%,0.00%,0,79180,6598.33,0");
check("csv: CA row", stateCsv.find((line) => line.startsWith("CA,")), "CA,California,progressive,13.30%,4.80%,4800,74380,6198.33,-4800");
check("csv: filename", thp.TAKE_HOME_CSV_FILENAME, "take-home-pay-50-states-2026.csv");
check("csv: escaping quotes", thp.escapeCsvField('a"b,c'), '"a""b,c"');
check("csv: escaping newline", thp.escapeCsvField("a\nb"), '"a\nb"');
check("csv: plain value untouched", thp.escapeCsvField("TX"), "TX");

const share = thp.buildShareQuery({ mode: "annual", annualSalary: 100000, filingStatus: "married", stateCode: "ny", preTax401k: 5000, preTaxHsa: 2000, payFrequency: "biweekly" });
checkTrue("share: includes mode", share.includes("mode=annual"));
checkTrue("share: includes salary", share.includes("salary=100000"));
checkTrue("share: includes status", share.includes("status=married"));
checkTrue("share: includes state", share.includes("state=NY"));
checkTrue("share: includes 401k", share.includes("k401=5000"));
checkTrue("share: includes hsa", share.includes("hsa=2000"));
checkTrue("share: includes frequency", share.includes("freq=biweekly"));
const hourlyShare = thp.buildShareQuery({ mode: "hourly", hourlyRate: 25, hoursPerWeek: 40, filingStatus: "single", stateCode: "TX" });
checkTrue("share: hourly mode", hourlyShare.includes("mode=hourly"));
checkTrue("share: hourly rate", hourlyShare.includes("rate=25"));
checkTrue("share: hourly hours", hourlyShare.includes("hours=40"));

/* ---------- exemptStatus: constants, thresholds and checklists ---------- */

check("flsa: federal weekly threshold", exm.FEDERAL_SALARY_THRESHOLD_WEEK, 684);
check("flsa: federal annual threshold", exm.FEDERAL_SALARY_THRESHOLD_ANNUAL, 35568);
check("flsa: HCE annual threshold", exm.HCE_THRESHOLD_ANNUAL, 107432);
check("flsa: csv filename", exm.EXEMPT_CSV_FILENAME, "flsa-exempt-check-summary.csv");
check("flsa: six state thresholds", exm.STATE_SALARY_THRESHOLDS.length, 6);
check("flsa: state threshold codes", exm.STATE_SALARY_THRESHOLDS.map((state) => state.code).join(","), "CA,NY,WA,CO,AK,ME");
checkTrue("flsa: every state threshold above the federal floor", exm.STATE_SALARY_THRESHOLDS.every((state) => state.weekly > 684));
check("flsa: CA weekly threshold", exm.resolveStateThreshold("CA").weekly, 1320);
check("flsa: CA annual threshold", exm.resolveStateThreshold("CA").annual, 68640);
check("flsa: WA is the highest threshold", Math.max(...exm.STATE_SALARY_THRESHOLDS.map((state) => state.weekly)), 1499.1);
check("flsa: lowercase state lookup", exm.resolveStateThreshold("ny").code, "NY");
check("flsa: state without override returns null", exm.resolveStateThreshold("TX"), null);
check("flsa: empty state returns null", exm.resolveStateThreshold(""), null);
check("flsa: undefined state returns null", exm.resolveStateThreshold(undefined), null);
check("flsa: six exemption categories", Object.keys(exm.DUTY_CHECKLISTS).length, 6);
check("flsa: executive has three required duties", exm.DUTY_CHECKLISTS.executive.length, 3);
checkTrue("flsa: every other category has at least two duties", ["administrative", "learned-professional", "creative-professional", "computer-employee", "outside-sales"].every((key) => exm.DUTY_CHECKLISTS[key].length >= 2));
check("flsa: duty ids are unique", new Set(Object.values(exm.DUTY_CHECKLISTS).flat().map((item) => item.id)).size, Object.values(exm.DUTY_CHECKLISTS).flat().length);
check("flsa: duties for null category is empty", exm.dutiesForCategory(null).length, 0);

/* ---------- exemptStatus: three-step evaluation ---------- */

const adminDuties = exm.DUTY_CHECKLISTS.administrative.map((item) => item.id);
const computerDuties = exm.DUTY_CHECKLISTS["computer-employee"].map((item) => item.id);

const salaryAdmin = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 60000, stateCode: "", category: "administrative", checkedDuties: adminDuties, hoursWorkedPerWeek: 45 });
check("salary admin: weekly equivalent", salaryAdmin.weeklySalaryEquivalent, 1153.85);
check("salary admin: annual salary", salaryAdmin.annualSalary, 60000);
check("salary admin: verdict", salaryAdmin.verdict, "potentially-exempt");
check("salary admin: verdict label", salaryAdmin.verdictLabel, "Potentially Exempt (Verify Duties)");
check("salary admin: salary basis pass", salaryAdmin.steps.salaryBasis.passed, true);
check("salary admin: salary level pass", salaryAdmin.steps.salaryLevel.passed, true);
check("salary admin: duties pass", salaryAdmin.steps.duties.passed, true);
check("salary admin: meets federal", salaryAdmin.meetsFederal, true);
check("salary admin: meets state (no override)", salaryAdmin.meetsState, true);
check("salary admin: state threshold is null", salaryAdmin.stateThresholdWeekly, null);
check("salary admin: state shortfall is null", salaryAdmin.stateShortfallWeekly, null);
check("salary admin: hce not applied", salaryAdmin.hceApplies, false);
check("salary admin: duties checked count", salaryAdmin.dutiesChecked, 2);
check("salary admin: duties required count", salaryAdmin.dutiesRequired, 2);
check("salary admin: overtime hours", salaryAdmin.overtimeHoursPerWeek, 5);
check("salary admin: regular rate", salaryAdmin.regularRate, 25.64);
check("salary admin: weekly overtime exposure", salaryAdmin.overtimeExposureWeekly, 64.1);
check("salary admin: annual overtime exposure", salaryAdmin.overtimeExposureAnnual, 3333.2);
checkTrue("salary admin: reasons list populated", salaryAdmin.reasons.length >= 3);

const hourlyEmployee = exm.evaluateExemptStatus({ payBasis: "hourly", hourlyRate: 25, hoursPerWeek: 40, stateCode: "", category: "computer-employee", checkedDuties: computerDuties, hoursWorkedPerWeek: 50 });
check("hourly: verdict", hourlyEmployee.verdict, "non-exempt");
check("hourly: verdict label", hourlyEmployee.verdictLabel, "Likely Non-Exempt (Overtime Eligible)");
check("hourly: salary basis fails", hourlyEmployee.steps.salaryBasis.passed, false);
check("hourly: duties cannot rescue the exemption", hourlyEmployee.steps.duties.passed, false);
check("hourly: weekly equivalent", hourlyEmployee.weeklySalaryEquivalent, 1000);
check("hourly: annual equivalent", hourlyEmployee.annualSalary, 52000);
check("hourly: overtime hours", hourlyEmployee.overtimeHoursPerWeek, 10);
check("hourly: weekly exposure at 1.5x", hourlyEmployee.overtimeExposureWeekly, 375);
check("hourly: annual exposure at 1.5x", hourlyEmployee.overtimeExposureAnnual, 19500);

const feeBasis = exm.evaluateExemptStatus({ payBasis: "fee", annualSalary: 80000, category: "administrative", checkedDuties: adminDuties });
check("fee basis: verdict", feeBasis.verdict, "non-exempt");
check("fee basis: salary basis fails", feeBasis.steps.salaryBasis.passed, false);

const boundaryPass = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 35568, category: "administrative", checkedDuties: adminDuties });
check("boundary: exactly 684 per week", boundaryPass.weeklySalaryEquivalent, 684);
check("boundary: meets federal at exactly 684", boundaryPass.meetsFederal, true);
check("boundary: verdict at exactly 684", boundaryPass.verdict, "potentially-exempt");
const boundaryFail = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 35567, category: "administrative", checkedDuties: adminDuties });
check("boundary: one dollar below the floor", boundaryFail.weeklySalaryEquivalent, 683.98);
check("boundary: fails federal one dollar below", boundaryFail.meetsFederal, false);
check("boundary: shortfall in dollars per week", boundaryFail.federalShortfallWeekly, 0.02);
check("boundary: verdict one dollar below", boundaryFail.verdict, "non-exempt");

const highPayNoDuties = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 200000, category: "executive", checkedDuties: [] });
check("high pay no duties: verdict", highPayNoDuties.verdict, "non-exempt");
check("high pay no duties: salary level passes", highPayNoDuties.steps.salaryLevel.passed, true);
check("high pay no duties: duties fail", highPayNoDuties.steps.duties.passed, false);
check("high pay no duties: duties checked zero", highPayNoDuties.dutiesChecked, 0);
checkTrue("high pay no duties: reason mentions the duties fail", highPayNoDuties.reasons.some((reason) => reason.startsWith("Duties test: FAIL")));
const partialDuties = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 200000, category: "executive", checkedDuties: ["exec-primary"] });
check("partial duties: verdict", partialDuties.verdict, "non-exempt");
check("partial duties: duties fail", partialDuties.steps.duties.passed, false);
check("partial duties: one of three confirmed", partialDuties.dutiesChecked, 1);
check("partial duties: required count", partialDuties.dutiesRequired, 3);

const hcePass = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 110000, category: "executive", checkedDuties: ["exec-primary"], hceAcknowledged: true });
check("hce: applies", hcePass.hceApplies, true);
check("hce: one duty is enough", hcePass.steps.duties.passed, true);
check("hce: verdict", hcePass.verdict, "potentially-exempt");
const hceNotAcknowledged = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 110000, category: "executive", checkedDuties: ["exec-primary"], hceAcknowledged: false });
check("hce: not acknowledged means no fast track", hceNotAcknowledged.hceApplies, false);
check("hce: partial duties fail without the fast track", hceNotAcknowledged.verdict, "non-exempt");
const hceNoDuties = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 110000, category: "executive", checkedDuties: [], hceAcknowledged: true });
check("hce: still needs one exempt duty", hceNoDuties.steps.duties.passed, false);
check("hce: zero duties verdict", hceNoDuties.verdict, "non-exempt");
const hceBelowThreshold = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 100000, category: "executive", checkedDuties: ["exec-primary"], hceAcknowledged: true });
check("hce: below the annual threshold does not apply", hceBelowThreshold.hceApplies, false);
check("hce: below threshold verdict", hceBelowThreshold.verdict, "non-exempt");

const caBelow = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 60000, stateCode: "CA", category: "administrative", checkedDuties: adminDuties });
check("state CA: weekly equivalent", caBelow.weeklySalaryEquivalent, 1153.85);
check("state CA: meets federal", caBelow.meetsFederal, true);
check("state CA: misses state threshold", caBelow.meetsState, false);
check("state CA: state threshold weekly", caBelow.stateThresholdWeekly, 1320);
check("state CA: state threshold annual", caBelow.stateThresholdAnnual, 68640);
check("state CA: state shortfall weekly", caBelow.stateShortfallWeekly, 166.15);
check("state CA: verdict is borderline", caBelow.verdict, "borderline");
check("state CA: borderline label", caBelow.verdictLabel, "Borderline — Review Required");
check("state CA: salary level step fails on the state leg", caBelow.steps.salaryLevel.passed, false);
check("state CA: state name", caBelow.stateName, "California");
const caAbove = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 70000, stateCode: "CA", category: "administrative", checkedDuties: adminDuties });
check("state CA above: meets state", caAbove.meetsState, true);
check("state CA above: no state shortfall", caAbove.stateShortfallWeekly, 0);
check("state CA above: verdict", caAbove.verdict, "potentially-exempt");
const waBelow = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 70000, stateCode: "WA", category: "administrative", checkedDuties: adminDuties });
check("state WA: weekly equivalent", waBelow.weeklySalaryEquivalent, 1346.15);
check("state WA: shortfall", waBelow.stateShortfallWeekly, 152.95);
check("state WA: verdict", waBelow.verdict, "borderline");
const nyBelow = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 65000, stateCode: "NY", category: "administrative", checkedDuties: adminDuties });
check("state NY below: shortfall", nyBelow.stateShortfallWeekly, 32.5);
check("state NY below: verdict", nyBelow.verdict, "borderline");
const nyAbove = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 67000, stateCode: "NY", category: "administrative", checkedDuties: adminDuties });
check("state NY above: weekly equivalent", nyAbove.weeklySalaryEquivalent, 1288.46);
check("state NY above: verdict", nyAbove.verdict, "potentially-exempt");
const txState = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 60000, stateCode: "TX", category: "administrative", checkedDuties: adminDuties });
check("state TX: no state override", txState.stateThresholdWeekly, null);
check("state TX: meets state via federal", txState.meetsState, true);
check("state TX: verdict", txState.verdict, "potentially-exempt");

const negativeExempt = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: -50000, category: "administrative", checkedDuties: adminDuties });
check("guard: negative salary clamps to zero", negativeExempt.annualSalary, 0);
check("guard: negative salary weekly zero", negativeExempt.weeklySalaryEquivalent, 0);
check("guard: negative salary shortfall is the full floor", negativeExempt.federalShortfallWeekly, 684);
check("guard: negative salary verdict", negativeExempt.verdict, "non-exempt");
check("guard: negative salary exposure zero", negativeExempt.overtimeExposureWeekly, 0);
const nanExempt = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: Number.NaN, category: "administrative", checkedDuties: adminDuties });
check("guard: NaN salary clamps to zero", nanExempt.annualSalary, 0);
check("guard: NaN salary weekly zero", nanExempt.weeklySalaryEquivalent, 0);
const nanHourly = exm.evaluateExemptStatus({ payBasis: "hourly", hourlyRate: Number.NaN, hoursPerWeek: Number.NaN, category: "computer-employee", checkedDuties: computerDuties });
check("guard: NaN hourly clamps to zero", nanHourly.annualSalary, 0);
check("guard: NaN hourly verdict", nanHourly.verdict, "non-exempt");
const invalidCategory = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 90000, category: "bogus-category", checkedDuties: adminDuties });
check("guard: unknown category normalizes to null", invalidCategory.category, null);
check("guard: unknown category fails duties", invalidCategory.steps.duties.passed, false);
check("guard: unknown category verdict", invalidCategory.verdict, "non-exempt");
const clampHours = exm.evaluateExemptStatus({ payBasis: "hourly", hourlyRate: 20, hoursPerWeek: 40, category: "computer-employee", checkedDuties: computerDuties, hoursWorkedPerWeek: 200 });
check("guard: hours clamp to 168", clampHours.overtimeHoursPerWeek, 128);
check("guard: hours clamp exposure", clampHours.overtimeExposureWeekly, 3840);
const negativeHours = exm.evaluateExemptStatus({ payBasis: "salary", annualSalary: 60000, category: "administrative", checkedDuties: adminDuties, hoursWorkedPerWeek: -5 });
check("guard: negative hours clamp to one hour", negativeHours.overtimeHoursPerWeek, 0);
check("guard: negative hours no exposure", negativeHours.overtimeExposureWeekly, 0);

/* ---------- exemptStatus: CSV and share query ---------- */

const summaryCsv = exm.buildExemptSummaryCsv(salaryAdmin).split("\r\n");
check("exempt csv: header", summaryCsv[0], "Field,Value");
check("exempt csv: verdict row", summaryCsv.find((line) => line.startsWith("Verdict,")), "Verdict,Potentially Exempt (Verify Duties)");
check("exempt csv: salary basis row", summaryCsv.find((line) => line.startsWith("Salary Basis Test,")), "Salary Basis Test,PASS");
check("exempt csv: duties row", summaryCsv.find((line) => line.startsWith("Duties Test,")), "Duties Test,PASS");
check("exempt csv: duties count row", summaryCsv.find((line) => line.startsWith("Duties Confirmed,")), "Duties Confirmed,2 of 2");
check("exempt csv: exposure row", summaryCsv.find((line) => line.startsWith("Estimated Overtime Exposure Annual (USD),")), "Estimated Overtime Exposure Annual (USD),3333.2");
check("exempt csv: state fallback row", summaryCsv.find((line) => line.startsWith("State,")), "State,Federal baseline only");
const caCsv = exm.buildExemptSummaryCsv(caBelow).split("\r\n");
check("exempt csv: state shortfall row", caCsv.find((line) => line.startsWith("State Shortfall Weekly (USD),")), "State Shortfall Weekly (USD),166.15");
check("exempt csv: escaping quotes", exm.escapeCsvField('a"b,c'), '"a""b,c"');
check("exempt csv: plain value untouched", exm.escapeCsvField("salary"), "salary");

const exemptShare = exm.buildShareQuery({ payBasis: "salary", annualSalary: 60000, stateCode: "ca", category: "administrative", checkedDuties: adminDuties, hceAcknowledged: true, hoursWorkedPerWeek: 45 });
checkTrue("exempt share: basis", exemptShare.includes("basis=salary"));
checkTrue("exempt share: salary", exemptShare.includes("salary=60000"));
checkTrue("exempt share: state", exemptShare.includes("state=CA"));
checkTrue("exempt share: category", exemptShare.includes("category=administrative"));
checkTrue("exempt share: duties", decodeURIComponent(exemptShare).includes("duties=admin-office,admin-discretion"));
checkTrue("exempt share: hce flag", exemptShare.includes("hce=1"));
checkTrue("exempt share: hours worked", exemptShare.includes("worked=45"));

/* ---------- Build artifact (SSR HTML) assertions ---------- */

const readText = (filePath) => fs.readFileSync(filePath, "utf8");
const countOccurrences = (haystack, needle) => haystack.split(needle).length - 1;

function extractTitle(html) {
    const match = html.match(/<title>([^<]*)<\/title>/);
    if (!match) return "";
    return match[1].replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').trim();
}

function walkFiles(dir, extension, sink) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkFiles(full, extension, sink);
        else if (entry.name.endsWith(extension)) sink.push(full);
    }
}

function checkBuildArtifacts() {
    if (!fs.existsSync(htmlDir)) {
        failures.push(`build artifacts: ${htmlDir} does not exist — run npm run build before verifying HTML`);
        return;
    }
    const pages = [
        {
            slug: "take-home-pay",
            expectedTitle: "Take Home Pay Calculator: 50-State Net Salary (2026)",
            forbiddenTitleWords: ["overtime", "holiday"],
            requiredLinks: ["/calculator/employee", "/calculator/cost-of-an-employee", "/calculator/exempt-vs-non-exempt"],
            requiredPhrases: ["2026 tax year baseline", "Informational estimate only, not tax advice", "50 States + DC take home comparison"],
            requiredInputTypes: ["number", "search"],
            faqCount: 8,
        },
        {
            slug: "exempt-vs-non-exempt",
            expectedTitle: "Exempt vs Non-Exempt Calculator: FLSA Salary & Duties Test",
            forbiddenTitleWords: ["overtime"],
            requiredLinks: ["/calculator/take-home-pay", "/calculator/overtime-pay", "/calculator/paid-sick-leave"],
            requiredPhrases: ["Informational screening aid only, not legal advice", "2026–2027 FLSA", "State salary threshold quick reference"],
            requiredInputTypes: ["number", "checkbox"],
            faqCount: 8,
        },
    ];
    for (const page of pages) {
        const filePath = path.join(htmlDir, "calculator", `${page.slug}.html`);
        if (!fs.existsSync(filePath)) {
            failures.push(`html: missing ${filePath}`);
            continue;
        }
        const html = readText(filePath);
        const title = extractTitle(html);
        check(`html ${page.slug}: title`, title, page.expectedTitle);
        checkTrue(`html ${page.slug}: title <= 60 chars (${title.length})`, title.length <= 60);
        for (const word of page.forbiddenTitleWords) {
            checkTrue(`html ${page.slug}: title must not contain "${word}"`, !title.toLowerCase().includes(word));
        }
        check(`html ${page.slug}: exactly one h1`, countOccurrences(html, "<h1"), 1);
        checkTrue(`html ${page.slug}: canonical tag present`, html.includes(`rel="canonical" href="https://productivitycalculator.work/calculator/${page.slug}"`));
        for (const inputType of page.requiredInputTypes) {
            const rendered = inputType === "number"
                ? html.includes('type="number"') || /inputmode="(?:decimal|numeric)"/i.test(html)
                : html.includes(`type="${inputType}"`);
            checkTrue(`html ${page.slug}: interactive ${inputType} input rendered`, rendered);
        }
        checkTrue(`html ${page.slug}: interactive select rendered`, html.includes("<select"));
        checkTrue(`html ${page.slug}: FAQPage JSON-LD present`, html.includes('"@type":"FAQPage"'));
        check(`html ${page.slug}: FAQPage question count`, countOccurrences(html, '"@type":"Question"'), page.faqCount);
        check(`html ${page.slug}: visible FAQ details count`, countOccurrences(html, "<details"), page.faqCount);
        for (const link of page.requiredLinks) {
            checkTrue(`html ${page.slug}: internal link ${link}`, html.includes(`href="${link}"`));
        }
        for (const phrase of page.requiredPhrases) {
            checkTrue(`html ${page.slug}: disclaimer/UI phrase "${phrase}"`, html.includes(phrase));
        }
        checkTrue(`html ${page.slug}: no rel=sponsored`, !html.includes('rel="sponsored"'));
    }

    const esPath = path.join(htmlDir, "es.html");
    if (fs.existsSync(esPath)) checkTrue("html es: noindex preserved", readText(esPath).includes("noindex"));
    else failures.push(`html: ${esPath} is missing`);

    const htmlFiles = [];
    walkFiles(htmlDir, ".html", htmlFiles);
    let sponsored = 0;
    for (const file of htmlFiles) sponsored += countOccurrences(readText(file), 'rel="sponsored"');
    check("html: rel=sponsored count across out/", sponsored, 0);
    checkTrue(`html: scanned at least 50 exported pages (${htmlFiles.length})`, htmlFiles.length >= 50);

    const chunksDir = path.join(htmlDir, "_next", "static", "chunks");
    if (fs.existsSync(chunksDir)) {
        const chunkFiles = [];
        walkFiles(chunksDir, ".js", chunkFiles);
        let largest = 0;
        let largestName = "";
        for (const file of chunkFiles) {
            const size = fs.statSync(file).size;
            if (size > largest) {
                largest = size;
                largestName = path.basename(file);
            }
        }
        checkTrue(`html: largest JS chunk <= 225 KB (${largestName} = ${(largest / 1024).toFixed(1)} KB)`, largest <= 225 * 1024);
    } else {
        failures.push(`html: ${chunksDir} is missing`);
    }

    const sitemap = readText(path.join(root, "public", "sitemap.xml"));
    checkTrue("sitemap: take-home-pay url", sitemap.includes("https://productivitycalculator.work/calculator/take-home-pay"));
    checkTrue("sitemap: exempt-vs-non-exempt url", sitemap.includes("https://productivitycalculator.work/calculator/exempt-vs-non-exempt"));
    const llms = readText(path.join(root, "public", "llms.txt"));
    checkTrue("llms: take-home-pay entry", llms.includes("https://productivitycalculator.work/calculator/take-home-pay"));
    checkTrue("llms: exempt-vs-non-exempt entry", llms.includes("https://productivitycalculator.work/calculator/exempt-vs-non-exempt"));
}

if (!libOnly) checkBuildArtifacts();

/* ---------- Report ---------- */

fs.rmSync(outDir, { recursive: true, force: true });

if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} assertion(s) (${passed} passed):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
}

console.log(`OK: ${passed} assertions passed${libOnly ? " (lib only)" : " (lib + build artifacts)"}`);
