/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 调用
 * [OUTPUT]: 导出 runBl212Tests(targetRoot) 与 runBl293Tests(targetRoot) —— 基于静态构建产物 out/*.html 的 SEO/SSR 断言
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
  ok("home Title src", rd("src/app/page.tsx").includes('const HOME_TITLE = "Productivity Calculator: 48 Free Tools, No Signup";'));
  ok("pct metaTitle src", rd("src/lib/calculatorMetaExtended.ts").includes('metaTitle: "Productivity Percentage Calculator: Shift & Lunch Break %"'));
  ok("emp metaTitle src", rd("src/lib/calculatorMetaCore.ts").includes('metaTitle: "Employee Productivity Calculator | Revenue per FTE"'));
  ok("emp FAQ maps schema", rd("src/components/EmployeeProductivitySeoContent.tsx").includes("employeeFaqs.map("));
  ok("emp AnswerCard wired", rd("src/app/calculator/[slug]/page.tsx").includes('slug === "employee" ? <EmployeeProductivityAnswerCard />'));
  for (const f of ["HomeSeoContent", "ProductivityPercentageSeoContent", "LaborProductivitySeoContent"]) ok(`${f} links /employee`, rd(`src/components/${f}.tsx`).includes('href="/calculator/employee"'));
  if (!fs.existsSync(path.join(targetRoot, "out/calculator/employee.html"))) return n;
  const titleOf = (h) => dec((/<title>([^<]*)<\/title>/.exec(h) || [])[1] || "");
  const h1Of = (h) => dec(((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  const homeHtml = rd("out/index.html"), pctHtml = rd("out/calculator/productivity-percentage.html"), empHtml = rd("out/calculator/employee.html"), laborHtml = rd("out/calculator/labor.html"), esHtml = rd("out/es.html");
  ok("out home Title", titleOf(homeHtml) === "Productivity Calculator: 48 Free Tools, No Signup");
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
