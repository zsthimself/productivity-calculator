/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs（及 scripts/guard-html-assertions.mjs 转导出）传入 targetRoot 与 loadTsLibModule 调用
 * [OUTPUT]: 导出 runBl341Tests(targetRoot, loadTsLibModule) —— 覆盖 BL-341 04 站三页（billing-units / cleaning-services / video-production）
 *          纯数学与边界单测、新 Title/H1/Canonical、Medicare vs AMA 切换、sq ft ↔ m² 换算、剧本页数→五项预算明细、CSV/打印按钮、
 *          FAQ 1:1 可见一致性、15 条入链精确锚文本、首页 / 未改与合规红线（LIVE_CALCULATOR_COUNT=69、/es noindex、rel=sponsored=0、A09 零静态 AdSense）
 * [POS]: scripts/ 的 BL-341 永久回归守卫模块（挂入 npm run test:guard 唯一入口，保持主断言文件 <= 800 行）
 * [PROTOCOL]: 变更 BL-341 三页公式、TDK、预设、FAQ 或 15 条入链时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runBl341Tests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `BL341 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `BL341 [${label}]: expected ${String(expected)}, got ${String(actual)}`);
    n += 1;
  };
  const approx = (label, actual, expected, eps = 0.0001) => {
    assert.ok(Math.abs(actual - expected) <= eps, `BL341 [${label}]: expected ~${expected}, got ${actual}`);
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

  /* ==================== 1. Pure Runtime Math & Boundary Tests ==================== */

  // --- 04-1 Billing Units (Medicare CMS 8-Minute Rule vs AMA SPM) ---
  const bu = loadTsLibModule("billingUnits.ts");
  eq("bu 3 outpatient presets", bu.BILLING_SESSION_PRESETS.length, 3);
  eq("bu 7m = 0U", bu.computeCmsUnits(7), 0);
  eq("bu 8m = 1U", bu.computeCmsUnits(8), 1);
  eq("bu 22m = 1U", bu.computeCmsUnits(22), 1);
  eq("bu 23m = 2U", bu.computeCmsUnits(23), 2);
  eq("bu 37m = 2U", bu.computeCmsUnits(37), 2);
  eq("bu 38m = 3U", bu.computeCmsUnits(38), 3);
  eq("bu 52m = 3U", bu.computeCmsUnits(52), 3);
  eq("bu 53m = 4U", bu.computeCmsUnits(53), 4);
  eq("bu 55m = 4U", bu.computeCmsUnits(55), 4);
  eq("bu 67m = 4U", bu.computeCmsUnits(67), 4);
  eq("bu 68m = 5U", bu.computeCmsUnits(68), 5);
  eq("bu negative/NaN = 0U", bu.computeCmsUnits(-15) + bu.computeCmsUnits(Number.NaN), 0);

  const buPresets = Object.fromEntries(bu.BILLING_SESSION_PRESETS.map((p) => [p.key, p]));
  const pTherEx = bu.computeMultiCptUnits(buPresets.therex_45m.cpts, false, 28.5);
  eq("bu therex_45m CMS 3U", pTherEx.cmsGrandTotal, 3);
  eq("bu therex_45m AMA 3U", pTherEx.amaGrandTotal, 3);
  eq("bu therex_45m diff 0", pTherEx.ruleDifference, 0);

  const pMixed55 = bu.computeMultiCptUnits(buPresets.mixed_pt_55m.cpts, false, 28.5);
  eq("bu mixed_pt_55m total 55m", pMixed55.totalTimedMinutes, 55);
  eq("bu mixed_pt_55m CMS 4U", pMixed55.cmsGrandTotal, 4);
  eq("bu mixed_pt_55m AMA 3U", pMixed55.amaGrandTotal, 3);
  eq("bu mixed_pt_55m diff +1", pMixed55.ruleDifference, 1);
  eq("bu mixed_pt_55m 97110 gets remainder 2U", pMixed55.rows[0].cmsAllocatedUnits, 2);

  const pManualEstim = bu.computeMultiCptUnits(buPresets.manual_estim_38_15.cpts, false, 28.5);
  eq("bu manual_estim_38_15 total 53m", pManualEstim.totalTimedMinutes, 53);
  eq("bu manual_estim_38_15 CMS 4U", pManualEstim.cmsGrandTotal, 4);
  eq("bu manual_estim_38_15 AMA 4U", pManualEstim.amaGrandTotal, 4);

  // Split 10m + 10m = 20m -> CMS pooled 1U vs AMA per-code 2U (diff -1)
  const pShortSplit = bu.computeMultiCptUnits(
    [
      { id: 1, code: "97110", label: "TherEx", minutes: 10 },
      { id: 2, code: "97140", label: "Manual", minutes: 10 },
    ],
    true,
    20
  );
  eq("bu 10+10+untimed CMS 2U", pShortSplit.cmsGrandTotal, 2);
  eq("bu 10+10+untimed AMA 3U", pShortSplit.amaGrandTotal, 3);
  eq("bu 10+10+untimed diff -1", pShortSplit.ruleDifference, -1);

  const buBadMulti = bu.computeMultiCptUnits([], false, Number.NaN);
  eq("bu empty list CMS 0", buBadMulti.cmsGrandTotal, 0);
  eq("bu empty list revenue 0", buBadMulti.cmsRevenue, 0);

  const buSingle = bu.computeSingleBillingUnits(55, 28.5, "cms");
  const buRev = bu.computeReverseBillingUnits(4, 28.5);
  const buCsv = bu.buildBillingUnitsCsv({
    mode: "multi_cpt",
    payerRule: "cms",
    ratePerUnit: 28.5,
    single: buSingle,
    multi: pMixed55,
    reverse: buRev,
  });
  ok("bu csv header", buCsv.startsWith("Section,Item,Minutes,Medicare CMS Units,AMA SPM Units,Est Value (USD),Notes\r\n"));
  ok("bu csv includes rule diff", buCsv.includes("Rule difference (CMS - AMA): +1 unit(s)"));
  ok("bu csv disclaimer", buCsv.includes("not legal, billing, or compliance advice"));
  eq("bu csv formula guard", bu.escapeCsvField("=SUM(A1)"), "'=SUM(A1)");

  // --- 04-2 Cleaning Services (sq ft ↔ m² + 3 commercial bid presets) ---
  const cs = loadTsLibModule("cleaningServices.ts");
  eq("cs exact constant 10.7639104", cs.SQ_FT_PER_SQ_M, 10.7639104);
  eq("cs 3 commercial bid presets", cs.COMMERCIAL_BID_PRESETS.length, 3);
  approx("cs 10763.9104 sqft -> 1000 m2", cs.sqFtToSqM(10763.9104), 1000, 0.0001);
  approx("cs 100 m2 -> 1076.39104 sqft", cs.sqMToSqFt(100), 1076.39104, 0.0001);
  approx("cs roundtrip zero drift", cs.sqMToSqFt(cs.sqFtToSqM(25000)), 25000, 0.0001);
  eq("cs negative/NaN sqftToSqM 0", cs.sqFtToSqM(-50) + cs.sqFtToSqM(Number.NaN), 0);
  eq("cs negative/NaN sqMToSqFt 0", cs.sqMToSqFt(-10) + cs.sqMToSqFt(Number.POSITIVE_INFINITY), 0);

  const csZeroDur = cs.computeCleaningDuration({
    facilitySqFt: 10000,
    productionRate: 0,
    cleaningsPerWeek: 5,
    hourlyLaborWage: 20,
  });
  eq("cs zero rate hoursPerClean 0", csZeroDur.hoursPerClean, 0);
  eq("cs zero rate monthlyLaborCost 0", csZeroDur.monthlyLaborCost, 0);

  const csZeroCrew = cs.computeCleaningCrew({
    cleanedSqFt: 10000,
    crewSize: 0,
    shiftDurationHours: 4,
    facilityTargetRate: 0,
  });
  eq("cs zero crew actualRate 0", csZeroCrew.actualProductionRateSqFt, 0);
  eq("cs zero target variancePct 0", csZeroCrew.variancePct, 0);

  const csOffice = cs.COMMERCIAL_BID_PRESETS[0];
  const csDur = cs.computeCleaningDuration(csOffice);
  const csCrew = cs.computeCleaningCrew(csOffice);
  const csBid = cs.computeCleaningBid(csOffice);
  approx("cs office monthlyLabor matches preset", csDur.monthlyLaborCost, 1444.33, 0.5);
  approx("cs office ratePerSqM = sqft * 10.7639104", csBid.ratePerSqMMonthly, csBid.ratePerSqFtMonthly * 10.7639104, 0.0001);
  const csCsv = cs.buildCleaningBidCsv({
    unit: "sqm",
    durationInput: csOffice,
    crewInput: csOffice,
    bidInput: csOffice,
    duration: csDur,
    crew: csCrew,
    bid: csBid,
  });
  ok("cs csv includes m²/hr unit", csCsv.includes("m²/hr (Metric)"));
  ok("cs csv includes 10.7639104 factor", csCsv.includes("10.7639104"));

  // --- 04-3 Video Production (script pages → runtime + 5-item budget + contingency) ---
  const vp = loadTsLibModule("videoProduction.ts");
  eq("vp 3 script presets", vp.VIDEO_SCRIPT_PRESETS.length, 3);
  eq("vp 5 script pages = 5 min", vp.scriptPagesToMinutes(5), 5);
  eq("vp negative/NaN script pages = 0", vp.scriptPagesToMinutes(-3) + vp.scriptPagesToMinutes(Number.NaN), 0);

  const vpPresets = Object.fromEntries(vp.VIDEO_SCRIPT_PRESETS.map((p) => [p.key, p]));
  const vpBrand = vpPresets.brand_film_5p;
  const vpBrandBudget = vp.computeVideoBudget({
    scriptPages: vpBrand.scriptPages,
    targetMins: vpBrand.finishedMinutes,
    shootDays: vpBrand.shootDays,
    preProductionCost: vpBrand.preProductionCost,
    crewDayRate: vpBrand.crewDayRate,
    crewCount: vpBrand.crewCount,
    gearRentalCost: vpBrand.gearRentalCost,
    postEditingCost: vpBrand.postEditingCost,
    contingencyPct: vpBrand.contingencyPct,
  });
  eq("vp brand 5 line items", vpBrandBudget.lineItems.length, 5);
  eq("vp brand crewTotal 8400", vpBrandBudget.crewTotal, 8400);
  eq("vp brand subtotal 16400", vpBrandBudget.subtotal, 16400);
  eq("vp brand contingency 12% = 1968", vpBrandBudget.contingencyAmount, 1968);
  eq("vp brand totalCost 18368", vpBrandBudget.totalCost, 18368);
  eq("vp brand costPerMin 3673.6", vpBrandBudget.costPerFinishedMin, 3673.6);
  const sumLines = vpBrandBudget.lineItems.reduce((s, r) => s + r.amount, 0);
  approx("vp brand line items sum == totalCost", sumLines, vpBrandBudget.totalCost, 0.01);

  const vpZeroBudget = vp.computeVideoBudget({
    scriptPages: 0,
    targetMins: 0,
    shootDays: 0,
    preProductionCost: -100,
    crewDayRate: Number.NaN,
    crewCount: 2,
    gearRentalCost: 0,
    postEditingCost: 0,
    contingencyPct: 99,
  });
  eq("vp bad budget totalCost 0", vpZeroBudget.totalCost, 0);
  eq("vp bad budget costPerFinishedMin 0", vpZeroBudget.costPerFinishedMin, 0);
  eq("vp bad contingency clamped 50", vpZeroBudget.contingencyPct, 50);

  const vpEffZero = vp.computeVideoEfficiency({ finishedMinutes: 0, rawHours: 0, editHours: 0, shootDays: 0 });
  eq("vp eff zero division safe", vpEffZero.shootingRatio + vpEffZero.editHoursPerFinishedMin + vpEffZero.editToRawRatio, 0);

  const vpSched = vp.computeVideoSchedule(
    { totalPostHours: 32, editorCount: 1, hoursPerDay: 8, revisionRounds: 2 },
    new Date("2027-01-01T00:00:00Z")
  );
  eq("vp sched netWorkingDays 4.0", vpSched.netWorkingDays, "4.0");
  eq("vp sched businessDays 8", vpSched.businessDays, 8);
  eq("vp sched calendarDays 11", vpSched.calendarDays, 11);

  const vpCsv = vp.buildVideoProductionCsv({
    budgetInput: {
      scriptPages: vpBrand.scriptPages,
      targetMins: vpBrand.finishedMinutes,
      shootDays: vpBrand.shootDays,
      preProductionCost: vpBrand.preProductionCost,
      crewDayRate: vpBrand.crewDayRate,
      crewCount: vpBrand.crewCount,
      gearRentalCost: vpBrand.gearRentalCost,
      postEditingCost: vpBrand.postEditingCost,
      contingencyPct: vpBrand.contingencyPct,
    },
    efficiency: vp.computeVideoEfficiency(vpBrand),
    budget: vpBrandBudget,
    schedule: vpSched,
  });
  for (const label of ["Pre-Production", "Crew Day Rates", "Gear", "Post & Editing", "Contingency"]) {
    ok(`vp csv has line item "${label}"`, vpCsv.includes(label));
  }

  /* ==================== 2. Built HTML Assertions (out/*.html) ==================== */

  const buRel = "out/calculator/billing-units.html";
  const csRel = "out/calculator/cleaning-services.html";
  const vpRel = "out/calculator/video-production.html";
  if (![buRel, csRel, vpRel].every((rel) => fs.existsSync(path.join(targetRoot, rel)))) {
    return n;
  }

  const buHtml = rd(buRel);
  const csHtml = rd(csRel);
  const vpHtml = rd(vpRel);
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

  // --- 04-1 /calculator/billing-units ---
  eq("bu title exact", titleOf(buHtml), "8 Minute Rule Billing Units Calculator & Chart (Free PDF)");
  eq("bu h1 exact", h1Of(buHtml), "8-Minute Rule Billing Units Calculator & Medicare Chart");
  eq("bu canonical", canonicalOf(buHtml), "https://productivitycalculator.work/calculator/billing-units");
  const buVis = visibleOf(buHtml);
  ok("bu rule switch CMS/AMA", buHtml.includes('data-bu-rule="cms"') && buHtml.includes('data-bu-rule="ama"'));
  for (const [k, label] of [
    ["therex_45m", "45m TherEx"],
    ["mixed_pt_55m", "55m Mixed PT"],
    ["manual_estim_38_15", "38m Manual + 15m Estim"],
  ]) {
    ok(`bu preset ${k}`, buHtml.includes(`data-bu-preset="${k}"`) && buVis.includes(label));
  }
  ok("bu CSV & Print buttons", buHtml.includes('data-bu-export-csv="true"') && buHtml.includes('data-bu-print="true"'));
  ok("bu zero type=number", !/\btype="number"/i.test(buHtml));
  faqFullParity("bu", buHtml, 13);

  // --- 04-2 /calculator/cleaning-services ---
  eq("cs title exact", titleOf(csHtml), "Cleaning Services Productivity Calculator & Bid Estimator");
  eq("cs h1 exact", h1Of(csHtml), "Cleaning Services Productivity Calculator (ISSA 612 & Sq Ft/Hr)");
  eq("cs canonical", canonicalOf(csHtml), "https://productivitycalculator.work/calculator/cleaning-services");
  const csVis = visibleOf(csHtml);
  ok("cs sq ft / m² toggle", csHtml.includes('data-cs-unit="sqft"') && csHtml.includes('data-cs-unit="sqm"'));
  for (const [k, label] of [
    ["office_10k_nightly", "10,000 sq ft Office Nightly"],
    ["medical_5k_clinic", "5,000 sq ft Medical Clinic"],
    ["retail_20k_floor", "20,000 sq ft Retail Floor"],
  ]) {
    ok(`cs preset ${k}`, csHtml.includes(`data-cs-preset="${k}"`) && csVis.includes(label));
  }
  ok("cs CSV & Print buttons", csHtml.includes('data-cs-export-csv="true"') && csHtml.includes('data-cs-print="true"'));
  ok("cs zero type=number", !/\btype="number"/i.test(csHtml));
  faqFullParity("cs", csHtml, 9);

  // --- 04-3 /calculator/video-production ---
  eq("vp title exact", titleOf(vpHtml), "Video Production Cost Calculator: Free Budget & Crew Rates");
  eq("vp h1 exact", h1Of(vpHtml), "Video Production Cost Calculator & Script-to-Budget Estimator");
  eq("vp canonical", canonicalOf(vpHtml), "https://productivitycalculator.work/calculator/video-production");
  const vpVis = visibleOf(vpHtml);
  for (const [k, label] of [
    ["explainer_1_2p", "1–2p Explainer"],
    ["brand_film_5p", "5p Brand Film"],
    ["documentary_10p", "10p Documentary"],
  ]) {
    ok(`vp preset ${k}`, vpHtml.includes(`data-vp-preset="${k}"`) && vpVis.includes(label));
  }
  ok("vp itemized budget table rendered", vpHtml.includes('data-vp-budget-table="true"'));
  for (const item of ["Pre-Production", "Crew Day Rates", "Gear", "Post & Editing", "Contingency"]) {
    ok(`vp budget table row ${item}`, vpVis.includes(item));
  }
  ok("vp CSV & Print buttons", vpHtml.includes('data-vp-export-csv="true"') && vpHtml.includes('data-vp-print="true"'));
  ok("vp zero type=number", !/\btype="number"/i.test(vpHtml));
  ok("vp FAQ estimator keyword", vpVis.toLowerCase().includes("video production cost estimator"));
  faqFullParity("vp", vpHtml, 7);

  // --- 15 exact-anchor inbound internal links ---
  const inbound = [
    ["billing-units", "snf-productivity", "Medicare 8-minute rule billing units calculator"],
    ["billing-units", "physical-therapy", "8-minute rule units chart & calculator"],
    ["billing-units", "rehab-productivity", "PT/OT billing units calculator"],
    ["billing-units", "productivity-with-lunch-break", "therapy billing unit calculator"],
    ["billing-units", "productivity-percentage", "billable minutes to CPT units calculator"],
    ["cleaning-services", "commercial-cleaning-pricing", "cleaning services productivity calculator (ISSA 612)"],
    ["cleaning-services", "pressure-washing-pricing", "commercial cleaning productivity & time calculator"],
    ["cleaning-services", "employee-burden-rate", "janitorial cleaning labor rate calculator"],
    ["cleaning-services", "labor", "cleaning team sq ft per hour calculator"],
    ["cleaning-services", "time-efficiency", "cleaning crew productivity benchmark"],
    ["video-production", "billable-hours", "video production cost & crew rate calculator"],
    ["video-production", "employee-burden-rate", "freelance & video crew day-rate calculator"],
    ["video-production", "time-efficiency", "video production budget estimator"],
    ["video-production", "employee", "media & video production cost calculator"],
    ["video-production", "sales", "calculate video production budget by script length"],
  ];
  for (const [target, src, anchor] of inbound) {
    ok(`inbound ${target} from ${src} "${anchor}"`, hasAnchor(rd(`out/calculator/${src}.html`), `/calculator/${target}`, anchor));
  }

  // --- Redlines: home BL-346 title, count 69, /es noindex, rel=sponsored=0, A09 ---
  const homeHtml = rd("out/index.html");
  eq("home title (BL-346)", titleOf(homeHtml), "Free Productivity Calculator (PT, Staff & Hours — No Login)");
  const industries = JSON.parse(rd("src/data/industries.json"));
  eq("LIVE_CALCULATOR_COUNT stays 69", industries.filter((x) => x.slug !== "therapy").length, 69);
  ok("/es noindex preserved", noindexOf(esHtml));
  for (const slug of ["billing-units", "cleaning-services", "video-production"]) {
    ok(`/es/calculator/${slug} noindex`, noindexOf(rd(`out/es/calculator/${slug}.html`)));
    const h = rd(`out/calculator/${slug}.html`);
    ok(`${slug} EN indexable`, !noindexOf(h));
    eq(`${slug} rel=sponsored 0`, sponsoredCount(h), 0);
    ok(`${slug} zero static adsbygoogle.js`, !/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(h));
  }
  ok("ALLOW_SPONSORED_AFFILIATE stays false", rd("scripts/arch-guard.mjs").includes("export const ALLOW_SPONSORED_AFFILIATE = false;"));
  ok("public/ads.txt:1 preserved", (rd("public/ads.txt").split(/\r?\n/)[0] || "").includes("pub-5918682936014293"));

  return n;
}
