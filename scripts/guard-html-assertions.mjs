/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 调用
 * [OUTPUT]: 导出 runBl212Tests(targetRoot)、runBl293Tests(targetRoot) 与 runBl317Tests(targetRoot) —— 基于静态构建产物 out/*.html 的 SEO/SSR 断言
 * [POS]: scripts/ 的 HTML 产物断言模块（为 scripts/test-arch-guard.mjs 保持 ≤800 行预算而拆出，仍由 npm run test:guard 唯一入口执行）
 * [PROTOCOL]: 新增/调整断言时同步更新 scripts/test-arch-guard.mjs 的调用计数与输出
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runBl212Tests(targetRoot) {
  let n = 0;
  const ok = (label, cond) => { assert.ok(cond, `BL212 [${label}]`); n += 1; };
  const rd = (rel) => fs.readFileSync(path.join(targetRoot, rel), "utf8");
  const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
  const mainOnly = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<footer[\s\S]*?<\/footer>/gi, "").split('id="industries"')[0];
  const empAnchor = /<a\b[^>]*\bhref="\/calculator\/employee"[^>]*>Employee Productivity Calculator<\/a>/;
  ok("home Title src", rd("src/app/page.tsx").includes('const HOME_TITLE = "Productivity Calculator: 66 Free Tools, No Signup";'));
  ok("pct metaTitle src", rd("src/lib/calculatorMetaExtended.ts").includes('metaTitle: "Productivity Percentage Calculator: Shift & Lunch Break %"'));
  ok("emp metaTitle src", rd("src/lib/calculatorMetaCore.ts").includes('metaTitle: "Employee Productivity Calculator | Revenue per FTE"'));
  ok("emp FAQ maps schema", rd("src/components/EmployeeProductivitySeoContent.tsx").includes("employeeFaqs.map("));
  ok("emp AnswerCard wired", rd("src/app/calculator/[slug]/page.tsx").includes('slug === "employee" ? <EmployeeProductivityAnswerCard />'));
  for (const f of ["HomeSeoContent", "ProductivityPercentageSeoContent", "LaborProductivitySeoContent"]) ok(`${f} links /employee`, rd(`src/components/${f}.tsx`).includes('href="/calculator/employee"'));
  if (!fs.existsSync(path.join(targetRoot, "out/calculator/employee.html"))) return n;
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  const homeHtml = rd("out/index.html"), pctHtml = rd("out/calculator/productivity-percentage.html"), empHtml = rd("out/calculator/employee.html"), laborHtml = rd("out/calculator/labor.html"), esHtml = rd("out/es.html");
  ok("out home Title", titleOf(homeHtml) === "Productivity Calculator: 66 Free Tools, No Signup");
  ok("out home H1", h1Of(homeHtml) === "Productivity Calculator");
  ok("out home emp anchor", empAnchor.test(mainOnly(homeHtml)));
  ok("out pct Title", titleOf(pctHtml) === "Productivity Percentage Calculator: Shift & Lunch Break %");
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
  const visibleOf = (h) => norm(dec(mainOf(h).replace(/<[^>]+>/g, " ")));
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
  ok("src HOME_TITLE 66", homeSrc.includes('const HOME_TITLE = "Productivity Calculator: 66 Free Tools, No Signup";'));
  ok("src HOME_DESCRIPTION 66", homeSrc.includes("66 free tools, no signup."));
  ok("src HomeSeoContent 66 specialized", rd("src/components/HomeSeoContent.tsx").includes("66 specialized tools"));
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
  ok("home title", titleOf(homeHtml) === "Productivity Calculator: 66 Free Tools, No Signup");
  ok("home description", descOf(homeHtml) === "Pick a productivity calculator and get your answer on one screen: work hours, output, labor, cleaning and billing units. 66 free tools, no signup.");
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
