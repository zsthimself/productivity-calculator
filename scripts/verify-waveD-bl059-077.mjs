/**
 * @INPUT: src/lib/{percentToGoal,billableHours,contractorVsEmployee,employeeBurdenRate,calculatorMeta,calculatorMetaExtra}.ts（经 tsc 编译到系统临时目录后 require）；
 *         out/ 静态 HTML、public/sitemap.xml、public/llms.txt、src/data/industries.json 与注册表源码；支持 --src / --root / --html / --lib-only / --no-html / --mutation
 * @OUTPUT: 退出码 0 = 全部断言通过，非 0 = 至少一条断言失败；--mutation 在系统临时目录副本注入 6 个假 Bug，输出 KILLED/SURVIVED 表并核验原件 SHA-256 0 变化与 0 残留
 * @POS: scripts/ 的离线回归测试，不进入线上 bundle；覆盖第 55–58 套件纯计算（达成率 / 缺口 / 预测 / 6 分钟取整 / 雇主 FICA 7.65% 与 $176,100 上限 / 负担率乘数）、
 *        4 新页 + 3 精修页的 TITLE / H1 / canonical / JSON-LD / 可见 details = Schema Question 计数 / 0 sponsored / /es noindex、最大 JS chunk 红线与变异测试体检；
 *        BL-155 起 numeric input 断言改按 A02/A07 契约检查 inputMode=(decimal|numeric)（type="number" 已被 arch-guard A07 禁止）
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

const NEW_SLUGS = ["percent-to-goal", "billable-hours", "contractor-vs-employee-cost", "employee-burden-rate"];
const LIB_FILES = ["percentToGoal.ts", "billableHours.ts", "contractorVsEmployee.ts", "employeeBurdenRate.ts", "calculatorMetaExtra.ts", "calculatorMeta.ts"];

/* ==================== Mutation audit (SOP-13 §2, temp-copy only) ==================== */

const MUTATIONS = [
    {
        id: "M1",
        label: "percent-to-goal: swap attainment ratio to target ÷ completed (formula error)",
        edits: [{ file: "src/lib/percentToGoal.ts", from: "const attainmentPct = target > 0 ? round2((completed / target) * 100) : 0;", to: "const attainmentPct = target > 0 ? round2((target / completed) * 100) : 0;" }],
    },
    {
        id: "M2",
        label: "billable-hours: 6-minute increment rounds to nearest instead of ceiling (boundary error)",
        edits: [{ file: "src/lib/billableHours.ts", from: "const steps = Math.ceil(safeHours / step - 1e-9);", to: "const steps = Math.round(safeHours / step);" }],
    },
    {
        id: "M3",
        label: "contractor-vs-employee: drop employer Medicare so FICA is 6.2% instead of 7.65%",
        edits: [{ file: "src/lib/contractorVsEmployee.ts", from: "const ficaTotal = round2(socialSecurity + medicare);", to: "const ficaTotal = round2(socialSecurity);" }],
    },
    {
        id: "M4",
        label: "employee-burden-rate: multiplier forgets to include the 1.0x base wage",
        edits: [{ file: "src/lib/employeeBurdenRate.ts", from: "const multiplier = annualSalary > 0 ? round3(fullyLoadedCost / annualSalary) : 0;", to: "const multiplier = annualSalary > 0 ? round3(indirectTotal / annualSalary) : 0;" }],
    },
    {
        id: "M5",
        label: "Title accidentally contains the forbidden word percentage",
        edits: [{ file: "src/lib/calculatorMetaExtra.ts", from: 'metaTitle: "Percent to Goal Calculator – Track Target Progress & Gap",', to: 'metaTitle: "Percent to Goal Percentage Calculator – Track Progress & Gap",' }],
    },
    {
        id: "M6",
        label: "sitemap + registry entry for percent-to-goal missing",
        edits: [
            { file: "public/sitemap.xml", from: "  <url><loc>https://productivitycalculator.work/calculator/percent-to-goal</loc><lastmod>2026-12-16</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>\r\n", to: "" },
            { file: "src/lib/calculatorMeta.ts", from: '    "percent-to-goal": PERCENT_TO_GOAL_META,\r\n', to: "" },
        ],
    },
];

const sha256 = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const REPO_WATCH_FILES = [
    "src/lib/percentToGoal.ts",
    "src/lib/billableHours.ts",
    "src/lib/contractorVsEmployee.ts",
    "src/lib/employeeBurdenRate.ts",
    "src/lib/calculatorMeta.ts",
    "src/lib/calculatorMetaExtra.ts",
    "src/data/industries.json",
    "src/components/IndustrySuiteCalculatorClient.tsx",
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

function copyFileRelative(relativePath, tempRoot) {
    const from = path.join(root, relativePath);
    const to = path.join(tempRoot, relativePath);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
}

function runMutationAudit() {
    const scriptPath = path.resolve(process.argv[1]);
    const snapshots = new Map();
    for (const relativePath of REPO_WATCH_FILES) {
        snapshots.set(relativePath, sha256(fs.readFileSync(path.join(root, relativePath), "utf8")));
    }
    const rows = [];
    let killed = 0;
    for (const mutation of MUTATIONS) {
        const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), `waveD-${mutation.id}-`));
        let status = "SURVIVED";
        let detail = "suite still passed with the bug injected";
        try {
            copyDir(path.join(root, "src", "lib"), path.join(tempRoot, "src", "lib"));
            for (const rel of ["src/data/industries.json", "src/components/IndustrySuiteCalculatorClient.tsx", "public/sitemap.xml", "public/llms.txt"]) {
                copyFileRelative(rel, tempRoot);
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
    const rerunArgs = fs.existsSync(htmlDir) ? [scriptPath] : [scriptPath, "--lib-only"];
    execFileSync(process.execPath, rerunArgs, { cwd: root, stdio: "inherit" });
    console.log("post-restore suite: OK");
    process.exit(0);
}

if (flag("--mutation")) runMutationAudit();

/* ==================== Compile pure TS modules into a temp dir ==================== */

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "waveD-bl059-077-verify-"));
const tscCandidates = [path.join(process.cwd(), "node_modules", "typescript", "bin", "tsc"), path.join(root, "node_modules", "typescript", "bin", "tsc")];
const tsc = tscCandidates.find((candidate) => fs.existsSync(candidate)) ?? tscCandidates[0];
execFileSync(
    process.execPath,
    [tsc, "--module", "commonjs", "--target", "es2022", "--moduleResolution", "node", "--strict", "--skipLibCheck", "--outDir", outDir, ...LIB_FILES.map((file) => path.join(srcDir, file))],
    { stdio: "inherit" }
);
fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "commonjs" }));
const require = createRequire(import.meta.url);
const p2g = require(path.join(outDir, "percentToGoal.js"));
const bh = require(path.join(outDir, "billableHours.js"));
const cve = require(path.join(outDir, "contractorVsEmployee.js"));
const ebr = require(path.join(outDir, "employeeBurdenRate.js"));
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
function checkFinite(name, value) {
    checkTrue(name, typeof value === "number" && Number.isFinite(value));
}
function checkFields(label, actual, expected) {
    for (const [key, value] of Object.entries(expected)) check(`${label}.${key}`, actual[key], value);
}
function truthy(pairs) {
    for (const [name, value] of pairs) checkTrue(name, value);
}
function finite(pairs) {
    for (const [name, value] of pairs) checkFinite(name, value);
}

/* ==================== percentToGoal ==================== */

checkFields("p2g ahead", p2g.computePercentToGoal({ target: 1000, completed: 400, totalDays: 30, daysElapsed: 10 }), {
    attainmentPct: 40, remainingGap: 600, expectedProgressPct: 33.33, paceDeltaPct: 6.67, currentDailyRate: 40, projectedEndValue: 1200,
    projectedAttainmentPct: 120, remainingDays: 20, requiredDailyRate: 30, dailyAcceleration: -10, accelerationPct: -25, goalReached: false,
    onTrack: true, status: "ahead", statusLabel: "Ahead of Pace",
});
checkFields("p2g behind", p2g.computePercentToGoal({ target: 1000, completed: 200, totalDays: 30, daysElapsed: 10 }), {
    attainmentPct: 20, remainingGap: 800, expectedProgressPct: 33.33, paceDeltaPct: -13.33, currentDailyRate: 20, projectedEndValue: 600,
    projectedAttainmentPct: 60, requiredDailyRate: 40, dailyAcceleration: 20, accelerationPct: 100, onTrack: false, status: "behind",
    statusLabel: "Behind Pace",
});
checkFields("p2g reached", p2g.computePercentToGoal({ target: 1000, completed: 1200, totalDays: 30, daysElapsed: 12 }), {
    attainmentPct: 120, remainingGap: 0, goalReached: true, requiredDailyRate: 0, status: "reached", statusLabel: "Goal Reached",
});
checkFields("p2g late", p2g.computePercentToGoal({ target: 100, completed: 50, totalDays: 10, daysElapsed: 15 }), {
    daysElapsed: 10, remainingDays: 0, expectedProgressPct: 100, requiredDailyRate: 50,
});
checkFields("p2g zero target", p2g.computePercentToGoal({ target: 0, completed: 400, totalDays: 30, daysElapsed: 10 }), {
    attainmentPct: 0, projectedAttainmentPct: 0, goalReached: false, statusLabel: "Set a Target",
});
checkFields("p2g zero days", p2g.computePercentToGoal({ target: 100, completed: 40, totalDays: 0, daysElapsed: 0 }), {
    expectedProgressPct: 0, remainingDays: 0, projectedEndValue: 40, requiredDailyRate: 60, attainmentPct: 40,
});
checkFields("p2g zero elapsed", p2g.computePercentToGoal({ target: 1000, completed: 0, totalDays: 30, daysElapsed: 0 }), {
    currentDailyRate: 0, projectedEndValue: 0, accelerationPct: 0, requiredDailyRate: 33.33,
});
checkFields("p2g negative", p2g.computePercentToGoal({ target: -100, completed: -50, totalDays: -5, daysElapsed: -2 }), {
    target: 0, completed: 0, totalDays: 0, daysElapsed: 0, attainmentPct: 0,
});
const p2gNaN = p2g.computePercentToGoal({ target: Number.NaN, completed: Number.NaN, totalDays: Number.NaN, daysElapsed: Number.NaN });
checkFields("p2g NaN", p2gNaN, { target: 0, completed: 0, attainmentPct: 0 });
finite([["p2g NaN projected attainment finite", p2gNaN.projectedAttainmentPct], ["p2g zero target attainment finite", p2g.computePercentToGoal({ target: 0, completed: 400, totalDays: 30, daysElapsed: 10 }).attainmentPct]]);

const p2gBatch = p2g.computeGoalBatch([
    { name: "Revenue", target: 1000, completed: 400, totalDays: 30, daysElapsed: 10 },
    { name: "Signups", target: 500, completed: 500, totalDays: 30, daysElapsed: 20 },
]);
check("p2g batch: row count", p2gBatch.length, 2);
checkFields("p2g batch first", p2gBatch[0], { name: "Revenue", attainmentPct: 40 });
checkFields("p2g batch second", p2gBatch[1], { goalReached: true, status: "reached" });
const p2gCsv = p2g.buildGoalBatchCsv(p2gBatch).split("\r\n");
truthy([
    ["p2g csv: header starts", p2gCsv[0].startsWith("Goal,Target,Completed,Attainment %")],
    ["p2g csv: first row content", p2gCsv[1].startsWith("Revenue,1000,400,40,600")],
]);
check("p2g csv: data rows", p2gCsv.length - 1, 2);
check("p2g csv: escaping", p2g.escapeCsvField('a"b,c'), '"a""b,c"');
check("p2g csv: filename", p2g.PERCENT_TO_GOAL_CSV_FILENAME, "percent-to-goal-progress.csv");
const p2gShare = p2g.buildShareQuery({ target: 1000, completed: 400, totalDays: 30, daysElapsed: 10, unit: "units" });
truthy([
    ["p2g share: target", p2gShare.includes("target=1000")],
    ["p2g share: completed", p2gShare.includes("completed=400")],
    ["p2g share: days", p2gShare.includes("days=30")],
    ["p2g share: elapsed", p2gShare.includes("elapsed=10")],
    ["p2g share: unit", p2gShare.includes("unit=units")],
]);

/* ==================== billableHours ==================== */

check("bh increments: ids", bh.BILLING_INCREMENTS.map((item) => item.id).join(","), "none,6min,15min");
check("bh increments: minutes", bh.BILLING_INCREMENTS.map((item) => item.minutes).join(","), "0,6,15");
check("bh default weeks per year", bh.DEFAULT_WEEKS_PER_YEAR, 46);
check("bh csv filename", bh.BILLABLE_HOURS_CSV_FILENAME, "billable-hours-realization.csv");
const bhRounding = [
    [0, 6, 0], [0.01, 6, 0.1], [0.1, 6, 0.1], [0.11, 6, 0.2], [1.01, 6, 1.1], [1.1, 6, 1.1], [1.2, 6, 1.2], [1.21, 6, 1.3],
    [27.05, 6, 27.1], [-5, 6, 0], [Number.NaN, 6, 0], [200, 6, 168], [0.01, 15, 0.25], [0.25, 15, 0.25], [0.26, 15, 0.5],
    [1.25, 15, 1.25], [1.26, 15, 1.5], [2.5, 15, 2.5], [1.234, 0, 1.23],
];
for (const [hours, minutes, expected] of bhRounding) {
    check(`bh rounding: roundUp(${hours}, ${minutes}min)`, bh.roundUpToIncrement(hours, minutes), expected);
}

const bhBase = bh.computeBillableHours({ totalHours: 40, billableHours: 30, invoicedHours: 27.05, hourlyRate: 150, increment: "6min", weeksPerYear: 46 });
checkFields("bh base", bhBase, {
    utilizationPct: 75, realizationPct: 90.17, effectiveRatePerBillable: 135.25, weeklyRevenue: 4057.5, effectiveRatePerTotal: 101.44,
    annualRevenue: 186645, annualTotalHours: 1840, annualBillableHours: 1380, roundedBillableHours: 30, roundedInvoicedHours: 27.1,
    roundedWeeklyRevenue: 4065, annualRoundedRevenue: 186990, roundingUplift: 7.5, roundingUpliftPct: 0.18,
});
check("bh base: comparison rows", bhBase.comparison.length, 3);
checkFields("bh base none row", bhBase.comparison[0], { roundedInvoicedHours: 27.05, annualRevenue: 186645, upliftVsExact: 0 });
checkFields("bh base 6min row", bhBase.comparison[1], { roundedInvoicedHours: 27.1, upliftVsExact: 7.5 });
checkFields("bh base 15min row", bhBase.comparison[2], { roundedInvoicedHours: 27.25, weeklyRevenue: 4087.5, annualRevenue: 188025, upliftVsExact: 30 });

const bhZero = bh.computeBillableHours({ totalHours: 0, billableHours: 10, invoicedHours: 5, hourlyRate: 150, increment: "6min" });
checkFields("bh zero total", bhZero, { utilizationPct: 0, billableHours: 0, invoicedHours: 0, weeklyRevenue: 0 });
const bhClamp = bh.computeBillableHours({ totalHours: 40, billableHours: 60, invoicedHours: 80, hourlyRate: 100, increment: "none" });
checkFields("bh clamp", bhClamp, { billableHours: 40, invoicedHours: 40, utilizationPct: 100, realizationPct: 100 });
const bhNegative = bh.computeBillableHours({ totalHours: -10, billableHours: -5, invoicedHours: -1, hourlyRate: -20, increment: "6min", weeksPerYear: 0 });
checkFields("bh negative", bhNegative, { totalHours: 0, billableHours: 0, hourlyRate: 0, weeksPerYear: 1, utilizationPct: 0 });
const bhNaN = bh.computeBillableHours({ totalHours: Number.NaN, billableHours: Number.NaN, invoicedHours: Number.NaN, hourlyRate: Number.NaN, increment: "15min", weeksPerYear: Number.NaN });
checkFields("bh NaN", bhNaN, { totalHours: 0, billableHours: 0, hourlyRate: 0, weeksPerYear: 46, weeklyRevenue: 0 });
finite([
    ["bh zero total realization finite", bhZero.realizationPct],
    ["bh negative realization finite", bhNegative.realizationPct],
    ["bh NaN utilization finite", bhNaN.utilizationPct],
]);
const bhCsv = bh.buildBillableHoursCsv(bhBase).split("\r\n");
truthy([
    ["bh csv: header", bhCsv[0] === "Field,Value"],
    ["bh csv: utilization row", bhCsv.includes("Billable Utilization (%),75")],
    ["bh csv: realization row", bhCsv.includes("Realization Rate (%),90.17")],
    ["bh csv: annual revenue row", bhCsv.includes("Annualized Revenue (USD),186645")],
    ["bh csv: rounded invoiced row", bhCsv.includes("Rounded Invoiced Hours,27.1")],
    ["bh csv: escaping", bh.escapeCsvField("a,b") === '"a,b"'],
]);
const bhShare = bh.buildShareQuery({ totalHours: 40, billableHours: 30, invoicedHours: 27, hourlyRate: 150, increment: "6min", weeksPerYear: 46 });
truthy([
    ["bh share: total", bhShare.includes("total=40")],
    ["bh share: billable", bhShare.includes("billable=30")],
    ["bh share: invoiced", bhShare.includes("invoiced=27")],
    ["bh share: rate", bhShare.includes("rate=150")],
    ["bh share: increment", bhShare.includes("inc=6min")],
    ["bh share: weeks", bhShare.includes("weeks=46")],
]);

/* ==================== contractorVsEmployee ==================== */

check("cve: SS wage base 2026", cve.SS_WAGE_BASE_2026, 176100);
check("cve: employer FICA rate", cve.EMPLOYER_FICA_RATE, 0.0765);
check("cve: FUTA rate", cve.FUTA_RATE, 0.006);
check("cve: FUTA wage base", cve.FUTA_WAGE_BASE, 7000);
check("cve: default SUTA pct", cve.DEFAULT_SUTA_RATE_PCT, 2.7);
check("cve: csv filename", cve.CONTRACTOR_VS_EMPLOYEE_CSV_FILENAME, "contractor-vs-employee-cost-2026.csv");
checkFields("tax 100k", cve.computeEmployerTaxes(100000, 2.7), { socialSecurity: 6200, medicare: 1450, ficaTotal: 7650, futa: 42, suta: 189, total: 7881 });
checkFields("tax 300k", cve.computeEmployerTaxes(300000, 2.7), { socialSecurity: 10918.2, medicare: 4350, ficaTotal: 15268.2, futa: 42, suta: 189, total: 15499.2 });
checkFields("tax 5k", cve.computeEmployerTaxes(5000, 2.7), { socialSecurity: 310, medicare: 72.5, ficaTotal: 382.5, futa: 30, suta: 135, total: 547.5 });
check("tax at cap: 176100 social security", cve.computeEmployerTaxes(176100, 2.7).socialSecurity, 10918.2);
check("tax above cap: 176100.01 stays capped", cve.computeEmployerTaxes(176100.01, 2.7).socialSecurity, 10918.2);
check("tax custom suta 4%: suta", cve.computeEmployerTaxes(100000, 4).suta, 280);
check("tax zero: total zero", cve.computeEmployerTaxes(0, 2.7).total, 0);
check("tax negative: total zero", cve.computeEmployerTaxes(-50000, 2.7).total, 0);
check("tax NaN: total zero", cve.computeEmployerTaxes(Number.NaN, 2.7).total, 0);

const cveBase = cve.computeContractorVsEmployee({ w2Salary: 100000, healthInsurance: 7200, retirementMatchPct: 4, ptoDays: 15, equipmentSoftware: 1200, sutaRatePct: 2.7, contractorHourlyRate: 60, contractorHoursPerYear: 2080 });
checkFields("cve base", cveBase, {
    ficaTotal: 7650, payrollTaxTotal: 7881, retirementMatch: 4000, ptoCost: 5769.23, indirectTotal: 26050.23, totalEmployerCost: 126050.23,
    burdenRatePct: 26.05, multiplier: 1.261, baseHourly: 48.08, trueHourlyCost: 60.6, ptoHours: 120, productiveHours: 1960,
    productiveHourlyCost: 64.31, contractorAnnualCost: 124800, costDifference: -1250.23, cheaperOption: "contractor",
    breakevenContractorRate: 60.6, breakevenMultiplier: 1.26, rateGapPerHour: -0.6, withinTypicalMultiplier: true,
});
const cveHigh = cve.computeContractorVsEmployee({ w2Salary: 300000, healthInsurance: 0, retirementMatchPct: 0, ptoDays: 0, equipmentSoftware: 0, sutaRatePct: 2.7, contractorHourlyRate: 100, contractorHoursPerYear: 2080 });
checkFields("cve high", cveHigh, {
    ficaTotal: 15268.2, indirectTotal: 15499.2, totalEmployerCost: 315499.2, burdenRatePct: 5.17, baseHourly: 144.23,
    breakevenContractorRate: 151.68, breakevenMultiplier: 1.052, withinTypicalMultiplier: false,
});
const cveTie = cve.computeContractorVsEmployee({ w2Salary: 5000, healthInsurance: 0, retirementMatchPct: 0, ptoDays: 0, equipmentSoftware: 0, sutaRatePct: 0, contractorHourlyRate: 5412.5, contractorHoursPerYear: 1 });
checkFields("cve tie", cveTie, { totalEmployerCost: 5412.5, costDifference: 0, cheaperOption: "tie" });
const cveZero = cve.computeContractorVsEmployee({ w2Salary: 0 });
checkFields("cve zero", cveZero, { totalEmployerCost: 8400, burdenRatePct: 0, multiplier: 0, baseHourly: 0 });
const cveNegative = cve.computeContractorVsEmployee({ w2Salary: -100000, healthInsurance: -500, ptoDays: -3 });
checkFields("cve negative", cveNegative, { w2Salary: 0, healthInsurance: 0, ptoCost: 0, multiplier: 0 });
const cveNaN = cve.computeContractorVsEmployee({ w2Salary: Number.NaN, contractorHourlyRate: Number.NaN });
checkFields("cve NaN", cveNaN, { w2Salary: 0, contractorHourlyRate: 0 });
finite([
    ["cve zero breakeven multiplier finite", cveZero.breakevenMultiplier],
    ["cve NaN total cost finite", cveNaN.totalEmployerCost],
]);
const cveCsv = cve.buildContractorVsEmployeeCsv(cveBase).split("\r\n");
truthy([
    ["cve csv: header", cveCsv[0] === "Field,Value"],
    ["cve csv: fica row", cveCsv.includes("Employer FICA 7.65% (USD),7650")],
    ["cve csv: total row", cveCsv.includes("Total W-2 Employer Cost (USD),126050.23")],
    ["cve csv: breakeven multiplier row", cveCsv.includes("Breakeven 1099 Multiplier,1.26")],
    ["cve csv: typical multiplier row", cveCsv.includes("Within Typical 1.25x-1.40x Multiplier,Yes")],
    ["cve csv: cheaper option row", cveCsv.includes("Cheaper Option,contractor")],
    ["cve csv: escaping", cve.escapeCsvField('x"y') === '"x""y"'],
]);
const cveShare = cve.buildShareQuery({ w2Salary: 100000, healthInsurance: 7200, retirementMatchPct: 4, ptoDays: 15, equipmentSoftware: 1200, sutaRatePct: 2.7, contractorHourlyRate: 60, contractorHoursPerYear: 2080 });
truthy([
    ["cve share: salary", cveShare.includes("salary=100000")],
    ["cve share: health", cveShare.includes("health=7200")],
    ["cve share: match", cveShare.includes("match=4")],
    ["cve share: pto", cveShare.includes("pto=15")],
    ["cve share: equip", cveShare.includes("equip=1200")],
    ["cve share: suta", cveShare.includes("suta=2.7")],
    ["cve share: rate", cveShare.includes("rate=60")],
    ["cve share: hours", cveShare.includes("hours=2080")],
]);

/* ==================== employeeBurdenRate ==================== */

const profServices = ebr.INDUSTRY_BURDEN_BENCHMARKS.find((item) => item.industry === "Professional Services");
check("ebr: workdays per year", ebr.WORKDAYS_PER_YEAR, 260);
check("ebr: default payroll tax pct", ebr.DEFAULT_PAYROLL_TAX_PCT, 7.65);
check("ebr: default workers comp pct", ebr.DEFAULT_WORKERS_COMP_PCT, 1.5);
check("ebr: csv filename", ebr.EMPLOYEE_BURDEN_CSV_FILENAME, "employee-burden-rate.csv");
check("ebr: six industry benchmarks", ebr.INDUSTRY_BURDEN_BENCHMARKS.length, 6);
checkFields("ebr professional services benchmark", profServices, { midPct: 32, typicalMultiplier: 1.32 });

const ebrBase = ebr.computeEmployeeBurden({ annualSalary: 100000, payrollTaxPct: 7.65, workersCompPct: 1.5, healthInsurance: 7200, otherBenefits: 3000, ptoDays: 15, trainingTools: 1500, hoursPerWeek: 40 });
checkFields("ebr base", ebrBase, {
    payrollTaxes: 7650, workersComp: 1500, paidLeave: 5769.23, indirectTotal: 26619.23, burdenRatePct: 26.62, fullyLoadedCost: 126619.23,
    multiplier: 1.266, annualHours: 2080, baseHourly: 48.08, fullyLoadedHourly: 60.87, burdenPerHour: 12.79, monthlyLoadedCost: 10551.6,
});
check("ebr base: benchmark row count", ebrBase.benchmarkRows.length, 6);
check("ebr base: professional services within range", ebrBase.benchmarkRows.find((row) => row.industry === "Professional Services").status, "within");
check("ebr base: construction below range", ebrBase.benchmarkRows.find((row) => row.industry === "Construction").status, "below");

const ebrPureWage = ebr.computeEmployeeBurden({ annualSalary: 100000, payrollTaxPct: 0, workersCompPct: 0, healthInsurance: 0, otherBenefits: 0, ptoDays: 0, trainingTools: 0 });
checkFields("ebr pure wage", ebrPureWage, { indirectTotal: 0, burdenRatePct: 0, fullyLoadedCost: 100000, multiplier: 1 });
const ebrHighBurden = ebr.computeEmployeeBurden({ annualSalary: 100000, payrollTaxPct: 20, workersCompPct: 10, healthInsurance: 20000, otherBenefits: 5000, ptoDays: 30, trainingTools: 3000 });
truthy([
    ["ebr high: burden rate above 50%", ebrHighBurden.burdenRatePct > 50],
    ["ebr high: multiplier above 1.5", ebrHighBurden.multiplier > 1.5],
    ["ebr high: construction above range", ebrHighBurden.benchmarkRows.find((row) => row.industry === "Construction").status === "above"],
]);
const ebrZero = ebr.computeEmployeeBurden({ annualSalary: 0 });
checkFields("ebr zero", ebrZero, { burdenRatePct: 0, multiplier: 0, baseHourly: 0 });
const ebrNegative = ebr.computeEmployeeBurden({ annualSalary: -50000, healthInsurance: -100 });
checkFields("ebr negative", ebrNegative, { annualSalary: 0, healthInsurance: 0, multiplier: 0 });
const ebrNaN = ebr.computeEmployeeBurden({ annualSalary: Number.NaN, payrollTaxPct: Number.NaN, workersCompPct: Number.NaN, hoursPerWeek: Number.NaN });
checkFields("ebr NaN", ebrNaN, { annualSalary: 0, payrollTaxPct: 7.65, workersCompPct: 1.5, annualHours: 2080 });
finite([
    ["ebr zero fully loaded hourly finite", ebrZero.fullyLoadedHourly],
    ["ebr NaN multiplier finite", ebrNaN.multiplier],
]);
const ebrCsv = ebr.buildEmployeeBurdenCsv(ebrBase).split("\r\n");
truthy([
    ["ebr csv: header", ebrCsv[0] === "Field,Value"],
    ["ebr csv: burden rate row", ebrCsv.includes("Burden Rate (%),26.62")],
    ["ebr csv: multiplier row", ebrCsv.includes("Fully Loaded Multiplier,1.266")],
    ["ebr csv: fully loaded hourly row", ebrCsv.includes("Fully Loaded Hourly Cost (USD),60.87")],
    ["ebr csv: escaping", ebr.escapeCsvField("a\nb") === '"a\nb"'],
]);
const ebrShare = ebr.buildShareQuery({ annualSalary: 100000, payrollTaxPct: 7.65, workersCompPct: 1.5, healthInsurance: 7200, otherBenefits: 3000, ptoDays: 15, trainingTools: 1500 });
truthy([
    ["ebr share: salary", ebrShare.includes("salary=100000")],
    ["ebr share: tax", ebrShare.includes("tax=7.65")],
    ["ebr share: wc", ebrShare.includes("wc=1.5")],
    ["ebr share: health", ebrShare.includes("health=7200")],
    ["ebr share: benefits", ebrShare.includes("benefits=3000")],
    ["ebr share: pto", ebrShare.includes("pto=15")],
    ["ebr share: training", ebrShare.includes("training=1500")],
]);

/* ==================== Metadata (compiled registry) ==================== */

const newMetas = [
    ["percent-to-goal", metaExtra.PERCENT_TO_GOAL_META, "Percent to Goal Calculator – Track Target Progress & Gap"],
    ["billable-hours", metaExtra.BILLABLE_HOURS_META, "Billable Hours Calculator – Realization, Rate & Revenue"],
    ["contractor-vs-employee-cost", metaExtra.CONTRACTOR_VS_EMPLOYEE_META, "Contractor vs Employee Cost Calculator (2026 W-2 vs 1099)"],
    ["employee-burden-rate", metaExtra.EMPLOYEE_BURDEN_RATE_META, "Employee Burden Rate Calculator – Fully Loaded Labor Cost"],
];
for (const [slug, meta, expectedTitle] of newMetas) {
    truthy([
        [`meta ${slug}: metaTitle exact`, meta.metaTitle === expectedTitle],
        [`meta ${slug}: metaTitle <= 60 chars (${meta.metaTitle.length})`, meta.metaTitle.length <= 60],
        [`meta ${slug}: metaDescription >= 80 chars`, meta.metaDescription.length >= 80],
        [`meta ${slug}: keywords >= 5`, meta.keywords.length >= 5],
        [`meta ${slug}: registered in INDUSTRY_SUITE_META`, calculatorMeta.INDUSTRY_SUITE_META[slug] === meta],
    ]);
}
const p2gMeta = metaExtra.PERCENT_TO_GOAL_META;
const p2gSurface = [p2gMeta.metaTitle, p2gMeta.metaDescription, p2gMeta.subtitle, p2gMeta.titlePrefix, p2gMeta.titleSuffix, p2gMeta.badgeText, ...p2gMeta.keywords].join(" ").toLowerCase();
truthy([["meta percent-to-goal: forbidden word percentage absent from title/desc/keywords", !p2gSurface.includes("percentage")]]);

const constructionMeta = calculatorMeta.INDUSTRY_SUITE_META.construction;
check("meta construction: H1 prefix", constructionMeta.titlePrefix, "Construction");
check("meta construction: H1 text", `${constructionMeta.titlePrefix} ${constructionMeta.titleSuffix ?? "Productivity Calculator"}`, "Construction Productivity Calculator");
truthy([["meta construction: metaTitle <= 60 chars", constructionMeta.metaTitle.length <= 60]]);
const technicianMeta = calculatorMeta.INDUSTRY_SUITE_META.technician;
check("meta technician: metaTitle exact", technicianMeta.metaTitle, "Technician Productivity Calculator | Flat-Rate Efficiency");
truthy([["meta technician: metaTitle <= 60 chars", technicianMeta.metaTitle.length <= 60]]);
check("meta technician: H1 text", `${technicianMeta.titlePrefix} ${technicianMeta.titleSuffix ?? "Productivity Calculator"}`, "Technician Productivity Calculator");

/* ==================== Static registration files ==================== */

function checkStaticFiles() {
    const sitemap = fs.readFileSync(path.join(root, "public", "sitemap.xml"), "utf8");
    const llms = fs.readFileSync(path.join(root, "public", "llms.txt"), "utf8");
    const industries = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "industries.json"), "utf8"));
    const metaSrc = fs.readFileSync(path.join(root, "src", "lib", "calculatorMeta.ts"), "utf8");
    const metaExtraSrc = fs.readFileSync(path.join(root, "src", "lib", "calculatorMetaExtra.ts"), "utf8");
    const loadersSrc = fs.readFileSync(path.join(root, "src", "lib", "calculatorSeoLoaders.ts"), "utf8");
    const clientSrc = fs.readFileSync(path.join(root, "src", "components", "IndustrySuiteCalculatorClient.tsx"), "utf8");
    const faqIndexSrc = fs.readFileSync(path.join(root, "src", "lib", "schemas", "faqs", "index.ts"), "utf8");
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
        ["calculatorMetaExtra: PERCENT_TO_GOAL_META export", metaExtraSrc.includes("export const PERCENT_TO_GOAL_META")],
        ["calculatorMetaExtra: BILLABLE_HOURS_META export", metaExtraSrc.includes("export const BILLABLE_HOURS_META")],
        ["calculatorMetaExtra: CONTRACTOR_VS_EMPLOYEE_META export", metaExtraSrc.includes("export const CONTRACTOR_VS_EMPLOYEE_META")],
        ["calculatorMetaExtra: EMPLOYEE_BURDEN_RATE_META export", metaExtraSrc.includes("export const EMPLOYEE_BURDEN_RATE_META")],
    ]);
}

if (!libOnly) checkStaticFiles();

/* ==================== Build artifact (SSR HTML) assertions ==================== */

const readText = (filePath) => fs.readFileSync(filePath, "utf8");
const countOccurrences = (haystack, needle) => haystack.split(needle).length - 1;

function decodeEntities(text) {
    return text.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}
function extractTitle(html) {
    const match = html.match(/<title>([^<]*)<\/title>/);
    return match ? decodeEntities(match[1]).trim() : "";
}
function extractH1(html) {
    const match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    return match ? decodeEntities(match[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() : "";
}
function extractMetaDescription(html) {
    const match = html.match(/<meta name="description" content="([^"]*)"/);
    return match ? decodeEntities(match[1]) : "";
}
function walkFiles(dir, extension, sink) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkFiles(full, extension, sink);
        else if (entry.name.endsWith(extension)) sink.push(full);
    }
}

const PAGES = [
    {
        slug: "percent-to-goal",
        expectedTitle: "Percent to Goal Calculator – Track Target Progress & Gap",
        forbiddenTitleWords: ["percentage"],
        expectedH1: "Percent to Goal Calculator",
        forbiddenH1Words: ["percentage"],
        faqCount: 8,
        requiredInputTypes: ["number", "text"],
        requiredLinks: ["/calculator/productivity-index", "/calculator/billable-hours", "/calculator/employee"],
        requiredPhrases: ["Percent to Goal", "Planning estimate only", "Multi-goal progress table", "Export multi-goal CSV", "Expected progress"],
    },
    {
        slug: "billable-hours",
        expectedTitle: "Billable Hours Calculator – Realization, Rate & Revenue",
        forbiddenTitleWords: [],
        expectedH1: "Billable Hours Calculator",
        forbiddenH1Words: [],
        faqCount: 8,
        requiredInputTypes: ["number"],
        requiredLinks: ["/calculator/percent-to-goal", "/calculator/hours-tracker", "/calculator/employee"],
        requiredPhrases: ["Billable utilization", "Realization rate", "6-minute", "15-minute", "Export CSV", "Planning estimate only"],
    },
    {
        slug: "contractor-vs-employee-cost",
        expectedTitle: "Contractor vs Employee Cost Calculator (2026 W-2 vs 1099)",
        forbiddenTitleWords: [],
        expectedH1: "Contractor vs Employee Cost Calculator",
        forbiddenH1Words: [],
        faqCount: 8,
        requiredInputTypes: ["number"],
        requiredLinks: ["/calculator/employee-burden-rate", "/calculator/cost-of-an-employee", "/calculator/take-home-pay"],
        requiredPhrases: ["Informational estimate only, not tax or legal advice", "176,100", "Breakeven 1099 rate", "Export CSV"],
    },
    {
        slug: "employee-burden-rate",
        expectedTitle: "Employee Burden Rate Calculator – Fully Loaded Labor Cost",
        forbiddenTitleWords: [],
        expectedH1: "Employee Burden Rate Calculator",
        forbiddenH1Words: [],
        faqCount: 8,
        requiredInputTypes: ["number"],
        requiredLinks: ["/calculator/contractor-vs-employee-cost", "/calculator/cost-of-an-employee", "/calculator/employee"],
        requiredPhrases: ["Burden rate", "Fully loaded hourly cost", "Industry burden rate benchmarks", "Export CSV"],
    },
    {
        slug: "construction",
        expectedTitle: "Construction Productivity Calculator | Labor & Crew Rate",
        forbiddenTitleWords: [],
        expectedH1: "Construction Productivity Calculator",
        forbiddenH1Words: [],
        faqCount: 10,
        requiredInputTypes: ["number"],
        requiredLinks: ["/calculator/labor", "/calculator/employee"],
        requiredPhrases: ["Construction Labor Output Ratio", "Masonry Productivity Benchmarks", "Weather Delay Discount", "How to Use the Construction Productivity Calculator"],
    },
    {
        slug: "welding",
        expectedTitle: "Welding Productivity Calculator | Deposition Rate & AWS",
        forbiddenTitleWords: [],
        expectedH1: "Welding Productivity Calculator",
        forbiddenH1Words: [],
        faqCount: 6,
        requiredInputTypes: ["number"],
        requiredLinks: [],
        requiredPhrases: ["Welding Deposition Rate Formula", "Deposition Rate (lb/hr) × Operating Factor", "Typical Operating Factor", "welding productivity calculator"],
    },
    {
        slug: "technician",
        expectedTitle: "Technician Productivity Calculator | Flat-Rate Efficiency",
        forbiddenTitleWords: [],
        expectedH1: "Technician Productivity Calculator",
        forbiddenH1Words: [],
        faqCount: 6,
        requiredInputTypes: ["range"],
        requiredLinks: ["/calculator/labor", "/calculator/employee"],
        requiredPhrases: ["Automotive vs HVAC vs Field Service Technician", "Flat-Rate Efficiency Comparison", "Residential HVAC", "Fleet Diesel"],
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
        ]);
        for (const word of page.forbiddenTitleWords) truthy([[`html ${page.slug}: title must not contain "${word}"`, !title.toLowerCase().includes(word)]]);
        for (const word of page.forbiddenH1Words) truthy([[`html ${page.slug}: h1 must not contain "${word}"`, !h1.toLowerCase().includes(word)]]);
        for (const inputType of page.requiredInputTypes) truthy([[`html ${page.slug}: interactive ${inputType} input`, inputType === "number" ? (/type="number"/.test(html) || /inputmode="(?:decimal|numeric)"/i.test(html)) : html.includes(`type="${inputType}"`)]]);
        for (const link of page.requiredLinks) truthy([[`html ${page.slug}: internal link ${link}`, html.includes(`href="${link}"`)]]);
        for (const phrase of page.requiredPhrases) truthy([[`html ${page.slug}: required phrase "${phrase}"`, html.includes(phrase)]]);
    }

    const p2gHtml = readText(path.join(htmlDir, "calculator", "percent-to-goal.html"));
    const p2gDescription = extractMetaDescription(p2gHtml);
    truthy([
        ["html percent-to-goal: meta description present", p2gDescription.length > 0],
        ["html percent-to-goal: meta description must not contain percentage", !p2gDescription.toLowerCase().includes("percentage")],
    ]);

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
