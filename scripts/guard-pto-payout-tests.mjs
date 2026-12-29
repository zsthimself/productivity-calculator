/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 与 loadTsLibModule 调用
 * [OUTPUT]: 导出 runPtoPayoutTests(targetRoot, loadTsLibModule) —— 覆盖 ptoPayout.ts 公式/边界单测、动态计数真源、sitemap/canonical/TDK/JSON-LD(SoftwareApplication+HowTo+BreadcrumbList+FAQPage 1:1) 与 5 张强相关老页内链断言
 * [POS]: scripts/ 的 /calculator/pto-payout 永久回归守卫模块（挂入 npm run test:guard 唯一入口，保持主测试脚本 <= 800 行）
 * [PROTOCOL]: 变更 /calculator/pto-payout 公式、TDK、Schema 或内链时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runPtoPayoutTests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `PtoPayout [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `PtoPayout [${label}]: expected ${String(expected)}, got ${String(actual)}`);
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
      .replace(/&nbsp;/g, " ");
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(norm(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ")));
  const canonicalOf = (h) => (/<link rel="canonical" href="([^"]+)"/.exec(h) || [])[1] || "";
  const descOf = (h) => {
    for (const tag of h.match(/<meta\b[^>]*>/gi) || []) {
      if (/\bname\s*=\s*["']description["']/i.test(tag)) {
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
  const visibleOf = (h) => norm(dec(mainOf(h).replace(/<[^>]+>/g, " ")));
  const jsonLdOf = (h) =>
    [...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
      const d = JSON.parse(m[1]);
      return Array.isArray(d) ? d : [d];
    });
  const hasAnchor = (h, href, text) =>
    [...mainOf(h).matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].some(
      (m) => m[1] === href && dec(norm(m[2].replace(/<[^>]+>/g, " "))) === text
    );

  // ---------- 1. Pure Math Unit Tests ----------
  const pto = loadTsLibModule("ptoPayout.ts");
  const { parseQueryNumber } = loadTsLibModule("numericInput.ts");

  const def = pto.computePtoPayout(pto.DEFAULT_PTO_PAYOUT_INPUT);
  eq("default effectiveHourlyRate", def.effectiveHourlyRate, 37.5);
  eq("default dailyRate", def.dailyRate, 300);
  eq("default unusedPtoHours", def.unusedPtoHours, 80);
  eq("default equivalentDays", def.equivalentDays, 10);
  eq("default grossPayout", def.grossPayout, 3000);
  eq("default federalTax (22%)", def.federalTax, 660);
  eq("default stateTax (5%)", def.stateTax, 150);
  eq("default ficaTax (7.65%)", def.ficaTax, 229.5);
  eq("default totalEstimatedTaxes", def.totalEstimatedTaxes, 1039.5);
  eq("default netPayout", def.netPayout, 1960.5);
  eq("default effectiveTaxRatePct", def.effectiveTaxRatePct, 34.65);

  const hourly = pto.computePtoPayout(pto.SAMPLE_HOURLY_PTO_INPUT);
  eq("hourly effectiveHourlyRate", hourly.effectiveHourlyRate, 32);
  eq("hourly grossPayout", hourly.grossPayout, 1536);
  eq("hourly federalTax", hourly.federalTax, 337.92);
  eq("hourly stateTax 0%", hourly.stateTax, 0);
  eq("hourly ficaTax", hourly.ficaTax, 117.5);
  eq("hourly totalEstimatedTaxes", hourly.totalEstimatedTaxes, 455.42);
  eq("hourly netPayout", hourly.netPayout, 1080.58);

  const senior = pto.computePtoPayout(pto.SAMPLE_SENIOR_PTO_INPUT);
  eq("senior days->hours", senior.unusedPtoHours, 120);
  eq("senior effectiveHourlyRate", senior.effectiveHourlyRate, 60);
  eq("senior grossPayout", senior.grossPayout, 7200);
  eq("senior totalEstimatedTaxes", senior.totalEstimatedTaxes, 2566.8);
  eq("senior netPayout", senior.netPayout, 4633.2);

  // Tax toggle OFF -> Net equals Gross, 0 taxes
  const grossOnly = pto.computePtoPayout({ ...pto.DEFAULT_PTO_PAYOUT_INPUT, includeTaxEstimate: false });
  eq("grossOnly federalTax", grossOnly.federalTax, 0);
  eq("grossOnly stateTax", grossOnly.stateTax, 0);
  eq("grossOnly ficaTax", grossOnly.ficaTax, 0);
  eq("grossOnly totalEstimatedTaxes", grossOnly.totalEstimatedTaxes, 0);
  eq("grossOnly netPayout === gross", grossOnly.netPayout, 3000);
  eq("grossOnly effectiveTaxRatePct", grossOnly.effectiveTaxRatePct, 0);

  // Boundary: zero hours, negative inputs, NaN/Infinity, zero divisors, extreme tax percentages
  const zeroHours = pto.computePtoPayout({ ...pto.DEFAULT_PTO_PAYOUT_INPUT, ptoHours: 0 });
  eq("zeroHours grossPayout", zeroHours.grossPayout, 0);
  eq("zeroHours netPayout", zeroHours.netPayout, 0);
  eq("zeroHours effectiveTaxRatePct", zeroHours.effectiveTaxRatePct, 0);

  // Positive salary + negative PTO hours must clamp ptoHours to 0 (prevents negative gross payout)
  const negHoursPosPay = pto.computePtoPayout({ ...pto.DEFAULT_PTO_PAYOUT_INPUT, ptoHours: -20 });
  eq("negHoursPosPay unusedPtoHours", negHoursPosPay.unusedPtoHours, 0);
  eq("negHoursPosPay equivalentDays", negHoursPosPay.equivalentDays, 0);
  eq("negHoursPosPay grossPayout", negHoursPosPay.grossPayout, 0);
  eq("negHoursPosPay netPayout", negHoursPosPay.netPayout, 0);

  // Oversized PTO hours clamped to MAX_PTO_HOURS (4000)
  const overMaxHours = pto.computePtoPayout({ ...pto.DEFAULT_PTO_PAYOUT_INPUT, ptoHours: 99999 });
  eq("overMaxHours unusedPtoHours", overMaxHours.unusedPtoHours, 4000);

  const badInputs = pto.computePtoPayout({
    payMode: "salary",
    hourlyRate: -50,
    annualSalary: -99_000,
    annualWorkHours: 0,
    balanceUnit: "hours",
    ptoHours: -20,
    ptoDays: Number.NaN,
    hoursPerDay: 0,
    includeTaxEstimate: true,
    federalTaxRatePct: -10,
    stateTaxRatePct: Number.NaN,
    ficaTaxRatePct: Number.NEGATIVE_INFINITY,
  });
  eq("badInputs annualWorkHours fallback", badInputs.annualWorkHours, 2080);
  eq("badInputs hoursPerDay fallback", badInputs.hoursPerDay, 8);
  eq("badInputs grossPayout 0", badInputs.grossPayout, 0);
  eq("badInputs netPayout 0", badInputs.netPayout, 0);
  eq("badInputs totalEstimatedTaxes 0", badInputs.totalEstimatedTaxes, 0);

  const nanAndInf = pto.computePtoPayout({
    payMode: "hourly",
    hourlyRate: Number.NaN,
    annualSalary: Number.POSITIVE_INFINITY,
    annualWorkHours: Number.NaN,
    balanceUnit: "days",
    ptoHours: Number.POSITIVE_INFINITY,
    ptoDays: Number.POSITIVE_INFINITY,
    hoursPerDay: Number.NaN,
    includeTaxEstimate: true,
    federalTaxRatePct: 99,
    stateTaxRatePct: 99,
    ficaTaxRatePct: 99,
  });
  eq("nan hourly clamped 0", nanAndInf.effectiveHourlyRate, 0);
  ok("inf days finite", Number.isFinite(nanAndInf.unusedPtoHours));
  eq("extreme tax clamped fed 50", nanAndInf.federalTaxRatePct, 50);
  eq("extreme tax clamped state 15", nanAndInf.stateTaxRatePct, 15);
  eq("extreme tax clamped fica 15", nanAndInf.ficaTaxRatePct, 15);
  ok("net never negative", nanAndInf.netPayout >= 0);

  // CSV & Share query round-trip
  const csv = pto.buildPtoPayoutCsv(def);
  ok("csv header", csv.startsWith("Field,Value\r\n"));
  ok("csv gross row", csv.includes("Gross PTO Payout (USD),3000.00"));
  ok("csv net row", csv.includes("Estimated Net PTO Payout (USD),1960.50"));
  const shareParams = new URLSearchParams(pto.buildPtoPayoutShareQuery(pto.SAMPLE_HOURLY_PTO_INPUT));
  eq("share mode", shareParams.get("mode"), "hourly");
  eq("share rate", parseQueryNumber(shareParams, "rate"), 32);
  eq("share hours", parseQueryNumber(shareParams, "hours"), 48);
  eq("share fed", parseQueryNumber(shareParams, "fed"), 22);
  eq("share state", parseQueryNumber(shareParams, "state"), 0);

  // ---------- 2. Dynamic Truth Count, Sitemap, LLMS, Redlines ----------
  const industries = JSON.parse(rd("src/data/industries.json"));
  const liveCount = industries.filter((x) => x.slug !== "therapy").length;
  eq("industries live count is 69", liveCount, 69);
  ok("industries includes pto-payout", industries.some((x) => x.slug === "pto-payout"));
  ok("redline: no sales-commission in industries", !industries.some((x) => x.slug === "sales-commission"));

  const metaSrc = rd("src/lib/calculatorMeta.ts");
  ok("LIVE_CALCULATOR_COUNT dynamic export", metaSrc.includes("export const LIVE_CALCULATOR_COUNT = Object.keys(INDUSTRY_SUITE_META).length;"));
  ok("page.tsx consumes LIVE_CALCULATOR_COUNT", rd("src/app/page.tsx").includes("LIVE_CALCULATOR_COUNT"));
  ok("HomeSeoContent consumes LIVE_CALCULATOR_COUNT", rd("src/components/HomeSeoContent.tsx").includes("LIVE_CALCULATOR_COUNT"));
  ok("Footer consumes LIVE_CALCULATOR_COUNT", rd("src/components/Footer.tsx").includes("LIVE_CALCULATOR_COUNT"));

  const sitemap = rd("public/sitemap.xml");
  ok("sitemap includes /calculator/pto-payout", sitemap.includes("<loc>https://productivitycalculator.work/calculator/pto-payout</loc>"));
  ok("redline: sitemap excludes sales-commission", !sitemap.includes("/calculator/sales-commission"));
  ok("llms.txt includes /calculator/pto-payout", rd("public/llms.txt").includes("/calculator/pto-payout"));
  ok("PayrollClusterLinks includes pto-payout", rd("src/components/PayrollClusterLinks.tsx").includes('"pto-payout"'));

  // ---------- 3. Built HTML SSR / TDK / Canonical / JSON-LD / Internal Links ----------
  const ptoRel = "out/calculator/pto-payout.html";
  if (!fs.existsSync(path.join(targetRoot, ptoRel))) return n;

  const html = rd(ptoRel);
  const visible = visibleOf(html);
  ok("HTML title exact", titleOf(html) === "PTO Payout Calculator: Gross & After-Tax Vacation Cash-Out");
  ok("HTML title <= 60", titleOf(html).length <= 60);
  ok("HTML title anti-cannibal (no accrual)", !/\baccrual\b/i.test(titleOf(html)));
  ok("HTML H1 exact", h1Of(html) === "PTO Payout Calculator");
  ok(
    "HTML description exact",
    descOf(html) ===
      "Free PTO payout calculator for US employees & HR. Convert hourly wage or annual salary (÷ 2,080) and unused PTO hours into gross and estimated net payout."
  );
  ok("HTML canonical self-ref", canonicalOf(html) === "https://productivitycalculator.work/calculator/pto-payout");
  ok("HTML not noindex", !noindexOf(html));
  ok("HTML uses inputMode decimal", /\binputmode\s*=\s*["']decimal["']/i.test(html));
  ok("HTML zero type=number", !/\btype\s*=\s*["']number["']/i.test(html));
  ok("HTML zero rel=sponsored", (html.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length === 0);

  const cardIdx = html.indexOf('aria-label="Direct answer: how to calculate PTO payout"');
  const calcIdx = html.indexOf('data-calculator-slug="pto-payout"');
  ok("AnswerCard rendered before calculator", cardIdx > -1 && calcIdx > cardIdx);
  ok("Compliance disclaimer visible", visible.includes("does not constitute legal, payroll, or tax advice"));
  ok("State rules reminder visible", visible.includes("state Department of Labor"));

  const schemas = jsonLdOf(html);
  const appSchema = schemas.find((x) => x["@type"] === "SoftwareApplication");
  ok("JSON-LD SoftwareApplication", Boolean(appSchema && appSchema.name === "PTO Payout Calculator"));
  const crumb = schemas.find((x) => x["@type"] === "BreadcrumbList");
  ok(
    "JSON-LD BreadcrumbList 3 items",
    Boolean(
      crumb &&
        Array.isArray(crumb.itemListElement) &&
        crumb.itemListElement.length === 3 &&
        crumb.itemListElement[2].item === "https://productivitycalculator.work/calculator/pto-payout"
    )
  );
  const howTo = schemas.find((x) => x["@type"] === "HowTo");
  ok("JSON-LD HowTo 3 steps", Boolean(howTo && Array.isArray(howTo.step) && howTo.step.length === 3));
  const faq = schemas.find((x) => x["@type"] === "FAQPage");
  ok("JSON-LD FAQPage 7 items", Boolean(faq && Array.isArray(faq.mainEntity) && faq.mainEntity.length === 7));
  if (faq && Array.isArray(faq.mainEntity)) {
    for (const item of faq.mainEntity) {
      const q = dec(item.name);
      const a = dec(item.acceptedAnswer.text);
      ok(`FAQ Q visible 1:1: ${q.slice(0, 30)}`, visible.includes(q));
      ok(`FAQ A visible 1:1: ${q.slice(0, 30)}`, visible.includes(a));
    }
  }

  for (const slug of ["pto-accrual", "overtime-pay", "take-home-pay", "biweekly-payroll", "paid-sick-leave"]) {
    const peerHtml = rd(`out/calculator/${slug}.html`);
    ok(`inbound link from ${slug}`, hasAnchor(peerHtml, "/calculator/pto-payout", "PTO payout calculator"));
  }

  const esHtml = rd("out/es/calculator/pto-payout.html");
  ok("/es/calculator/pto-payout noindex", noindexOf(esHtml));
  ok("/es/calculator/pto-payout canonical -> EN", canonicalOf(esHtml) === "https://productivitycalculator.work/calculator/pto-payout");

  return n;
}
