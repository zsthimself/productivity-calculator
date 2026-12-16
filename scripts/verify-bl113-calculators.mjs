/**
 * @INPUT: src/lib/militaryPay2027.ts 与 src/lib/hoursTracker.ts（经 tsc 编译到系统临时目录后动态 import）
 * @OUTPUT: 退出码 0 = 全部断言通过；非 0 = 至少一条断言失败（供变异测试判定 KILLED）
 * @POS: scripts/ 的离线回归测试，不进入线上 bundle；覆盖正常 / 边界 / 0 值 / 跨午夜 / 异常输入 / CSV 转义
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释。
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "bl113-verify-"));

const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");
execFileSync(
    process.execPath,
    [
        tsc,
        "--module",
        "esnext",
        "--target",
        "es2022",
        "--moduleResolution",
        "bundler",
        "--strict",
        "--skipLibCheck",
        "--outDir",
        outDir,
        path.join(root, "src", "lib", "militaryPay2027.ts"),
        path.join(root, "src", "lib", "hoursTracker.ts"),
    ],
    { stdio: "inherit" }
);
fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "module" }));

const mil = await import(pathToFileURL(path.join(outDir, "militaryPay2027.js")).href);
const hrs = await import(pathToFileURL(path.join(outDir, "hoursTracker.js")).href);

let passed = 0;
const failures = [];

function check(name, actual, expected) {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (ok) {
        passed += 1;
    } else {
        failures.push(`${name}: expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
    }
}

function checkTrue(name, value) {
    check(name, Boolean(value), true);
}

/* ---------------- military pay: longevity tiers ---------------- */
check("tier: 0 years", mil.resolveTierIndex(0), 0);
check("tier: exactly 2 years stays in <=2 column", mil.resolveTierIndex(2), 0);
check("tier: 2.5 years", mil.resolveTierIndex(2.5), 1);
check("tier: exactly 3 years", mil.resolveTierIndex(3), 1);
check("tier: 3.5 years", mil.resolveTierIndex(3.5), 2);
check("tier: exactly 12 years", mil.resolveTierIndex(12), 6);
check("tier: 12.5 years", mil.resolveTierIndex(12.5), 7);
check("tier: 40 years clamps to over 30", mil.resolveTierIndex(40), 11);
check("tier: 99 years clamps to over 30", mil.resolveTierIndex(99), 11);
check("tier: negative years", mil.resolveTierIndex(-5), 0);
check("tier: NaN years", mil.resolveTierIndex(Number.NaN), 0);

/* ---------------- military pay: base table ---------------- */
check("base: E-1 at 0 years", mil.resolveBasePay("E-1", 0).base2026Monthly, 2407);
check("base: E-5 at exactly 6 years uses over-4 column", mil.resolveBasePay("E-5", 6).base2026Monthly, 3947);
check("base: E-5 at 6.5 years uses over-6 column", mil.resolveBasePay("E-5", 6.5).base2026Monthly, 4110);
check("base: O-10 at 25 years", mil.resolveBasePay("O-10", 25).base2026Monthly, 18999);
check("base: unknown grade is zero", mil.resolveBasePay("X-9", 5).base2026Monthly, 0);
const e9early = mil.resolveBasePay("E-9", 2);
check("base: E-9 under 10 years falls forward", e9early.base2026Monthly, 6910);
check("base: E-9 under 10 years is flagged adjusted", e9early.adjusted, true);
check("base: E-9 under 10 years lands on over-10 column", e9early.tierIndex, 6);
const e9normal = mil.resolveBasePay("E-9", 25);
check("base: E-9 at 25 years is not adjusted", e9normal.adjusted, false);

/* ---------------- military pay: raise math ---------------- */
check("raise: 2407 at 3.8%", mil.applyRaise(2407, 3.8), 2498);
check("raise: 2698 at 3.8% rounds up", mil.applyRaise(2698, 3.8), 2801);
check("raise: 0% is identity", mil.applyRaise(5222, 0), 5222);
check("raise: negative percent clamps to 0%", mil.applyRaise(5222, -10), 5222);
check("raise: absurd percent clamps to 25%", mil.applyRaise(1000, 1000), 1250);
check("raise: zero base", mil.applyRaise(0, 4.5), 0);

/* ---------------- military pay: full computation ---------------- */
const e5 = mil.computeMilitaryPay({
    grade: "E-5",
    years: 6.5,
    raisePercent: 4.0,
    withDependents: false,
    bahMonthly: 2200,
    filingStatus: "single",
});
check("compute: 2026 base", e5.base2026Monthly, 4110);
check("compute: 2027 base", e5.base2027Monthly, 4274);
check("compute: monthly increase", e5.monthlyIncrease, 164);
check("compute: annual increase", e5.annualIncrease, 1968);
check("compute: BAH excluded without dependents", e5.bahMonthly, 0);
check("compute: enlisted BAS 2026", e5.bas2026Monthly, 476.95);
check("compute: enlisted BAS 2027", e5.bas2027Monthly, 496.03);
check("compute: allowances monthly", e5.allowancesMonthly, 496.03);
check("compute: gross monthly", e5.grossMonthly, 4770.03);
checkTrue("compute: net monthly is positive", e5.netMonthly > 0);
checkTrue("compute: net below gross", e5.netMonthly < e5.grossMonthly);

const withDeps = mil.computeMilitaryPay({
    grade: "O-3",
    years: 10.5,
    raisePercent: 4.5,
    withDependents: true,
    bahMonthly: 2400,
    filingStatus: "married",
});
check("compute: O-3 at 10.5 years base", withDeps.base2026Monthly, 8376);
check("compute: officer BAS 2026", withDeps.bas2026Monthly, 328.48);
check("compute: BAH included with dependents", withDeps.bahMonthly, 2400);

const guarded = mil.computeMilitaryPay({
    grade: "E-1",
    years: -4,
    raisePercent: -5,
    withDependents: true,
    bahMonthly: -900,
    filingStatus: "single",
});
check("guard: negative years clamp to tier 0", guarded.tierIndex, 0);
check("guard: negative raise clamps to 0", guarded.base2027Monthly, 2407);
check("guard: negative BAH clamps to 0", guarded.bahMonthly, 0);
check("guard: zero raise means zero increase", guarded.monthlyIncrease, 0);

const unknown = mil.computeMilitaryPay({
    grade: "Z-1",
    years: 5,
    raisePercent: 4,
    withDependents: true,
    bahMonthly: 1000,
    filingStatus: "single",
});
check("guard: unknown grade yields zero base", unknown.base2026Monthly, 0);
check("guard: unknown grade has no taxable pay", unknown.taxableAnnual, 0);
check("guard: unknown grade pays no income tax", unknown.federalTaxAnnual, 0);

/* ---------------- military pay: tax estimate ---------------- */
check("tax: zero income", mil.estimateFederalTax(0, "single"), 0);
check("tax: income equal to standard deduction", mil.estimateFederalTax(16100, "single"), 0);
check("tax: 30000 single", mil.estimateFederalTax(30000, "single"), 1420);
check("tax: negative income", mil.estimateFederalTax(-500, "single"), 0);
check("tax: married 70000", mil.estimateFederalTax(70000, "married"), 4040);
checkTrue("tax: married filing is not higher than single", mil.estimateFederalTax(70000, "married") < mil.estimateFederalTax(70000, "single"));
check("fica: zero", mil.estimateFica(0), 0);
checkTrue("fica: capped social security", mil.estimateFica(400000) < 400000 * 0.0765);

/* ---------------- military pay: CSV ---------------- */
const csv = mil.buildMilitaryPayCsv(4.5);
const csvLines = csv.split("\r\n");
check("csv: header mentions the raise", csvLines[0].includes("2027 Monthly Basic Pay at 4.5%"), true);
check("csv: first data row", csvLines[1], "E-1,Enlisted,2 or less,2407,2515,108,1296,4.49");
check("csv: last row is O-3E over 30", csvLines[csvLines.length - 1].startsWith("O-3E,Officer (prior enlisted),Over 30,"), true);
checkTrue("csv: no blank-cell rows leaked", !csvLines.some((line) => line.includes(",,")));
check("csv: escaping quotes", mil.escapeCsvField('a"b,c'), '"a""b,c"');
check("csv: escaping newline", mil.escapeCsvField("a\nb"), '"a\nb"');
check("csv: plain value untouched", mil.escapeCsvField("E-7"), "E-7");
check("csv: filename", mil.MILITARY_PAY_CSV_FILENAME, "military-pay-chart-2027.csv");

/* ---------------- hours tracker: clock parsing ---------------- */
check("clock: 09:30", hrs.parseClock("09:30"), 570);
check("clock: 00:00", hrs.parseClock("00:00"), 0);
check("clock: 23:59", hrs.parseClock("23:59"), 1439);
check("clock: 24:00 invalid", hrs.parseClock("24:00"), null);
check("clock: 9:30 invalid", hrs.parseClock("9:30"), null);
check("clock: garbage invalid", hrs.parseClock("abc"), null);
check("clock: non-string invalid", hrs.parseClock(930), null);

/* ---------------- hours tracker: shifts ---------------- */
const day = hrs.computeShiftMinutes("09:00", "17:00");
check("shift: same-day gross", day.grossMinutes, 480);
check("shift: same-day not overnight", day.crossedMidnight, false);
check("shift: same-day valid", day.valid, true);

const overnight = hrs.computeShiftMinutes("22:00", "02:30");
check("shift: cross-midnight gross", overnight.grossMinutes, 270);
check("shift: cross-midnight flag", overnight.crossedMidnight, true);

const zero = hrs.computeShiftMinutes("09:00", "09:00");
check("shift: identical times are zero length", zero.grossMinutes, 0);
check("shift: identical times are valid", zero.valid, true);

const bad = hrs.computeShiftMinutes("bad", "10:00");
check("shift: malformed start invalid", bad.valid, false);
check("shift: malformed start is zero", bad.grossMinutes, 0);

/* ---------------- hours tracker: break clamping ---------------- */
check("break: negative clamps to zero", hrs.clampBreakMinutes(-20, 480), 0);
check("break: over-long clamps to gross", hrs.clampBreakMinutes(600, 480), 480);
check("break: NaN clamps to zero", hrs.clampBreakMinutes(Number.NaN, 480), 0);
check("break: normal value kept", hrs.clampBreakMinutes(30, 480), 30);
check("break: zero gross", hrs.clampBreakMinutes(30, 0), 0);

/* ---------------- hours tracker: entries and totals ---------------- */
const entry = hrs.computeEntry({
    id: "a",
    date: "2026-12-16",
    task: "Implementation",
    start: "09:00",
    end: "17:00",
    breakMinutes: 30,
    billable: true,
    hourlyRate: 100,
});
check("entry: gross", entry.grossMinutes, 480);
check("entry: break", entry.breakMinutes, 30);
check("entry: net", entry.netMinutes, 450);
check("entry: decimal hours", entry.decimalHours, 7.5);
check("entry: amount", entry.amount, 750);
check("entry: no error", entry.error, null);

const nonBillable = hrs.computeEntry({
    id: "b",
    date: "2026-12-16",
    task: "Internal",
    start: "09:00",
    end: "11:00",
    breakMinutes: 0,
    billable: false,
    hourlyRate: 100,
});
check("entry: non-billable amount", nonBillable.amount, 0);
check("entry: non-billable net", nonBillable.netMinutes, 120);

const invalid = hrs.computeEntry({
    id: "c",
    date: "",
    task: "",
    start: "oops",
    end: "17:00",
    breakMinutes: 10,
    billable: true,
    hourlyRate: 50,
});
check("entry: invalid time net", invalid.netMinutes, 0);
checkTrue("entry: invalid time carries an error", typeof invalid.error === "string" && invalid.error.length > 0);

const summary = hrs.summarizeEntries([
    { id: "1", date: "2026-12-14", task: "A", start: "09:00", end: "17:00", breakMinutes: 30, billable: true, hourlyRate: 100 },
    { id: "2", date: "2026-12-15", task: "B", start: "22:00", end: "02:00", breakMinutes: 0, billable: true, hourlyRate: 120 },
    { id: "3", date: "2026-12-16", task: "C", start: "10:00", end: "12:00", breakMinutes: 0, billable: false, hourlyRate: 100 },
]);
check("summary: entry count", summary.entryCount, 3);
check("summary: total minutes", summary.totalMinutes, 450 + 240 + 120);
check("summary: total HH:MM", summary.totalHHMM, "13:30");
check("summary: total decimal", summary.totalDecimalHours, 13.5);
check("summary: billable minutes", summary.billableMinutes, 690);
check("summary: billable HH:MM", summary.billableHHMM, "11:30");
check("summary: billable amount", summary.billableAmount, 750 + 480);
check("summary: empty input", hrs.summarizeEntries([]).totalMinutes, 0);
check("summary: null input", hrs.summarizeEntries(null).entryCount, 0);

/* ---------------- hours tracker: formatting ---------------- */
check("format: 450 minutes", hrs.formatHHMM(450), "07:30");
check("format: 0 minutes", hrs.formatHHMM(0), "00:00");
check("format: negative minutes", hrs.formatHHMM(-30), "00:00");
check("decimal: 450", hrs.toDecimalHours(450), 7.5);
check("decimal: 0", hrs.toDecimalHours(0), 0);

/* ---------------- hours tracker: CSV ---------------- */
const hoursCsv = hrs.buildHoursCsv([
    { id: "1", date: "2026-12-16", task: 'Client "A", discovery', start: "09:00", end: "17:00", breakMinutes: 30, billable: true, hourlyRate: 100 },
]);
const hoursLines = hoursCsv.split("\r\n");
check("hours csv: header", hoursLines[0], "Date,Task,Start,End,Break (min),Net Hours (HH:MM),Net Hours (decimal),Billable,Hourly Rate (USD),Amount (USD)");
check("hours csv: quoted task", hoursLines[1], '2026-12-16,"Client ""A"", discovery",09:00,17:00,30,07:30,7.5,yes,100,750');
check("hours csv: totals row", hoursLines[2], "TOTAL,,,,,07:30,7.5,,,750");
check("hours csv: filename", hrs.HOURS_TRACKER_CSV_FILENAME, "hours-tracker-timesheet.csv");
check("hours csv: escaping", hrs.escapeCsvField('a"b,c'), '"a""b,c"');
check("hours csv: boolean escaping", hrs.escapeCsvField(true), "true");

const summaryText = hrs.buildSummaryText(summary);
checkTrue("summary text: contains total", summaryText.includes("13:30"));
checkTrue("summary text: contains billable amount", summaryText.includes("1230.00"));

const sample = hrs.createSampleWeek();
check("sample week: six entries", sample.length, 6);
checkTrue("sample week: includes an overnight shift", sample.some((row) => hrs.computeShiftMinutes(row.start, row.end).crossedMidnight));

/* ---------------- report ---------------- */
fs.rmSync(outDir, { recursive: true, force: true });

if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} assertion(s) (${passed} passed):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
}

console.log(`OK: ${passed} assertions passed`);
