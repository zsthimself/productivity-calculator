/**
 * @INPUT: src/lib/lotteryTax.ts 与 src/lib/dimensionalWeight.ts（经 tsc 编译到系统临时目录后动态 import）；支持 --src <目录> 覆盖源码目录（变异测试用）
 * @OUTPUT: 退出码 0 = 全部断言通过；非 0 = 至少一条断言失败（供变异测试判定 KILLED）
 * @POS: scripts/ 的离线回归测试，不进入线上 bundle；覆盖正常档位 / 0 值 / 负数 / NaN / 免税州 vs 高税州 / 一次性 vs 30 年年金守恒 / 公英制换算与向上取整 / 计费重边界 / CSV 转义
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释。
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const srcFlagIndex = process.argv.indexOf("--src");
const srcDir = srcFlagIndex > -1 && process.argv[srcFlagIndex + 1] ? path.resolve(process.argv[srcFlagIndex + 1]) : path.join(root, "src", "lib");
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "bl113p2-verify-"));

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
        path.join(srcDir, "lotteryTax.ts"),
        path.join(srcDir, "dimensionalWeight.ts"),
    ],
    { stdio: "inherit" }
);
fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "module" }));

const lot = await import(pathToFileURL(path.join(outDir, "lotteryTax.js")).href);
const dim = await import(pathToFileURL(path.join(outDir, "dimensionalWeight.js")).href);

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

function checkApprox(name, actual, expected, tolerance = 0.01) {
    const ok = Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance;
    if (ok) {
        passed += 1;
    } else {
        failures.push(`${name}: expected ~${expected} (+/-${tolerance}) but got ${actual}`);
    }
}

/* ================= lottery tax: state table ================= */
check("states: 50 states plus DC", lot.STATE_LOTTERY_TAXES.length, 51);
check("states: codes are unique", new Set(lot.STATE_LOTTERY_TAXES.map((s) => s.code)).size, 51);
check("state: TX has no income tax", lot.resolveState("TX").noIncomeTax, true);
check("state: TX rate is zero", lot.resolveState("TX").rate, 0);
check("state: CA exempts lottery winnings", lot.resolveState("CA").lotteryExempt, true);
check("state: CA rate is zero", lot.resolveState("CA").rate, 0);
check("state: DE exempts lottery winnings", lot.resolveState("DE").lotteryExempt, true);
check("state: NY rate", lot.resolveState("NY").rate, 0.109);
check("state: lowercase lookup works", lot.resolveState("ny").code, "NY");
check("state: unknown code returns null", lot.resolveState("ZZ"), null);
check("state: non-string returns null", lot.resolveState(42), null);
check("rate: tax-free state", lot.resolveStateRate("FL"), 0);
check("rate: exempt state", lot.resolveStateRate("CA"), 0);
check("rate: high tax state", lot.resolveStateRate("NY"), 0.109);
check("rate: unknown state is zero", lot.resolveStateRate("ZZ"), 0);

/* ================= lottery tax: federal brackets ================= */
check("marginal: zero income", lot.federalMarginalRate(0, "single"), 0);
check("marginal: at standard deduction", lot.federalMarginalRate(16100, "single"), 0);
check("marginal: below standard deduction", lot.federalMarginalRate(10000, "single"), 0);
check("marginal: 100000 single", lot.federalMarginalRate(100000, "single"), 0.22);
check("marginal: 10M single is top bracket", lot.federalMarginalRate(10_000_000, "single"), 0.37);
check("marginal: 10M married is top bracket", lot.federalMarginalRate(10_000_000, "married"), 0.37);
check("marginal: negative income", lot.federalMarginalRate(-500, "single"), 0);
check("marginal: NaN income", lot.federalMarginalRate(Number.NaN, "single"), 0);
check("tax: zero income", lot.estimateFederalTax(0, "single"), 0);
check("tax: income equal to standard deduction", lot.estimateFederalTax(16100, "single"), 0);
check("tax: 30000 single", lot.estimateFederalTax(30000, "single"), 1420);
check("tax: negative income", lot.estimateFederalTax(-500, "single"), 0);
check("tax: NaN income", lot.estimateFederalTax(Number.NaN, "single"), 0);
checkTrue("tax: married 70000 below single", lot.estimateFederalTax(70000, "married") < lot.estimateFederalTax(70000, "single"));

/* ================= lottery tax: lump sum ================= */
const lumpTx = lot.computeLumpSum({ jackpot: 100_000_000, cashRatio: 0.52, stateCode: "TX", filingStatus: "single" });
check("lump: cash option", lumpTx.cashOption, 52_000_000);
check("lump: 24% withholding", lumpTx.federalWithholding, 12_480_000);
check("lump: actual federal tax", lumpTx.federalTaxActual, 19_190_000);
check("lump: federal shortfall", lumpTx.federalShortfall, 6_710_000);
check("lump: top marginal rate", lumpTx.federalMarginalRate, 0.37);
check("lump: tax-free state pays no state tax", lumpTx.stateTax, 0);
check("lump: net cash", lumpTx.netCash, 32_810_000);
checkApprox("lump: effective tax rate", lumpTx.effectiveTaxRate, 0.36904, 0.0001);
checkTrue("lump: withholding is never the final bill", lumpTx.federalShortfall > 0);

const lumpNy = lot.computeLumpSum({ jackpot: 100_000_000, cashRatio: 0.52, stateCode: "NY", filingStatus: "single" });
check("lump NY: state rate", lumpNy.stateRate, 0.109);
check("lump NY: state tax", lumpNy.stateTax, 5_668_000);
checkTrue("lump NY: net below tax-free state", lumpNy.netCash < lumpTx.netCash);

const lumpMarried = lot.computeLumpSum({ jackpot: 100_000_000, cashRatio: 0.52, stateCode: "TX", filingStatus: "married" });
checkTrue("lump married: federal tax not higher than single", lumpMarried.federalTaxActual <= lumpTx.federalTaxActual);

const zeroLump = lot.computeLumpSum({ jackpot: 0, cashRatio: 0.52, stateCode: "TX", filingStatus: "single" });
check("guard: zero jackpot cash option", zeroLump.cashOption, 0);
check("guard: zero jackpot net", zeroLump.netCash, 0);
check("guard: zero jackpot effective rate", zeroLump.effectiveTaxRate, 0);
const negativeLump = lot.computeLumpSum({ jackpot: -5_000_000, cashRatio: 0.52, stateCode: "NY", filingStatus: "single" });
check("guard: negative jackpot clamps to zero", negativeLump.netCash, 0);
const nanLump = lot.computeLumpSum({ jackpot: Number.NaN, cashRatio: Number.NaN, stateCode: "NY", filingStatus: "single" });
check("guard: NaN jackpot clamps to zero", nanLump.cashOption, 0);
const ratioLump = lot.computeLumpSum({ jackpot: 1_000_000, cashRatio: 5, stateCode: "TX", filingStatus: "single" });
check("guard: cash ratio clamps to 1", ratioLump.cashOption, 1_000_000);
const ratioZero = lot.computeLumpSum({ jackpot: 1_000_000, cashRatio: 0, stateCode: "TX", filingStatus: "single" });
check("guard: cash ratio zero yields zero cash", ratioZero.cashOption, 0);
check("guard: cash ratio zero yields zero net", ratioZero.netCash, 0);

/* ================= lottery tax: annuity ================= */
const annuity = lot.computeAnnuity({ jackpot: 100_000_000, cashRatio: 0.52, stateCode: "TX", filingStatus: "single" });
check("annuity: 30 rows", annuity.rows.length, 30);
check("annuity: years", annuity.years, 30);
check("annuity: growth", annuity.growth, 0.05);
check("annuity: gross total conserves the jackpot", annuity.grossTotal, 100_000_000);
checkTrue("annuity: first payment is about one and a half million", annuity.firstPayment > 1_500_000 && annuity.firstPayment < 1_510_000);
checkTrue("annuity: payments increase", annuity.rows[1].grossPayment > annuity.rows[0].grossPayment);
checkTrue("annuity: last payment is the largest", annuity.rows[29].grossPayment > annuity.rows[0].grossPayment);
check("annuity: sum of rows equals total", annuity.rows.reduce((sum, row) => sum + row.grossPayment, 0), annuity.grossTotal);
check("annuity: sum of net rows equals net total", annuity.rows.reduce((sum, row) => sum + row.netPayment, 0), annuity.netTotal);
check("annuity: sum of state rows equals state total", annuity.rows.reduce((sum, row) => sum + row.stateTax, 0), annuity.stateTaxTotal);
check("annuity: tax-free state has zero state tax", annuity.stateTaxTotal, 0);
checkTrue("annuity: net total below gross total", annuity.netTotal < annuity.grossTotal);
checkTrue("annuity: shortfall is positive", annuity.federalShortfallTotal > 0);

const flatAnnuity = lot.computeAnnuity({ jackpot: 30_000_000, cashRatio: 0.5, stateCode: "CA", filingStatus: "single", annuityYears: 30, annuityGrowth: 0 });
check("annuity flat: conserves the jackpot", flatAnnuity.grossTotal, 30_000_000);
check("annuity flat: first payment is one thirtieth", flatAnnuity.firstPayment, 1_000_000);
check("annuity flat: exempt state pays no state tax", flatAnnuity.stateTaxTotal, 0);

const singleYear = lot.computeAnnuity({ jackpot: 5_000_000, cashRatio: 0.5, stateCode: "NY", filingStatus: "single", annuityYears: 1 });
check("annuity: one year has one row", singleYear.rows.length, 1);
check("annuity: one year conserves the jackpot", singleYear.grossTotal, 5_000_000);

const zeroAnnuity = lot.computeAnnuity({ jackpot: 0, cashRatio: 0.52, stateCode: "TX", filingStatus: "single" });
check("guard: zero jackpot annuity total", zeroAnnuity.grossTotal, 0);
check("guard: zero jackpot annuity rows", zeroAnnuity.rows.length, 30);
check("guard: zero jackpot first payment", zeroAnnuity.firstPayment, 0);

const nyAnnuity = lot.computeAnnuity({ jackpot: 100_000_000, cashRatio: 0.52, stateCode: "NY", filingStatus: "single" });
checkTrue("annuity NY: state tax is positive", nyAnnuity.stateTaxTotal > 0);
checkTrue("annuity NY: net below tax-free state", nyAnnuity.netTotal < annuity.netTotal);

check("first payment: zero growth", lot.firstAnnuityPayment(30_000_000, 30, 0), 1_000_000);
check("first payment: zero jackpot", lot.firstAnnuityPayment(0, 30, 0.05), 0);
check("first payment: negative jackpot", lot.firstAnnuityPayment(-100, 30, 0.05), 0);

/* ================= lottery tax: comparison and ladder ================= */
const comparison = lot.comparePayouts({ jackpot: 100_000_000, cashRatio: 0.52, stateCode: "TX", filingStatus: "single" });
check("compare: state code", comparison.state.code, "TX");
check("compare: net difference is lump minus annuity", comparison.netDifference, comparison.lump.netCash - comparison.annuity.netTotal);
const unknownComparison = lot.comparePayouts({ jackpot: 1_000_000, cashRatio: 0.5, stateCode: "ZZ", filingStatus: "single" });
check("compare: unknown state falls back", unknownComparison.state.code, "US");
check("compare: unknown state pays no state tax", unknownComparison.lump.stateTax, 0);

const ladder = lot.buildAmountLadder({ jackpot: 1, cashRatio: 0.52, stateCode: "NY", filingStatus: "single" });
check("ladder: six presets", ladder.length, 6);
check("ladder: first jackpot", ladder[0].jackpot, 1_000_000);
check("ladder: last jackpot", ladder[5].jackpot, 1_000_000_000);
checkTrue("ladder: lump net grows", ladder[1].lumpNet > ladder[0].lumpNet);
checkTrue("ladder: annuity net grows", ladder[1].annuityNetTotal > ladder[0].annuityNetTotal);
checkTrue("ladder: shortfall grows", ladder[1].lumpFederalShortfall > ladder[0].lumpFederalShortfall);

/* ================= lottery tax: CSV and share URL ================= */
const stateCsv = lot.buildStateTaxCsv().split("\r\n");
check("state csv: header", stateCsv[0], "State Code,State,Lottery Tax Rate,No State Income Tax,Lottery Winnings Exempt");
check("state csv: 51 data rows", stateCsv.length - 1, 51);
check("state csv: tax-free row", stateCsv.find((line) => line.startsWith("TX,")), "TX,Texas,0.00%,yes,yes");
check("state csv: exempt row", stateCsv.find((line) => line.startsWith("CA,")), "CA,California,0.00%,no,yes");
check("state csv: high tax row", stateCsv.find((line) => line.startsWith("NY,")), "NY,New York,10.90%,no,no");
check("state csv: filename", lot.LOTTERY_STATE_CSV_FILENAME, "lottery-tax-50-states.csv");
check("annuity csv: filename", lot.LOTTERY_ANNUITY_CSV_FILENAME, "lottery-annuity-30yr-schedule.csv");

const annuityCsv = lot.buildAnnuityCsv(annuity).split("\r\n");
check("annuity csv: header", annuityCsv[0], "Year,Gross Payment (USD),Federal Withholding 24% (USD),Federal Tax Actual (USD),Federal Shortfall (USD),State Tax (USD),Net Payment (USD)");
check("annuity csv: row count", annuityCsv.length, 32);
checkTrue("annuity csv: total row", annuityCsv[31].startsWith("TOTAL,100000000,"));
check("lottery csv: escaping quotes", lot.escapeCsvField('a"b,c'), '"a""b,c"');
check("lottery csv: escaping newline", lot.escapeCsvField("a\nb"), '"a\nb"');
check("lottery csv: plain value untouched", lot.escapeCsvField("TX"), "TX");

const share = lot.buildShareQuery({ jackpot: 10_000_000, cashRatio: 0.5, stateCode: "ny", filingStatus: "married" });
checkTrue("share: includes amount", share.includes("amount=10000000"));
checkTrue("share: includes state", share.includes("state=NY"));
checkTrue("share: includes status", share.includes("status=married"));
checkTrue("share: includes cash ratio", share.includes("cash=0.5"));

/* ================= dimensional weight: units ================= */
check("units: 10 inches stay 10", dim.toInches(10, "in"), 10);
checkApprox("units: 25.4 cm is 10 inches", dim.toInches(25.4, "cm"), 10, 0.0001);
check("units: zero length", dim.toInches(0, "cm"), 0);
check("units: negative length", dim.toInches(-5, "in"), 0);
check("units: NaN length", dim.toInches(Number.NaN, "in"), 0);
checkApprox("units: 1 kg is 2.2046 lb", dim.toPounds(1, "kg"), 2.20462262, 0.0001);
check("units: 10 lb stay 10", dim.toPounds(10, "lb"), 10);
check("units: negative weight", dim.toPounds(-3, "lb"), 0);
check("units: NaN weight", dim.toPounds(Number.NaN, "kg"), 0);

/* ================= dimensional weight: rounding ================= */
check("round: 2.1 lb rounds up", dim.roundUpWeight(2.1, "ceil-lb"), 3);
check("round: exactly 2 lb stays 2", dim.roundUpWeight(2, "ceil-lb"), 2);
check("round: zero stays zero", dim.roundUpWeight(0, "ceil-lb"), 0);
check("round: negative stays zero", dim.roundUpWeight(-4, "ceil-lb"), 0);
check("round: NaN stays zero", dim.roundUpWeight(Number.NaN, "ceil-lb"), 0);
checkApprox("round: 1.1 kg rounds to 1.5 kg", dim.roundUpWeight(1.1 * dim.LB_PER_KG, "ceil-half-kg"), 1.5 * dim.LB_PER_KG, 0.0001);
checkApprox("round: exactly 1 kg stays 1 kg", dim.roundUpWeight(1 * dim.LB_PER_KG, "ceil-half-kg"), 1 * dim.LB_PER_KG, 0.0001);

/* ================= dimensional weight: divisors ================= */
check("divisor: usps is 166", dim.resolveDivisor("usps").divisor, 166);
check("divisor: ups is 139", dim.resolveDivisor("ups-domestic").divisor, 139);
check("divisor: fedex is 139", dim.resolveDivisor("fedex-domestic").divisor, 139);
check("divisor: dhl is 5000 metric", dim.resolveDivisor("dhl-international").divisor, 5000);
check("divisor: dhl rounding rule", dim.resolveDivisor("dhl-international").rounding, "ceil-half-kg");
check("divisor: unknown falls back to UPS", dim.resolveDivisor("nope").divisor, 139);

/* ================= dimensional weight: single package ================= */
const ups = dim.resolveDivisor("ups-domestic");
const smallBox = dim.computePackage(
    { id: "p1", label: "Small box", length: 12, width: 10, height: 8, lengthUnit: "in", actualWeight: 5, weightUnit: "lb" },
    ups
);
check("package: cubic inches", smallBox.cubicInches, 960);
check("package: dim weight rounds up", smallBox.dimWeightLb, 7);
check("package: actual weight", smallBox.actualWeightLb, 5);
check("package: billable is the larger", smallBox.billableWeightLb, 7);
check("package: dim surcharge triggered", smallBox.dimTriggered, true);
check("package: extra billable pounds", smallBox.extraLb, 2);

const tiePackage = dim.computePackage(
    { id: "p2", label: "Tie", length: 10, width: 13.9, height: 10, lengthUnit: "in", actualWeight: 10, weightUnit: "lb" },
    ups
);
check("boundary: cubic inches 1390", tiePackage.cubicInches, 1390);
check("boundary: dim weight equals actual", tiePackage.dimWeightLb, 10);
check("boundary: billable equals actual", tiePackage.billableWeightLb, 10);
check("boundary: dim surcharge not triggered on a tie", tiePackage.dimTriggered, false);
check("boundary: no extra billable pounds", tiePackage.extraLb, 0);

const heavyPackage = dim.computePackage(
    { id: "p3", label: "Heavy", length: 12, width: 10, height: 8, lengthUnit: "in", actualWeight: 20, weightUnit: "lb" },
    ups
);
check("heavy: billable follows actual weight", heavyPackage.billableWeightLb, 20);
check("heavy: dim surcharge not triggered", heavyPackage.dimTriggered, false);
check("heavy: no extra pounds", heavyPackage.extraLb, 0);

const metricPackage = dim.computePackage(
    { id: "p4", label: "Metric", length: 50, width: 40, height: 30, lengthUnit: "cm", actualWeight: 5, weightUnit: "kg" },
    dim.resolveDivisor("dhl-international")
);
check("metric: cubic centimeters", metricPackage.cubicCentimeters, 60000);
checkApprox("metric: dim weight is 12 kg in pounds", metricPackage.dimWeightLb, 12 * dim.LB_PER_KG, 0.01);
checkApprox("metric: actual weight stays 5 kg", metricPackage.actualWeightLb, 5 * dim.LB_PER_KG, 0.01);
check("metric: dim surcharge triggered", metricPackage.dimTriggered, true);

const cmToInPackage = dim.computePackage(
    { id: "p5", label: "Converted", length: 30.48, width: 25.4, height: 20.32, lengthUnit: "cm", actualWeight: 5, weightUnit: "lb" },
    ups
);
checkApprox("conversion: 30.48 cm equals 12 inches", cmToInPackage.cubicInches, 960, 0.5);

const zeroPackage = dim.computePackage(
    { id: "p6", label: "Zero", length: 0, width: 0, height: 0, lengthUnit: "in", actualWeight: 3, weightUnit: "lb" },
    ups
);
check("guard: zero dimensions give zero dim weight", zeroPackage.dimWeightLb, 0);
check("guard: zero dimensions bill the actual weight", zeroPackage.billableWeightLb, 3);

const nanPackage = dim.computePackage(
    { id: "p7", label: "NaN", length: Number.NaN, width: -4, height: 8, lengthUnit: "in", actualWeight: Number.NaN, weightUnit: "lb" },
    ups
);
check("guard: NaN and negative dimensions give zero dim weight", nanPackage.dimWeightLb, 0);
check("guard: NaN actual weight is zero", nanPackage.actualWeightLb, 0);
check("guard: NaN package bills zero", nanPackage.billableWeightLb, 0);

/* ================= dimensional weight: shipment ================= */
const shipment = dim.computeShipment(
    [
        { id: "a", label: "Box A", length: 12, width: 10, height: 8, lengthUnit: "in", actualWeight: 5, weightUnit: "lb" },
        { id: "b", label: "Box B", length: 18, width: 14, height: 12, lengthUnit: "in", actualWeight: 30, weightUnit: "lb" },
        { id: "c", label: "Box C", length: 8, width: 6, height: 4, lengthUnit: "in", actualWeight: 1, weightUnit: "lb" },
    ],
    ups
);
check("shipment: package count", shipment.packageCount, 3);
check("shipment: total actual", shipment.totalActualLb, 36);
check("shipment: total dim", shipment.totalDimLb, 7 + 22 + 2);
check("shipment: total billable", shipment.totalBillableLb, 7 + 30 + 2);
check("shipment: total extra", shipment.totalExtraLb, 2 + 0 + 1);
check("shipment: triggered count", shipment.dimTriggeredCount, 2);
checkApprox("shipment: total billable kg", shipment.totalBillableKg, 39 / dim.LB_PER_KG, 0.01);
check("shipment: empty list", dim.computeShipment([], ups).packageCount, 0);
check("shipment: empty list totals", dim.computeShipment([], ups).totalBillableLb, 0);
check("shipment: null list", dim.computeShipment(null, ups).totalBillableLb, 0);

/* ================= dimensional weight: presets and CSV ================= */
check("boxes: six presets", dim.BOX_PRESETS.length, 6);
checkTrue(
    "boxes: dim weight matches the 139 divisor",
    dim.BOX_PRESETS.every((box) => box.dimWeightLbAt139 === Math.ceil(box.cubicInches / 139))
);
checkTrue("boxes: cubic inches are consistent", dim.BOX_PRESETS.every((box) => box.cubicInches === box.lengthIn * box.widthIn * box.heightIn));

const shipmentCsv = dim.buildShipmentCsv(
    dim.computeShipment(
        [{ id: "a", label: 'Client "A", box', length: 12, width: 10, height: 8, lengthUnit: "in", actualWeight: 5, weightUnit: "lb" }],
        ups
    ),
    ups
).split("\r\n");
check("shipment csv: header", shipmentCsv[0], "Package,Cubic Inches,Cubic Centimeters,DIM Weight (lb),Actual Weight (lb),Billable Weight (lb),Billable Weight (kg),DIM Surcharge Triggered,Extra Billable (lb),Divisor");
check("shipment csv: quoted label", shipmentCsv[1].startsWith('"Client ""A"", box",960,'), true);
checkTrue("shipment csv: total row", shipmentCsv[2].startsWith("TOTAL,,,7,5,7,"));
check("shipment csv: filename", dim.DIMENSIONAL_WEIGHT_CSV_FILENAME, "dimensional-weight-shipment.csv");
check("dim csv: escaping quotes", dim.escapeCsvField('a"b,c'), '"a""b,c"');
check("dim csv: plain value untouched", dim.escapeCsvField("box"), "box");

const emptyPackage = dim.createEmptyPackage("row-1");
check("empty package: id", emptyPackage.id, "row-1");
check("empty package: default length", emptyPackage.length, 12);
check("empty package: default unit", emptyPackage.lengthUnit, "in");
check("empty package: default weight unit", emptyPackage.weightUnit, "lb");

/* ================= report ================= */
fs.rmSync(outDir, { recursive: true, force: true });

if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} assertion(s) (${passed} passed):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
}

console.log(`OK: ${passed} assertions passed`);
