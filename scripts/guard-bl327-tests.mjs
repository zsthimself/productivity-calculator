/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs（及 scripts/guard-html-assertions.mjs 转导出）传入 targetRoot 与 loadTsLibModule 调用
 * [OUTPUT]: 导出 runBl327Tests(targetRoot, loadTsLibModule) —— 覆盖 BL-327 04 站三页（pressure-washing-pricing / shift-differential / no-tax-on-tips）纯数学与预设/边界单测、
 *          新 Title/H1/Canonical、速查表/预设/免责声明、FAQPage JSON-LD 1:1 可见一致性、15 条入链精确锚文本及红线（LIVE_CALCULATOR_COUNT=69、/es noindex、rel=sponsored=0、A09 零静态 AdSense）
 * [POS]: scripts/ 的 BL-327 永久回归守卫模块（挂入 npm run test:guard 唯一入口，保持主断言文件 <= 800 行）
 * [PROTOCOL]: 变更 BL-327 三页公式、TDK、预设、表格、FAQ 或 15 条入链时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runBl327Tests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `BL327 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `BL327 [${label}]: expected ${String(expected)}, got ${String(actual)}`);
    n += 1;
  };
  const approx = (label, actual, expected, eps = 0.01) => {
    assert.ok(Math.abs(actual - expected) <= eps, `BL327 [${label}]: expected ~${expected}, got ${actual}`);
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
  const h2sOf = (h) => [...h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => dec(norm(m[1].replace(/<[^>]+>/g, " "))));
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

  /* ==================== 1. Pure Runtime Math & Preset Tests ==================== */

  // 04-1 Pressure Washing Pricing
  const pwp = loadTsLibModule("pressureWashingPricing.ts");
  const pwpPresets = Object.fromEntries(pwp.PRESSURE_WASHING_PRESETS.map((p) => [p.key, p]));
  eq("pwp 3 presets", pwp.PRESSURE_WASHING_PRESETS.length, 3);
  const drvRes = pwp.computePressureWashingQuote(pwpPresets.driveway_2000);
  eq("pwp driveway_2000 target 300", drvRes.targetQuote, 300);
  eq("pwp driveway_2000 low 200", drvRes.lowQuote, 200);
  eq("pwp driveway_2000 high 500", drvRes.highQuote, 500);
  eq("pwp driveway_2000 perSqFtTarget 0.15", drvRes.perSqFtTarget, 0.15);
  eq("pwp driveway_2000 min not triggered", drvRes.minimumTriggered, false);

  const sidRes = pwp.computePressureWashingQuote(pwpPresets.siding_2500);
  eq("pwp siding_2500 low 500", sidRes.lowQuote, 500);
  eq("pwp siding_2500 target 625", sidRes.targetQuote, 625);
  eq("pwp siding_2500 high 750", sidRes.highQuote, 750);
  eq("pwp siding_2500 perSqFtLow 0.2", sidRes.perSqFtLow, 0.2);
  eq("pwp siding_2500 perSqFtHigh 0.3", sidRes.perSqFtHigh, 0.3);

  const comRes = pwp.computePressureWashingQuote(pwpPresets.commercial_softwash);
  eq("pwp commercial low 1000", comRes.lowQuote, 1000);
  eq("pwp commercial target 1280", comRes.targetQuote, 1280);
  eq("pwp commercial high 1600", comRes.highQuote, 1600);
  eq("pwp commercial perSqFtLow 0.25", comRes.perSqFtLow, 0.25);
  eq("pwp commercial perSqFtHigh 0.4", comRes.perSqFtHigh, 0.4);

  const minFloorRes = pwp.computePressureWashingQuote({ ...pwpPresets.driveway_2000, area: 300 });
  eq("pwp 300 sqft rawTarget 45", minFloorRes.rawTarget, 45);
  eq("pwp 300 sqft min triggered", minFloorRes.minimumTriggered, true);
  eq("pwp 300 sqft targetQuote floored 175", minFloorRes.targetQuote, 175);

  const twoStoryRes = pwp.computePressureWashingQuote({ ...pwpPresets.siding_2500, soil: "moderate", stories: "2" });
  approx("pwp 2500 2-story moderate siding 885", twoStoryRes.targetQuote, 885, 0.01);

  const zeroAreaRes = pwp.computePressureWashingQuote({ ...pwpPresets.driveway_2000, area: -500 });
  eq("pwp negative area clamped 0", zeroAreaRes.targetQuote, 0);
  eq("pwp negative area min not triggered", zeroAreaRes.minimumTriggered, false);
  approx("pwp margin invariant", drvRes.grossMargin, drvRes.targetQuote - drvRes.crewCost - drvRes.addOnTotal, 0.01);

  // 04-2 Shift Differential Offer Comparison
  const sd = loadTsLibModule("shiftDifferential.ts");
  const sdPresets = Object.fromEntries(sd.SHIFT_OFFER_PRESETS.map((p) => [p.key, p]));
  eq("sd 4 compare presets", sd.SHIFT_OFFER_PRESETS.length, 4);
  eq("sd day_vs_2nd annual diff", sd.computeShiftOfferComparison(sdPresets.day_vs_2nd).annualDifference, 4160);
  eq("sd day_vs_3rd premium/hr", sd.computeShiftOfferComparison(sdPresets.day_vs_3rd).premiumPerHour, 3.6);
  eq("sd day_vs_3rd annual diff", sd.computeShiftOfferComparison(sdPresets.day_vs_3rd).annualDifference, 7488);
  eq("sd day_vs_weekend annual diff", sd.computeShiftOfferComparison(sdPresets.day_vs_weekend).annualDifference, 5990.4);
  eq("sd day_vs_rn_night annual diff", sd.computeShiftOfferComparison(sdPresets.day_vs_rn_night).annualDifference, 8424);

  const sdOtRes = sd.computeShiftOfferComparison({
    baseHourlyRate: 20,
    weeklyHours: 48,
    weeksPerYear: 52,
    premiumType: "flat",
    premiumValue: 4,
  });
  eq("sd FLSA OT dayWeeklyGross 1040", sdOtRes.dayWeeklyGross, 1040);
  eq("sd FLSA OT offerWeeklyGross 1248", sdOtRes.offerWeeklyGross, 1248);
  eq("sd FLSA OT annualDifference 10816", sdOtRes.annualDifference, 10816);

  const sdBad = sd.computeShiftOfferComparison({
    baseHourlyRate: -10,
    weeklyHours: Number.NaN,
    weeksPerYear: 52,
    premiumType: "percent",
    premiumValue: 15,
  });
  eq("sd bad input annualDifference 0", sdBad.annualDifference, 0);
  eq("sd bad input lift 0", sdBad.annualLiftPct, 0);

  // 04-3 No Tax on Tips (IRC §224)
  const ntt = loadTsLibModule("noTaxOnTips.ts");
  const nttPresets = Object.fromEntries(ntt.TIP_OCCUPATION_PRESETS.map((p) => [p.key, p]));
  eq("ntt 3 occupation presets", ntt.TIP_OCCUPATION_PRESETS.length, 3);
  const srvRes = ntt.computeTipTaxDeduction(nttPresets.server);
  eq("ntt server annualTips 13000", srvRes.annualTips, 13000);
  eq("ntt server allowable 13000", srvRes.allowableDeduction, 13000);
  eq("ntt server annualSavings 1560", srvRes.annualSavings, 1560);
  eq("ntt server perPaycheck 60", srvRes.perPaycheckSavings, 60);

  const barRes = ntt.computeTipTaxDeduction(nttPresets.bartender);
  eq("ntt bartender annualTips 23400", barRes.annualTips, 23400);
  eq("ntt bartender annualSavings 2808", barRes.annualSavings, 2808);

  const styRes = ntt.computeTipTaxDeduction(nttPresets.stylist_delivery);
  eq("ntt stylist annualTips 13200", styRes.annualTips, 13200);
  eq("ntt stylist SE net cap 11500", styRes.allowableDeduction, 11500);
  eq("ntt stylist annualSavings 1380", styRes.annualSavings, 1380);

  const capRes = ntt.computeTipTaxDeduction({ ...nttPresets.server, tipsPerPeriod: 1200, periods: 26 });
  eq("ntt statutory cap 25000", capRes.allowableDeduction, 25000);
  const singlePhase = ntt.computeTipTaxDeduction({ ...nttPresets.server, magi: 200000 });
  eq("ntt single MAGI 200k reduction 5000", singlePhase.reduction, 5000);
  eq("ntt single MAGI 200k phasedCap 20000", singlePhase.phasedCap, 20000);
  const singleOut = ntt.computeTipTaxDeduction({ ...nttPresets.server, magi: 400000 });
  eq("ntt single MAGI 400k phasedCap 0", singleOut.phasedCap, 0);
  const mfjPhase = ntt.computeTipTaxDeduction({ ...nttPresets.server, status: "mfj", magi: 350000 });
  eq("ntt MFJ MAGI 350k phasedCap 20000", mfjPhase.phasedCap, 20000);
  const mfsRes = ntt.computeTipTaxDeduction({ ...nttPresets.server, status: "mfs" });
  eq("ntt MFS ineligible", mfsRes.ineligible, true);
  eq("ntt MFS allowable 0", mfsRes.allowableDeduction, 0);

  const shortShift = ntt.computeTippedWageCompliance({ cashWage: 2.13, stateMin: 7.25, shiftHours: 6, shiftTips: 20 });
  eq("ntt short shift non-compliant", shortShift.compliant, false);
  approx("ntt short shift makeUpPay", shortShift.makeUpPay, 10.72, 0.01);

  /* ==================== 2. Built HTML Assertions (out/*.html) ==================== */

  const pwpRel = "out/calculator/pressure-washing-pricing.html";
  const sdRel = "out/calculator/shift-differential.html";
  const nttRel = "out/calculator/no-tax-on-tips.html";
  if (![pwpRel, sdRel, nttRel].every((rel) => fs.existsSync(path.join(targetRoot, rel)))) {
    return n;
  }

  const pwpHtml = rd(pwpRel);
  const sdHtml = rd(sdRel);
  const nttHtml = rd(nttRel);
  const esHtml = rd("out/es.html");

  const faqFullParity = (label, html, requiredQuestions, minCount) => {
    const faq = jsonLdOf(html).find((x) => x["@type"] === "FAQPage");
    ok(`${label} FAQPage exists`, Boolean(faq && Array.isArray(faq.mainEntity)));
    ok(`${label} FAQ count >= ${minCount}`, Boolean(faq && faq.mainEntity.length >= minCount));
    const vis = visibleOf(html);
    if (faq && Array.isArray(faq.mainEntity)) {
      for (const item of faq.mainEntity) {
        const q = dec(item.name);
        const a = dec(item.acceptedAnswer.text);
        ok(`${label} FAQ Q visible 1:1: ${q.slice(0, 36)}`, vis.includes(q));
        ok(`${label} FAQ A visible 1:1: ${q.slice(0, 36)}`, vis.includes(a));
      }
      for (const rq of requiredQuestions) {
        ok(`${label} FAQ includes ${rq}`, faq.mainEntity.some((x) => dec(x.name) === rq));
      }
    }
  };

  // --- 04-1 /calculator/pressure-washing-pricing ---
  const pwpTitle = titleOf(pwpHtml);
  eq("pwp title exact", pwpTitle, "Pressure Washing Pricing & Cost Calculator ($0.10–$0.40/Sq Ft)");
  ok("pwp title <= 62", pwpTitle.length <= 62);
  eq("pwp h1 exact", h1Of(pwpHtml), "Pressure Washing Pricing & Cost Calculator — Instant Sq Ft Estimate");
  eq("pwp canonical", canonicalOf(pwpHtml), "https://productivitycalculator.work/calculator/pressure-washing-pricing");
  const pwpVis = visibleOf(pwpHtml);
  for (const key of ["driveway_2000", "siding_2500", "commercial_softwash"]) {
    ok(`pwp preset button ${key}`, pwpHtml.includes(`data-pwp-preset="${key}"`));
  }
  ok("pwp surface table H2", h2sOf(pwpHtml).includes("2026–2027 Surface Material Pricing Table"));
  for (const cell of ["Driveway / Concrete", "House Siding (Soft Wash)", "Commercial Soft Wash", "Wood / Composite Deck & Fence", "Roof Soft Wash", "$0.10 – $0.25 / sq ft", "$0.20 – $0.30 / sq ft", "$0.25 – $0.40 / sq ft"]) {
    ok(`pwp table cell ${cell}`, pwpVis.includes(cell));
  }
  ok("pwp cost vs pricing formula H2", h2sOf(pwpHtml).includes("Pressure Washing Cost vs Pricing Formula"));
  ok("pwp keeps commercial cleaning bid calculator link", hasAnchor(pwpHtml, "/calculator/commercial-cleaning-pricing", "commercial cleaning bid calculator"));
  faqFullParity("pwp", pwpHtml, ["How much does pressure washing cost per square foot?"], 6);

  // --- 04-2 /calculator/shift-differential ---
  eq("sd title exact", titleOf(sdHtml), "Shift Differential Calculator: Night, Weekend & Nurse Pay Chart");
  eq("sd h1 exact", h1Of(sdHtml), "Shift Differential Calculator");
  eq("sd canonical", canonicalOf(sdHtml), "https://productivitycalculator.work/calculator/shift-differential");
  const sdVis = visibleOf(sdHtml);
  ok("sd sub-line visible", sdVis.includes("Compare 2nd/3rd Shift, Weekend & Nurse Pay Offers"));
  for (const key of ["day_vs_2nd", "day_vs_3rd", "day_vs_weekend", "day_vs_rn_night"]) {
    ok(`sd compare preset ${key}`, sdHtml.includes(`data-sd-compare-preset="${key}"`));
  }
  ok("sd pay chart H2", h2sOf(sdHtml).includes("2026 Typical Shift Differential Pay Chart"));
  ok("sd pay chart disclaimer", sdVis.includes("not a legally mandated federal or state pay standard"));
  ok("sd mentions night differential", sdVis.toLowerCase().includes("night differential"));
  ok("sd mentions night time differential pay", sdVis.toLowerCase().includes("night time differential pay"));
  ok("sd mentions shift differential pay chart", sdVis.toLowerCase().includes("shift differential pay chart"));
  ok("sd zero type=number", !/\btype="number"/i.test(sdHtml));
  faqFullParity("sd", sdHtml, [
    "How does night differential or night time differential pay work?",
    "What does a typical 2026 shift differential pay chart look like?",
  ], 9);

  // --- 04-3 /calculator/no-tax-on-tips ---
  eq("ntt title exact", titleOf(nttHtml), "No Tax on Tips Calculator (2026–2027): Tipped Wage & Savings");
  eq("ntt h1 exact", h1Of(nttHtml), "No Tax on Tips Calculator (2026–2027)");
  eq("ntt canonical", canonicalOf(nttHtml), "https://productivitycalculator.work/calculator/no-tax-on-tips");
  const nttVis = visibleOf(nttHtml);
  for (const [key, label] of [
    ["server", "Restaurant Server"],
    ["bartender", "Bartender"],
    ["stylist_delivery", "Hairstylist & Delivery"],
  ]) {
    ok(`ntt occupation preset ${key}`, nttHtml.includes(`data-ntt-preset="${key}"`) && nttVis.includes(label));
  }
  ok("ntt disclaimer visible", nttVis.includes("Estimate only — not tax advice"));
  ok("ntt 2026 vs 2027 cap table H2", h2sOf(nttHtml).includes("2026 vs 2027 No Tax on Tips Deduction Cap & Phase-Out Table"));
  ok("ntt cap table shows $25,000 / return", nttVis.includes("$25,000 / return"));
  ok("ntt cap table shows $150,000 and $300,000", nttVis.includes("$150,000") && nttVis.includes("$300,000"));
  ok("ntt tax family links no-tax-on-overtime", anchorsOf(nttHtml).some((a) => a.href === "/calculator/no-tax-on-overtime"));
  ok("ntt tax family links bonus-tax", anchorsOf(nttHtml).some((a) => a.href === "/calculator/bonus-tax"));
  faqFullParity("ntt", nttHtml, ["What is the no tax on tips deduction?"], 6);

  // --- 15 exact-anchor inbound internal links ---
  const inbound = [
    ["pressure-washing-pricing", "index", "pressure washing cost calculator"],
    ["pressure-washing-pricing", "calculator/commercial-cleaning-pricing", "pressure washing pricing & sq ft rates"],
    ["pressure-washing-pricing", "calculator/cleaning-services", "exterior pressure washing estimate"],
    ["pressure-washing-pricing", "calculator/construction", "jobsite washdown cost estimator"],
    ["pressure-washing-pricing", "calculator/handyman-pricing", "pressure washing quote calculator"],
    ["shift-differential", "index", "shift differential calculator"],
    ["shift-differential", "calculator/overtime-pay", "night & weekend shift differential pay"],
    ["shift-differential", "calculator/hours-tracker", "calculate night shift differential"],
    ["shift-differential", "calculator/holiday-pay", "shift differential vs holiday pay"],
    ["shift-differential", "calculator/snf-productivity", "nurse shift differential calculator"],
    ["no-tax-on-tips", "index", "no tax on tips calculator 2026–2027"],
    ["no-tax-on-tips", "calculator/no-tax-on-overtime", "no tax on tips deduction calculator"],
    ["no-tax-on-tips", "calculator/bonus-tax", "2026–2027 tip tax savings estimator"],
    ["no-tax-on-tips", "calculator/take-home-pay", "tipped wage & no tax on tips"],
    ["no-tax-on-tips", "calculator/restaurant", "server & bartender tip tax calculator"],
  ];
  for (const [target, src, anchor] of inbound) {
    ok(`inbound ${target} from ${src} "${anchor}"`, hasAnchor(rd(`out/${src}.html`), `/calculator/${target}`, anchor));
  }

  // --- Redlines: count 69, /es noindex, rel=sponsored=0, zero static AdSense, ads.txt ---
  const industries = JSON.parse(rd("src/data/industries.json"));
  eq("LIVE_CALCULATOR_COUNT remains 69", industries.filter((x) => x.slug !== "therapy").length, 69);
  ok("/es noindex preserved", noindexOf(esHtml));
  for (const slug of ["pressure-washing-pricing", "shift-differential", "no-tax-on-tips"]) {
    ok(`/es/calculator/${slug} noindex`, noindexOf(rd(`out/es/calculator/${slug}.html`)));
  }
  for (const [label, html] of [["pwp", pwpHtml], ["sd", sdHtml], ["ntt", nttHtml], ["es", esHtml]]) {
    eq(`${label} rel=sponsored 0`, sponsoredCount(html), 0);
    ok(`${label} zero static adsbygoogle.js`, !/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(html));
  }
  ok("ALLOW_SPONSORED_AFFILIATE stays false", rd("scripts/arch-guard.mjs").includes("export const ALLOW_SPONSORED_AFFILIATE = false;"));
  ok("public/ads.txt:1 preserved", (rd("public/ads.txt").split(/\r?\n/)[0] || "").includes("pub-5918682936014293"));

  return n;
}
