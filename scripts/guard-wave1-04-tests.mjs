/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 与 loadTsLibModule 调用
 * [OUTPUT]: 导出 runWave1Site04Tests(targetRoot, loadTsLibModule) —— 覆盖 Item 138（ACT-06 FY2027 军薪核实状态/三情景/官方 2027 BAS/5 强页入链 + ACT-07 percent-to-goal / lawn-mowing-cost 3 组实测案例/Plan A vs B/1 页打印单 + PhysicalTherapy 固定高度防 CLS 占位 + 红线）
 * [POS]: scripts/ 的 Wave 1 Item 138 永久回归守卫模块（挂入 npm run test:guard 唯一入口，严守 A05 禁增 verify-*.mjs 碎片）
 * [PROTOCOL]: 变更 2027 军薪情景、两张破薄页实测表、5 条入链或 PT 固定占位高度时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runWave1Site04Tests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `WAVE1_04 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(
      Object.is(actual, expected),
      `WAVE1_04 [${label}]: expected ${String(expected)}, got ${String(actual)}`,
    );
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
  const h1Of = (h) =>
    dec(norm(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ")));
  const canonicalOf = (h) => (/<link rel="canonical" href="([^"]+)"/.exec(h) || [])[1] || "";
  const metaDescOf = (h) => {
    for (const tag of h.match(/<meta\b[^>]*>/gi) || []) {
      if (/\bname\s*=\s*["']description["']/i.test(tag)) {
        const m = /\bcontent\s*=\s*"([^"]*)"/i.exec(tag);
        if (m) return dec(m[1]);
      }
    }
    return "";
  };
  const mainBodyOf = (h) =>
    h
      .replace(/<head[\s\S]*?<\/head>/gi, "")
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<header[\s\S]*?<\/header>/gi, "")
      .replace(/<footer[\s\S]*?<\/footer>/gi, "");
  const visibleOf = (h) => norm(dec(mainBodyOf(h).replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")));
  const jsonLdOf = (h) =>
    [...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
      const d = JSON.parse(m[1]);
      return Array.isArray(d) ? d : [d];
    });
  const staticAdSenseCount = (h) => (h.match(/adsbygoogle\.js|pagead2\.googlesyndication\.com/gi) || []).length;
  const sponsoredCount = (h) => (h.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length;
  const noindexOf = (h) =>
    /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h) ||
    /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);

  // ========== 1. Military Pay 2027 Runtime Math & Scenario Rules ==========
  const mp = loadTsLibModule("militaryPay2027.ts");
  eq("mp DEFAULT_RAISE_SCENARIO", mp.DEFAULT_RAISE_SCENARIO, "eci-3.6");
  eq("mp EFFECTIVE_DATE_2027", mp.EFFECTIVE_DATE_2027, "January 1, 2027");
  eq("mp LAST_VERIFIED", mp.LAST_VERIFIED, "2027-01-02");
  eq("mp BAS_2027.enlisted", mp.BAS_2027.enlisted, 486.8);
  eq("mp BAS_2027.officer", mp.BAS_2027.officer, 335.38);
  eq("mp BAS_2027.basII", mp.BAS_2027.basII, 973.6);
  eq("mp BAH_2027_AVG_INCREASE_PCT", mp.BAH_2027_AVG_INCREASE_PCT, 2.3);

  // Scenario tier resolver (including prior-enlisted O-3E boundary)
  eq("mp eci E-5", mp.resolveScenarioRaisePercent("E-5", "eci-3.6"), 3.6);
  eq("mp eci O-4", mp.resolveScenarioRaisePercent("O-4", "eci-3.6"), 3.6);
  eq("mp ndaa E-1", mp.resolveScenarioRaisePercent("E-1", "ndaa-6-5"), 6);
  eq("mp ndaa O-3E", mp.resolveScenarioRaisePercent("O-3E", "ndaa-6-5"), 6);
  eq("mp ndaa O-4", mp.resolveScenarioRaisePercent("O-4", "ndaa-6-5"), 5);
  eq("mp alt E-5", mp.resolveScenarioRaisePercent("E-5", "alt-7-6-5"), 7);
  eq("mp alt E-6", mp.resolveScenarioRaisePercent("E-6", "alt-7-6-5"), 6);
  eq("mp alt W-3", mp.resolveScenarioRaisePercent("W-3", "alt-7-6-5"), 6);
  eq("mp alt O-3", mp.resolveScenarioRaisePercent("O-3", "alt-7-6-5"), 6);
  eq("mp alt O-4", mp.resolveScenarioRaisePercent("O-4", "alt-7-6-5"), 5);
  eq("mp custom normal", mp.resolveScenarioRaisePercent("E-5", "custom", 4.2), 4.2);
  eq("mp custom neg clamped", mp.resolveScenarioRaisePercent("E-5", "custom", -5), 0);
  eq("mp custom max clamped", mp.resolveScenarioRaisePercent("E-5", "custom", 99), 25);
  eq("mp custom NaN clamped", mp.resolveScenarioRaisePercent("E-5", "custom", Number.NaN), 0);

  // Full computeMilitaryPay checks
  const e5Default = mp.computeMilitaryPay({
    grade: "E-5", years: 6.5, raisePercent: 0, withDependents: false, bahMonthly: 2000, filingStatus: "single",
    scenario: "eci-3.6", basMode: "official-2027",
  });
  eq("mp e5 eci base2026", e5Default.base2026Monthly, 4110);
  eq("mp e5 eci base2027", e5Default.base2027Monthly, 4258);
  eq("mp e5 eci monthlyInc", e5Default.monthlyIncrease, 148);
  eq("mp e5 eci annualInc", e5Default.annualIncrease, 1776);
  eq("mp e5 eci official BAS", e5Default.bas2027Monthly, 486.8);

  const e5Ndaa = mp.computeMilitaryPay({
    grade: "E-5", years: 6.5, raisePercent: 0, withDependents: false, bahMonthly: 0, filingStatus: "single",
    scenario: "ndaa-6-5", basMode: "official-2027",
  });
  eq("mp e5 ndaa base2027", e5Ndaa.base2027Monthly, 4357);

  const e5Alt = mp.computeMilitaryPay({
    grade: "E-5", years: 6.5, raisePercent: 0, withDependents: false, bahMonthly: 0, filingStatus: "single",
    scenario: "alt-7-6-5", basMode: "official-2027",
  });
  eq("mp e5 alt base2027", e5Alt.base2027Monthly, 4398);

  const o4Alt = mp.computeMilitaryPay({
    grade: "O-4", years: 10.5, raisePercent: 0, withDependents: true, bahMonthly: 2500, filingStatus: "married",
    scenario: "alt-7-6-5", basMode: "official-2027",
  });
  eq("mp o4 alt rate", o4Alt.appliedRaisePercent, 5);
  eq("mp o4 alt base2027", o4Alt.base2027Monthly, 9890);
  eq("mp o4 alt official BAS", o4Alt.bas2027Monthly, 335.38);

  // Legacy signature backward compatibility
  const e5Legacy = mp.computeMilitaryPay({
    grade: "E-5", years: 6.5, raisePercent: 4.0, withDependents: false, bahMonthly: 2200, filingStatus: "single",
  });
  eq("mp legacy base2027", e5Legacy.base2027Monthly, 4274);
  eq("mp legacy scaled BAS", e5Legacy.bas2027Monthly, 496.03);

  // CSV exports (scenario + legacy)
  const scenarioCsvLines = mp.buildMilitaryPayCsv({ scenario: "alt-7-6-5" }).split("\r\n");
  ok("mp scenario csv header", scenarioCsvLines[0].includes("H. Doc. 119-189 7%/6%/5%") && scenarioCsvLines[0].includes("2027 Official BAS (USD/mo)"));
  ok("mp scenario csv E-1 row", scenarioCsvLines[1].endsWith(",7,168,2016,6.98,486.80"));
  ok("mp scenario csv O-4 row", scenarioCsvLines.some((l) => l.startsWith("O-4,Commissioned Officer,Over 10,9419,9890,5,") && l.endsWith(",335.38")));
  ok("mp scenario csv no blank cells", !scenarioCsvLines.some((l) => l.includes(",,")));
  const legacyCsvLines = mp.buildMilitaryPayCsv(4.5).split("\r\n");
  ok("mp legacy csv header", legacyCsvLines[0].includes("2027 Monthly Basic Pay at 4.5% (USD)"));

  // ========== 2. ACT-07 Pure Calculation Worked-Case Truth Checks ==========
  const p2g = loadTsLibModule("percentToGoal.ts");
  const pRoutine = p2g.computePercentToGoal({ target: 100000, completed: 42000, totalDays: 30, daysElapsed: 12 });
  eq("p2g routine attainment", pRoutine.attainmentPct, 42);
  eq("p2g routine requiredDailyRate", pRoutine.requiredDailyRate, 3222.22);
  eq("p2g routine statusLabel", pRoutine.statusLabel, "Ahead of Pace");

  const pTricky = p2g.computePercentToGoal({ target: 250000, completed: 62500, totalDays: 90, daysElapsed: 45 });
  eq("p2g tricky requiredDailyRate", pTricky.requiredDailyRate, 4166.67);
  eq("p2g tricky accelerationPct", pTricky.accelerationPct, 200);
  eq("p2g tricky statusLabel", pTricky.statusLabel, "Behind Pace");

  const pBoundaryOver = p2g.computePercentToGoal({ target: 1000, completed: 1250, totalDays: 30, daysElapsed: 30 });
  eq("p2g over remainingGap", pBoundaryOver.remainingGap, 0);
  eq("p2g over statusLabel", pBoundaryOver.statusLabel, "Goal Reached");

  const pBoundaryZero = p2g.computePercentToGoal({ target: 0, completed: 50, totalDays: 30, daysElapsed: 10 });
  eq("p2g zero attainmentPct", pBoundaryZero.attainmentPct, 0);
  eq("p2g zero statusLabel", pBoundaryZero.statusLabel, "Set a Target");

  const lm = loadTsLibModule("lawnMowingCost.ts");
  const lRoutine = lm.computeLawnMowingCost({
    area: 10890, unit: "sqft", grassHeight: "short", slope: "flat", obstacles: "none",
    addOns: ["trim", "blow"], frequency: "weekly", laborRatePerHour: 25, fuelPerHour: 3.5,
    equipmentPerHour: 4, suppliesPerVisit: 2.5, driveMinutes: 15, targetMarginPct: 35,
  });
  eq("lm routine totalCost", lRoutine.totalCost, 46.87);
  eq("lm routine quoteMid", lRoutine.quoteMid, 78.4);
  eq("lm routine seasonRevenue", lRoutine.seasonRevenue, 2352);

  const lTricky = lm.computeLawnMowingCost({
    area: 0.5, unit: "acres", grassHeight: "tall", slope: "steep", obstacles: "many",
    addOns: ["trim", "blow", "bag"], frequency: "single", laborRatePerHour: 35, fuelPerHour: 4.5,
    equipmentPerHour: 6, suppliesPerVisit: 5, driveMinutes: 25, targetMarginPct: 35,
  });
  eq("lm tricky diff", lTricky.difficultyMultiplier, 2.1938);
  eq("lm tricky totalCost", lTricky.totalCost, 226.17);
  eq("lm tricky quoteMid", lTricky.quoteMid, 374.95);

  const lZero = lm.computeLawnMowingCost({
    area: 0, unit: "sqft", grassHeight: "short", slope: "flat", obstacles: "none",
    addOns: [], frequency: "single", laborRatePerHour: 25, fuelPerHour: 3.5,
    equipmentPerHour: 4, suppliesPerVisit: 2.5, driveMinutes: 15, targetMarginPct: 35,
  });
  eq("lm zero fuelCost", lZero.fuelCost, 0);
  eq("lm zero totalCost", lZero.totalCost, 9.75);
  eq("lm zero quoteMid", lZero.quoteMid, 15);

  // ========== 3. Built HTML SSR Assertions ==========
  const requiredOut = [
    "out/calculator/military-pay-2027.html",
    "out/calculator/percent-to-goal.html",
    "out/calculator/lawn-mowing-cost.html",
    "out/calculator/physical-therapy.html",
    "out/calculator/labor.html",
    "out/calculator/holiday-pay.html",
    "out/calculator/paid-sick-leave.html",
    "out/calculator/employee.html",
    "out/calculator/cost-of-an-employee.html",
    "out/about.html",
    "out/es.html",
  ];
  if (!requiredOut.every((rel) => fs.existsSync(path.join(targetRoot, rel)))) return n;

  // 3A. Military Pay 2027 SSR
  const mpHtml = rd("out/calculator/military-pay-2027.html");
  const mpVis = visibleOf(mpHtml);
  eq("mp html Title", titleOf(mpHtml), "Military Pay Chart 2027: Raise Calculator & Pay Table");
  ok("mp html H1 has Military Pay Chart 2027", h1Of(mpHtml).includes("Military Pay Chart 2027"));
  eq("mp html canonical", canonicalOf(mpHtml), "https://productivitycalculator.work/calculator/military-pay-2027");
  for (const token of ["January 1, 2027", "DFAS 2027 basic pay table pending", "H.R. 11244", "3.6%", "486.80", "335.38", "2.3%", "$4,258", "H. Doc. 119-189"]) {
    ok(`mp html contains "${token}"`, mpVis.includes(token));
  }
  ok("mp html stale NDAA pre-sign line gone", !mpVis.includes("no 2027 pay table is final until the FY2027 NDAA is signed"));
  eq("mp html staticAdSense 0", staticAdSenseCount(mpHtml), 0);
  eq("mp html rel=sponsored 0", sponsoredCount(mpHtml), 0);
  const mpFaqs = jsonLdOf(mpHtml).filter((x) => x["@type"] === "FAQPage");
  eq("mp html 1 FAQPage", mpFaqs.length, 1);
  eq("mp html 6 FAQs", mpFaqs[0].mainEntity.length, 6);
  for (const item of mpFaqs[0].mainEntity) {
    ok(`mp FAQ visible: ${dec(item.name).slice(0, 28)}`, mpVis.includes(dec(item.name)) && mpVis.includes(dec(item.acceptedAnswer.text)));
  }

  // 3B. 5 Strong-Page Contextual Inbound Links to /calculator/military-pay-2027 (exact editorial anchor, immune to IndustryList card)
  const expectedMilInbound = [
    ["labor", "military pay chart 2027"],
    ["holiday-pay", "2027 military pay raise calculator"],
    ["paid-sick-leave", "FY2027 military basic pay chart"],
    ["employee", "2027 military pay table and raise scenarios"],
    ["cost-of-an-employee", "military pay chart 2027 with BAS and BAH"],
  ];
  for (const [slug, anchorText] of expectedMilInbound) {
    const html = rd(`out/calculator/${slug}.html`);
    const body = mainBodyOf(html);
    const re = new RegExp(`<a\\b[^>]*href="/calculator/military-pay-2027"[^>]*>\\s*${anchorText}\\s*</a>`);
    ok(`${slug} editorial anchor -> /calculator/military-pay-2027 ("${anchorText}")`, re.test(body));
    eq(`${slug} staticAdSense 0`, staticAdSenseCount(html), 0);
    eq(`${slug} rel=sponsored 0`, sponsoredCount(html), 0);
  }

  // 3C. Percent to Goal SSR
  const p2gHtml = rd("out/calculator/percent-to-goal.html");
  const p2gVis = visibleOf(p2gHtml);
  ok("p2g metaDesc no 'percentage'", !metaDescOf(p2gHtml).toLowerCase().includes("percentage"));
  eq("p2g canonical", canonicalOf(p2gHtml), "https://productivitycalculator.work/calculator/percent-to-goal");
  ok("p2g Scenario A vs B report rendered", p2gHtml.includes('data-comparison-report="percent-to-goal"'));
  ok("p2g Print button rendered", p2gVis.includes("Print 1-Page Goal Brief"));
  for (const token of ["3,222.22", "4,166.67", "+200.0%", "Set a Target", "Straight-Line Pacing Limitations"]) {
    ok(`p2g html contains "${token}"`, p2gVis.includes(token));
  }
  const p2gFaqs = jsonLdOf(p2gHtml).filter((x) => x["@type"] === "FAQPage");
  eq("p2g 8 FAQs", p2gFaqs[0]?.mainEntity?.length, 8);
  eq("p2g staticAdSense 0", staticAdSenseCount(p2gHtml), 0);
  eq("p2g rel=sponsored 0", sponsoredCount(p2gHtml), 0);

  // 3D. Lawn Mowing Cost SSR
  const lmHtml = rd("out/calculator/lawn-mowing-cost.html");
  const lmVis = visibleOf(lmHtml);
  eq("lm canonical", canonicalOf(lmHtml), "https://productivitycalculator.work/calculator/lawn-mowing-cost");
  ok("lm Scenario A vs B report rendered", lmHtml.includes('data-comparison-report="lawn-mowing-cost"'));
  ok("lm Print button rendered", lmVis.includes("Print 1-Page Quote Sheet"));
  for (const token of ["$78.40", "$374.95", "2.1938", "$9.75", "Area-to-Minutes Mowing Equation"]) {
    ok(`lm html contains "${token}"`, lmVis.includes(token));
  }
  const lmFaqs = jsonLdOf(lmHtml).filter((x) => x["@type"] === "FAQPage");
  eq("lm 8 FAQs", lmFaqs[0]?.mainEntity?.length, 8);
  eq("lm staticAdSense 0", staticAdSenseCount(lmHtml), 0);
  eq("lm rel=sponsored 0", sponsoredCount(lmHtml), 0);

  // 3E. Physical Therapy Fixed-Height Ad Placeholder (no min-h-[100px], 0 <ins>)
  const ptHtml = rd("out/calculator/physical-therapy.html");
  ok("pt no min-h-[100px] placeholder", !ptHtml.includes("min-h-[100px]"));
  ok("pt fixed reserved placeholder present", ptHtml.includes('data-ad-placeholder="pt-reserved"') && ptHtml.includes("h-[180px]") && ptHtml.includes("sm:h-[250px]"));
  ok("pt zero <ins> tags", !/<ins\b/i.test(ptHtml));
  eq("pt staticAdSense 0", staticAdSenseCount(ptHtml), 0);

  // 3F. /about disambiguation + /es noindex + ads.txt
  const aboutHtml = rd("out/about.html");
  ok("about disambiguates .co", visibleOf(aboutHtml).includes("not affiliated with productivitycalculator.co"));
  ok("/es still noindex", noindexOf(rd("out/es.html")));
  ok("ads.txt intact", rd("public/ads.txt").includes("pub-5918682936014293"));

  return n;
}
