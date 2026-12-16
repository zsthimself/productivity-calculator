/**
 * @INPUT: src/lib/{employeeUtilization,workEfficiency,lawnMowingCost,handymanPricing,calculatorMeta,calculatorMetaExtra}.ts（经 tsc 编译到系统临时目录后 require）；
 *         out/ 静态 HTML、public/sitemap.xml、public/llms.txt、src/data/industries.json 与注册表源码；支持 --src / --root / --html / --lib-only / --no-html / --mutation
 * @OUTPUT: 退出码 0 = 全部断言通过，非 0 = 至少一条断言失败；--mutation 在系统临时目录副本注入 6 个假 Bug，输出 KILLED/SURVIVED 表并核验原件 SHA-256 0 变化与 0 残留
 * @POS: scripts/ 的离线回归测试，不进入线上 bundle；覆盖第 59–62 套件纯计算（团队利用率 / 标准 vs 实际工时 / 割草面积与难度系数 / 维修工一口价与最低起步费）、
 *        4 新页 TITLE / H1 / canonical / 3 项 JSON-LD / 可见 details = Schema Question 计数 / work-efficiency 无 percentage / 0 sponsored / /es noindex、最大 JS chunk 红线与变异测试体检
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释。
 */

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const valueOf = (name, fallback) => {
    const index = args.indexOf(name);
    return index > -1 && args[index + 1] ? args[index + 1] : fallback;
};

const root = path.resolve(valueOf("--root", process.cwd()));
const srcDir = path.resolve(valueOf("--src", path.join(root, "src", "lib")));
const htmlDir = path.resolve(valueOf("--html", path.join(root, "out")));
const libOnly = flag("--lib-only");
const noHtml = flag("--no-html");

const NEW_SLUGS = ["employee-utilization", "work-efficiency", "lawn-mowing-cost", "handyman-pricing"];
const LIB_FILES = ["employeeUtilization.ts", "workEfficiency.ts", "lawnMowingCost.ts", "handymanPricing.ts", "calculatorMetaExtra.ts", "calculatorMeta.ts"];

/* ==================== Mutation audit (SOP-13 §2, temp-copy only) ==================== */

const MUTATIONS = [
    {
        id: "M1",
        label: "employee-utilization: numerator uses internal hours instead of billable hours",
        edits: [{ file: "src/lib/employeeUtilization.ts", from: "availableHoursPerPerson > 0 ? round2((billableHoursPerPerson / availableHoursPerPerson) * 100) : 0;", to: "availableHoursPerPerson > 0 ? round2((internalHoursPerPerson / availableHoursPerPerson) * 100) : 0;" }],
    },
    {
        id: "M2",
        label: "work-efficiency: gross efficiency swaps standard and actual hours",
        edits: [{ file: "src/lib/workEfficiency.ts", from: "const grossEfficiencyPct = actualHours > 0 ? round2((standardHours / actualHours) * 100) : 0;", to: "const grossEfficiencyPct = actualHours > 0 ? round2((actualHours / standardHours) * 100) : 0;" }],
    },
    {
        id: "M3",
        label: "lawn-mowing: acre conversion constant 43560 changed to 4356",
        edits: [{ file: "src/lib/lawnMowingCost.ts", from: "export const SQFT_PER_ACRE = 43560;", to: "export const SQFT_PER_ACRE = 4356;" }],
    },
    {
        id: "M4",
        label: "handyman-pricing: minimum service call fee floor Math.max disabled",
        edits: [{ file: "src/lib/handymanPricing.ts", from: "const flatRateQuote = round2(Math.max(minimumServiceCallFee, rawQuote));", to: "const flatRateQuote = round2(rawQuote);" }],
    },
    {
        id: "M5",
        label: "work-efficiency Title accidentally contains the forbidden word percentage",
        edits: [{ file: "src/lib/calculatorMetaExtra.ts", from: 'metaTitle: "Work Efficiency Calculator – Standard vs Actual Hours",', to: 'metaTitle: "Work Efficiency Percentage Calculator – Standard vs Actual Hours",' }],
    },
    {
        id: "M6",
        label: "sitemap + registry entry for work-efficiency missing",
        edits: [
            { file: "public/sitemap.xml", from: "  <url><loc>https://productivitycalculator.work/calculator/work-efficiency</loc><lastmod>2026-12-16</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>\r\n", to: "" },
            { file: "src/lib/calculatorMeta.ts", from: '    "work-efficiency": WORK_EFFICIENCY_META,\r\n', to: "" },
        ],
    },
];

const sha256 = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const REPO_WATCH_FILES = [
    "src/lib/employeeUtilization.ts",
    "src/lib/workEfficiency.ts",
    "src/lib/lawnMowingCost.ts",
    "src/lib/handymanPricing.ts",
    "src/lib/calculatorMeta.ts",
    "src/lib/calculatorMetaExtra.ts",
    "src/data/industries.json",
    "src/components/IndustrySuiteCalculatorClient.tsx",
    "public/sitemap.xml",
    "public/llms.txt",
];
const MUTATION_COPY_FILES = [
    "src/data/industries.json",
    "src/components/IndustrySuiteCalculatorClient.tsx",
    "src/components/WorkEfficiencyCalculator.tsx",
    "src/components/WorkEfficiencySeoContent.tsx",
    "public/sitemap.xml",
    "public/llms.txt",
];

function copyDir(source, destination) {
    fs.mkdirSync(destination, { recursive: true });
    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
        const from = path.join(source, entry.name);
        const to = path.join(destination, entry.name);
        if (entry.isDirectory()) copyDir(from, to);
        else fs.copyFileSync(from, to);
    }
}

function runMutationAudit() {
    const scriptPath = path.resolve(process.argv[1]);
    const snapshots = new Map(REPO_WATCH_FILES.map((rel) => [rel, sha256(fs.readFileSync(path.join(root, rel), "utf8"))]));
    const rows = [];
    let killed = 0;
    for (const mutation of MUTATIONS) {
        const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), `waveF-${mutation.id}-`));
        let status = "SURVIVED";
        let detail = "suite still passed with the bug injected";
        try {
            copyDir(path.join(root, "src", "lib"), path.join(tempRoot, "src", "lib"));
            for (const rel of MUTATION_COPY_FILES) {
                fs.mkdirSync(path.dirname(path.join(tempRoot, rel)), { recursive: true });
                fs.copyFileSync(path.join(root, rel), path.join(tempRoot, rel));
            }
            let applied = true;
            for (const edit of mutation.edits) {
                const targetPath = path.join(tempRoot, edit.file);
                const original = fs.readFileSync(targetPath, "utf8");
                const occurrences = original.split(edit.from).length - 1;
                if (occurrences !== 1) {
                    applied = false;
                    status = "INVALID";
                    detail = `pattern matched ${occurrences} times in ${edit.file}`;
                    break;
                }
                fs.writeFileSync(targetPath, original.replace(edit.from, edit.to), "utf8");
            }
            if (applied) {
                try {
                    execFileSync(process.execPath, [scriptPath, "--root", tempRoot, "--src", path.join(tempRoot, "src", "lib"), "--no-html"], { cwd: root, stdio: "pipe" });
                } catch (error) {
                    status = "KILLED";
                    const stderr = error.stderr ? error.stderr.toString() : "";
                    const lines = stderr.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith("- "));
                    detail = lines.length > 0 ? lines[0].slice(0, 160) : "non-zero exit";
                }
            }
        } finally {
            fs.rmSync(tempRoot, { recursive: true, force: true });
        }
        if (status === "KILLED") killed += 1;
        rows.push({ id: mutation.id, label: mutation.label, status, detail });
    }
    console.log("\n=== Mutation audit (SOP-13 §2, temp-copy only) ===");
    for (const row of rows) console.log(`| ${row.id} | ${row.label} | ${row.status} | ${row.detail} |`);
    console.log(`MUTATION AUDIT: KILLED ${killed}/${MUTATIONS.length}`);
    let residueClean = true;
    for (const [relativePath, originalHash] of snapshots.entries()) {
        if (sha256(fs.readFileSync(path.join(root, relativePath), "utf8")) !== originalHash) {
            residueClean = false;
            console.error(`RESIDUE DETECTED in ${relativePath}`);
        }
    }
    console.log(`0 residue check: ${residueClean ? "clean (all originals byte-identical to pre-audit SHA-256)" : "FAILED"}`);
    if (!residueClean) process.exit(1);
    if (killed < MUTATIONS.length) {
        console.error(`\nSURVIVED or INVALID mutations: ${MUTATIONS.length - killed}`);
        process.exit(1);
    }
    execFileSync(process.execPath, fs.existsSync(htmlDir) ? [scriptPath] : [scriptPath, "--lib-only"], { cwd: root, stdio: "inherit" });
    console.log("post-restore suite: OK");
    process.exit(0);
}

if (flag("--mutation")) runMutationAudit();

/* ==================== Compile pure TS modules into a temp dir ==================== */

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "waveF-suites59-62-verify-"));
const tscCandidates = [path.join(process.cwd(), "node_modules", "typescript", "bin", "tsc"), path.join(root, "node_modules", "typescript", "bin", "tsc")];
const tsc = tscCandidates.find((candidate) => fs.existsSync(candidate)) ?? tscCandidates[0];
execFileSync(process.execPath, [tsc, "--module", "commonjs", "--target", "es2022", "--moduleResolution", "node", "--strict", "--skipLibCheck", "--outDir", outDir, ...LIB_FILES.map((file) => path.join(srcDir, file))], { stdio: "inherit" });
fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "commonjs" }));
const require = createRequire(import.meta.url);
const eu = require(path.join(outDir, "employeeUtilization.js"));
const we = require(path.join(outDir, "workEfficiency.js"));
const lm = require(path.join(outDir, "lawnMowingCost.js"));
const hp = require(path.join(outDir, "handymanPricing.js"));
const metaExtra = require(path.join(outDir, "calculatorMetaExtra.js"));
const calculatorMeta = require(path.join(outDir, "calculatorMeta.js"));

let passed = 0;
const failures = [];
function check(name, actual, expected) {
    if (JSON.stringify(actual) === JSON.stringify(expected)) passed += 1;
    else failures.push(`${name}: expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
}
function checkTrue(name, value) {
    check(name, Boolean(value), true);
}
function checkFields(label, actual, expected) {
    for (const [key, value] of Object.entries(expected)) check(`${label}.${key}`, actual[key], value);
}
function truthy(pairs) {
    for (const [name, value] of pairs) checkTrue(name, value);
}
function checkCases(label, compute, cases) {
    for (const [name, input, expected] of cases) checkFields(`${label} ${name}`, compute(input), expected);
}
function checkFinite(label, pairs) {
    for (const [name, value] of pairs) checkTrue(`${label} ${name} finite`, typeof value === "number" && Number.isFinite(value));
}

/* ==================== employeeUtilization ==================== */

check("eu: csv filename", eu.EMPLOYEE_UTILIZATION_CSV_FILENAME, "employee-utilization-capacity.csv");
check("eu: target band", eu.TARGET_UTILIZATION_BAND.lowPct + "-" + eu.TARGET_UTILIZATION_BAND.highPct, "75-85");
check("eu: default target", eu.DEFAULT_TARGET_UTILIZATION_PCT, 80);
check("eu: weeks per year", eu.WEEKS_PER_YEAR, 52);
check("eu: benchmark industries", eu.INDUSTRY_UTILIZATION_BENCHMARKS.map((row) => `${row.industry}:${row.lowPct}-${row.midPct}-${row.highPct}`).join(" | "), "Consulting:70-80-85 | Marketing Agency:55-65-70 | SaaS / Technology:70-78-85 | Engineering:65-75-80 | Law Firm:75-82-85");

const euBaseInput = { teamSize: 10, weeklyHoursPerPerson: 40, ptoHolidayWeeks: 5, billableHoursPerWeek: 25, internalHoursPerWeek: 10, targetUtilizationPct: 80, avgBillableRate: 150 };
const euZeroInput = { teamSize: 0, weeklyHoursPerPerson: 40, ptoHolidayWeeks: 5, billableHoursPerWeek: 25, internalHoursPerWeek: 10, targetUtilizationPct: 0, avgBillableRate: 150 };
checkCases("eu", eu.computeEmployeeUtilization, [
    ["base", euBaseInput, { weeksWorkedPerYear: 47, availableHoursPerPerson: 1880, billableHoursPerPerson: 1175, internalHoursPerPerson: 470, billableUtilizationPct: 62.5, totalProductiveUtilizationPct: 87.5, teamAvailableHours: 18800, teamBillableHours: 11750, teamInternalHours: 4700, teamTargetBillableHours: 15040, targetGapHours: 3290, targetGapAnnualUsd: 493500, targetGapMonthlyUsd: 41125, unusedCapacityHours: 7050, unusedCapacityAnnualUsd: 1057500, unusedCapacityMonthlyUsd: 88125, idleCapacityHours: 2350, idleCapacityAnnualUsd: 352500, idleCapacityMonthlyUsd: 29375, teamBillableRevenueAnnual: 1762500, teamBillableRevenueMonthly: 146875, onTarget: false, status: "below", statusLabel: "Below Target" }],
    ["target 100", { teamSize: 1, weeklyHoursPerPerson: 40, ptoHolidayWeeks: 0, billableHoursPerWeek: 40, internalHoursPerWeek: 10, targetUtilizationPct: 100, avgBillableRate: 100 }, { weeksWorkedPerYear: 52, availableHoursPerPerson: 2080, billableUtilizationPct: 100, totalProductiveUtilizationPct: 100, teamTargetBillableHours: 2080, targetGapHours: 0, targetGapAnnualUsd: 0, unusedCapacityHours: 0, idleCapacityHours: 0, onTarget: true, status: "on", statusLabel: "On Target" }],
    ["target 0", { teamSize: 2, weeklyHoursPerPerson: 40, ptoHolidayWeeks: 0, billableHoursPerWeek: 20, internalHoursPerWeek: 0, targetUtilizationPct: 0, avgBillableRate: 100 }, { teamTargetBillableHours: 0, targetGapHours: 0, targetGapAnnualUsd: 0, billableUtilizationPct: 50, totalProductiveUtilizationPct: 50, onTarget: true, status: "above" }],
    ["zero team", euZeroInput, { teamAvailableHours: 0, teamBillableHours: 0, teamTargetBillableHours: 0, targetGapHours: 0, unusedCapacityHours: 0, unusedCapacityAnnualUsd: 0, teamBillableRevenueAnnual: 0 }],
    ["clamp billable + internal", { teamSize: 2, weeklyHoursPerPerson: 40, ptoHolidayWeeks: 5, billableHoursPerWeek: 60, internalHoursPerWeek: 40, targetUtilizationPct: 100, avgBillableRate: 100 }, { billableHoursPerWeek: 40, billableUtilizationPct: 100, totalProductiveUtilizationPct: 100, targetGapHours: 0 }],
    ["negative", { teamSize: -5, weeklyHoursPerPerson: -40, ptoHolidayWeeks: -2, billableHoursPerWeek: -3, internalHoursPerWeek: -1, targetUtilizationPct: -10, avgBillableRate: -100 }, { teamSize: 0, weeklyHoursPerPerson: 0, ptoHolidayWeeks: 0, billableUtilizationPct: 0, totalProductiveUtilizationPct: 0, targetUtilizationPct: 0, avgBillableRate: 0, teamAvailableHours: 0 }],
    ["NaN", { teamSize: Number.NaN, weeklyHoursPerPerson: Number.NaN, ptoHolidayWeeks: Number.NaN, billableHoursPerWeek: Number.NaN, internalHoursPerWeek: Number.NaN, targetUtilizationPct: Number.NaN, avgBillableRate: Number.NaN }, { teamSize: 0, targetUtilizationPct: 80, weeksWorkedPerYear: 52, billableUtilizationPct: 0, totalProductiveUtilizationPct: 0, targetGapHours: 0, unusedCapacityHours: 0 }],
    ["Infinity", { teamSize: Number.POSITIVE_INFINITY, weeklyHoursPerPerson: Number.POSITIVE_INFINITY, ptoHolidayWeeks: Number.POSITIVE_INFINITY, billableHoursPerWeek: Number.POSITIVE_INFINITY, internalHoursPerWeek: Number.POSITIVE_INFINITY, targetUtilizationPct: Number.POSITIVE_INFINITY, avgBillableRate: Number.POSITIVE_INFINITY }, { teamSize: 0, targetUtilizationPct: 80, billableUtilizationPct: 0 }],
]);
const euBase = eu.computeEmployeeUtilization(euBaseInput);
check("eu base: benchmark rows", euBase.benchmarkRows.map((row) => row.status).join(","), "below,within,below,below,below");
check("eu target 100: all benchmarks above", eu.computeEmployeeUtilization({ teamSize: 1, weeklyHoursPerPerson: 40, ptoHolidayWeeks: 0, billableHoursPerWeek: 40, internalHoursPerWeek: 10, targetUtilizationPct: 100, avgBillableRate: 100 }).benchmarkRows.every((row) => row.status === "above"), true);
checkFinite("eu", [["base utilization", euBase.billableUtilizationPct], ["NaN gap", eu.computeEmployeeUtilization({ teamSize: Number.NaN, weeklyHoursPerPerson: 0, ptoHolidayWeeks: 0, billableHoursPerWeek: 0, internalHoursPerWeek: 0, targetUtilizationPct: Number.NaN, avgBillableRate: 0 }).targetGapAnnualUsd], ["zero monthly cost", eu.computeEmployeeUtilization(euZeroInput).unusedCapacityMonthlyUsd]]);

const euCsv = eu.buildEmployeeUtilizationCsv(euBase).split("\r\n");
truthy([
    ["eu csv: header", euCsv[0] === "Field,Value"],
    ["eu csv: utilization row", euCsv.includes("Billable Utilization (%),62.5")],
    ["eu csv: total productive row", euCsv.includes("Total Productive Utilization (%),87.5")],
    ["eu csv: target gap hours row", euCsv.includes("Target Gap Hours per Year,3290")],
    ["eu csv: target gap annual row", euCsv.includes("Target Gap Opportunity Cost Annual (USD),493500")],
    ["eu csv: unused capacity annual row", euCsv.includes("Unused Capacity Opportunity Cost Annual (USD),1057500")],
    ["eu csv: benchmark row", euCsv.some((line) => line.startsWith("Consulting Benchmark Band (%),70-85 (mid 80) - below"))],
    ["eu csv: escaping comma", eu.escapeCsvField("a,b") === '"a,b"'],
    ["eu csv: escaping quote", eu.escapeCsvField('a"b') === '"a""b"'],
    ["eu csv: escaping newline", eu.escapeCsvField("a\nb") === '"a\nb"'],
    ["eu csv: header not quoted", !eu.buildEmployeeUtilizationCsv(euBase).includes('"Field,Value"')],
]);
check("eu csv: line count", euCsv.length, 33);
const euShare = eu.buildShareQuery({ ...euBaseInput, targetUtilizationPct: 80 });
check("eu share", euShare, "team=10&hours=40&pto=5&billable=25&internal=10&target=80&rate=150");

/* ==================== workEfficiency ==================== */

check("we: csv filename", we.WORK_EFFICIENCY_CSV_FILENAME, "work-efficiency-standard-vs-actual.csv");
check("we: defaults", `${we.DEFAULT_HOURLY_LABOR_COST}-${we.DEFAULT_BATCHES_PER_MONTH}`, "35-20");
const weBatches = [
    { name: "Install", standardHours: 8, actualHours: 9.5, reworkHours: 1, downtimeHours: 0.5 },
    { name: "Finish", standardHours: 6, actualHours: 8, reworkHours: 2, downtimeHours: 1 },
];
const weBaseInput = { standardHours: 8, actualHours: 10, reworkHours: 1.5, downtimeHours: 1, hourlyLaborCost: 35, batchesPerMonth: 20 };
const weBase = we.computeWorkEfficiency(weBaseInput, weBatches);
checkFields("we base", weBase, { standardHours: 8, actualHours: 10, reworkHours: 1.5, downtimeHours: 1, firstPassHours: 7.5, firstPassSharePct: 75, grossEfficiencyPct: 80, netFirstPassEfficiencyPct: 60, varianceHours: -2, wastedHours: 2.5, wastedSharePct: 25, hiddenLaborCostPerBatch: 87.5, hiddenLaborCostMonthly: 1750, hiddenLaborCostAnnual: 21000, reworkCostAnnual: 12600, totalLaborCostPerBatch: 350, effectiveCostPerStandardHour: 43.75, status: "below", statusLabel: "Below Standard" });
check("we base: batch rows", weBase.batchRows.map((row) => `${row.name}|${row.firstPassHours}|${row.grossEfficiencyPct}|${row.netFirstPassEfficiencyPct}|${row.wastedHours}|${row.hiddenLaborCost}|${row.status}`).join(" ; "), "Install|8|84.21|70.91|1.5|52.5|below ; Finish|5|75|46.88|3|105|below");
checkCases("we", (input) => we.computeWorkEfficiency(input), [
    ["clamp rework + downtime", { standardHours: 8, actualHours: 10, reworkHours: 50, downtimeHours: 50, hourlyLaborCost: 35, batchesPerMonth: 20 }, { reworkHours: 10, downtimeHours: 0, firstPassHours: 0, firstPassSharePct: 0, grossEfficiencyPct: 80, netFirstPassEfficiencyPct: 0, wastedHours: 10, wastedSharePct: 100, hiddenLaborCostPerBatch: 350 }],
    ["above standard", { standardHours: 10, actualHours: 8, reworkHours: 0, downtimeHours: 0, hourlyLaborCost: 35, batchesPerMonth: 20 }, { grossEfficiencyPct: 125, netFirstPassEfficiencyPct: 125, varianceHours: 2, wastedHours: 0, firstPassSharePct: 100, status: "above", statusLabel: "At or Above Standard" }],
    ["zero", { standardHours: 0, actualHours: 0, reworkHours: 0, downtimeHours: 0, hourlyLaborCost: 0, batchesPerMonth: 0 }, { grossEfficiencyPct: 0, netFirstPassEfficiencyPct: 0, varianceHours: 0, wastedHours: 0, hiddenLaborCostPerBatch: 0, hiddenLaborCostAnnual: 0, effectiveCostPerStandardHour: 0 }],
    ["negative", { standardHours: -5, actualHours: -10, reworkHours: -1, downtimeHours: -2, hourlyLaborCost: -35, batchesPerMonth: -5 }, { standardHours: 0, actualHours: 0, reworkHours: 0, downtimeHours: 0, grossEfficiencyPct: 0, hiddenLaborCostPerBatch: 0 }],
    ["NaN", { standardHours: Number.NaN, actualHours: Number.NaN, reworkHours: Number.NaN, downtimeHours: Number.NaN, hourlyLaborCost: Number.NaN, batchesPerMonth: Number.NaN }, { standardHours: 0, actualHours: 0, hourlyLaborCost: 35, batchesPerMonth: 20, grossEfficiencyPct: 0, hiddenLaborCostAnnual: 0 }],
    ["Infinity", { standardHours: Number.POSITIVE_INFINITY, actualHours: Number.POSITIVE_INFINITY, reworkHours: Number.POSITIVE_INFINITY, downtimeHours: Number.POSITIVE_INFINITY, hourlyLaborCost: Number.POSITIVE_INFINITY, batchesPerMonth: Number.POSITIVE_INFINITY }, { standardHours: 0, actualHours: 0, hourlyLaborCost: 35, batchesPerMonth: 20 }],
]);
checkFinite("we", [["zero gross", we.computeWorkEfficiency({ standardHours: 0, actualHours: 0, reworkHours: 0, downtimeHours: 0, hourlyLaborCost: 0, batchesPerMonth: 0 }).grossEfficiencyPct], ["base effective cost", weBase.effectiveCostPerStandardHour]]);
const weCsv = we.buildWorkEfficiencyCsv(weBase).split("\r\n");
truthy([
    ["we csv: header", weCsv[0] === "Field,Value"],
    ["we csv: gross efficiency row", weCsv.includes("Gross Efficiency (%),80")],
    ["we csv: net first pass row", weCsv.includes("Net First-Pass Efficiency (%),60")],
    ["we csv: wasted hours row", weCsv.includes("Wasted Hours (Rework + Downtime),2.5")],
    ["we csv: hidden cost annual row", weCsv.includes("Hidden Labor Cost per Year (USD),21000")],
    ["we csv: effective cost row", weCsv.includes("Effective Cost per Standard Hour (USD),43.75")],
    ["we csv: batch row", weCsv.some((line) => line.startsWith("Batch: Install,"))],
    ["we csv: escaping comma", we.escapeCsvField("x,y") === '"x,y"'],
]);
check("we csv: line count", weCsv.length, 23);
check("we share", we.buildShareQuery(weBaseInput), "std=8&actual=10&rework=1.5&downtime=1&cost=35&batches=20");

/* ==================== lawnMowingCost ==================== */

check("lm: constants", `${lm.SQFT_PER_ACRE}-${lm.BASE_SQFT_PER_HOUR}-${lm.LAWN_MOWING_CSV_FILENAME}`, "43560-12000-lawn-mowing-cost-season.csv");
check("lm: grass options", lm.GRASS_HEIGHT_OPTIONS.map((item) => `${item.id}:${item.multiplier}`).join(","), "short:1,medium:1.15,tall:1.35");
check("lm: slope options", lm.SLOPE_OPTIONS.map((item) => `${item.id}:${item.multiplier}`).join(","), "flat:1,moderate:1.12,steep:1.3");
check("lm: obstacle options", lm.OBSTACLE_OPTIONS.map((item) => `${item.id}:${item.multiplier}`).join(","), "none:1,some:1.1,many:1.25");
check("lm: add-ons", lm.MOWING_ADD_ONS.map((item) => `${item.id}:${item.minutes}:${item.priceUsd}:${item.costUsd}`).join(","), "trim:10:10:0,blow:6:5:0,bag:12:12:4");
check("lm: frequencies", lm.MOWING_FREQUENCIES.map((item) => `${item.id}:${item.visitsPerSeason}:${item.discountPct}`).join(","), "single:1:0,biweekly:15:5,weekly:30:10");
check("lm: discount tiers", lm.SEASON_DISCOUNT_TIERS.map((tier) => `${tier.minVisits}-${tier.maxVisits}:${tier.discountPct}`).join(","), "1-1:0,2-9:5,10-19:8,20-60:12");
const lmConvertCases = [
    [10890, "sqft", "acres", 0.25], [0.25, "acres", "sqft", 10890], [1, "acres", "sqft", 43560], [2.5, "acres", "sqft", 108900],
    [10890, "sqft", "sqft", 10890], [1, "acres", "acres", 1], [-5, "sqft", "acres", 0], [Number.NaN, "acres", "sqft", 0], [Number.POSITIVE_INFINITY, "sqft", "acres", 0],
];
for (const [value, from, to, expected] of lmConvertCases) check(`lm convert: ${value} ${from} -> ${to}`, lm.convertArea(value, from, to), expected);

const lmBaseInput = { area: 10890, unit: "sqft", grassHeight: "short", slope: "flat", obstacles: "none", addOns: ["trim", "blow"], frequency: "weekly", laborRatePerHour: 25, fuelPerHour: 3.5, equipmentPerHour: 4, suppliesPerVisit: 2.5, driveMinutes: 15, targetMarginPct: 35 };
const lmBase = lm.computeLawnMowingCost(lmBaseInput);
checkFields("lm base", lmBase, { areaSqFt: 10890, areaAcres: 0.25, difficultyMultiplier: 1, effectiveSqFtPerHour: 12000, mowMinutes: 54.45, addOnMinutes: 16, driveMinutes: 15, totalMinutes: 85.45, jobHours: 1.42, mowHours: 0.91, addOnPriceTotal: 15, addOnCostTotal: 0, laborCost: 35.5, fuelCost: 3.19, equipmentCost: 5.68, suppliesCost: 2.5, totalCost: 46.87, priceLow: 78.4, priceMid: 87.11, priceHigh: 100.18, discountPct: 10, quoteLow: 70.56, quoteMid: 78.4, quoteHigh: 90.16, perVisitProfit: 31.53, perVisitMarginPct: 40.22, pricePer1000SqFt: 7.2, pricePerAcre: 313.6, visitsPerSeason: 30, seasonRevenue: 2352, seasonCost: 1406.1, seasonProfit: 945.9, seasonMarginPct: 40.22 });
check("lm base: season contract rows", lmBase.seasonContractRows.map((row) => `${row.label}|${row.discountPct}|${row.perVisitPrice}|${row.seasonTotal}`).join(" ; "), "One-time visit|0|87.11|2613.3 ; 2-9 visits|5|82.75|2482.5 ; 10-19 visits|8|80.14|2404.2 ; 20+ visits|12|76.66|2299.8");
checkCases("lm", lm.computeLawnMowingCost, [
    ["acres + all difficulty + all add-ons + biweekly", { area: 1, unit: "acres", grassHeight: "tall", slope: "steep", obstacles: "many", addOns: ["trim", "blow", "bag"], frequency: "biweekly", laborRatePerHour: 25, fuelPerHour: 3.5, equipmentPerHour: 4, suppliesPerVisit: 2.5, driveMinutes: 15, targetMarginPct: 35 }, { areaSqFt: 43560, areaAcres: 1, difficultyMultiplier: 2.1938, effectiveSqFtPerHour: 5469.96, mowMinutes: 477.81, addOnMinutes: 28, totalMinutes: 520.81, jobHours: 8.68, addOnPriceTotal: 27, addOnCostTotal: 4, laborCost: 217, fuelCost: 27.86, equipmentCost: 34.72, suppliesCost: 6.5, totalCost: 286.08, priceMid: 467.12, discountPct: 5, quoteLow: 399.39, quoteMid: 443.76, quoteHigh: 510.33, perVisitProfit: 157.68, perVisitMarginPct: 35.53, pricePerAcre: 443.76, visitsPerSeason: 15, seasonRevenue: 6656.4, seasonCost: 4291.2, seasonProfit: 2365.2 }],
    ["single visit no add-ons", { ...lmBaseInput, addOns: [], frequency: "single" }, { addOnMinutes: 0, addOnPriceTotal: 0, totalMinutes: 69.45, jobHours: 1.16, laborCost: 29, equipmentCost: 4.64, totalCost: 39.33, priceMid: 60.51, discountPct: 0, quoteMid: 60.51, perVisitProfit: 21.18, perVisitMarginPct: 35, visitsPerSeason: 1, seasonRevenue: 60.51, seasonProfit: 21.18 }],
    ["zero area", { ...lmBaseInput, area: 0, addOns: [], frequency: "single" }, { areaSqFt: 0, areaAcres: 0, mowMinutes: 0, totalMinutes: 15, jobHours: 0.25, totalCost: 9.75, pricePer1000SqFt: 0, pricePerAcre: 0 }],
    ["NaN", { area: Number.NaN, unit: "acres", grassHeight: "short", slope: "flat", obstacles: "none", addOns: [], frequency: "weekly", laborRatePerHour: Number.NaN, fuelPerHour: Number.NaN, equipmentPerHour: Number.NaN, suppliesPerVisit: Number.NaN, driveMinutes: Number.NaN, targetMarginPct: Number.NaN }, { areaSqFt: 0, areaAcres: 0, driveMinutes: 15, totalCost: 9.75, discountPct: 10, quoteMid: 13.5 }],
    ["negative", { ...lmBaseInput, area: -5, laborRatePerHour: -25, fuelPerHour: -3, equipmentPerHour: -4, suppliesPerVisit: -2, driveMinutes: -15, targetMarginPct: -35 }, { areaSqFt: 0, laborCost: 0, fuelCost: 0, equipmentCost: 0, suppliesCost: 0, totalCost: 0, driveMinutes: 0 }],
    ["Infinity", { ...lmBaseInput, area: Number.POSITIVE_INFINITY, laborRatePerHour: Number.POSITIVE_INFINITY }, { areaSqFt: 0, laborCost: 13 }],
]);
checkFinite("lm", [["zero price per 1000", lm.computeLawnMowingCost({ ...lmBaseInput, area: 0, addOns: [], frequency: "single" }).pricePer1000SqFt], ["base margin", lmBase.perVisitMarginPct]]);
const lmCsv = lm.buildLawnMowingCsv(lmBase).split("\r\n");
truthy([
    ["lm csv: header", lmCsv[0] === "Field,Value"],
    ["lm csv: area sqft row", lmCsv.includes("Area (sq ft),10890")],
    ["lm csv: area acres row", lmCsv.includes("Area (acres),0.25")],
    ["lm csv: difficulty row", lmCsv.includes("Difficulty Multiplier,1")],
    ["lm csv: quote mid row", lmCsv.includes("Quote Mid per Visit (USD),78.4")],
    ["lm csv: net margin row", lmCsv.includes("Net Margin (%),40.22")],
    ["lm csv: season revenue row", lmCsv.includes("Season Revenue (USD),2352")],
    ["lm csv: tier row", lmCsv.some((line) => line.startsWith("Season Discount Tier: 20+ visits,"))],
    ["lm csv: escaping comma", lm.escapeCsvField("a,b") === '"a,b"'],
]);
check("lm csv: line count", lmCsv.length, 34);
const lmShare = lm.buildShareQuery(lmBaseInput);
truthy([
    ["lm share: area", lmShare.includes("area=10890")],
    ["lm share: unit", lmShare.includes("unit=sqft")],
    ["lm share: grass", lmShare.includes("grass=short")],
    ["lm share: slope", lmShare.includes("slope=flat")],
    ["lm share: obstacles", lmShare.includes("obstacles=none")],
    ["lm share: addons", lmShare.includes("addons=trim%2Cblow")],
    ["lm share: freq", lmShare.includes("freq=weekly")],
    ["lm share: labor", lmShare.includes("labor=25")],
    ["lm share: margin", lmShare.includes("margin=35")],
]);
const lmShareAcres = lm.buildShareQuery({ ...lmBaseInput, area: 0.5, unit: "acres" });
truthy([["lm share acres: area", lmShareAcres.includes("area=0.5")], ["lm share acres: unit", lmShareAcres.includes("unit=acres")]]);

/* ==================== handymanPricing ==================== */

check("hp: constants", `${hp.HANDYMAN_PRICING_CSV_FILENAME}|${hp.DEFAULT_TARGET_HOURLY_RATE}|${hp.DEFAULT_MINIMUM_SERVICE_CALL_FEE}|${hp.DEFAULT_HELPER_HOURLY_RATE}|${hp.DEFAULT_MATERIAL_MARKUP_PCT}|${hp.DEFAULT_MILEAGE_RATE}|${hp.DEFAULT_OVERHEAD_PCT}`, "handyman-pricing-flat-rate.csv|75|125|35|25|0.7|20");
check("hp: ten trade references", hp.HANDYMAN_TRADE_REFERENCES.map((item) => `${item.id}:${item.typicalHours}:${item.flatRateLow}-${item.flatRateHigh}`).join(","), "drywall-patch:1:125-225,room-paint:4:350-650,faucet:1:150-275,toilet:2:250-450,ceiling-fan:2:225-400,door-lockset:2.5:275-500,tv-mount:1.5:150-325,furniture:1.5:100-200,light-fixture:1:125-250,deck-board:2:200-400");

const hpBaseInput = { targetHourlyRate: 75, minimumServiceCallFee: 125, estimatedHours: 2.5, helpers: 0, helperHourlyRate: 35, materialsCost: 85, materialMarkupPct: 25, roundTripMiles: 20, mileageRate: 0.7, overheadPct: 20 };
const hpBase = hp.computeHandymanPricing(hpBaseInput);
checkFields("hp base", hpBase, { laborBase: 187.5, helperLabor: 0, overheadCost: 37.5, materialBilled: 106.25, materialProfit: 21.25, travelCost: 14, rawQuote: 345.25, flatRateQuote: 345.25, minimumApplied: false, minimumFloorGap: 0, totalCost: 136.5, netProfit: 208.75, effectiveHourlyProfit: 83.5, effectiveBillableHourlyRate: 138.1, revenuePerLaborHour: 138.1, laborHoursTotal: 2.5, marginPct: 60.46, belowTargetHourly: false });
check("hp base: trade references attached", hpBase.tradeReferences.length, 10);
checkCases("hp", hp.computeHandymanPricing, [
    ["minimum floor triggers", { targetHourlyRate: 75, minimumServiceCallFee: 125, estimatedHours: 0.5, helpers: 0, helperHourlyRate: 35, materialsCost: 0, materialMarkupPct: 25, roundTripMiles: 0, mileageRate: 0.7, overheadPct: 20 }, { rawQuote: 45, flatRateQuote: 125, minimumApplied: true, minimumFloorGap: 80, totalCost: 7.5, netProfit: 117.5, effectiveHourlyProfit: 235, effectiveBillableHourlyRate: 250, marginPct: 94, belowTargetHourly: false }],
    ["helpers + markup + overhead", { targetHourlyRate: 100, minimumServiceCallFee: 150, estimatedHours: 4, helpers: 2, helperHourlyRate: 35, materialsCost: 300, materialMarkupPct: 30, roundTripMiles: 30, mileageRate: 0.7, overheadPct: 25 }, { laborBase: 400, helperLabor: 280, overheadCost: 170, materialBilled: 390, materialProfit: 90, travelCost: 21, rawQuote: 1261, flatRateQuote: 1261, minimumApplied: false, totalCost: 771, netProfit: 490, effectiveHourlyProfit: 122.5, effectiveBillableHourlyRate: 315.25, revenuePerLaborHour: 105.08, laborHoursTotal: 12, marginPct: 38.86, belowTargetHourly: false }],
    ["zero", { targetHourlyRate: 0, minimumServiceCallFee: 0, estimatedHours: 0, helpers: 0, helperHourlyRate: 0, materialsCost: 0, materialMarkupPct: 0, roundTripMiles: 0, mileageRate: 0, overheadPct: 0 }, { rawQuote: 0, flatRateQuote: 0, minimumApplied: false, totalCost: 0, netProfit: 0, effectiveHourlyProfit: 0, effectiveBillableHourlyRate: 0, revenuePerLaborHour: 0, marginPct: 0, belowTargetHourly: false }],
    ["negative", { targetHourlyRate: -75, minimumServiceCallFee: -125, estimatedHours: -2, helpers: -1, helperHourlyRate: -35, materialsCost: -85, materialMarkupPct: -25, roundTripMiles: -20, mileageRate: -0.7, overheadPct: -20 }, { targetHourlyRate: 0, minimumServiceCallFee: 0, estimatedHours: 0, helpers: 0, flatRateQuote: 0, totalCost: 0, netProfit: 0 }],
    ["NaN", { targetHourlyRate: Number.NaN, minimumServiceCallFee: Number.NaN, estimatedHours: Number.NaN, helpers: Number.NaN, helperHourlyRate: Number.NaN, materialsCost: Number.NaN, materialMarkupPct: Number.NaN, roundTripMiles: Number.NaN, mileageRate: Number.NaN, overheadPct: Number.NaN }, { targetHourlyRate: 75, minimumServiceCallFee: 125, estimatedHours: 0, helperHourlyRate: 35, materialMarkupPct: 25, mileageRate: 0.7, overheadPct: 20, rawQuote: 0, flatRateQuote: 125, minimumApplied: true, minimumFloorGap: 125, netProfit: 125, marginPct: 100, belowTargetHourly: true }],
    ["Infinity", { targetHourlyRate: Number.POSITIVE_INFINITY, minimumServiceCallFee: Number.POSITIVE_INFINITY, estimatedHours: Number.POSITIVE_INFINITY, helpers: Number.POSITIVE_INFINITY, helperHourlyRate: Number.POSITIVE_INFINITY, materialsCost: Number.POSITIVE_INFINITY, materialMarkupPct: Number.POSITIVE_INFINITY, roundTripMiles: Number.POSITIVE_INFINITY, mileageRate: Number.POSITIVE_INFINITY, overheadPct: Number.POSITIVE_INFINITY }, { targetHourlyRate: 75, minimumServiceCallFee: 125, estimatedHours: 0, flatRateQuote: 125 }],
]);
checkFinite("hp", [["base effective hourly", hpBase.effectiveHourlyProfit], ["NaN margin", hp.computeHandymanPricing({ targetHourlyRate: Number.NaN, minimumServiceCallFee: Number.NaN, estimatedHours: Number.NaN, helpers: Number.NaN, helperHourlyRate: Number.NaN, materialsCost: Number.NaN, materialMarkupPct: Number.NaN, roundTripMiles: Number.NaN, mileageRate: Number.NaN, overheadPct: Number.NaN }).marginPct]]);
const hpCsv = hp.buildHandymanPricingCsv(hpBase).split("\r\n");
truthy([
    ["hp csv: header", hpCsv[0] === "Field,Value"],
    ["hp csv: flat rate row", hpCsv.includes("Flat Rate Quote (USD),345.25")],
    ["hp csv: minimum applied row", hpCsv.includes("Minimum Service Call Applied,No")],
    ["hp csv: effective hourly row", hpCsv.includes("Effective Net Profit per Hour (USD),83.5")],
    ["hp csv: margin row", hpCsv.includes("Margin (%),60.46")],
    ["hp csv: material markup row", hpCsv.includes("Material Markup Profit (USD),21.25")],
    ["hp csv: trade reference row", hpCsv.some((line) => line.startsWith("Trade Reference: Ceiling fan installation,"))],
    ["hp csv: escaping comma", hp.escapeCsvField("a,b") === '"a,b"'],
    ["hp csv: escaping quote", hp.escapeCsvField('a"b') === '"a""b"'],
]);
check("hp csv: line count", hpCsv.length, 38);
const hpFloorCsv = hp.buildHandymanPricingCsv(hp.computeHandymanPricing({ targetHourlyRate: 75, minimumServiceCallFee: 125, estimatedHours: 0.5, helpers: 0, helperHourlyRate: 35, materialsCost: 0, materialMarkupPct: 25, roundTripMiles: 0, mileageRate: 0.7, overheadPct: 20 })).split("\r\n");
truthy([["hp floor csv: minimum applied yes", hpFloorCsv.includes("Minimum Service Call Applied,Yes")], ["hp floor csv: floor gap row", hpFloorCsv.includes("Minimum Floor Gap (USD),80")]]);
check("hp share", hp.buildShareQuery({ ...hpBaseInput, helpers: 1 }), "rate=75&min=125&hours=2.5&helpers=1&helper=35&materials=85&markup=25&miles=20&mileage=0.7&overhead=20");

/* ==================== Metadata (compiled registry) ==================== */

const newMetas = [
    ["employee-utilization", metaExtra.EMPLOYEE_UTILIZATION_META, "Employee Utilization Calculator – Capacity & Billable Rate", "Employee Utilization Calculator"],
    ["work-efficiency", metaExtra.WORK_EFFICIENCY_META, "Work Efficiency Calculator – Standard vs Actual Hours", "Work Efficiency Calculator"],
    ["lawn-mowing-cost", metaExtra.LAWN_MOWING_COST_META, "Lawn Mowing Cost Calculator – Per Sq Ft, Acre & Frequency", "Lawn Mowing Cost Calculator"],
    ["handyman-pricing", metaExtra.HANDYMAN_PRICING_META, "Handyman Pricing Calculator – Hourly, Flat Rate & Markup", "Handyman Pricing Calculator"],
];
for (const [slug, meta, expectedTitle, expectedH1] of newMetas) {
    truthy([
        [`meta ${slug}: metaTitle exact`, meta.metaTitle === expectedTitle],
        [`meta ${slug}: metaTitle <= 60 chars (${meta.metaTitle.length})`, meta.metaTitle.length <= 60],
        [`meta ${slug}: metaDescription >= 80 chars`, meta.metaDescription.length >= 80],
        [`meta ${slug}: keywords >= 5`, meta.keywords.length >= 5],
        [`meta ${slug}: registered in INDUSTRY_SUITE_META`, calculatorMeta.INDUSTRY_SUITE_META[slug] === meta],
        [`meta ${slug}: H1 text`, `${meta.titlePrefix} ${meta.titleSuffix ?? "Productivity Calculator"}` === expectedH1],
    ]);
}
const weMeta = metaExtra.WORK_EFFICIENCY_META;
const weSurface = [weMeta.metaTitle, weMeta.metaDescription, weMeta.subtitle, weMeta.titlePrefix, weMeta.titleSuffix, weMeta.badgeText, ...weMeta.keywords].join(" ").toLowerCase();
truthy([["meta work-efficiency: forbidden word percentage absent from title/desc/keywords", !weSurface.includes("percentage")]]);
for (const slug of ["billable-hours", "employee-burden-rate", "percent-to-goal", "contractor-vs-employee-cost", "take-home-pay", "exempt-vs-non-exempt"]) {
    truthy([[`registry: legacy suite ${slug} preserved`, Boolean(calculatorMeta.INDUSTRY_SUITE_META[slug])]]);
}

/* ==================== Static registration files ==================== */

function checkStaticFiles() {
    const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
    const sitemap = read("public/sitemap.xml");
    const llms = read("public/llms.txt");
    const industries = JSON.parse(read("src/data/industries.json"));
    const metaSrc = read("src/lib/calculatorMeta.ts");
    const metaExtraSrc = read("src/lib/calculatorMetaExtra.ts");
    const loadersSrc = read("src/lib/calculatorSeoLoaders.ts");
    const clientSrc = read("src/components/IndustrySuiteCalculatorClient.tsx");
    const faqIndexSrc = read("src/lib/schemas/faqs/index.ts");
    for (const slug of NEW_SLUGS) {
        truthy([
            [`sitemap: ${slug} url`, sitemap.includes(`/calculator/${slug}<`)],
            [`llms.txt: ${slug} url`, llms.includes(`/calculator/${slug}`)],
            [`industries.json: ${slug} slug`, industries.some((item) => item.slug === slug)],
            [`calculatorMeta.ts: ${slug} registry`, metaSrc.includes(`"${slug}":`)],
            [`calculatorSeoLoaders.ts: ${slug} loader`, loadersSrc.includes(`"${slug}":`)],
            [`IndustrySuiteCalculatorClient.tsx: ${slug} dynamic import`, clientSrc.includes(`"${slug}": dynamic`)],
            [`faqs/index.ts: ${slug} case`, faqIndexSrc.includes(`case "${slug}":`)],
        ]);
    }
    truthy([
        ["industries.json: 63 total entries", industries.length === 63],
        ["industries.json: no duplicate slugs", new Set(industries.map((item) => item.slug)).size === industries.length],
        ["calculatorMetaExtra: EMPLOYEE_UTILIZATION_META export", metaExtraSrc.includes("export const EMPLOYEE_UTILIZATION_META")],
        ["calculatorMetaExtra: WORK_EFFICIENCY_META export", metaExtraSrc.includes("export const WORK_EFFICIENCY_META")],
        ["calculatorMetaExtra: LAWN_MOWING_COST_META export", metaExtraSrc.includes("export const LAWN_MOWING_COST_META")],
        ["calculatorMetaExtra: HANDYMAN_PRICING_META export", metaExtraSrc.includes("export const HANDYMAN_PRICING_META")],
    ]);
    const weSources = ["src/components/WorkEfficiencyCalculator.tsx", "src/components/WorkEfficiencySeoContent.tsx", "src/lib/workEfficiency.ts", "src/lib/schemas/faqs/workEfficiency.ts"].map(read).join(" ").toLowerCase();
    truthy([["work-efficiency sources: forbidden word percentage absent", !weSources.includes("percentage")]]);
    for (const slug of NEW_SLUGS) {
        const faqFile = path.join(root, "src", "lib", "schemas", "faqs", `${slug.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}.ts`);
        truthy([[`faqs file exists: ${path.basename(faqFile)}`, fs.existsSync(faqFile)]]);
    }
}

if (!libOnly) checkStaticFiles();

/* ==================== Build artifact (SSR HTML) assertions ==================== */

const readText = (filePath) => fs.readFileSync(filePath, "utf8");
const countOccurrences = (haystack, needle) => haystack.split(needle).length - 1;
const decodeEntities = (text) => text.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const extractTitle = (html) => { const m = html.match(/<title>([^<]*)<\/title>/); return m ? decodeEntities(m[1]).trim() : ""; };
const extractH1 = (html) => { const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/); return m ? decodeEntities(m[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() : ""; };
const extractMetaDescription = (html) => { const m = html.match(/<meta name="description" content="([^"]*)"/); return m ? decodeEntities(m[1]) : ""; };
function walkFiles(dir, extension, sink) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkFiles(full, extension, sink);
        else if (entry.name.endsWith(extension)) sink.push(full);
    }
}

const PAGES = [
    {
        slug: "employee-utilization",
        expectedTitle: "Employee Utilization Calculator – Capacity & Billable Rate",
        forbiddenTitleWords: [],
        expectedH1: "Employee Utilization Calculator",
        forbiddenH1Words: [],
        faqCount: 8,
        requiredInputTypes: ["number"],
        requiredLinks: ["/calculator/billable-hours", "/calculator/employee-burden-rate", "/calculator/employee"],
        requiredPhrases: ["Planning estimate only", "Employee Utilization Formula", "Billable vs Total Productive Utilization", "Industry Utilization Benchmarks", "Export CSV", "Copy share link"],
    },
    {
        slug: "work-efficiency",
        expectedTitle: "Work Efficiency Calculator – Standard vs Actual Hours",
        forbiddenTitleWords: ["percentage"],
        expectedH1: "Work Efficiency Calculator",
        forbiddenH1Words: ["percentage"],
        faqCount: 8,
        requiredInputTypes: ["number", "text"],
        requiredLinks: ["/calculator/time-efficiency", "/calculator/labor", "/calculator/billable-hours"],
        requiredPhrases: ["Planning estimate only", "Work Efficiency Formula", "Net first-pass efficiency", "Hidden Labor Cost of Waste", "Multi-batch efficiency comparison", "Export CSV"],
    },
    {
        slug: "lawn-mowing-cost",
        expectedTitle: "Lawn Mowing Cost Calculator – Per Sq Ft, Acre & Frequency",
        forbiddenTitleWords: [],
        expectedH1: "Lawn Mowing Cost Calculator",
        forbiddenH1Words: [],
        faqCount: 8,
        requiredInputTypes: ["number"],
        requiredLinks: ["/calculator/commercial-cleaning-pricing", "/calculator/house-cleaning-price", "/calculator/handyman-pricing"],
        requiredPhrases: ["Planning estimate only", "Lawn Mowing Cost Per Square Foot and Per Acre", "Difficulty Multipliers", "Season contract discount table", "Export CSV"],
    },
    {
        slug: "handyman-pricing",
        expectedTitle: "Handyman Pricing Calculator – Hourly, Flat Rate & Markup",
        forbiddenTitleWords: [],
        expectedH1: "Handyman Pricing Calculator",
        forbiddenH1Words: [],
        faqCount: 8,
        requiredInputTypes: ["number"],
        requiredLinks: ["/calculator/employee-burden-rate", "/calculator/contractor-vs-employee-cost", "/calculator/lawn-mowing-cost"],
        requiredPhrases: ["Planning estimate only", "Handyman Pricing Formula", "Minimum Service Call Fee", "10 common handyman jobs", "Export CSV"],
    },
];

function checkBuildArtifacts() {
    if (!fs.existsSync(htmlDir)) {
        failures.push(`build artifacts: ${htmlDir} does not exist — run npm run build before verifying HTML`);
        return;
    }
    for (const page of PAGES) {
        const filePath = path.join(htmlDir, "calculator", `${page.slug}.html`);
        if (!fs.existsSync(filePath)) {
            failures.push(`html: missing ${filePath}`);
            continue;
        }
        const html = readText(filePath);
        const title = extractTitle(html);
        const h1 = extractH1(html);
        const description = extractMetaDescription(html);
        truthy([
            [`html ${page.slug}: title`, title === page.expectedTitle],
            [`html ${page.slug}: title <= 60 chars (${title.length})`, title.length <= 60],
            [`html ${page.slug}: h1 text`, h1 === page.expectedH1],
            [`html ${page.slug}: exactly one h1`, countOccurrences(html, "<h1") === 1],
            [`html ${page.slug}: canonical tag`, html.includes(`rel="canonical" href="https://productivitycalculator.work/calculator/${page.slug}"`)],
            [`html ${page.slug}: WebApplication JSON-LD`, html.includes('"@type":"WebApplication"')],
            [`html ${page.slug}: BreadcrumbList JSON-LD`, html.includes('"@type":"BreadcrumbList"')],
            [`html ${page.slug}: FAQPage JSON-LD`, html.includes('"@type":"FAQPage"')],
            [`html ${page.slug}: FAQPage Question count`, countOccurrences(html, '"@type":"Question"') === page.faqCount],
            [`html ${page.slug}: visible details = Question count`, countOccurrences(html, "<details") === page.faqCount],
            [`html ${page.slug}: no rel=sponsored`, !html.includes('rel="sponsored"')],
            [`html ${page.slug}: meta description present`, description.length > 0],
        ]);
        for (const word of page.forbiddenTitleWords) {
            truthy([
                [`html ${page.slug}: title must not contain "${word}"`, !title.toLowerCase().includes(word)],
                [`html ${page.slug}: meta description must not contain "${word}"`, !description.toLowerCase().includes(word)],
            ]);
        }
        for (const word of page.forbiddenH1Words) truthy([[`html ${page.slug}: h1 must not contain "${word}"`, !h1.toLowerCase().includes(word)]]);
        for (const inputType of page.requiredInputTypes) truthy([[`html ${page.slug}: interactive ${inputType} input`, html.includes(`type="${inputType}"`)]]);
        for (const link of page.requiredLinks) truthy([[`html ${page.slug}: internal link ${link}`, html.includes(`href="${link}"`)]]);
        for (const phrase of page.requiredPhrases) truthy([[`html ${page.slug}: required phrase "${phrase}"`, html.includes(phrase)]]);
    }

    const esPath = path.join(htmlDir, "es.html");
    if (fs.existsSync(esPath)) {
        const esHtml = readText(esPath);
        const canonical = esHtml.match(/<link rel="canonical" href="([^"]*)"/);
        truthy([
            ["html es: noindex preserved", esHtml.includes("noindex")],
            [`html es: canonical points to root (${canonical ? canonical[1] : "missing"})`, Boolean(canonical) && /^https:\/\/productivitycalculator\.work\/?$/.test(canonical[1])],
        ]);
    } else {
        failures.push(`html: ${esPath} is missing`);
    }

    const htmlFiles = [];
    walkFiles(htmlDir, ".html", htmlFiles);
    let sponsored = 0;
    for (const file of htmlFiles) sponsored += countOccurrences(readText(file), 'rel="sponsored"');
    truthy([
        ["html: rel=sponsored count across out/ = 0", sponsored === 0],
        [`html: scanned at least 50 exported pages (${htmlFiles.length})`, htmlFiles.length >= 50],
    ]);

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
        console.log(`largest JS chunk: ${largestName} = ${largest} bytes (${(largest / 1024).toFixed(1)} KB), limit 225 KB (${225 * 1024} bytes)`);
        truthy([[`html: largest JS chunk <= 225 KB (${largestName} = ${largest} bytes)`, largest <= 225 * 1024]]);
    } else {
        failures.push(`html: ${chunksDir} is missing`);
    }
}

if (!libOnly && !noHtml) checkBuildArtifacts();

/* ==================== Report ==================== */

fs.rmSync(outDir, { recursive: true, force: true });

if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} assertion(s) (${passed} passed):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
}

const mode = libOnly ? " (lib only)" : noHtml ? " (lib + static registration)" : " (lib + static + build artifacts)";
console.log(`OK: ${passed} assertions passed${mode}`);
