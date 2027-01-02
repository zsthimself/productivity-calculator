/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 调用
 * [OUTPUT]: 导出 runBl212Tests(targetRoot)、runBl293Tests(targetRoot)、runBl317Tests(targetRoot)、runBl319Tests(targetRoot)、runBl322Tests(targetRoot, loadTsLibModule)、runBl327Tests 与 runItem115Y245Tests(targetRoot) —— 基于静态构建产物 out/*.html 的 SEO/SSR 断言
 * [POS]: scripts/ 的 HTML 产物断言模块（为 scripts/test-arch-guard.mjs 保持 ≤800 行预算而拆出，仍由 npm run test:guard 唯一入口执行）
 * [PROTOCOL]: 新增/调整断言时同步更新 scripts/test-arch-guard.mjs 的调用计数与输出
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export { runBl327Tests } from "./guard-bl327-tests.mjs";
export { runBl336Tests } from "./guard-bl336-tests.mjs";
export { runBl341Tests } from "./guard-bl341-tests.mjs";
export { runBl346Tests } from "./guard-bl346-tests.mjs";

export function runBl212Tests(targetRoot) {
  let n = 0;
  const ok = (label, cond) => { assert.ok(cond, `BL212 [${label}]`); n += 1; };
  const rd = (rel) => fs.readFileSync(path.join(targetRoot, rel), "utf8");
  const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
  const mainOnly = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<footer[\s\S]*?<\/footer>/gi, "").split('id="industries"')[0];
  const empAnchor = /<a\b[^>]*\bhref="\/calculator\/employee"[^>]*>Employee Productivity Calculator<\/a>/;
  ok("home Title src dynamic", rd("src/app/page.tsx").includes('const HOME_TITLE = "Free Productivity Calculator (PT, Staff & Hours — No Login)";'));
  ok("pct metaTitle src", rd("src/lib/calculatorMetaExtended.ts").includes('metaTitle: "Productivity Percentage Calculator — Formula & Shift Score"'));
  ok("emp metaTitle src", rd("src/lib/calculatorMetaCore.ts").includes('metaTitle: "Employee Productivity Calculator | Revenue per FTE"'));
  ok("emp FAQ maps schema", rd("src/components/EmployeeProductivitySeoContent.tsx").includes("employeeFaqs.map("));
  ok("emp AnswerCard wired", rd("src/app/calculator/[slug]/page.tsx").includes('slug === "employee" ? <EmployeeProductivityAnswerCard />'));
  for (const f of ["HomeSeoContent", "ProductivityPercentageSeoContent", "LaborProductivitySeoContent"]) ok(`${f} links /employee`, rd(`src/components/${f}.tsx`).includes('href="/calculator/employee"'));
  if (!fs.existsSync(path.join(targetRoot, "out/calculator/employee.html"))) return n;
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  const homeHtml = rd("out/index.html"), pctHtml = rd("out/calculator/productivity-percentage.html"), empHtml = rd("out/calculator/employee.html"), laborHtml = rd("out/calculator/labor.html"), esHtml = rd("out/es.html");
  ok("out home Title", titleOf(homeHtml) === "Free Productivity Calculator (PT, Staff & Hours — No Login)");
  ok("out home H1", h1Of(homeHtml) === "Productivity Calculator");
  ok("out home emp anchor", empAnchor.test(mainOnly(homeHtml)));
  ok("out pct Title", titleOf(pctHtml) === "Productivity Percentage Calculator — Formula & Shift Score");
  ok("out pct H1", h1Of(pctHtml) === "Productivity Percentage Calculator");
  ok("out pct emp anchor", empAnchor.test(mainOnly(pctHtml)));
  ok("out labor emp anchor", empAnchor.test(mainOnly(laborHtml)));
  ok("out emp Title", titleOf(empHtml) === "Employee Productivity Calculator | Revenue per FTE");
  ok("out emp H1", h1Of(empHtml) === "Employee Productivity Calculator");
  ok("out emp AnswerCard", empHtml.includes('aria-label="Direct answer: how to calculate employee productivity"'));
  const empMain = mainOnly(empHtml), empVisible = dec(empMain);
  for (const sib of ["/calculator/revenue-per-employee", "/calculator/labor", "/calculator/productivity-percentage", "/calculator/biweekly-payroll"]) ok(`out emp -> ${sib}`, empMain.includes(`href="${sib}"`));
  const faqSchema = [...empHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => { const d = JSON.parse(m[1]); return Array.isArray(d) ? d : [d]; }).find((x) => x["@type"] === "FAQPage");
  ok("out emp FAQPage >= 6", Boolean(faqSchema && faqSchema.mainEntity.length >= 6));
  for (const q of faqSchema.mainEntity) { ok(`emp FAQ Q: ${q.name.slice(0, 20)}`, empVisible.includes(q.name)); ok(`emp FAQ A: ${q.name.slice(0, 20)}`, empVisible.includes(q.acceptedAnswer.text)); }
  ok("out es noindex", /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b/i.test(esHtml) || /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(esHtml));
  return n;
}

export function runBl293Tests(targetRoot) {
  let n = 0;
  const ok = (label, cond) => { assert.ok(cond, `BL293 [${label}]`); n += 1; };
  const rd = (rel) => fs.readFileSync(path.join(targetRoot, rel), "utf8");
  const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  const canonicalOf = (h) => (/<link rel="canonical" href="([^"]+)"/.exec(h) || [])[1] || "";
  const noindexOf = (h) => /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h)
    || /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);
  const jsonLdOf = (h) => [...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => { const d = JSON.parse(m[1]); return Array.isArray(d) ? d : [d]; });

  // Source wiring: the SSR GEO note must be rendered in the hero block for overtime-pay only
  const pageSrc = rd("src/app/calculator/[slug]/page.tsx");
  ok("page wires OvertimePayGeoNote for overtime-pay", pageSrc.includes('{slug === "overtime-pay" ? <OvertimePayGeoNote /> : null}'));

  const enRel = "out/calculator/overtime-pay.html";
  const esRel = "out/es/calculator/overtime-pay.html";
  if (!fs.existsSync(path.join(targetRoot, enRel)) || !fs.existsSync(path.join(targetRoot, esRel))) return n;
  const html = rd(enRel);
  const esHtml = rd(esRel);
  const esRootHtml = rd("out/es.html");

  // 1. TDK / canonical frozen against baseline 7f432b2
  ok("EN Title unchanged", titleOf(html) === "Overtime Pay & Time and a Half Calculator (1.5x & 2x Rate)");
  ok("EN H1 unchanged", h1Of(html) === "Overtime Pay & Time and a Half Calculator");
  ok("EN canonical unchanged", canonicalOf(html) === "https://productivitycalculator.work/calculator/overtime-pay");

  // 2. First-screen hero region (H1 -> calculator mount) must carry free + no signup in raw HTML
  const h1Start = html.indexOf("<h1");
  const calcStart = html.indexOf('data-calculator-slug="overtime-pay"');
  ok("hero anchors present", h1Start > -1 && calcStart > h1Start);
  const heroHtml = html.slice(h1Start, calcStart);
  ok("hero region excludes footer", !heroHtml.includes("<footer"));
  const heroText = dec(heroHtml.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").toLowerCase();
  ok("hero raw HTML contains free", /\bfree\b/.test(heroText));
  ok("hero raw HTML contains no signup", /\bno signup\b/.test(heroText));
  ok("hero carries GEO sentence before calculator", heroText.includes("free overtime pay calculator with no signup or account required"));

  // 3. rel="sponsored" must stay 0 (affiliate cooling-off until 2027-01-17)
  ok('rel="sponsored" count is 0', (html.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length === 0);

  // 4. FAQPage JSON-LD intact (7 Q&A unchanged) + WebApplication schema present
  const schemas = jsonLdOf(html);
  const faqPage = schemas.find((x) => x["@type"] === "FAQPage");
  const expectedQuestions = [
    "How do I calculate time and a half?",
    "What is the difference between 1.5x overtime and 2x double time?",
    "When does overtime start under the FLSA?",
    "How is overtime calculated for a salaried non-exempt employee?",
    "Are bonuses included in the overtime rate?",
    "What is an effective blended hourly rate?",
    "Does this overtime pay calculator handle taxes or deductions?",
  ];
  ok("FAQPage exists", Boolean(faqPage));
  ok("FAQPage has 7 questions", Boolean(faqPage && Array.isArray(faqPage.mainEntity) && faqPage.mainEntity.length === 7));
  ok("FAQPage questions unchanged", Boolean(faqPage && faqPage.mainEntity.every((q, i) => q.name === expectedQuestions[i] && typeof q.acceptedAnswer?.text === "string" && q.acceptedAnswer.text.length > 40)));
  ok("WebApplication schema present", schemas.some((x) => x["@type"] === "WebApplication"));

  // 5. /es calculator page keeps noindex + canonical, /es root keeps noindex + canonical pointing to /
  ok("/es calculator page noindex", noindexOf(esHtml));
  ok("/es calculator canonical unchanged", canonicalOf(esHtml) === "https://productivitycalculator.work/calculator/overtime-pay");
  ok("/es root page noindex", noindexOf(esRootHtml));
  ok("/es root canonical points to /", canonicalOf(esRootHtml) === "https://productivitycalculator.work");

  return n;
}

export function runBl317Tests(targetRoot) {
  let n = 0;
  const ok = (label, cond) => { assert.ok(cond, `BL317 [${label}]`); n += 1; };
  const rd = (rel) => fs.readFileSync(path.join(targetRoot, rel), "utf8");
  const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ");
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(norm(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ")));
  const descOf = (h) => {
    for (const tag of h.match(/<meta\b[^>]*>/gi) || []) {
      if (/\bname\s*=\s*["']description["']/i.test(tag)) {
        const m = /\bcontent\s*=\s*"([^"]*)"/i.exec(tag);
        if (m) return dec(m[1]);
      }
    }
    return "";
  };
  const mainOf = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<header[\s\S]*?<\/header>/gi, "").replace(/<footer[\s\S]*?<\/footer>/gi, "");
  const visibleOf = (h) => norm(dec(mainOf(h).replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")));
  const h2sOf = (h) => [...h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => dec(norm(m[1].replace(/<[^>]+>/g, " "))));
  const anchorsOf = (h) => [...mainOf(h).matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map((m) => ({ href: m[1], text: dec(norm(m[2].replace(/<[^>]+>/g, " "))) }));
  const hasAnchor = (h, href, text) => anchorsOf(h).some((a) => a.href === href && a.text === text);
  const jsonLdOf = (h) => [...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => { const d = JSON.parse(m[1]); return Array.isArray(d) ? d : [d]; });
  const faqOf = (h) => jsonLdOf(h).find((x) => x["@type"] === "FAQPage");
  const noindexOf = (h) => /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h)
    || /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);
  const sponsoredCount = (h) => (h.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length;
  const faqParity = (pageLabel, html, questions, minCount) => {
    const faq = faqOf(html);
    ok(`${pageLabel} FAQPage exists`, Boolean(faq) && Array.isArray(faq.mainEntity));
    ok(`${pageLabel} FAQ count >= ${minCount}`, Boolean(faq) && faq.mainEntity.length >= minCount);
    const visible = visibleOf(html);
    for (const q of questions) {
      const item = faq && faq.mainEntity.find((x) => dec(x.name) === q);
      ok(`${pageLabel} FAQ Q in JSON-LD: ${q}`, Boolean(item));
      if (!item) continue;
      ok(`${pageLabel} FAQ Q visible: ${q}`, visible.includes(q));
      ok(`${pageLabel} FAQ A visible 1:1: ${q}`, visible.includes(dec(item.acceptedAnswer.text)));
    }
  };

  // Source wiring (keeps mutations in src caught without waiting for a rebuild)
  const homeSrc = rd("src/app/page.tsx");
  ok("src HOME_TITLE dynamic", homeSrc.includes('const HOME_TITLE = "Free Productivity Calculator (PT, Staff & Hours — No Login)";'));
  ok("src HOME_DESCRIPTION dynamic", homeSrc.includes("Free productivity calculator with no login: compute output per hour, PT therapy utilization, staff ratios, CSV export & printable results right away."));
  ok("src HomeSeoContent dynamic specialized", rd("src/components/HomeSeoContent.tsx").includes("{LIVE_CALCULATOR_COUNT} specialized tools"));
  ok("src sales metaTitle", rd("src/lib/calculatorMetaCore.ts").includes('metaTitle: "Best Productivity Calculator for Sales Teams — Free & Fast"'));
  ok("src sales H1 parts", rd("src/lib/calculatorMetaCore.ts").includes('titlePrefix: "What Is the Best"')
    && rd("src/lib/calculatorMetaCore.ts").includes('titleSuffix: "Productivity Calculator for Sales Teams?"'));
  ok("src lunch metaTitle", rd("src/lib/calculatorMetaExtended.ts").includes('metaTitle: "Productivity Calculator With Lunch Break — Free & Instant"'));
  ok("src lunch preset buttons", rd("src/components/ProductivityLunchBreakCalculator.tsx").includes("data-lunch-preset={preset}"));
  ok("src sales team presets", rd("src/components/SalesProductivityCalculator.tsx").includes("applyTeamPreset")
    && rd("src/components/SalesProductivityCalculator.tsx").includes("SDR Team (8 reps)"));

  const homeHtml = rd("out/index.html");
  const salesHtml = rd("out/calculator/sales.html");
  const lunchHtml = rd("out/calculator/productivity-with-lunch-break.html");
  const esHtml = rd("out/es.html");

  // ---------- Page 1: / ----------
  ok("home title", titleOf(homeHtml) === "Free Productivity Calculator (PT, Staff & Hours — No Login)");
  ok("home description", descOf(homeHtml) === "Free productivity calculator with no login: compute output per hour, PT therapy utilization, staff ratios, CSV export & printable results right away.");
  ok("home h1", h1Of(homeHtml) === "Productivity Calculator");
  for (const stale of ["48 Free Tools", "48 free tools", "48 free calculators", "48 industries", "48 specialized tools", "48 Free Online Tools"]) {
    ok(`home zero stale "${stale}"`, !homeHtml.includes(stale));
  }
  ok("home therapy H2", h2sOf(homeHtml).includes("Therapy Productivity Calculator (With Lunch Break)"));
  ok("home -> physical-therapy anchor", hasAnchor(homeHtml, "/calculator/physical-therapy", "physical therapy productivity calculator"));
  ok("home -> lunch-break anchor", hasAnchor(homeHtml, "/calculator/productivity-with-lunch-break", "productivity calculator with lunch break"));
  ok("home -> productivity-percentage anchor", hasAnchor(homeHtml, "/calculator/productivity-percentage", "/calculator/productivity-percentage"));
  ok("home -> employee anchor preserved", /<a\b[^>]*\bhref="\/calculator\/employee"[^>]*>Employee Productivity Calculator<\/a>/.test(mainOf(homeHtml)));
  faqParity("home", homeHtml, [
    "How do you calculate productivity?",
    "How does a productivity calc work for percentages?",
    "How do I use an employee productivity calculator?",
  ], 9);

  // ---------- Page 2: /calculator/sales ----------
  ok("sales title", titleOf(salesHtml) === "Best Productivity Calculator for Sales Teams — Free & Fast");
  ok("sales description", descOf(salesHtml) === "What is the best productivity calculator for sales teams? Enter quota, revenue and hours to get revenue per rep-hour, quota attainment and reps needed. Free.");
  ok("sales h1", h1Of(salesHtml) === "What Is the Best Productivity Calculator for Sales Teams?");
  ok("sales no duplicate H1-as-H2", !h2sOf(salesHtml).includes("What Is the Best Productivity Calculator for Sales Teams?"));
  ok("sales choice H2", h2sOf(salesHtml).includes("How to Choose a Sales Team Productivity Calculator"));
  for (const t of ["30-Second Checklist", "Revenue per rep-hour by role", "Instant no-signup output", "Conclusion:"]) {
    ok(`sales direct answer card "${t}"`, visibleOf(salesHtml).includes(t));
  }
  for (const [key, label] of [["sdr", "SDR Team (8 reps)"], ["ae", "AE Team (5 reps)"], ["channel", "Channel Sales (3 reps)"]]) {
    ok(`sales team preset ${label}`, salesHtml.includes(`data-team-preset="${key}"`) && visibleOf(salesHtml).includes(label));
  }
  ok("sales CSV export button", visibleOf(salesHtml).includes("Export CSV"));
  for (const cell of ["Spreadsheet", "This Sales Productivity Calculator", "Generic % Calculator", "Setup Time", "Output Metrics", "Signup Required", "CSV Export"]) {
    ok(`sales comparison table "${cell}"`, visibleOf(salesHtml).includes(cell));
  }
  faqParity("sales", salesHtml, [
    "What is the best productivity calculator for sales teams?",
    "How do you calculate sales productivity?",
    "What is a good sales productivity score?",
  ], 13);

  // ---------- Page 3: /calculator/productivity-with-lunch-break ----------
  ok("lunch title", titleOf(lunchHtml) === "Productivity Calculator With Lunch Break — Free & Instant");
  ok("lunch description", descOf(lunchHtml) === "Enter start time, end time and lunch minutes to get paid hours and productivity %. Free, 30/45/60-min presets, no signup.");
  ok("lunch h1", h1Of(lunchHtml) === "Productivity Calculator With Lunch Break");
  ok("lunch therapist H2", h2sOf(lunchHtml).includes("Therapist Productivity Calculator With Lunch"));
  for (const preset of [30, 45, 60]) {
    ok(`lunch preset ${preset} min`, lunchHtml.includes(`data-lunch-preset="${preset}"`) && visibleOf(lunchHtml).includes(`${preset} min`));
  }
  for (const fact of ["450-minute workday", "306 billable minutes", "360 net paid minutes", "6.0 hours", "2:30 PM", "72.9%", "68.0%"]) {
    ok(`lunch worked example "${fact}"`, visibleOf(lunchHtml).includes(fact));
  }
  for (const row of ["No lunch deduction", "30-minute unpaid lunch", "45-minute unpaid lunch", "80.0%", "85.0%", "87.7%"]) {
    ok(`lunch comparison table "${row}"`, visibleOf(lunchHtml).includes(row));
  }
  faqParity("lunch", lunchHtml, [
    "What is a 30 minute lunch break calculator?",
    "How do you calculate productivity with lunch break?",
    "Is lunch deducted from productivity?",
  ], 11);

  // ---------- 15 exact-anchor internal links ----------
  for (const [slug, anchor] of [
    ["take-home-pay", "productivity calculator"],
    ["productivity-with-lunch-break", "productivity calculator"],
    ["time-efficiency", "productivity calculator"],
    ["employee-utilization", "free productivity calculator"],
    ["biweekly-payroll", "productivity calculator"],
  ]) ok(`inbound / from ${slug} "${anchor}"`, hasAnchor(rd(`out/calculator/${slug}.html`), "/", anchor));

  for (const [slug, anchor] of [
    ["retail", "sales productivity calculator"],
    ["revenue-per-employee", "sales team productivity calculator"],
    ["employee-utilization", "sales productivity calculator"],
    ["labor", "sales productivity calculator"],
  ]) ok(`inbound sales from ${slug} "${anchor}"`, hasAnchor(rd(`out/calculator/${slug}.html`), "/calculator/sales", anchor));
  ok("inbound sales from home card", anchorsOf(homeHtml).some((a) => a.href === "/calculator/sales" && a.text.includes("Sales Productivity Calculator (Quota Attainment)")));

  for (const [slug, anchor] of [
    ["time-card-with-lunch", "productivity calculator with lunch break"],
    ["productivity-percentage", "productivity calculator with lunch break"],
    ["physical-therapy", "therapist productivity calculator with lunch"],
    ["work-efficiency", "productivity calculator with lunch break"],
  ]) ok(`inbound lunch from ${slug} "${anchor}"`, hasAnchor(rd(`out/calculator/${slug}.html`), "/calculator/productivity-with-lunch-break", anchor));
  ok("inbound lunch from guide", hasAnchor(rd("out/guides/how-to-calculate-productivity.html"), "/calculator/productivity-with-lunch-break", "productivity calculator with lunch break"));

  // ---------- Redlines ----------
  ok("/es noindex preserved", noindexOf(esHtml));
  for (const [label, html] of [["home", homeHtml], ["sales", salesHtml], ["lunch", lunchHtml], ["es", esHtml]]) {
    ok(`${label} rel=sponsored count 0`, sponsoredCount(html) === 0);
  }
  return n;
}

export function runBl319Tests(targetRoot) {
  let n = 0;
  const ok = (label, cond) => { assert.ok(cond, `BL319 [${label}]`); n += 1; };
  const rd = (rel) => fs.readFileSync(path.join(targetRoot, rel), "utf8");
  const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ");
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(norm(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ")));
  const descOf = (h) => {
    for (const tag of h.match(/<meta\b[^>]*>/gi) || []) {
      if (/\bname\s*=\s*["']description["']/i.test(tag)) {
        const m = /\bcontent\s*=\s*"([^"]*)"/i.exec(tag);
        if (m) return dec(m[1]);
      }
    }
    return "";
  };
  const mainOf = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<header[\s\S]*?<\/header>/gi, "").replace(/<footer[\s\S]*?<\/footer>/gi, "");
  const visibleOf = (h) => norm(dec(mainOf(h).replace(/<[^>]+>/g, " ")));
  const h2sOf = (h) => [...h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => dec(norm(m[1].replace(/<[^>]+>/g, " "))));
  const h3sOf = (h) => [...h.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => dec(norm(m[1].replace(/<[^>]+>/g, " "))));
  const anchorsOf = (h) => [...mainOf(h).matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map((m) => ({ href: m[1], text: dec(norm(m[2].replace(/<[^>]+>/g, " "))) }));
  const hasAnchor = (h, href, text) => anchorsOf(h).some((a) => a.href === href && a.text === text);
  const jsonLdOf = (h) => [...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => { const d = JSON.parse(m[1]); return Array.isArray(d) ? d : [d]; });
  const noindexOf = (h) => /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h)
    || /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);
  const sponsoredCount = (h) => (h.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length;
  const faqFullParity = (pageLabel, html, requiredQuestions, minCount) => {
    const faq = jsonLdOf(html).find((x) => x["@type"] === "FAQPage");
    ok(`${pageLabel} FAQPage exists`, Boolean(faq) && Array.isArray(faq.mainEntity));
    ok(`${pageLabel} FAQ count >= ${minCount}`, Boolean(faq) && faq.mainEntity.length >= minCount);
    const visible = visibleOf(html);
    if (faq && Array.isArray(faq.mainEntity)) {
      for (const item of faq.mainEntity) {
        const q = dec(item.name);
        const a = dec(item.acceptedAnswer.text);
        ok(`${pageLabel} FAQ Q visible 1:1: ${q.slice(0, 32)}`, visible.includes(q));
        ok(`${pageLabel} FAQ A visible 1:1: ${q.slice(0, 32)}`, visible.includes(a));
      }
      for (const rq of requiredQuestions) {
        ok(`${pageLabel} target FAQ present: ${rq}`, faq.mainEntity.some((x) => dec(x.name) === rq));
      }
    }
  };

  // Source wiring checks
  const metaExt = rd("src/lib/calculatorMetaExtended.ts");
  const metaCore = rd("src/lib/calculatorMetaCore.ts");
  ok("src snf metaTitle", metaExt.includes('metaTitle: "SNF Productivity Calculator: Lunch, End Time & PDPM 25%"'));
  ok("src cleaning metaTitle", metaExt.includes('metaTitle: "Commercial Cleaning Pricing & Cost Calculator (Per Sq Ft)"'));
  ok("src logistics metaTitle", metaCore.includes('metaTitle: "UPH Calculator: Warehouse Units Per Hour & Pick Rate (Free)"'));
  ok("src page wires LogisticsUphAnswerCard", rd("src/app/calculator/[slug]/page.tsx").includes('{slug === "logistics" ? <LogisticsUphAnswerCard /> : null}'));
  ok("src industrySchemas HowTo wired", rd("src/lib/industrySchemas.ts").includes('if (industry.slug === "commercial-cleaning-pricing")'));
  ok("src SNF presets", rd("src/components/SnfProductivityCalculator.tsx").includes("data-snf-preset={preset.key}"));
  ok("src SNF FAQ maps schema", rd("src/components/SnfProductivitySeoContent.tsx").includes("snfProductivityFaqs.map("));
  ok("src cleaning presets", rd("src/components/CommercialCleaningPricingCalculator.tsx").includes("data-ccp-preset={item.key}"));

  const snfRel = "out/calculator/snf-productivity.html";
  const cleanRel = "out/calculator/commercial-cleaning-pricing.html";
  const logRel = "out/calculator/logistics.html";
  if (!fs.existsSync(path.join(targetRoot, snfRel)) || !fs.existsSync(path.join(targetRoot, cleanRel)) || !fs.existsSync(path.join(targetRoot, logRel))) {
    return n;
  }

  const snfHtml = rd(snfRel);
  const cleanHtml = rd(cleanRel);
  const logHtml = rd(logRel);
  const esHtml = rd("out/es.html");

  // ---------- Page 1: /calculator/snf-productivity ----------
  ok("snf title", titleOf(snfHtml) === "SNF Productivity Calculator: Lunch, End Time & PDPM 25%");
  ok("snf description", descOf(snfHtml) === "Free SNF productivity calculator for PT, PTA, OT, COTA & SLP. Enter billable minutes, shift hours and lunch break to get target clock-out & PDPM 25% check.");
  ok("snf h1", h1Of(snfHtml) === "SNF Productivity Calculator");
  for (const [key, label] of [
    ["snf_85", "SNF 85% / 30 min lunch"],
    ["snf_90", "SNF 90% / 30 min lunch"],
    ["pdpm_25", "PDPM Group Cap 25%"],
  ]) {
    ok(`snf preset ${key}`, snfHtml.includes(`data-snf-preset="${key}"`) && visibleOf(snfHtml).includes(label));
  }
  ok("snf worked-example H2", h2sOf(snfHtml).includes("PT/OT/SLP Practical Calculation Examples"));
  for (const cell of ["450 mins", "480 mins", "383 mins", "408 mins", "432 mins"]) {
    ok(`snf worked-example "${cell}"`, visibleOf(snfHtml).includes(cell));
  }
  faqFullParity("snf", snfHtml, [
    "What is a normal SNF productivity percentage?",
    "How do you calculate SNF productivity with lunch?",
  ], 8);

  // ---------- Page 2: /calculator/commercial-cleaning-pricing ----------
  ok("cleaning title", titleOf(cleanHtml) === "Commercial Cleaning Pricing & Cost Calculator (Per Sq Ft)");
  ok("cleaning description", descOf(cleanHtml) === "Free commercial cleaning pricing & cost calculator: estimate per sq ft janitorial bids, ISSA 612 labor hours, burdened payroll cost and monthly contracts.");
  ok("cleaning h1", h1Of(cleanHtml) === "Commercial Cleaning Pricing Calculator");
  ok("cleaning opening cost & bid phrasing", visibleOf(cleanHtml).toLowerCase().includes("cost & bid calculator"));
  for (const [key, label] of [
    ["office_2500", "2,500 sq ft Office"],
    ["medical_5000", "5,000 sq ft Medical"],
    ["retail_10000", "10,000 sq ft Retail"],
  ]) {
    ok(`cleaning preset ${key}`, cleanHtml.includes(`data-ccp-preset="${key}"`) && visibleOf(cleanHtml).includes(label));
  }
  ok("cleaning bid H2", h2sOf(cleanHtml).includes("Commercial Cleaning Bid Calculator (Quick Office & Medical Examples)"));
  ok("cleaning janitorial H3", h3sOf(cleanHtml).includes("Janitorial Bid Calculator"));
  for (const amount of ["$450.00", "$2,175.00", "$2,610.00"]) {
    ok(`cleaning bid example "${amount}"`, visibleOf(cleanHtml).includes(amount));
  }
  const cleanSchemas = jsonLdOf(cleanHtml);
  ok("cleaning WebApplication schema preserved", cleanSchemas.some((x) => x["@type"] === "WebApplication"));
  const howTo = cleanSchemas.find((x) => x["@type"] === "HowTo");
  ok("cleaning HowTo schema exists with 3 steps", Boolean(howTo && Array.isArray(howTo.step) && howTo.step.length === 3));
  faqFullParity("cleaning", cleanHtml, [], 6);

  // ---------- Page 3: /calculator/logistics ----------
  ok("logistics title", titleOf(logHtml) === "UPH Calculator: Warehouse Units Per Hour & Pick Rate (Free)");
  ok("logistics description", descOf(logHtml) === "Free warehouse UPH calculator: enter units picked, labor hours and shifts to calculate units per hour, pick rate benchmarks and labor cost per order.");
  ok("logistics h1", h1Of(logHtml) === "UPH Calculator (Units Per Hour)");
  const cardIdx = logHtml.indexOf('aria-label="Direct answer: UPH formula and warehouse benchmark tiers"');
  const calcIdx = logHtml.indexOf('data-calculator-slug="logistics"');
  ok("logistics formula card rendered before calculator", cardIdx > -1 && calcIdx > cardIdx);
  const cardText = visibleOf(logHtml.slice(cardIdx, calcIdx));
  for (const t of ["UPH = Total Units ÷ Total Labor Hours", "E-commerce fulfillment", "Wholesale pallet", "Cold-chain"]) {
    ok(`logistics formula card "${t}"`, cardText.includes(t));
  }
  ok("logistics warehouse H2", h2sOf(logHtml).includes("Warehouse Productivity Calculator & Pick Rate Benchmarks"));
  faqFullParity("logistics", logHtml, [
    "What is a good warehouse UPH benchmark?",
    "How do you calculate pick rate per hour?",
  ], 8);

  // ---------- 15 exact-anchor internal links ----------
  for (const [slug, anchor] of [
    ["physical-therapy", "SNF productivity calculator"],
    ["rehab-productivity", "SNF productivity calculator (PDPM 25%)"],
    ["billing-units", "SNF productivity calculator"],
    ["8-minute-rule", "SNF therapy productivity calculator"],
    ["productivity-with-lunch-break", "SNF productivity calculator with lunch"],
  ]) ok(`inbound snf from ${slug} "${anchor}"`, hasAnchor(rd(`out/calculator/${slug}.html`), "/calculator/snf-productivity", anchor));

  for (const [slug, anchor] of [
    ["cleaning-services", "commercial cleaning pricing calculator"],
    ["house-cleaning-price", "commercial cleaning cost calculator"],
    ["pressure-washing-pricing", "commercial cleaning bid calculator"],
    ["cost-of-an-employee", "janitorial labor bid calculator"],
    ["employee-burden-rate", "commercial cleaning pricing calculator"],
  ]) ok(`inbound cleaning from ${slug} "${anchor}"`, hasAnchor(rd(`out/calculator/${slug}.html`), "/calculator/commercial-cleaning-pricing", anchor));

  for (const [slug, anchor] of [
    ["dimensional-weight", "warehouse UPH calculator"],
    ["manufacturing", "UPH calculator (units per hour)"],
    ["employee-utilization", "warehouse productivity calculator"],
    ["labor", "pick rate & UPH calculator"],
  ]) ok(`inbound logistics from ${slug} "${anchor}"`, hasAnchor(rd(`out/calculator/${slug}.html`), "/calculator/logistics", anchor));
  ok('inbound logistics from guide "warehouse UPH calculator"', hasAnchor(rd("out/guides/how-to-calculate-productivity.html"), "/calculator/logistics", "warehouse UPH calculator"));

  // ---------- Redlines ----------
  ok("/es noindex preserved", noindexOf(esHtml));
  for (const [label, html] of [["snf", snfHtml], ["cleaning", cleanHtml], ["logistics", logHtml], ["es", esHtml]]) {
    ok(`${label} rel=sponsored count 0`, sponsoredCount(html) === 0);
  }
  return n;
}

export function runBl322Tests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => { assert.ok(cond, `BL322 [${label}]`); n += 1; };
  const rd = (rel) => fs.readFileSync(path.join(targetRoot, rel), "utf8");
  const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ");
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(norm(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ")));
  const descOf = (h) => {
    for (const tag of h.match(/<meta\b[^>]*>/gi) || []) {
      if (/\bname\s*=\s*["']description["']/i.test(tag)) {
        const m = /\bcontent\s*=\s*"([^"]*)"/i.exec(tag);
        if (m) return dec(m[1]);
      }
    }
    return "";
  };
  const canonicalOf = (h) => (/<link rel="canonical" href="([^"]+)"/.exec(h) || [])[1] || "";
  const mainOf = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<header[\s\S]*?<\/header>/gi, "").replace(/<footer[\s\S]*?<\/footer>/gi, "");
  const visibleOf = (h) => norm(dec(mainOf(h).replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")));
  const h2sOf = (h) => [...h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => dec(norm(m[1].replace(/<[^>]+>/g, " "))));
  const anchorsOf = (h) => [...mainOf(h).matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map((m) => ({ href: m[1], text: dec(norm(m[2].replace(/<[^>]+>/g, " "))) }));
  const hasAnchor = (h, href, text) => anchorsOf(h).some((a) => a.href === href && a.text === text);
  const jsonLdOf = (h) => [...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => { const d = JSON.parse(m[1]); return Array.isArray(d) ? d : [d]; });
  const noindexOf = (h) => /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h)
    || /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);
  const sponsoredCount = (h) => (h.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length;
  const faqFullParity = (pageLabel, html, requiredQuestions, minCount) => {
    const faq = jsonLdOf(html).find((x) => x["@type"] === "FAQPage");
    ok(`${pageLabel} FAQPage exists`, Boolean(faq) && Array.isArray(faq.mainEntity));
    ok(`${pageLabel} FAQ count >= ${minCount}`, Boolean(faq) && faq.mainEntity.length >= minCount);
    const visible = visibleOf(html);
    if (faq && Array.isArray(faq.mainEntity)) {
      for (const item of faq.mainEntity) {
        const q = dec(item.name);
        const a = dec(item.acceptedAnswer.text);
        ok(`${pageLabel} FAQ Q visible 1:1: ${q.slice(0, 36)}`, visible.includes(q));
        ok(`${pageLabel} FAQ A visible 1:1: ${q.slice(0, 36)}`, visible.includes(a));
      }
      for (const rq of requiredQuestions) {
        ok(`${pageLabel} target FAQ present: ${rq}`, faq.mainEntity.some((x) => dec(x.name) === rq));
      }
    }
  };

  const teRel = "out/calculator/time-efficiency.html";
  const ebrRel = "out/calculator/employee-burden-rate.html";
  const ppRel = "out/calculator/productivity-percentage.html";
  if (!fs.existsSync(path.join(targetRoot, teRel)) || !fs.existsSync(path.join(targetRoot, ebrRel)) || !fs.existsSync(path.join(targetRoot, ppRel))) {
    return n;
  }
  const teHtml = rd(teRel);
  const ebrHtml = rd(ebrRel);
  const ppHtml = rd(ppRel);
  const esHtml = rd("out/es.html");

  // ---------- 04-1 /calculator/time-efficiency ----------
  ok("time-efficiency title", titleOf(teHtml) === "Time Efficiency Calculator: Task Time, Formula & % Saved");
  ok("time-efficiency description", descOf(teHtml) === "Free time efficiency calculator: compare standard vs actual shift hours, calculate weekly time saved and utilization percentage with instant CSV export.");
  ok("time-efficiency description length 140-165", descOf(teHtml).length >= 140 && descOf(teHtml).length <= 165);
  ok("time-efficiency h1", h1Of(teHtml) === "Time Efficiency Calculator");
  ok("time-efficiency canonical", canonicalOf(teHtml) === "https://productivitycalculator.work/calculator/time-efficiency");
  const teVisible = visibleOf(teHtml);
  const teCardStart = teHtml.indexOf('aria-label="Direct answer: how to calculate time efficiency percentage"');
  const teCalcStart = teHtml.indexOf('data-calculator-slug="time-efficiency"');
  ok("time-efficiency answer card precedes calculator", teCardStart > -1 && teCalcStart > teCardStart);
  const teCardVisible = teCardStart > -1 && teCalcStart > teCardStart ? visibleOf(teHtml.slice(teCardStart, teCalcStart)) : "";
  ok("time-efficiency formula H2", teCardVisible.includes("Time Efficiency Formula & Worked Examples"));
  ok("time-efficiency formula Time Efficiency = Standard ÷ Actual × 100%", teCardVisible.includes("Time Efficiency = Standard ÷ Actual × 100%"));
  ok("time-efficiency >100% interpretation", teCardVisible.includes("finishing a 60-minute standard task in 48 minutes is 125% time efficiency"));
  ok("time-efficiency 60÷48 worked example", teCardVisible.includes("60 ÷ 48 × 100 = 125.0%"));
  ok("time-efficiency 83.3% overrun example", teCardVisible.includes("45 ÷ 54 × 100 = 83.3%"));
  for (const [key, label] of [
    ["standard_60_48", "Standard 60m vs Actual 48m"],
    ["warehouse_8h", "Warehouse 8h Shift"],
    ["agency_task_batch", "Agency Task Batch"],
  ]) {
    ok(`time-efficiency preset ${key}`, teHtml.includes(`data-te-preset="${key}"`) && teVisible.includes(label));
  }
  ok("time-efficiency -> general convergence link", hasAnchor(teHtml, "/calculator/general", "general productivity calculator"));
  ok("time-efficiency -> work-efficiency convergence link", hasAnchor(teHtml, "/calculator/work-efficiency", "work efficiency calculator"));
  faqFullParity("time-efficiency", teHtml, [
    "How is a time efficiency calculator used to measure work performance?",
    "What is the general efficiency calculator formula?",
    "Can time efficiency be over 100%?",
  ], 8);

  // ---------- 04-2 /calculator/employee-burden-rate ----------
  ok("employee-burden-rate title", titleOf(ebrHtml) === "Employee & Payroll Burden Rate Calculator (True Labor Cost)");
  ok("employee-burden-rate description", descOf(ebrHtml) === "Free employee burden rate & payroll burden calculator: add FICA, FUTA/SUTA, workers comp and benefits to find true fully-burdened hourly labor cost.");
  ok("employee-burden-rate description length 140-165", descOf(ebrHtml).length >= 140 && descOf(ebrHtml).length <= 165);
  ok("employee-burden-rate h1", h1Of(ebrHtml) === "Employee Burden Rate Calculator");
  ok("employee-burden-rate canonical", canonicalOf(ebrHtml) === "https://productivitycalculator.work/calculator/employee-burden-rate");
  const ebrVisible = visibleOf(ebrHtml);
  ok("employee-burden-rate payroll burden H2", h2sOf(ebrHtml).includes("Payroll Burden Calculator: FICA, SUTA, Benefits & Overhead"));
  ok("employee-burden-rate fully burdened rate heading", ebrVisible.includes("Fully Burdened Rate Comparison Table (22% / 28% / 35% Employer Burden)"));
  for (const cell of [
    "22% burden", "28% burden", "35% burden",
    "$20/hr", "$25/hr", "$35/hr", "$45/hr", "$60/hr",
    "$24.40", "$25.60", "$27.00", "$30.50", "$32.00", "$33.75",
    "$42.70", "$44.80", "$47.25", "$54.90", "$57.60", "$60.75", "$73.20", "$76.80", "$81.00",
  ]) {
    ok(`employee-burden-rate table cell ${cell}`, ebrVisible.includes(cell));
  }
  for (const [key, label] of [
    ["construction_25", "$25/hr Construction"],
    ["office_35", "$35/hr Office Staff"],
    ["healthcare_45", "$45/hr Healthcare"],
  ]) {
    ok(`employee-burden-rate preset ${key}`, ebrHtml.includes(`data-ebr-preset="${key}"`) && ebrVisible.includes(label));
  }
  ok("employee-burden-rate A07 inputMode decimal rendered", (ebrHtml.match(/\binputmode="decimal"/gi) || []).length >= 8);
  ok("employee-burden-rate A07 zero type=number", !/\btype="number"/i.test(ebrHtml));
  faqFullParity("employee-burden-rate", ebrHtml, [
    "What is a typical payroll burden rate in the US?",
    "Labor burden vs payroll tax: what is the difference?",
  ], 10);

  // ---------- 04-3 /calculator/productivity-percentage ----------
  ok("productivity-percentage title", titleOf(ppHtml) === "Productivity Percentage Calculator — Formula & Shift Score");
  ok("productivity-percentage description", descOf(ppHtml) === "Free productivity percentage calculator: score actual output vs target, with 2026 industry percentile benchmarks for SNF, PT, warehouse and call center.");
  ok("productivity-percentage description length 140-165", descOf(ppHtml).length >= 140 && descOf(ppHtml).length <= 165);
  ok("productivity-percentage h1", h1Of(ppHtml) === "Productivity Percentage Calculator");
  ok("productivity-percentage canonical", canonicalOf(ppHtml) === "https://productivitycalculator.work/calculator/productivity-percentage");
  const ppVisible = visibleOf(ppHtml);
  ok("productivity-percentage lead formula", ppVisible.includes("Productivity % = (Actual Output ÷ Target Output) × 100"));
  ok("productivity-percentage role split percentage score", ppVisible.includes("percentage score"));
  ok("productivity-percentage role split 2026 benchmarks", ppVisible.includes("2026 industry percentile benchmarks"));
  ok("productivity-percentage lunch-break route link", hasAnchor(ppHtml, "/calculator/productivity-with-lunch-break", "productivity calculator with lunch break"));
  ok("productivity-percentage employee route link", hasAnchor(ppHtml, "/calculator/employee", "employee productivity calculator"));
  ok("productivity-percentage 2026 benchmark H2", h2sOf(ppHtml).includes("2026 Industry Productivity % Benchmarks"));
  for (const [row, range] of [
    ["SNF (Skilled Nursing Facility)", "85–90%"],
    ["Outpatient Physical Therapy (PT)", "80–85%"],
    ["Warehouse / Fulfillment", "90–95%"],
    ["Call Center", "78–85%"],
  ]) {
    ok(`productivity-percentage benchmark row ${row}`, ppVisible.includes(row));
    ok(`productivity-percentage benchmark range ${range}`, ppVisible.includes(range));
  }
  faqFullParity("productivity-percentage", ppHtml, [
    "How do you calculate productivity percentage?",
    "What is a good productivity percentage benchmark?",
  ], 8);

  // ---------- 15 exact-anchor inbound links ----------
  const inbound = [
    ["time-efficiency", "calculator/general", "time efficiency calculator"],
    ["time-efficiency", "calculator/work-efficiency", "time efficiency calculator"],
    ["time-efficiency", "calculator/hours-tracker", "shift time efficiency calculator"],
    ["time-efficiency", "calculator/billable-hours", "time efficiency % calculator"],
    ["time-efficiency", "guides/how-to-calculate-productivity", "time efficiency formula & calculator"],
    ["employee-burden-rate", "calculator/cost-of-an-employee", "employee burden rate calculator"],
    ["employee-burden-rate", "calculator/contractor-vs-employee-cost", "payroll burden calculator"],
    ["employee-burden-rate", "calculator/commercial-cleaning-pricing", "burdened labor rate calculator"],
    ["employee-burden-rate", "calculator/pto-payout", "employee burden rate calculator"],
    ["employee-burden-rate", "calculator/overtime-pay", "payroll burden rate calculator"],
    ["productivity-percentage", "calculator/productivity-with-lunch-break", "productivity percentage calculator"],
    ["productivity-percentage", "calculator/percent-to-goal", "productivity percentage calculator"],
    ["productivity-percentage", "calculator/snf-productivity", "calculate shift productivity %"],
    ["productivity-percentage", "calculator/rehab-productivity", "productivity percentage calculator"],
    ["productivity-percentage", "calculator/work-efficiency", "productivity percentage benchmarks"],
  ];
  for (const [target, src, anchor] of inbound) {
    ok(`inbound ${target} from ${src} "${anchor}"`, hasAnchor(rd(`out/${src}.html`), `/calculator/${target}`, anchor));
  }

  // ---------- Zero unapproved body_gap_checks strings on the 3 pages (BL-324, Item 115 Y4/Y5 & Item 120 Y3 approved scoped exemptions) ----------
  const forbiddenBase = [
    "efficiency time",
    "productivity rate formula",
    "warehouse units per hour benchmark",
  ];
  for (const [label, html] of [["time-efficiency", teHtml], ["employee-burden-rate", ebrHtml], ["productivity-percentage", ppHtml]]) {
    const lower = dec(html).toLowerCase();
    for (const phrase of forbiddenBase) ok(`${label} zero body_gap "${phrase}"`, !lower.includes(phrase));
    if (label !== "time-efficiency") {
      ok(`${label} zero body_gap "efficiency calculator time"`, !lower.includes("efficiency calculator time"));
      ok(`${label} zero body_gap "time efficiency online"`, !lower.includes("time efficiency online"));
    }
    if (label !== "productivity-percentage") {
      ok(`${label} zero body_gap "therapist productivity calculator with lunch"`, !lower.includes("therapist productivity calculator with lunch"));
      ok(`${label} zero body_gap "calculate productivity rate"`, !lower.includes("calculate productivity rate"));
      ok(`${label} zero body_gap "productivity calculation"`, !lower.includes("productivity calculation"));
    }
  }

  // ---------- Redlines ----------
  ok("/es noindex preserved", noindexOf(esHtml));
  ok("/es/calculator/time-efficiency noindex preserved", noindexOf(rd("out/es/calculator/time-efficiency.html")));
  ok("/es/calculator/employee-burden-rate noindex preserved", noindexOf(rd("out/es/calculator/employee-burden-rate.html")));
  ok("/es/calculator/productivity-percentage noindex preserved", noindexOf(rd("out/es/calculator/productivity-percentage.html")));
  ok("ALLOW_SPONSORED_AFFILIATE stays false", rd("scripts/arch-guard.mjs").includes("export const ALLOW_SPONSORED_AFFILIATE = false;"));
  for (const [label, html] of [["time-efficiency", teHtml], ["employee-burden-rate", ebrHtml], ["productivity-percentage", ppHtml], ["es", esHtml]]) {
    ok(`${label} rel=sponsored count 0`, sponsoredCount(html) === 0);
  }

  // ---------- Non-target source pages' TDK unchanged ----------
  const untouchedTdk = [
    ["calculator/general", "General Productivity Calculator | Output, Hours & Efficiency", "General Productivity Calculator", "Free general productivity calculator to measure output per hour, efficiency ratio, units per shift, and revenue per worked hour across teams—no signup."],
    ["calculator/work-efficiency", "Work Efficiency Calculator – Standard vs Actual Hours", "Work Efficiency Calculator", "Free work efficiency calculator. Compare standard hours allowed with actual hours worked, subtract rework and downtime, and get gross efficiency, net first-pass efficiency and hidden labor cost."],
    ["calculator/hours-tracker", "Hours Tracker – Log Daily Work Hours & Export Timesheet", "Hours Tracker Log Daily Work Hours & Export Timesheet", "Free hours tracker: log daily work hours with start, end and break minutes, see total and billable hours in HH:MM and decimal, and export a CSV timesheet."],
    ["calculator/billable-hours", "Billable Hours Calculator – Realization, Rate & Revenue", "Billable Hours Calculator", "Free billable hours calculator. Measure billable utilization, realization rate, effective hourly rate and annualized revenue, and compare 6-minute vs 15-minute billing increments."],
    ["calculator/cost-of-an-employee", "Cost of an Employee Calculator | True Loaded Cost", "Cost of an Employee Calculator", "Free cost of an employee calculator. Compute the true cost of employee burden: FICA, FUTA, SUTA, workers comp, health, 401(k), and overhead."],
    ["calculator/contractor-vs-employee-cost", "Contractor vs Employee Cost Calculator (2026 W-2 vs 1099)", "Contractor vs Employee Cost Calculator", "Free contractor vs employee cost calculator for 2026. Compare W-2 employer FICA, FUTA/SUTA, health, 401(k) and PTO against a 1099 hourly rate and find the breakeven multiplier."],
    ["calculator/commercial-cleaning-pricing", "Commercial Cleaning Pricing & Cost Calculator (Per Sq Ft)", "Commercial Cleaning Pricing Calculator", "Free commercial cleaning pricing & cost calculator: estimate per sq ft janitorial bids, ISSA 612 labor hours, burdened payroll cost and monthly contracts."],
    ["calculator/pto-payout", "PTO Payout Calculator: Gross & After-Tax Vacation Cash-Out", "PTO Payout Calculator", "Free PTO payout calculator for US employees & HR. Convert hourly wage or annual salary (÷ 2,080) and unused PTO hours into gross and estimated net payout."],
    ["calculator/overtime-pay", "Overtime Pay & Time and a Half Calculator (1.5x & 2x Rate)", "Overtime Pay & Time and a Half Calculator", "Calculate overtime pay and time and a half (1.5x) rates instantly. Enter hourly wage, regular hours, and overtime or double-time hours for gross paycheck."],
    ["calculator/productivity-with-lunch-break", "Productivity Calculator With Lunch Break — Free & Instant", "Productivity Calculator With Lunch Break", "Enter start time, end time and lunch minutes to get paid hours and productivity %. Free, 30/45/60-min presets, no signup."],
    ["calculator/percent-to-goal", "Percent to Goal Calculator – Track Target Progress & Gap", "Percent to Goal Calculator", "Free percent to goal calculator. Track target progress against expected pace, see the remaining gap, project end-of-period attainment, and export a multi-goal CSV."],
    ["calculator/snf-productivity", "SNF Productivity Calculator: Lunch, End Time & PDPM 25%", "SNF Productivity Calculator", "Free SNF productivity calculator for PT, PTA, OT, COTA & SLP. Enter billable minutes, shift hours and lunch break to get target clock-out & PDPM 25% check."],
    ["calculator/rehab-productivity", "Rehab Productivity Calculator | PT, OT & SLP %", "Rehab Productivity Calculator", "Free rehab productivity calculator for PT, OT, and SLP therapists. Deduct unpaid lunch, check Medicare PDPM 25% group/concurrent caps, and solve clock-out time."],
    ["guides/how-to-calculate-productivity", "How to Calculate Productivity: Formula & 3 Examples", "Productivity Formula: How to Calculate Productivity Step-by-Step", "How to calculate productivity step by step: the output ÷ input formula, labor and multifactor productivity, plus three worked examples with real numbers."],
  ];
  for (const [rel, title, h1, desc] of untouchedTdk) {
    const html = rd(`out/${rel}.html`);
    ok(`${rel} non-target title unchanged`, titleOf(html) === title);
    ok(`${rel} non-target h1 unchanged`, h1Of(html) === h1);
    ok(`${rel} non-target description unchanged`, descOf(html) === desc);
  }

  // ---------- JS chunk size budget ----------
  const chunksDir = path.join(targetRoot, "out/_next/static/chunks");
  const jsChunks = fs.readdirSync(chunksDir).filter((f) => f.endsWith(".js")).map((f) => fs.statSync(path.join(chunksDir, f)).size);
  ok("JS chunks present", jsChunks.length > 0);
  ok("max JS chunk < 225 KB", jsChunks.length > 0 && Math.max(...jsChunks) < 230400);

  // ---------- Runtime math logic (real computeEmployeeBurden execution) ----------
  if (typeof loadTsLibModule === "function") {
    const ebr = loadTsLibModule("employeeBurdenRate.ts");
    const construction = ebr.computeEmployeeBurden({
      annualSalary: 52000, payrollTaxPct: 9.5, workersCompPct: 8.5, healthInsurance: 6200,
      otherBenefits: 1800, ptoDays: 10, trainingTools: 1200, hoursPerWeek: 40,
    });
    ok("runtime construction preset baseHourly 25", construction.baseHourly === 25);
    ok("runtime construction preset burdenRatePct 39.54", construction.burdenRatePct === 39.54);
    ok("runtime construction preset fullyLoadedHourly 34.88", construction.fullyLoadedHourly === 34.88);
    ok("runtime construction preset multiplier 1.395", construction.multiplier === 1.395);
    const office = ebr.computeEmployeeBurden({
      annualSalary: 72800, payrollTaxPct: 8.9, workersCompPct: 1.2, healthInsurance: 7800,
      otherBenefits: 3200, ptoDays: 15, trainingTools: 1500, hoursPerWeek: 40,
    });
    ok("runtime office preset baseHourly 35", office.baseHourly === 35);
    ok("runtime office preset burdenRatePct 33.04", office.burdenRatePct === 33.04);
    ok("runtime office preset fullyLoadedHourly 46.56", office.fullyLoadedHourly === 46.56);
    const healthcare = ebr.computeEmployeeBurden({
      annualSalary: 93600, payrollTaxPct: 8.8, workersCompPct: 2.8, healthInsurance: 9200,
      otherBenefits: 3800, ptoDays: 18, trainingTools: 2400, hoursPerWeek: 40,
    });
    ok("runtime healthcare preset baseHourly 45", healthcare.baseHourly === 45);
    ok("runtime healthcare preset burdenRatePct 34.98", healthcare.burdenRatePct === 34.98);
    ok("runtime healthcare preset fullyLoadedHourly 60.74", healthcare.fullyLoadedHourly === 60.74);
    ok("runtime 52000/2080 = 25", 52000 / 2080 === 25);
    ok("runtime 72800/2080 = 35", 72800 / 2080 === 35);
    ok("runtime 93600/2080 = 45", 93600 / 2080 === 45);
  }
  return n;
}

export function runItem115Y245Tests(targetRoot) {
  let n = 0;
  const ok = (label, cond) => { assert.ok(cond, `ITEM115_Y245 [${label}]`); n += 1; };
  const eq = (label, actual, expected) => { assert.ok(Object.is(actual, expected), `ITEM115_Y245 [${label}]: expected ${String(expected)}, got ${String(actual)}`); n += 1; };
  const rd = (rel) => fs.readFileSync(path.join(targetRoot, rel), "utf8");
  const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&#8211;|&ndash;/g, "–").replace(/&#8212;|&mdash;/g, "—");
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(norm(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ")));
  const descOf = (h) => {
    for (const tag of h.match(/<meta\b[^>]*>/gi) || []) {
      if (/\bname\s*=\s*["']description["']/i.test(tag)) {
        const m = /\bcontent\s*=\s*"([^"]*)"/i.exec(tag);
        if (m) return dec(m[1]);
      }
    }
    return "";
  };
  const canonicalOf = (h) => (/<link rel="canonical" href="([^"]+)"/.exec(h) || [])[1] || "";
  const noindexOf = (h) => /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h) || /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);
  const mainOf = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<header[\s\S]*?<\/header>/gi, "").replace(/<footer[\s\S]*?<\/footer>/gi, "");
  const visibleOf = (h) => norm(dec(mainOf(h).replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")));

  const specs = [
    {
      slug: "logistics",
      title: "UPH Calculator: Warehouse Units Per Hour & Pick Rate (Free)",
      h1: "UPH Calculator (Units Per Hour)",
      desc: "Free warehouse UPH calculator: enter units picked, labor hours and shifts to calculate units per hour, pick rate benchmarks and labor cost per order.",
      required: ["how to calculate uph", "uph calculation", "units per hour calculator", "warehouse units per hour benchmark"],
      absent: ["efficiency calculator hours", "time efficiency online", "non productive time calculation", "calculate productivity rate"],
    },
    {
      slug: "time-efficiency",
      title: "Time Efficiency Calculator: Task Time, Formula & % Saved",
      h1: "Time Efficiency Calculator",
      desc: "Free time efficiency calculator: compare standard vs actual shift hours, calculate weekly time saved and utilization percentage with instant CSV export.",
      required: ["efficiency calculator hours", "time efficiency online", "efficiency calculator time"],
      absent: ["uph calculation", "how to calculate uph", "units per hour calculator", "non productive time calculation", "calculate productivity rate"],
    },
    {
      slug: "productivity-percentage",
      title: "Productivity Percentage Calculator — Formula & Shift Score",
      h1: "Productivity Percentage Calculator",
      desc: "Free productivity percentage calculator: score actual output vs target, with 2026 industry percentile benchmarks for SNF, PT, warehouse and call center.",
      required: ["calculate productivity rate", "therapist productivity calculator with lunch"],
      absent: ["non productive time calculation", "uph calculation", "how to calculate uph", "units per hour calculator"],
    },
    {
      slug: "productivity-with-lunch-break",
      title: "Productivity Calculator With Lunch Break — Free & Instant",
      h1: "Productivity Calculator With Lunch Break",
      desc: "Enter start time, end time and lunch minutes to get paid hours and productivity %. Free, 30/45/60-min presets, no signup.",
      required: ["non productive time calculation", "therapy productivity calculator with lunch"],
      absent: ["calculate productivity rate", "uph calculation", "how to calculate uph", "units per hour calculator"],
    },
  ];
  const blocked = ["snf-productivity", "ppd calculator nursing home", "nursing home ppd calculator", "snf ability value calculator", "premier therapy", "productiviteit berekenen", "link gift card", "virtualgift", "ideogram 4.6 dev nsfw"];

  const industries = JSON.parse(rd("src/data/industries.json"));
  eq("LIVE_CALCULATOR_COUNT stays 69", industries.filter((x) => x.slug !== "therapy").length, 69);
  if (!specs.every((s) => fs.existsSync(path.join(targetRoot, `out/calculator/${s.slug}.html`)))) return n;

  for (const s of specs) {
    const html = rd(`out/calculator/${s.slug}.html`);
    const vis = visibleOf(html).toLowerCase();
    eq(`${s.slug} title locked`, titleOf(html), s.title);
    eq(`${s.slug} h1 locked`, h1Of(html), s.h1);
    eq(`${s.slug} desc locked`, descOf(html), s.desc);
    eq(`${s.slug} canonical locked`, canonicalOf(html), `https://productivitycalculator.work/calculator/${s.slug}`);
    ok(`${s.slug} EN indexable`, !noindexOf(html));
    ok(`${s.slug} /es noindex`, noindexOf(rd(`out/es/calculator/${s.slug}.html`)));
    ok(`${s.slug} zero static adsbygoogle.js`, !/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(html));
    eq(`${s.slug} zero rel=sponsored`, (html.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length, 0);
    for (const ph of s.required) ok(`${s.slug} renders "${ph}"`, vis.includes(ph));
    for (const ph of s.absent) ok(`${s.slug} excludes cross-page "${ph}"`, !vis.includes(ph));
    for (const bad of blocked) ok(`${s.slug} zero blocked "${bad}"`, !vis.includes(bad));
    ok(`${s.slug} zero standalone "ppd"`, !/\bppd\b/.test(vis));
    ok(`${s.slug} zero standalone "productivity cal"`, !/\bproductivity cal\b/.test(vis));
  }
  return n;
}
