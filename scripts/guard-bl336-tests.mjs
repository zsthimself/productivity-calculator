/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs（及 scripts/guard-html-assertions.mjs 转导出）传入 targetRoot 与 loadTsLibModule 调用
 * [OUTPUT]: 导出 runBl336Tests(targetRoot, loadTsLibModule) —— 覆盖 BL-336 04 站三页（pto-accrual / no-tax-on-overtime / dimensional-weight）纯数学与边界单测、
 *          新 Title/H1/Canonical、三模式对比卡/预设/CSV/打印/封顶进度条/Excel 复制/4 承运商对比表/立方英寸避坑、FAQPage 1:1 可见一致性、15 条入链精确锚文本及红线护栏
 * [POS]: scripts/ 的 BL-336 永久回归守卫模块（挂入 npm run test:guard 唯一入口，保持主断言文件 <= 800 行）
 * [PROTOCOL]: 变更 BL-336 三页公式、TDK、预设、表格、FAQ 或 15 条入链时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runBl336Tests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `BL336 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `BL336 [${label}]: expected ${String(expected)}, got ${String(actual)}`);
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

  // 04-1 PTO Accrual (3-policy comparison + 3 presets + waiting period + proration + cap)
  const pto = loadTsLibModule("ptoAccrual.ts");
  eq("pto 3 scenario presets", pto.PTO_ACCRUAL_PRESETS.length, 3);
  const ptoPresets = Object.fromEntries(pto.PTO_ACCRUAL_PRESETS.map((p) => [p.key, p.input]));

  const defPto = pto.computePtoPolicyComparison(pto.DEFAULT_PTO_POLICY_INPUT);
  eq("pto default accrual perPeriod 4.62", defPto.policies.accrual.perPeriodHours, 4.62);
  eq("pto default accrual earnedYtd 46.15", defPto.policies.accrual.earnedYtdHours, 46.15);
  eq("pto default accrual available 30.15", defPto.policies.accrual.availableBalanceHours, 30.15);
  eq("pto default accrual yearEnd 104", defPto.policies.accrual.yearEndProjectedHours, 104);
  eq("pto default lump_sum available 104", defPto.policies.lump_sum.availableBalanceHours, 104);
  eq("pto default hybrid frontLoad 60", defPto.policies.hybrid.frontLoadHours, 60);
  eq("pto default hybrid earnedYtd 83.08", defPto.policies.hybrid.earnedYtdHours, 83.08);

  const nh = pto.computePtoPolicyComparison(ptoPresets.new_hire_90d);
  eq("pto new_hire waitingPeriods 6", nh.waitingPeriods, 6);
  eq("pto new_hire eligibleYtdPeriods 4", nh.eligibleYtdPeriods, 4);
  eq("pto new_hire accrual earnedYtd 18.46", nh.policies.accrual.earnedYtdHours, 18.46);
  eq("pto new_hire lump_sum unlocked 120", nh.policies.lump_sum.earnedYtdHours, 120);
  eq("pto new_hire hybrid earnedYtd 69.23", nh.policies.hybrid.earnedYtdHours, 69.23);

  // Waiting lock boundary (completedPeriods < waitingPeriods vs exact == waitingPeriods)
  const locked = pto.computePtoPolicyComparison({ ...ptoPresets.new_hire_90d, completedPeriods: 5 });
  eq("pto wait locked accrual 0", locked.policies.accrual.earnedYtdHours, 0);
  eq("pto wait locked lump_sum 0", locked.policies.lump_sum.earnedYtdHours, 0);
  eq("pto wait locked hybrid 0", locked.policies.hybrid.earnedYtdHours, 0);
  const exactUnlock = pto.computePtoPolicyComparison({ ...ptoPresets.new_hire_90d, completedPeriods: 6 });
  eq("pto wait exact unlock false", exactUnlock.policies.lump_sum.waitingLocked, false);
  eq("pto wait exact unlock lump_sum 120", exactUnlock.policies.lump_sum.earnedYtdHours, 120);
  eq("pto wait exact unlock hybrid 60", exactUnlock.policies.hybrid.earnedYtdHours, 60);

  const july = pto.computePtoPolicyComparison(ptoPresets.mid_year_july1);
  eq("pto mid_year prorated 60", july.proratedAnnualHours, 60);
  eq("pto mid_year accrual available 19.69", july.policies.accrual.availableBalanceHours, 19.69);
  eq("pto mid_year lump_sum available 52", july.policies.lump_sum.availableBalanceHours, 52);
  eq("pto mid_year hybrid available 35.85", july.policies.hybrid.availableBalanceHours, 35.85);

  const bw15 = pto.computePtoPolicyComparison(ptoPresets.biweekly_15d);
  eq("pto biweekly_15d accrual available 46.15", bw15.policies.accrual.availableBalanceHours, 46.15);
  eq("pto biweekly_15d yearEnd capped 80", bw15.policies.accrual.yearEndProjectedHours, 80);
  eq("pto biweekly_15d forfeited 40", bw15.policies.accrual.forfeitedAtYearEndHours, 40);

  const ptoBad = pto.computePtoPolicyComparison({
    ...pto.DEFAULT_PTO_POLICY_INPUT,
    annualDays: -10,
    hoursPerDay: 0,
    periods: 0,
    completedPeriods: -5,
    waitingPeriodDays: Number.NaN,
    carryover: -4,
    used: 100,
    rolloverCap: -10,
  });
  eq("pto bad annual clamped 0", ptoBad.fullAnnualHours, 0);
  eq("pto bad balance clamped 0", ptoBad.policies.accrual.availableBalanceHours, 0);
  eq("pto bad periods fallback 26", ptoBad.periods, 26);
  eq("pto bad hpd fallback 8", ptoBad.hoursPerDay, 8);
  ok(
    "pto excel formulas include MIN cap",
    pto.PTO_EXCEL_FORMULAS.some((r) => r.formula === "=MIN(Hours_Worked*Accrual_Rate, Annual_Cap)")
  );

  // 04-2 No Tax on Overtime (OBBBA IRC §225 / Schedule 1-A / Cap Progress / CSV)
  const nto = loadTsLibModule("noTaxOnOvertime.ts");
  eq("nto 1 classic preset", nto.OVERTIME_TAX_PRESETS.length, 1);
  const classic = nto.OVERTIME_TAX_PRESETS[0];
  eq("nto classic key", classic.key, "classic_25_10");
  eq("nto classic label", classic.label, "$25/hr · 10 OT hrs/wk");

  const cRes = nto.computeOvertimeTaxDeduction(classic.input);
  eq("nto classic qualifying per wk 125", cRes.qualifyingPremiumPerPeriod, 125);
  eq("nto classic annual qualifying 6500", cRes.annualQualifyingPremium, 6500);
  eq("nto classic cap 12500", cRes.baseCap, 12500);
  eq("nto classic capUtilizationPct 52", cRes.capUtilizationPct, 52);
  eq("nto classic remainingCapRoom 6000", cRes.remainingCapRoom, 6000);
  eq("nto classic capReached false", cRes.capReached, false);
  eq("nto classic annualSavings 1430", cRes.annualSavings, 1430);
  eq("nto classic perPaycheck 27.5", cRes.perPaycheckSavings, 27.5);

  // 2.0x double time must NOT inflate qualifying 0.5x premium
  const dtRes = nto.computeOvertimeTaxDeduction({ ...classic.input, multiplier: 2.0 });
  eq("nto 2.0x gross 500", dtRes.grossOvertimePerPeriod, 500);
  eq("nto 2.0x qualifying still 125", dtRes.qualifyingPremiumPerPeriod, 125);

  // Cap reached + MAGI phaseout + MFJ + MFS ineligible + bad inputs
  const capHit = nto.computeOvertimeTaxDeduction({ ...classic.input, rate: 60, otHours: 10 });
  eq("nto capHit annualQualifying 15600", capHit.annualQualifyingPremium, 15600);
  eq("nto capHit allowable 12500", capHit.allowableDeduction, 12500);
  eq("nto capHit capUtilizationPct 100", capHit.capUtilizationPct, 100);
  eq("nto capHit remainingCapRoom 0", capHit.remainingCapRoom, 0);
  eq("nto capHit capReached true", capHit.capReached, true);

  const singlePhase = nto.computeOvertimeTaxDeduction({ ...classic.input, magi: 200000 });
  eq("nto single phase reduction 5000", singlePhase.reduction, 5000);
  eq("nto single phasedCap 7500", singlePhase.phasedCap, 7500);

  const mfjPhase = nto.computeOvertimeTaxDeduction({ ...classic.input, status: "mfj", magi: 350000 });
  eq("nto mfj baseCap 25000", mfjPhase.baseCap, 25000);
  eq("nto mfj phasedCap 20000", mfjPhase.phasedCap, 20000);

  const mfsRes = nto.computeOvertimeTaxDeduction({ ...classic.input, status: "mfs" });
  eq("nto mfs ineligible true", mfsRes.ineligible, true);
  eq("nto mfs allowable 0", mfsRes.allowableDeduction, 0);
  eq("nto mfs capUtilizationPct 0", mfsRes.capUtilizationPct, 0);

  const ntoBad = nto.computeOvertimeTaxDeduction({
    rate: -20,
    otHours: Number.NaN,
    periods: 0,
    multiplier: -1,
    status: "single",
    magi: -5000,
    bracket: 99,
  });
  eq("nto bad annualSavings 0", ntoBad.annualSavings, 0);
  eq("nto bad bracket clamped 37", ntoBad.bracketPct, 37);

  const ntoCsv = nto.buildOvertimeTaxCsv(classic.input, cRes);
  ok("nto csv header", ntoCsv.startsWith("Field,Value\r\n"));
  ok("nto csv annual savings 1430.00", ntoCsv.includes("Estimated Annual Federal Tax Savings (USD),1430.00"));
  ok("nto csv Box 12 Code TT", ntoCsv.includes("Box 12 Code TT"));
  ok("nto csv disclaimer", ntoCsv.includes("not legal or tax advice"));

  // 04-3 Dimensional Weight (3 e-commerce presets + 4-carrier comparison + downsizing math)
  const dim = loadTsLibModule("dimensionalWeight.ts");
  eq("dim 3 e-commerce presets", dim.ECOMMERCE_BOX_PRESETS.length, 3);
  eq("dim 4 carrier comparison rows", dim.CARRIER_DIM_COMPARISON.length, 4);
  eq("dim USPS divisor single source 166", dim.resolveDivisor("usps").divisor, 166);
  const cube = dim.ECOMMERCE_BOX_PRESETS.find((p) => p.key === "cube_12");
  eq("dim cube_12 cubicInches 1728", cube.cubicInches, 1728);
  const cmp = dim.computeCarrierComparison([
    { id: "p1", label: cube.label, length: 12, width: 12, height: 12, lengthUnit: "in", actualWeight: 4, weightUnit: "lb" },
  ]);
  const byCarrier = Object.fromEntries(cmp.map((r) => [r.carrier, r]));
  eq("dim cmp UPS 13 lb", byCarrier.UPS.totalBillableLb, 13);
  eq("dim cmp FedEx 13 lb", byCarrier.FedEx.totalBillableLb, 13);
  eq("dim cmp USPS 11 lb", byCarrier.USPS.totalBillableLb, 11);
  eq("dim cmp DHL 6 kg", byCarrier.DHL.totalBillableKg, 6);
  const downsize11 = dim.computePackage(
    { id: "d1", label: "11 cube", length: 11, width: 11, height: 11, lengthUnit: "in", actualWeight: 4, weightUnit: "lb" },
    dim.resolveDivisor("ups-domestic")
  );
  eq("dim 11x11x11 billable 10 lb", downsize11.billableWeightLb, 10);

  /* ==================== 2. Built HTML Assertions (out/*.html) ==================== */

  const ptoRel = "out/calculator/pto-accrual.html";
  const ntoRel = "out/calculator/no-tax-on-overtime.html";
  const dimRel = "out/calculator/dimensional-weight.html";
  if (![ptoRel, ntoRel, dimRel].every((rel) => fs.existsSync(path.join(targetRoot, rel)))) {
    return n;
  }

  const ptoHtml = rd(ptoRel);
  const ntoHtml = rd(ntoRel);
  const dimHtml = rd(dimRel);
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

  // --- 04-1 /calculator/pto-accrual ---
  const ptoTitle = titleOf(ptoHtml);
  eq("pto title exact", ptoTitle, "PTO Accrual Calculator: Hourly, Biweekly & Vacation Balance");
  eq("pto h1 exact", h1Of(ptoHtml), "PTO Accrual Calculator (Accrual, Lump-Sum & Hybrid)");
  eq("pto canonical", canonicalOf(ptoHtml), "https://productivitycalculator.work/calculator/pto-accrual");
  const ptoVis = visibleOf(ptoHtml);
  for (const k of ["accrual", "lump_sum", "hybrid"]) {
    ok(`pto policy card ${k}`, ptoHtml.includes(`data-pto-policy-card="${k}"`));
  }
  for (const [k, label] of [
    ["new_hire_90d", "New Hire 90-Day Waiting Period"],
    ["mid_year_july1", "Mid-Year Start July 1"],
    ["biweekly_15d", "Biweekly 15-Day Vacation"],
  ]) {
    ok(`pto preset ${k}`, ptoHtml.includes(`data-pto-preset="${k}"`) && ptoVis.includes(label));
  }
  ok("pto rollover table H2", h2sOf(ptoHtml).includes("Accrual vs Vacation Rollover Cap Quick-Reference Table"));
  ok("pto excel copy button", ptoHtml.includes('data-copy-formula="=MIN(Hours_Worked*Accrual_Rate, Annual_Cap)"'));
  ok("pto keeps zero type=number", !/\btype="number"/i.test(ptoHtml));
  faqFullParity("pto", ptoHtml, 7);

  // --- 04-2 /calculator/no-tax-on-overtime ---
  const ntoTitle = titleOf(ntoHtml);
  eq("nto title exact", ntoTitle, "No Tax on Overtime Calculator (2026 & 2027 IRS Deduction)");
  eq("nto h1 exact", h1Of(ntoHtml), "No Tax on Overtime Calculator: 2026 & 2027 W-2 Savings");
  eq("nto canonical", canonicalOf(ntoHtml), "https://productivitycalculator.work/calculator/no-tax-on-overtime");
  const ntoVis = visibleOf(ntoHtml);
  ok("nto CSV export button", ntoHtml.includes('data-nto-export-csv="true"') && ntoVis.includes("Export CSV"));
  ok("nto Print estimate button", ntoHtml.includes('data-nto-print="true"') && ntoVis.includes("Print Estimate"));
  ok("nto classic preset button", ntoHtml.includes('data-nto-preset="classic_25_10"') && ntoVis.includes("$25/hr · 10 OT hrs/wk"));
  ok("nto cap progress bar", ntoHtml.includes('data-nto-cap-progress="true"') && ntoHtml.includes('role="progressbar"'));
  ok("nto W-2 reference H2", h2sOf(ntoHtml).includes("2026 vs 2027 Filing Status & W-2 Box Reference"));
  ok("nto W-2 Box 12 Code TT", ntoVis.includes("Box 12, Code TT") && ntoVis.includes("Schedule 1-A"));
  ok("nto non-advice disclaimer", ntoVis.toLowerCase().includes("not tax advice"));
  ok("nto legal authority H2", h2sOf(ntoHtml).includes("Tax Season Legal Authority & Caveats"));
  ok("nto state tax caveat", ntoVis.toLowerCase().includes("state income taxes may still tax overtime"));
  faqFullParity("nto", ntoHtml, 6);

  // --- 04-3 /calculator/dimensional-weight ---
  const dimTitle = titleOf(dimHtml);
  eq("dim title exact", dimTitle, "Dimensional Weight Calculator: UPS, FedEx, USPS & DHL DIM");
  ok("dim title excludes logistics", !/logistics/i.test(dimTitle));
  ok("dim title excludes shipping cost", !/shipping cost/i.test(dimTitle));
  eq("dim h1 preserved", h1Of(dimHtml), "Dimensional Weight Calculator (DIM Weight) – in, cm, kg, lb");
  eq("dim canonical", canonicalOf(dimHtml), "https://productivitycalculator.work/calculator/dimensional-weight");
  const dimVis = visibleOf(dimHtml);
  const resultIdx = dimHtml.indexOf("Total billable");
  const carrierIdx = dimHtml.indexOf('data-dim-carrier-table="true"');
  ok("dim 4-carrier table below result", resultIdx > -1 && carrierIdx > resultIdx);
  for (const token of ["UPS", "FedEx", "USPS", "DHL", "139 in³/lb", "166 in³/lb", "5,000 cm³/kg", "6,000 cm³/kg"]) {
    ok(`dim carrier table has ${token}`, dimVis.includes(token));
  }
  for (const [k, label] of [
    ["cube_12", "12×12×12 Cube"],
    ["standard_18_12_10", "18×12×10 Standard"],
    ["shoebox_14_10_4", "14×10×4 Shoebox"],
  ]) {
    ok(`dim preset ${k}`, dimHtml.includes(`data-dim-preset="${k}"`) && dimVis.includes(label));
  }
  ok("dim downsizing H2", h2sOf(dimHtml).includes("Cubic-Inch Conversion Pitfalls & Downsizing Savings"));
  ok("dim downsizing savings math", dimVis.includes("16.387 cm³") && dimVis.includes("15%–25%") && dimVis.includes("13 lb → 10 lb") && dimVis.includes("16 lb → 13 lb"));
  faqFullParity("dim", dimHtml, 7);

  // --- 15 exact-anchor inbound internal links ---
  const inbound = [
    ["pto-accrual", "pto-payout", "PTO accrual calculator for pay-period balance"],
    ["pto-accrual", "biweekly-payroll", "biweekly PTO accrual calculator"],
    ["pto-accrual", "biweekly-time-card", "hourly PTO and vacation accrual calculator"],
    ["pto-accrual", "overtime-pay", "calculate accrued paid time off"],
    ["pto-accrual", "cost-of-an-employee", "employee PTO accrual rate calculator"],
    ["no-tax-on-overtime", "overtime-pay", "no tax on overtime deduction calculator"],
    ["no-tax-on-overtime", "take-home-pay", "2026 & 2027 overtime tax exemption calculator"],
    ["no-tax-on-overtime", "bonus-tax", "no tax on overtime calculator"],
    ["no-tax-on-overtime", "biweekly-payroll", "IRS Schedule 1-A overtime tax savings"],
    ["no-tax-on-overtime", "pto-payout", "estimate overtime tax deduction"],
    ["dimensional-weight", "logistics", "dimensional weight calculator (DIM weight)"],
    ["dimensional-weight", "work-efficiency", "shipping DIM weight calculator"],
    ["dimensional-weight", "revenue-per-employee", "warehouse parcel DIM weight calculator"],
    ["dimensional-weight", "commercial-cleaning-pricing", "compare UPS FedEx USPS DIM weight"],
    ["dimensional-weight", "billable-hours", "dimensional weight calculator in cm and kg"],
  ];
  for (const [target, src, anchor] of inbound) {
    ok(`inbound ${target} from ${src} "${anchor}"`, hasAnchor(rd(`out/calculator/${src}.html`), `/calculator/${target}`, anchor));
  }

  // --- Redlines & forbidden words ---
  const blocked = ["snf-productivity", "productiviteit berekenen", "link gift card", "virtualgift", "ideogram 4.6 dev nsfw"];
  for (const [label, html] of [["pto", ptoHtml], ["nto", ntoHtml], ["dim", dimHtml]]) {
    const low = visibleOf(html).toLowerCase();
    for (const bad of blocked) ok(`${label} zero blocked "${bad}"`, !low.includes(bad));
    ok(`${label} zero standalone "ppd"`, !/\bppd\b/.test(low));
    ok(`${label} zero standalone "productivity cal"`, !/\bproductivity cal\b/.test(low));
    ok(`${label} EN indexable`, !noindexOf(html));
    eq(`${label} rel=sponsored 0`, sponsoredCount(html), 0);
    ok(`${label} zero static adsbygoogle.js`, !/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(html));
  }
  const industries = JSON.parse(rd("src/data/industries.json"));
  eq("LIVE_CALCULATOR_COUNT stays 69", industries.filter((x) => x.slug !== "therapy").length, 69);
  ok("/es noindex preserved", noindexOf(esHtml));
  for (const slug of ["pto-accrual", "no-tax-on-overtime", "dimensional-weight"]) {
    ok(`/es/calculator/${slug} noindex`, noindexOf(rd(`out/es/calculator/${slug}.html`)));
  }
  ok("ALLOW_SPONSORED_AFFILIATE stays false", rd("scripts/arch-guard.mjs").includes("export const ALLOW_SPONSORED_AFFILIATE = false;"));
  ok("public/ads.txt:1 preserved", (rd("public/ads.txt").split(/\r?\n/)[0] || "").includes("pub-5918682936014293"));

  return n;
}
