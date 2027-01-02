/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 与 loadTsLibModule 调用
 * [OUTPUT]: 导出 runBl324AndBl325Tests(targetRoot, loadTsLibModule) —— 覆盖 BL-324 五页正文补词与 Title 锁定/拦截词禁令 + BL-325 三套新计算器（bonus-tax / mileage-reimbursement / severance-pay）纯数学单测、动态真源 69、TDK/Canonical/JSON-LD 1:1 与 15 强页入链断言
 * [POS]: scripts/ 的 BL-324 + BL-325 永久回归守卫模块（挂入 npm run test:guard 唯一入口，严守 A05 禁增 verify-*.mjs 碎片）
 * [PROTOCOL]: 变更 BL-324 补词或 BL-325 三套计算器公式/TDK/Schema/内链时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runBl324AndBl325Tests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `BL324_325 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `BL324_325 [${label}]: expected ${String(expected)}, got ${String(actual)}`);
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

  const { parseQueryNumber } = loadTsLibModule("numericInput.ts");

  // ========== 1. R1 Bonus Tax Pure Math Unit Tests ==========
  const bt = loadTsLibModule("bonusTax.ts");
  const btDef = bt.computeBonusTax(bt.DEFAULT_BONUS_TAX_INPUT);
  eq("bt default gross", btDef.bonusAmount, 10000);
  eq("bt default percentage fed 22%", btDef.percentageMethod.federalTax, 2200);
  eq("bt default state 5%", btDef.percentageMethod.stateTax, 500);
  eq("bt default SS 6.2%", btDef.percentageMethod.socialSecurityTax, 620);
  eq("bt default Med 1.45%", btDef.percentageMethod.medicareTax, 145);
  eq("bt default addlMed 0", btDef.percentageMethod.additionalMedicareTax, 0);
  eq("bt default totalFica", btDef.percentageMethod.totalFicaTax, 765);
  eq("bt default net percentage", btDef.percentageMethod.netBonus, 6535);
  ok("bt default aggregate fed > 0", btDef.aggregateMethod.federalTax > 0);
  ok("bt default aggregate fed >= percentage fed on big check", btDef.aggregateMethod.federalTax >= btDef.percentageMethod.federalTax);

  // Executive $1.2M bonus: first $1M at 22% ($220k) + $200k at 37% ($74k) = $294,000 federal; SS capped ($0 since ytd 350k > 184.5k); Addl Medicare 0.9% on full $1.2M ($10,800)
  const btExec = bt.computeBonusTax(bt.SAMPLE_EXECUTIVE_BONUS_INPUT);
  eq("bt exec base tier 1M", btExec.supplementalBaseTierAmount, 1_000_000);
  eq("bt exec high tier 200k", btExec.supplementalHighTierAmount, 200_000);
  eq("bt exec federal 294k", btExec.percentageMethod.federalTax, 294_000);
  eq("bt exec SS capped 0", btExec.percentageMethod.socialSecurityTax, 0);
  eq("bt exec Med 17400", btExec.percentageMethod.medicareTax, 17_400);
  eq("bt exec AddlMed 10800", btExec.percentageMethod.additionalMedicareTax, 10_800);

  // 401(k) reduces federal & state taxable income, NOT FICA
  const btTech = bt.computeBonusTax(bt.SAMPLE_TECH_BONUS_INPUT);
  eq("bt tech 401k 6% = 1500", btTech.retirement401kAmount, 1500);
  eq("bt tech taxable income 23500", btTech.taxableIncomeBonus, 23500);
  eq("bt tech fed 22% of 23500 = 5170", btTech.percentageMethod.federalTax, 5170);
  eq("bt tech state 5% of 23500 = 1175", btTech.percentageMethod.stateTax, 1175);
  // YTD regular 165k + prior supp 5k = 170k -> remaining 2026 SS cap (184.5k - 170k) = 14,500
  eq("bt tech SS taxable room 14500", btTech.ssTaxableBonus, 14500);
  eq("bt tech SS tax 899", btTech.percentageMethod.socialSecurityTax, 899);
  eq("bt tech Med on FULL 25000 = 362.50", btTech.percentageMethod.medicareTax, 362.5);

  // FICA off + boundary negative/0/NaN/Infinity
  const btNoFica = bt.computeBonusTax({ ...bt.DEFAULT_BONUS_TAX_INPUT, includeFica: false });
  eq("bt noFica totalFica 0", btNoFica.percentageMethod.totalFicaTax, 0);
  const btBad = bt.computeBonusTax({
    bonusAmount: -500,
    priorYtdSupplemental: Number.NaN,
    regularAnnualSalary: Number.POSITIVE_INFINITY,
    payFrequency: "biweekly",
    filingStatus: "single",
    ytdRegularWages: -100,
    retirement401kPct: 150,
    stateTaxRatePct: -5,
    includeFica: true,
  });
  eq("bt bad bonus clamped 0", btBad.bonusAmount, 0);
  eq("bt bad net 0", btBad.percentageMethod.netBonus, 0);
  eq("bt bad agg net 0", btBad.aggregateMethod.netBonus, 0);
  ok("bt csv header & net", bt.buildBonusTaxCsv(btDef).includes("Estimated Net Take-Home Bonus (USD),6535.00"));
  const btParams = new URLSearchParams(bt.buildBonusTaxShareQuery(bt.SAMPLE_TECH_BONUS_INPUT));
  eq("bt share bonus", parseQueryNumber(btParams, "bonus"), 25000);
  eq("bt share k401", parseQueryNumber(btParams, "k401"), 6);

  // ========== 2. R2 Mileage Reimbursement Pure Math Unit Tests ==========
  const mr = loadTsLibModule("mileageReimbursement.ts");
  eq("mr IRS 2025 business", mr.getIrsRate("2025", "business"), 0.7);
  eq("mr IRS 2026 H1 business", mr.getIrsRate("2026_h1", "business"), 0.725);
  eq("mr IRS 2026 H2 business", mr.getIrsRate("2026_h2", "business"), 0.76);
  eq("mr IRS 2027 business", mr.getIrsRate("2027", "business"), 0.765);
  eq("mr IRS 2026 H2 medical", mr.getIrsRate("2026_h2", "medical"), 0.235);
  eq("mr IRS 2027 medical", mr.getIrsRate("2027", "medical"), 0.225);
  eq("mr IRS charity statutory", mr.getIrsRate("2027", "charity"), 0.14);

  const mrDef = mr.computeMileageReimbursement(mr.DEFAULT_MILEAGE_INPUT);
  eq("mr default milesPerTrip (45x2)", mrDef.milesPerTrip, 90);
  eq("mr default totalMiles (90x4)", mrDef.totalMiles, 360);
  eq("mr default mileageAmount (360x0.76)", mrDef.mileageReimbursement, 273.6);
  eq("mr default totalClaim (+24)", mrDef.totalExpenseClaim, 297.6);
  eq("mr default taxFreeSafeHarbor", mrDef.taxFreeSafeHarbor, 273.6);
  eq("mr default taxableExcess 0", mrDef.taxableExcessAmount, 0);

  // One-way toggle + 2027 rate
  const mr2027 = mr.computeMileageReimbursement({ ...mr.SAMPLE_2027_FIELD_INPUT, roundTrip: false });
  eq("mr 2027 one-way totalMiles 250", mr2027.totalMiles, 250);
  eq("mr 2027 one-way mileageAmount 191.25", mr2027.mileageReimbursement, 191.25);

  // Custom rate above IRS safe harbor splits tax-free vs taxable excess
  const mrExcess = mr.computeMileageReimbursement({
    taxPeriod: "2026_h2",
    purpose: "business",
    rateMode: "custom",
    customRatePerMile: 1.0,
    milesPerLeg: 100,
    roundTrip: false,
    numberOfTrips: 1,
    tollsAndParking: 0,
  });
  eq("mr custom 1.00 reimbursement 100", mrExcess.mileageReimbursement, 100);
  eq("mr custom taxFreeSafeHarbor 76", mrExcess.taxFreeSafeHarbor, 76);
  eq("mr custom taxableExcess 24", mrExcess.taxableExcessAmount, 24);
  eq("mr custom rateExceedsIrsLimit", mrExcess.rateExceedsIrsLimit, true);

  // Boundary negative/0/NaN
  const mrBad = mr.computeMileageReimbursement({
    taxPeriod: "2026_h2",
    purpose: "business",
    rateMode: "custom",
    customRatePerMile: -2,
    milesPerLeg: Number.NaN,
    roundTrip: true,
    numberOfTrips: -5,
    tollsAndParking: Number.NEGATIVE_INFINITY,
  });
  eq("mr bad totalMiles 0", mrBad.totalMiles, 0);
  eq("mr bad totalClaim 0", mrBad.totalExpenseClaim, 0);
  ok("mr csv claim row", mr.buildMileageReimbursementCsv(mrDef).includes("Total Expense Claim (USD),297.60"));
  const mrParams = new URLSearchParams(mr.buildMileageShareQuery(mr.SAMPLE_2027_FIELD_INPUT));
  eq("mr share period", mrParams.get("period"), "2027");
  eq("mr share miles", parseQueryNumber(mrParams, "miles"), 125);

  // ========== 3. R3 Severance Pay Pure Math Unit Tests ==========
  const sp = loadTsLibModule("severancePay.ts");
  const spDef = sp.computeSeverancePay(sp.DEFAULT_SEVERANCE_INPUT);
  eq("sp default weeklyPay (85000/52)", spDef.weeklyPay, 1634.62);
  eq("sp default appliedWeeks (5x2)", spDef.appliedSeveranceWeeks, 10);
  eq("sp default grossSeverance", spDef.grossSeverancePay, 16346.15);
  eq("sp default federal 22%", spDef.federalTax, 3596.15);
  eq("sp default state 5%", spDef.stateTax, 817.31);
  eq("sp default fica 7.65%", spDef.ficaTax, 1250.48);
  eq("sp default totalTaxes", spDef.totalEstimatedTaxes, 5663.94);
  eq("sp default netPackage", spDef.estimatedNetPackage, 10682.21);

  // Hourly + additional base weeks + PTO add-on
  const spHourly = sp.computeSeverancePay(sp.SAMPLE_HOURLY_SEVERANCE_INPUT);
  eq("sp hourly weeklyPay (28x40)", spHourly.weeklyPay, 1120);
  eq("sp hourly appliedWeeks (3x1+2)", spHourly.appliedSeveranceWeeks, 5);
  eq("sp hourly grossSeverance 5600", spHourly.grossSeverancePay, 5600);
  eq("sp hourly totalGross (+1120 PTO)", spHourly.totalGrossPackage, 6720);

  // Cap enforcement + >$1M 37% tier + tax toggle off + bad inputs
  const spCap = sp.computeSeverancePay({
    ...sp.DEFAULT_SEVERANCE_INPUT,
    yearsOfService: 20,
    weeksPerYearOfService: 2,
    maxWeeksCap: 26,
  });
  eq("sp cap applied", spCap.wasCapped, true);
  eq("sp cap appliedWeeks 26", spCap.appliedSeveranceWeeks, 26);

  const spOver1M = sp.computeSeverancePay({
    ...sp.DEFAULT_SEVERANCE_INPUT,
    annualSalary: 5_200_000,
    yearsOfService: 6,
    weeksPerYearOfService: 2,
    stateTaxRatePct: 0,
    ficaTaxRatePct: 0,
  });
  // $5.2M / 52 = $100k/wk * 12 wks = $1.2M -> $1M*22% + $200k*37% = $294,000
  eq("sp over1M gross 1.2M", spOver1M.totalGrossPackage, 1_200_000);
  eq("sp over1M fed 294k", spOver1M.federalTax, 294_000);

  const spNoTax = sp.computeSeverancePay({ ...sp.DEFAULT_SEVERANCE_INPUT, includeTaxEstimate: false });
  eq("sp noTax net === gross", spNoTax.estimatedNetPackage, spNoTax.totalGrossPackage);

  const spBad = sp.computeSeverancePay({
    payMode: "salary",
    annualSalary: -50_000,
    hourlyRate: Number.NaN,
    weeklyHours: -40,
    yearsOfService: -5,
    weeksPerYearOfService: Number.NaN,
    additionalBaseWeeks: -2,
    maxWeeksCap: -10,
    unusedPtoPayoutAddon: Number.NEGATIVE_INFINITY,
    includeTaxEstimate: true,
    federalTaxRatePct: 99,
    stateTaxRatePct: 99,
    ficaTaxRatePct: 99,
  });
  eq("sp bad gross 0", spBad.totalGrossPackage, 0);
  eq("sp bad net 0", spBad.estimatedNetPackage, 0);
  ok("sp csv net row", sp.buildSeverancePayCsv(spDef).includes("Estimated Net Take-Home Package (USD),10682.21"));
  const spParams = new URLSearchParams(sp.buildSeveranceShareQuery(sp.SAMPLE_HOURLY_SEVERANCE_INPUT));
  eq("sp share mode", spParams.get("mode"), "hourly");
  eq("sp share rate", parseQueryNumber(spParams, "rate"), 28);
  eq("sp share pto", parseQueryNumber(spParams, "pto"), 1120);

  // ========== 4. Sitemap, LLMS, Cluster, Dynamic Count 69 ==========
  const sitemap = rd("public/sitemap.xml");
  const llms = rd("public/llms.txt");
  const cluster = rd("src/components/PayrollClusterLinks.tsx");
  const footer = rd("src/components/Footer.tsx");
  ok("llms mentions 69 calculators", llms.includes("69 vertical productivity"));
  for (const slug of ["bonus-tax", "mileage-reimbursement", "severance-pay"]) {
    ok(`sitemap has ${slug}`, sitemap.includes(`<loc>https://productivitycalculator.work/calculator/${slug}</loc>`));
    ok(`llms has ${slug}`, llms.includes(`/calculator/${slug}`));
    ok(`PayrollClusterLinks has ${slug}`, cluster.includes(`"${slug}"`));
    ok(`Footer has ${slug}`, footer.includes(`/calculator/${slug}`));
  }

  // ========== 5. Built HTML Assertions: BL-324 (5 Pages) & BL-325 (3 New Pages) ==========
  if (!fs.existsSync(path.join(targetRoot, "out/calculator/bonus-tax.html"))) return n;

  const bl324Checks = [
    ["out/index.html", "Free Productivity Calculator (PT, Staff & Hours — No Login)", "productivity calculation"],
    ["out/calculator/logistics.html", "UPH Calculator: Warehouse Units Per Hour & Pick Rate (Free)", "warehouse units per hour benchmark"],
    ["out/calculator/productivity-with-lunch-break.html", "Productivity Calculator With Lunch Break — Free & Instant", "therapy productivity calculator with lunch"],
    ["out/calculator/productivity-percentage.html", "Productivity Percentage Calculator — Formula & Shift Score", "therapist productivity calculator with lunch"],
    ["out/calculator/time-efficiency.html", "Time Efficiency Calculator: Task Time, Formula & % Saved", "efficiency calculator time"],
  ];
  const blockedIntercepted = [
    "ideogram 4.6 dev nsfw",
    "link gift card",
    "productiviteit berekenen",
    "premier therapy",
    "your kpi is 80 cartons",
  ];
  for (const [rel, expectedTitle, requiredPhrase] of bl324Checks) {
    const html = rd(rel);
    const vis = visibleOf(html).toLowerCase();
    ok(`BL-324 title intact (${rel})`, titleOf(html) === expectedTitle);
    ok(`BL-324 body phrase present (${rel}: ${requiredPhrase})`, vis.includes(requiredPhrase));
    for (const bad of blockedIntercepted) {
      ok(`BL-324 zero blocked "${bad}" (${rel})`, !vis.includes(bad));
    }
    ok(`BL-324 zero standalone "productivity cal" (${rel})`, !/\bproductivity cal\b/.test(vis));
  }

  const newPages = [
    {
      slug: "bonus-tax",
      title: "Bonus Tax Calculator: 22% Flat vs Aggregate Method (2026)",
      h1: "Bonus Tax Calculator",
      desc: "Free 2026 bonus tax calculator: compare IRS 22% percentage method (37% over $1M) vs aggregate withholding, plus FICA, Medicare, 401(k) & state tax.",
      cardAria: "Direct answer: how bonuses are taxed under IRS rules",
      anchor: "bonus tax calculator",
      peers: ["take-home-pay", "biweekly-payroll", "overtime-pay", "pto-payout", "cost-of-an-employee"],
    },
    {
      slug: "mileage-reimbursement",
      title: "Mileage Reimbursement Calculator: 2026 & 2027 IRS Rates",
      h1: "Mileage Reimbursement Calculator",
      desc: "Free mileage reimbursement calculator with official 2025, 2026 (72.5¢ H1 / 76¢ H2) and 2027 (76.5¢) IRS rates, round-trip toggle, custom rates & CSV.",
      cardAria: "Direct answer: IRS standard mileage reimbursement rates",
      anchor: "mileage reimbursement calculator",
      peers: ["handyman-pricing", "contractor-vs-employee-cost", "employee-burden-rate", "cost-of-an-employee", "take-home-pay"],
    },
    {
      slug: "severance-pay",
      title: "Severance Pay Calculator: Gross, After-Tax & PTO Package",
      h1: "Severance Pay Calculator",
      desc: "Free severance pay calculator: multiply years of service by weeks per year (1, 2 or custom), add unused PTO cash-out link, and estimate 22% tax.",
      cardAria: "Direct answer: how to calculate severance pay",
      anchor: "severance pay calculator",
      peers: ["pto-payout", "pto-accrual", "take-home-pay", "paid-sick-leave", "overtime-pay"],
    },
  ];

  for (const spec of newPages) {
    const html = rd(`out/calculator/${spec.slug}.html`);
    const vis = visibleOf(html);
    ok(`${spec.slug} title exact`, titleOf(html) === spec.title);
    ok(`${spec.slug} title <= 60`, titleOf(html).length <= 60);
    ok(`${spec.slug} H1 exact`, h1Of(html) === spec.h1);
    ok(`${spec.slug} desc exact`, descOf(html) === spec.desc);
    ok(`${spec.slug} canonical self-ref`, canonicalOf(html) === `https://productivitycalculator.work/calculator/${spec.slug}`);
    ok(`${spec.slug} not noindex`, !noindexOf(html));
    ok(`${spec.slug} inputMode decimal`, /\binputmode\s*=\s*["']decimal["']/i.test(html));
    ok(`${spec.slug} zero type=number`, !/\btype\s*=\s*["']number["']/i.test(html));
    ok(`${spec.slug} zero rel=sponsored`, (html.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length === 0);

    const cardIdx = html.indexOf(`aria-label="${spec.cardAria}"`);
    const calcIdx = html.indexOf(`data-calculator-slug="${spec.slug}"`);
    ok(`${spec.slug} AnswerCard precedes calculator`, cardIdx > -1 && calcIdx > cardIdx);

    const schemas = jsonLdOf(html);
    ok(`${spec.slug} SoftwareApplication schema`, schemas.some((x) => x["@type"] === "SoftwareApplication"));
    ok(`${spec.slug} BreadcrumbList 3 items`, schemas.some((x) => x["@type"] === "BreadcrumbList" && x.itemListElement?.length === 3));
    ok(`${spec.slug} HowTo 3 steps`, schemas.some((x) => x["@type"] === "HowTo" && x.step?.length === 3));
    const faq = schemas.find((x) => x["@type"] === "FAQPage");
    ok(`${spec.slug} FAQPage 7 items`, Boolean(faq && Array.isArray(faq.mainEntity) && faq.mainEntity.length === 7));
    if (faq && Array.isArray(faq.mainEntity)) {
      for (const item of faq.mainEntity) {
        const q = dec(item.name);
        const a = dec(item.acceptedAnswer.text);
        ok(`${spec.slug} FAQ Q visible 1:1`, vis.includes(q));
        ok(`${spec.slug} FAQ A visible 1:1`, vis.includes(a));
      }
    }

    for (const peer of spec.peers) {
      ok(`${spec.slug} inbound from ${peer}`, hasAnchor(rd(`out/calculator/${peer}.html`), `/calculator/${spec.slug}`, spec.anchor));
    }

    const esHtml = rd(`out/es/calculator/${spec.slug}.html`);
    ok(`/es/calculator/${spec.slug} noindex`, noindexOf(esHtml));
    ok(`/es/calculator/${spec.slug} canonical -> EN`, canonicalOf(esHtml) === `https://productivitycalculator.work/calculator/${spec.slug}`);
  }

  return n;
}
