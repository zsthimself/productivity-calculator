/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs（及 scripts/guard-html-assertions.mjs 转导出）传入 targetRoot 与 loadTsLibModule 调用
 * [OUTPUT]: 导出 runBl346Tests(targetRoot, loadTsLibModule) —— 覆盖 BL-346 04 站三页（/、/calculator/physical-therapy、/calculator/data-entry）
 *          纯计算/导出模块（calculatorExport.ts / physicalTherapy.ts / dataEntry.ts）Happy Path + 边界/空值/0 除数/NaN/负数/幂等单测、
 *          out/ 真实 HTML TDK/Canonical/JSON-LD FAQPage 1:1、首屏布局顺序、3 场景卡、门诊/岗位预设、跨科室对照表、CSV/Print/Copy 按钮、
 *          15 条精确入链锚文本、/calculator/writing 仅增 1 链与全部合规红线（LIVE_CALCULATOR_COUNT=69、/es noindex、rel=sponsored=0、零静态 adsbygoogle.js）
 * [POS]: scripts/ 的 BL-346 永久回归守卫模块（挂入 npm run test:guard 唯一入口，严守 Rule A05 禁增 verify-*.mjs 碎片）
 * [PROTOCOL]: 变更 BL-346 三页公式、TDK、预设、表格、FAQ 或 15 条入链时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runBl346Tests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `BL346 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `BL346 [${label}]: expected ${String(expected)}, got ${String(actual)}`);
    n += 1;
  };
  const rd = (rel) => fs.readFileSync(path.join(targetRoot, rel), "utf8");
  const dec = (s) =>
    s
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&nbsp;/g, " ")
      .replace(/&#8211;|&ndash;/g, "–")
      .replace(/&#8212;|&mdash;/g, "—");
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(norm(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ")));
  const canonicalOf = (h) => (/<link rel="canonical" href="([^"]+)"/.exec(h) || [])[1] || "";
  const metaPropOf = (h, attr, val) => {
    for (const tag of h.match(/<meta\b[^>]*>/gi) || []) {
      const reAttr = new RegExp(`\\b${attr}\\s*=\\s*["']${val}["']`, "i");
      if (reAttr.test(tag)) {
        const m = /\bcontent\s*=\s*"([^"]*)"/i.exec(tag);
        if (m) return dec(m[1]);
      }
    }
    return "";
  };
  const noindexOf = (h) =>
    /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h) ||
    /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);
  const mainOf = (h) =>
    h
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<header[\s\S]*?<\/header>/gi, "")
      .replace(/<footer[\s\S]*?<\/footer>/gi, "");
  const visibleOf = (h) => norm(dec(mainOf(h).replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")));
  const anchorsOf = (h) =>
    [...mainOf(h).matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
      href: m[1],
      text: dec(norm(m[2].replace(/<[^>]+>/g, " "))),
    }));
  const hasAnchor = (h, href, text) => anchorsOf(h).some((a) => a.href === href && a.text === text);
  const jsonLdOf = (h) =>
    [...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
      const d = JSON.parse(m[1]);
      return Array.isArray(d) ? d : [d];
    });
  const sponsoredCount = (h) => (h.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length;

  /* ==================== 1. Pure Module Unit Tests ==================== */

  // --- 1A. calculatorExport.ts ---
  const ce = loadTsLibModule("calculatorExport.ts");
  const ceBase = ce.computeGeneralCalculation({
    mode: "productivity",
    outputValue: "1000",
    inputValue: "8.5",
    productivityValue: "",
    breakMinutes: "30",
    hourlyRate: "25",
  });
  eq("ce effectiveInput 8.5h-30m=8", ceBase.effectiveInput, 8);
  eq("ce productivity 1000/8=125", ceBase.result, 125);
  eq("ce hourlyEarnings 125*25=3125", ceBase.hourlyEarnings, 3125);
  eq("ce costPerUnit 25/125=0.2", ceBase.costPerUnit, 0.2);

  const ceOut = ce.computeGeneralCalculation({
    mode: "output",
    outputValue: "",
    inputValue: "8",
    productivityValue: "50",
    breakMinutes: "30",
  });
  eq("ce output mode 50*7.5=375", ceOut.result, 375);

  const ceIn = ce.computeGeneralCalculation({
    mode: "input",
    outputValue: "400",
    inputValue: "",
    productivityValue: "50",
    breakMinutes: "0",
  });
  eq("ce input mode 400/50=8", ceIn.result, 8);

  // Zero divisor / NaN / negative break / empty / idempotency
  const ceZeroDiv = ce.computeGeneralCalculation({
    mode: "productivity",
    outputValue: "100",
    inputValue: "0.5",
    productivityValue: "",
    breakMinutes: "60",
    hourlyRate: "25",
  });
  eq("ce break > input -> effective 0", ceZeroDiv.effectiveInput, 0);
  eq("ce zero effectiveInput -> result null", ceZeroDiv.result, null);
  eq("ce zero effectiveInput -> costPerUnit null", ceZeroDiv.costPerUnit, null);

  const ceZeroProd = ce.computeGeneralCalculation({
    mode: "input",
    outputValue: "100",
    inputValue: "8",
    productivityValue: "0",
    breakMinutes: "0",
  });
  eq("ce input mode zero productivity -> null", ceZeroProd.result, null);

  const ceZeroOutCost = ce.computeGeneralCalculation({
    mode: "productivity",
    outputValue: "0",
    inputValue: "8",
    productivityValue: "",
    breakMinutes: "0",
    hourlyRate: "25",
  });
  eq("ce result 0 -> hourlyEarnings 0", ceZeroOutCost.hourlyEarnings, 0);
  eq("ce result 0 -> costPerUnit null (no Infinity)", ceZeroOutCost.costPerUnit, null);

  const ceBad = ce.computeGeneralCalculation({
    mode: "productivity",
    outputValue: "abc",
    inputValue: Number.NaN,
    productivityValue: Number.POSITIVE_INFINITY,
    breakMinutes: "-45",
  });
  eq("ce negative break clamped 0", ceBad.breakMinutes, 0);
  eq("ce NaN input -> null", ceBad.effectiveInput, null);
  eq("ce bad output -> null", ceBad.result, null);

  eq("ce csv formula guard =", ce.escapeCsvField("=CMD|' /C calc'"), "'=CMD|' /C calc'");
  eq("ce csv quote+comma", ce.escapeCsvField('Unit, "A"'), '"Unit, ""A"""');
  const ceCsv1 = ce.buildGeneralCalculatorCsv({
    industryName: "General",
    industrySlug: "general",
    outputLabel: "Output",
    outputUnit: "units",
    inputLabel: "Input",
    inputUnit: "hours",
    resultLabel: "Productivity Rate",
    resultUnit: "units/hr",
    input: { mode: "productivity", outputValue: "1000", inputValue: "8.5", productivityValue: "", breakMinutes: "30", hourlyRate: "25" },
    computed: ceBase,
  });
  const ceCsv2 = ce.buildGeneralCalculatorCsv({
    industryName: "General",
    industrySlug: "general",
    outputLabel: "Output",
    outputUnit: "units",
    inputLabel: "Input",
    inputUnit: "hours",
    resultLabel: "Productivity Rate",
    resultUnit: "units/hr",
    input: { mode: "productivity", outputValue: "1000", inputValue: "8.5", productivityValue: "", breakMinutes: "30", hourlyRate: "25" },
    computed: ceBase,
  });
  eq("ce csv idempotent", ceCsv1, ceCsv2);
  ok("ce csv has header", ceCsv1.startsWith("Field,Value\r\n"));
  ok("ce csv contains 125.00", ceCsv1.includes("125.00"));
  ok("ce csv zero NaN/Infinity", !/NaN|Infinity/.test(ceCsv1));

  // --- 1B. physicalTherapy.ts ---
  const pt = loadTsLibModule("physicalTherapy.ts");
  eq("pt 3 setting presets", pt.PT_SETTING_PRESETS.length, 3);
  eq("pt 5 discipline benchmarks", pt.PT_DISCIPLINE_BENCHMARKS.length, 5);
  const ptPresets = Object.fromEntries(pt.PT_SETTING_PRESETS.map((p) => [p.key, p]));

  const ptSnf = pt.computePtProductivity(ptPresets.snf_85_480);
  eq("pt snf_85_480 paid 480", ptSnf.paidMinutes, 480);
  eq("pt snf_85_480 productivity 85", ptSnf.productivity, 85);
  eq("pt snf_85_480 isMet true", ptSnf.isMet, true);
  eq("pt snf_85_480 variance 0", ptSnf.minuteVariance, 0);

  const ptOutp = pt.computePtProductivity(ptPresets.outpatient_360);
  eq("pt outpatient_360 paid 450", ptOutp.paidMinutes, 450);
  eq("pt outpatient_360 productivity 80", ptOutp.productivity, 80);
  eq("pt outpatient_360 isMet true", ptOutp.isMet, true);

  const ptGrp = pt.computePtProductivity(ptPresets.concurrent_group_420);
  eq("pt concurrent_group_420 productivity 87.5", ptGrp.productivity, 87.5);
  eq("pt concurrent_group_420 variance +12", ptGrp.minuteVariance, 12);
  eq("pt concurrent_group_420 isMet true", ptGrp.isMet, true);

  // Zero / lunch >= shift / NaN / negative
  const ptZeroPaid = pt.computePtProductivity({ treatmentMinutes: 200, shiftHours: 0.5, lunchMinutes: 60, targetPercent: 85 });
  eq("pt lunch > shift -> paid 0", ptZeroPaid.paidMinutes, 0);
  eq("pt lunch > shift -> prod 0", ptZeroPaid.productivity, 0);
  eq("pt lunch > shift -> isMet false", ptZeroPaid.isMet, false);

  const ptBad = pt.computePtProductivity({ treatmentMinutes: -50, shiftHours: Number.NaN, lunchMinutes: -30, targetPercent: 0 });
  eq("pt bad target fallback 85", ptBad.targetPercent, 85);
  eq("pt bad productivity 0", ptBad.productivity, 0);

  const ptClk = pt.computePtClockOut({ clockInTime: "08:00", completedTxMinutes: 408, lunchMinutes: 30, targetPercent: 85 });
  eq("pt clockout requiredPaid 480", ptClk.requiredPaidMinutes, 480);
  eq("pt clockout totalOnSite 510", ptClk.totalOnSiteMinutes, 510);
  eq("pt clockout formatted 04:30 PM", ptClk.formattedClockOut, "04:30 PM");

  const ptClkMid = pt.computePtClockOut({ clockInTime: "bad", completedTxMinutes: 0, lunchMinutes: 30, targetPercent: 0 });
  eq("pt clockout bad time fallback 08:30 AM", ptClkMid.formattedClockOut, "08:30 AM");

  const ptUnits = pt.computeMedicareUnitSum({ 4: 6, 1: -2, 2: Number.NaN });
  eq("pt medicare unit sum units 24", ptUnits.totalUnits, 24);
  eq("pt medicare unit sum mins 360", ptUnits.totalMinutes, 360);

  const ptSummary = pt.buildPtSummaryText(ptPresets.snf_85_480, ptSnf, "Jan 2, 2027");
  ok("pt summary has 85%", ptSummary.includes("85%"));
  ok("pt summary has Quota Met", ptSummary.includes("Quota Met"));
  const ptCsv = pt.buildPtCsv(ptPresets.snf_85_480, ptSnf, ptClk, "Jan 2, 2027");
  eq("pt csv idempotent", ptCsv, pt.buildPtCsv(ptPresets.snf_85_480, ptSnf, ptClk, "Jan 2, 2027"));
  ok("pt csv has 04:30 PM", ptCsv.includes("04:30 PM"));
  ok("pt csv zero NaN/Infinity", !/NaN|Infinity/.test(ptCsv));

  // --- 1C. dataEntry.ts ---
  const de = loadTsLibModule("dataEntry.ts");
  eq("de constant 300 KPH/WPM", de.KEYSTROKES_PER_WORD_HOUR, 300);
  eq("de 3 role presets", de.DATA_ENTRY_ROLE_PRESETS.length, 3);
  eq("de 60 WPM -> 18000 KPH", de.convertWpmToKph(60), 18000);
  eq("de 12000 KPH -> 40 WPM", de.convertKphToWpm(12000), 40);
  eq("de negative WPM -> 0", de.convertWpmToKph(-15), 0);
  eq("de NaN KPH -> 0", de.convertKphToWpm(Number.NaN), 0);

  const convWpm = de.computeWpmKphConversion({ direction: "wpm_to_kph", value: 60, accuracyPct: 98 });
  eq("de conv 60wpm grossKph 18000", convWpm.grossKph, 18000);
  eq("de conv 60wpm@98% netKph 17640", convWpm.netEffectiveKph, 17640);
  eq("de conv 60wpm@98% netWpm 58.8", convWpm.netEffectiveWpm, 58.8);
  eq("de conv 60wpm@98% errorRate 2", convWpm.errorRatePct, 2);

  const convKph = de.computeWpmKphConversion({ direction: "kph_to_wpm", value: 12000, accuracyPct: 99.5 });
  eq("de conv 12000kph grossWpm 40", convKph.grossWpm, 40);
  eq("de conv 12000kph@99.5% netKph 11940", convKph.netEffectiveKph, 11940);
  eq("de conv 12000kph@99.5% netWpm 39.8", convKph.netEffectiveWpm, 39.8);

  const convClamp = de.computeWpmKphConversion({ direction: "wpm_to_kph", value: -10, accuracyPct: 150 });
  eq("de conv clamps value to 0", convClamp.grossKph, 0);
  eq("de conv clamps accuracy to 100", convClamp.accuracyPct, 100);

  const dePresets = Object.fromEntries(de.DATA_ENTRY_ROLE_PRESETS.map((p) => [p.key, p]));
  const deTenKey = de.computeKphAccuracy(dePresets.ten_key_8000);
  eq("de ten_key netKph 7920", deTenKey.netKph, 7920);
  eq("de ten_key netAccuracy 99", deTenKey.netAccuracyPct, 99);
  const deInv = de.computeKphAccuracy(dePresets.invoice_medical_12000);
  eq("de invoice netKph 11940", deInv.netKph, 11940);
  eq("de invoice netAccuracy 99.5", deInv.netAccuracyPct, 99.5);

  const deZero = de.computeKphAccuracy({ grossKph: 0, hourlyErrors: 5, penaltyMultiplier: 0, shiftHours: -2 });
  eq("de zero gross rawAcc 0 (no NaN)", deZero.rawAccuracyPct, 0);
  eq("de zero gross netAcc 0 (no NaN)", deZero.netAccuracyPct, 0);
  eq("de zero penalty clamped 1", deZero.penalty, 1);
  const deBothZero = de.computeKphAccuracy({ grossKph: 0, hourlyErrors: 0, penaltyMultiplier: 5, shiftHours: 8 });
  eq("de zero gross+errors rawAcc 0 (no NaN)", deBothZero.rawAccuracyPct, 0);
  eq("de zero gross+errors netAcc 0 (no NaN)", deBothZero.netAccuracyPct, 0);
  const deVelZero = de.computeWpmVelocity({ grossWpm: 40, keystrokesPerRecord: 0, allocatedHours: 8, shiftTargetRecords: 0 });
  eq("de vel zero kpr -> recPerHour 0", deVelZero.recPerHour, 0);
  eq("de vel zero target -> attainment 0", deVelZero.attainmentPct, 0);
  const deCostZero = de.computeCostPerThousand({ hourlyWage: 20, recordsPerHour: 0, monthlyVolume: 0, reworkOverheadPct: 0, benchmarkOffshoreRate: 0 });
  eq("de cost zero rph -> totalCostPer1k 0", deCostZero.totalCostPer1k, 0);

  const deCsv = de.buildDataEntryCsv({
    mode: "kph_accuracy",
    converter: convKph,
    mode1: deInv,
    mode2: de.computeWpmVelocity(dePresets.invoice_medical_12000),
    mode3: de.computeCostPerThousand(dePresets.invoice_medical_12000),
    shiftHours: 8,
    grossWpm: 40,
    keystrokesPerRecord: 240,
    allocatedHours: 8,
    shiftTargetRecords: 380,
    hourlyWage: 24,
    recordsPerHour: 50,
    monthlyVolume: 18000,
    reworkOverheadPct: 2.5,
  });
  ok("de csv has 11940.00", deCsv.includes("11940.00"));
  ok("de csv has HR disclaimer", deCsv.includes("not HR compliance standards"));
  ok("de csv zero NaN/Infinity", !/NaN|Infinity/.test(deCsv));
  eq("de csv formula guard", de.escapeCsvField("+123"), "'+123");

  /* ==================== 2. Built HTML Assertions (out/*.html) ==================== */

  const homeRel = "out/index.html";
  const ptRel = "out/calculator/physical-therapy.html";
  const deRel = "out/calculator/data-entry.html";
  if (![homeRel, ptRel, deRel].every((rel) => fs.existsSync(path.join(targetRoot, rel)))) {
    return n;
  }

  const homeHtml = rd(homeRel);
  const ptHtml = rd(ptRel);
  const deHtml = rd(deRel);
  const esHtml = rd("out/es.html");

  const faqFullParity = (label, html, minCount) => {
    const faq = jsonLdOf(html).find((x) => x["@type"] === "FAQPage");
    ok(`${label} FAQPage exists`, Boolean(faq && Array.isArray(faq.mainEntity)));
    ok(`${label} FAQ count >= ${minCount}`, Boolean(faq && faq.mainEntity.length >= minCount));
    const vis = visibleOf(html);
    if (faq && Array.isArray(faq.mainEntity)) {
      for (const item of faq.mainEntity) {
        const q = dec(item.name);
        const a = dec(item.acceptedAnswer.text);
        ok(`${label} FAQ Q visible 1:1: ${q.slice(0, 32)}`, vis.includes(q));
        ok(`${label} FAQ A visible 1:1: ${q.slice(0, 32)}`, vis.includes(a));
      }
    }
  };

  // --- 2A. Page 04-1: / (Homepage) ---
  const expectedHomeTitle = "Free Productivity Calculator (PT, Staff & Hours — No Login)";
  const expectedHomeDesc = "Free productivity calculator with no login: compute output per hour, PT therapy utilization, staff ratios, CSV export & printable results right away.";
  eq("home title exact", titleOf(homeHtml), expectedHomeTitle);
  ok("home title excludes 69 Free Tools", !/69 Free Tools/i.test(titleOf(homeHtml)));
  eq("home og:title exact", metaPropOf(homeHtml, "property", "og:title"), expectedHomeTitle);
  eq("home twitter:title exact", metaPropOf(homeHtml, "name", "twitter:title"), expectedHomeTitle);
  eq("home description exact", metaPropOf(homeHtml, "name", "description"), expectedHomeDesc);
  ok("home description <= 160", expectedHomeDesc.length <= 160);
  eq("home H1 exact", h1Of(homeHtml), "Productivity Calculator");
  eq("home canonical", canonicalOf(homeHtml), "https://productivitycalculator.work");
  ok("home body retains dynamic 69 count", visibleOf(homeHtml).includes("69 free calculators") && visibleOf(homeHtml).includes("69 specialized tools"));
  ok("home copyright 2027", norm(dec(homeHtml.replace(/<!--[\s\S]*?-->/g, ""))).includes("© 2027"));
  ok("home zero stale standalone 2026 outside 2026–2027 range", !/2026(?!–2027|-2027)/.test(visibleOf(homeHtml)));
  for (const href of ["/calculator/physical-therapy", "/calculator/data-entry", "/calculator/billing-units"]) {
    ok(`home scenario card ${href}`, homeHtml.includes(`data-home-scenario-card="${href}"`));
  }
  const calcIdx = homeHtml.indexOf('data-calc-export-csv="true"');
  const popularIdx = homeHtml.indexOf("Popular Industry Productivity Calculators");
  ok("home core calculator precedes 16-card POPULAR_TOOLS grid", calcIdx > -1 && popularIdx > calcIdx);
  ok("home CSV & Print buttons", homeHtml.includes('data-calc-export-csv="true"') && homeHtml.includes('data-calc-print="true"'));
  faqFullParity("home", homeHtml, 9);

  // --- 2B. Page 04-2: /calculator/physical-therapy ---
  const expectedPtTitle = "Therapy Productivity Calculator (PT, OT & SLP) — Free PDF";
  const expectedPtDesc = "Free PT, OT & SLP therapy productivity calculator with SNF, Outpatient & Group presets, lunch break deduction, Copy Result, CSV export & printable PDF sheet.";
  eq("pt title exact", titleOf(ptHtml), expectedPtTitle);
  eq("pt h1 exact", h1Of(ptHtml), "Physical Therapy (PT/OT/SLP) Productivity Calculator");
  eq("pt description exact", metaPropOf(ptHtml, "name", "description"), expectedPtDesc);
  ok("pt description <= 160", expectedPtDesc.length <= 160);
  eq("pt canonical", canonicalOf(ptHtml), "https://productivitycalculator.work/calculator/physical-therapy");
  const ptVis = visibleOf(ptHtml);
  for (const [key, label] of [
    ["snf_85_480", "SNF 85% Target (480m)"],
    ["outpatient_360", "Outpatient 1-on-1 (360m)"],
    ["concurrent_group_420", "Concurrent/Group Split (420m)"],
  ]) {
    ok(`pt preset ${key}`, ptHtml.includes(`data-pt-preset="${key}"`) && ptVis.includes(label));
  }
  ok("pt Copy Result / Export CSV / Print buttons", ptHtml.includes('data-pt-copy="true"') && ptHtml.includes('data-pt-export-csv="true"') && ptHtml.includes('data-pt-print="true"'));
  ok("pt lunch break cross-link", hasAnchor(ptHtml, "/calculator/productivity-with-lunch-break", "With Lunch Break? Recalculate"));
  ok("pt discipline table inside overflow-x-auto", /overflow-x-auto[^>]*>\s*<table[^>]*data-pt-discipline-table="true"/i.test(ptHtml));
  for (const d of ["PT (Evaluating)", "OT (Evaluating)", "SLP (Speech)"]) {
    ok(`pt discipline row ${d}`, ptVis.includes(d));
  }
  ok("pt zero type=number", !/\btype="number"/i.test(ptHtml));
  faqFullParity("pt", ptHtml, 7);

  // --- 2C. Page 04-3: /calculator/data-entry ---
  const expectedDeTitle = "Data Entry Productivity Calculator: KPH, WPM & Accuracy";
  const expectedDeDesc = "Free data entry productivity calculator: live WPM to KPH converter with accuracy adjustment, 10-key/invoice presets, CSV shift sheets & printable scorecard.";
  eq("de title exact", titleOf(deHtml), expectedDeTitle);
  eq("de h1 preserved", h1Of(deHtml), "Data Entry Speed & Accuracy Productivity Calculator");
  eq("de description exact", metaPropOf(deHtml, "name", "description"), expectedDeDesc);
  ok("de description <= 160", expectedDeDesc.length <= 160);
  eq("de canonical", canonicalOf(deHtml), "https://productivitycalculator.work/calculator/data-entry");
  const deVis = visibleOf(deHtml);
  ok("de live WPM<->KPH converter rendered", deHtml.includes('data-de-converter="true"') && deHtml.includes('data-de-conv-dir="wpm_to_kph"') && deHtml.includes('data-de-conv-dir="kph_to_wpm"'));
  for (const [key, label] of [
    ["ten_key_8000", "10-Key Numeric (8,000 KPH)"],
    ["general_typing_60wpm", "General Typing (60 WPM, 98%)"],
    ["invoice_medical_12000", "Invoice/Medical Entry (12,000 KPH)"],
  ]) {
    ok(`de preset ${key}`, deHtml.includes(`data-de-preset="${key}"`) && deVis.includes(label));
  }
  ok("de Export CSV & Print buttons", deHtml.includes('data-de-export-csv="true"') && deHtml.includes('data-de-print="true"'));
  ok("de zero type=number", !/\btype="number"/i.test(deHtml));
  ok("de FAQ mentions how to calculate data entry productivity", deVis.toLowerCase().includes("how to calculate data entry productivity"));
  ok("de FAQ states not HR compliance standard", deVis.toLowerCase().includes("not hr compliance"));
  faqFullParity("de", deHtml, 9);

  // --- 2D. 15 exact-anchor inbound internal links ---
  const inbound = [
    ["/", "calculator/employee", "free productivity calculator"],
    ["/", "guides/how-to-calculate-productivity", "online productivity calculator"],
    ["/", "calculator/productivity-percentage", "main productivity calculator"],
    ["/", "calculator/time-efficiency", "workplace productivity calculator"],
    ["/", "calculator/labor", "free productivity calculator"],
    ["/calculator/physical-therapy", "index", "PT / OT / SLP therapy productivity calculator"],
    ["/calculator/physical-therapy", "calculator/billing-units", "therapy productivity calculator (PT/OT/SLP)"],
    ["/calculator/physical-therapy", "calculator/snf-productivity", "physical therapy productivity calculator"],
    ["/calculator/physical-therapy", "calculator/productivity-with-lunch-break", "therapy productivity clock-out calculator"],
    ["/calculator/physical-therapy", "calculator/productivity-percentage", "PT/OT/SLP billable productivity calculator"],
    ["/calculator/data-entry", "calculator/employee", "data entry productivity calculator (KPH & WPM)"],
    ["/calculator/data-entry", "calculator/call-center", "data entry speed & accuracy calculator"],
    ["/calculator/data-entry", "calculator/time-efficiency", "WPM to KPH productivity calculator"],
    ["/calculator/data-entry", "calculator/labor", "data entry team throughput calculator"],
    ["/calculator/data-entry", "calculator/writing", "data entry KPH/WPM benchmark calculator"],
  ];
  for (const [target, src, anchor] of inbound) {
    ok(`inbound ${target} from ${src} "${anchor}"`, hasAnchor(rd(`out/${src}.html`), target, anchor));
  }

  // --- 2E. Writing #1 preservation & global redlines ---
  const writingHtml = rd("out/calculator/writing.html");
  eq("writing title untouched (#1)", titleOf(writingHtml), "Writing Productivity Calculator: Words Per Hour to Rate");
  eq("writing h1 untouched (#1)", h1Of(writingHtml), "Writing & Content Creation Productivity Calculator");

  const industries = JSON.parse(rd("src/data/industries.json"));
  eq("LIVE_CALCULATOR_COUNT stays 69", industries.filter((x) => x.slug !== "therapy").length, 69);
  ok("/es noindex preserved", noindexOf(esHtml));
  for (const slug of ["physical-therapy", "data-entry"]) {
    ok(`/es/calculator/${slug} noindex`, noindexOf(rd(`out/es/calculator/${slug}.html`)));
  }
  for (const [label, html] of [["home", homeHtml], ["pt", ptHtml], ["de", deHtml], ["es", esHtml]]) {
    eq(`${label} rel=sponsored 0`, sponsoredCount(html), 0);
    ok(`${label} zero static adsbygoogle.js`, !/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(html));
  }
  ok("ALLOW_SPONSORED_AFFILIATE stays false", rd("scripts/arch-guard.mjs").includes("export const ALLOW_SPONSORED_AFFILIATE = false;"));
  ok("public/ads.txt:1 preserved", (rd("public/ads.txt").split(/\r?\n/)[0] || "").includes("pub-5918682936014293"));
  ok("home keeps pvuv.ai / bi4TZ67e", homeHtml.includes("www.pvuv.ai/f.js") && homeHtml.includes('data-site="bi4TZ67e"'));

  return n;
}
