/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 与 loadTsLibModule 调用
 * [OUTPUT]: 导出 runGeoWave1Tests(targetRoot, loadTsLibModule) —— 覆盖 04 站 Wave 1A GEO 品牌消歧（ProductivityCalculator.work + Organization JSON-LD + /about 独立声明 + llms.txt）与 /calculator/logistics 四件套 SSR 结构（一句话定义/标准公式/基准表/单块 FAQPage 1:1 + BL-324 保留 + Title/H1 锁定）
 * [POS]: scripts/ 的 GEO Wave 1A 永久回归守卫模块（挂入 npm run test:guard 唯一入口，严守 A05 禁增 verify-*.mjs 碎片）
 * [PROTOCOL]: 变更全站品牌消歧逻辑、/about 声明或 /calculator/logistics GEO 结构时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function runGeoWave1Tests(targetRoot, loadTsLibModule) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `GEO_WAVE1 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `GEO_WAVE1 [${label}]: expected ${String(expected)}, got ${String(actual)}`);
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
  const ogSiteNameOf = (h) => {
    for (const tag of h.match(/<meta\b[^>]*>/gi) || []) {
      if (/\bproperty\s*=\s*["']og:site_name["']/i.test(tag)) {
        const m = /\bcontent\s*=\s*"([^"]*)"/i.exec(tag);
        if (m) return dec(m[1]);
      }
    }
    return "";
  };
  const headerOf = (h) => (/<header[\s\S]*?<\/header>/i.exec(h) || [""])[0];
  const footerOf = (h) => (/<footer[\s\S]*?<\/footer>/i.exec(h) || [""])[0];
  const mainOf = (h) =>
    h
      .replace(/<head[\s\S]*?<\/head>/gi, "")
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
  const noindexOf = (h) =>
    /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h) ||
    /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);
  const sponsoredCount = (h) => (h.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length;

  // ========== 1. Pure Runtime Unit Tests for src/lib/brand.ts ==========
  const brand = loadTsLibModule("brand.ts");
  const INDEPENDENCE_COPY =
    "ProductivityCalculator.work is an independent tool suite and is not affiliated with productivitycalculator.co.";
  eq("SITE_BRAND_NAME", brand.SITE_BRAND_NAME, "ProductivityCalculator.work");
  eq("SITE_BASE_URL", brand.SITE_BASE_URL, "https://productivitycalculator.work");
  eq("SITE_INDEPENDENCE_STATEMENT", brand.SITE_INDEPENDENCE_STATEMENT, INDEPENDENCE_COPY);
  ok("alternateName includes Productivity Calculator", brand.SITE_BRAND_ALTERNATE_NAMES.includes("Productivity Calculator"));
  ok("alternateName includes lowercase domain", brand.SITE_BRAND_ALTERNATE_NAMES.includes("productivitycalculator.work"));

  const siteSchemas = brand.buildSiteSchemas();
  eq("buildSiteSchemas returns 2 schemas", siteSchemas.length, 2);
  const ws = siteSchemas.find((x) => x["@type"] === "WebSite");
  const org = siteSchemas.find((x) => x["@type"] === "Organization");
  ok("WebSite schema present", Boolean(ws));
  ok("Organization schema present", Boolean(org));
  eq("WebSite name", ws.name, "ProductivityCalculator.work");
  eq("WebSite url", ws.url, "https://productivitycalculator.work");
  ok("WebSite alternateName has Productivity Calculator", Array.isArray(ws.alternateName) && ws.alternateName.includes("Productivity Calculator"));
  eq("WebSite publisher @id", ws.publisher?.["@id"], "https://productivitycalculator.work/#organization");
  eq("Organization name", org.name, "ProductivityCalculator.work");
  eq("Organization url", org.url, "https://productivitycalculator.work");
  ok("Organization alternateName has Productivity Calculator", Array.isArray(org.alternateName) && org.alternateName.includes("Productivity Calculator"));
  ok("Organization description has independence statement", typeof org.description === "string" && org.description.includes(INDEPENDENCE_COPY));
  eq("Organization contactPoint email", org.contactPoint?.email, "support@productivitycalculator.work");

  const customRef = brand.buildOrganizationRef("https://example.test");
  eq("buildOrganizationRef custom @id", customRef["@id"], "https://example.test/#organization");
  eq("buildOrganizationRef name", customRef.name, "ProductivityCalculator.work");

  // ========== 2. llms.txt & Source Wiring ==========
  const llms = rd("public/llms.txt");
  ok("llms starts with # ProductivityCalculator.work", llms.startsWith("# ProductivityCalculator.work"));
  ok("llms states not affiliated with productivitycalculator.co", llms.includes("not affiliated with productivitycalculator.co"));
  ok("llms keeps 69 vertical productivity", llms.includes("69 vertical productivity"));
  ok("llms links /about", llms.includes("https://productivitycalculator.work/about"));
  ok("llms links /calculator/logistics", llms.includes("https://productivitycalculator.work/calculator/logistics"));

  // ========== 3. Built HTML SSR Assertions ==========
  const requiredOut = ["out/index.html", "out/about.html", "out/calculator/logistics.html", "out/es.html", "out/es/calculator/logistics.html"];
  if (!requiredOut.every((rel) => fs.existsSync(path.join(targetRoot, rel)))) return n;

  const homeHtml = rd("out/index.html");
  const aboutHtml = rd("out/about.html");
  const logHtml = rd("out/calculator/logistics.html");
  const esHtml = rd("out/es.html");
  const esLogHtml = rd("out/es/calculator/logistics.html");

  // 3A. Brand consistency across /, /about, /calculator/logistics
  for (const [label, html] of [
    ["home", homeHtml],
    ["about", aboutHtml],
    ["logistics", logHtml],
  ]) {
    ok(`${label} Header displays ProductivityCalculator.work`, headerOf(html).includes("ProductivityCalculator.work"));
    ok(`${label} Footer displays ProductivityCalculator.work`, footerOf(html).includes("ProductivityCalculator.work"));
    eq(`${label} og:site_name`, ogSiteNameOf(html), "ProductivityCalculator.work");

    const schemas = jsonLdOf(html);
    const websites = schemas.filter((x) => x["@type"] === "WebSite");
    const orgs = schemas.filter((x) => x["@type"] === "Organization");
    eq(`${label} exactly 1 WebSite schema`, websites.length, 1);
    eq(`${label} exactly 1 Organization schema`, orgs.length, 1);
    eq(`${label} WebSite.name`, websites[0].name, "ProductivityCalculator.work");
    eq(`${label} Organization.name`, orgs[0].name, "ProductivityCalculator.work");
    eq(`${label} Organization.url`, orgs[0].url, "https://productivitycalculator.work");
    ok(`${label} Organization.alternateName`, Array.isArray(orgs[0].alternateName) && orgs[0].alternateName.includes("Productivity Calculator"));
    ok(`${label} Organization.description disambiguates .co`, orgs[0].description.includes(INDEPENDENCE_COPY));
    eq(`${label} rel=sponsored 0`, sponsoredCount(html), 0);
  }

  // 3B. Home / Title (BL-346) & H1 preserved + dynamic count 69 + SoftwareApplication publisher
  eq("home Title (BL-346)", titleOf(homeHtml), "Free Productivity Calculator (PT, Staff & Hours — No Login)");
  eq("home H1 unchanged", h1Of(homeHtml), "Productivity Calculator");
  const homeApp = jsonLdOf(homeHtml).find((x) => x["@type"] === "SoftwareApplication");
  ok("home SoftwareApplication present", Boolean(homeApp));
  eq("home SoftwareApplication.name", homeApp.name, "ProductivityCalculator.work");
  eq("home SoftwareApplication.publisher.name", homeApp.publisher?.name, "ProductivityCalculator.work");

  // 3C. /about page brand & verbatim independence statement
  eq("about Title clean (no double suffix)", titleOf(aboutHtml), "About Us & Editorial Methodology | ProductivityCalculator.work");
  eq("about H1", h1Of(aboutHtml), "About ProductivityCalculator.work");
  eq("about canonical", canonicalOf(aboutHtml), "https://productivitycalculator.work/about");
  const noticeSectionMatch = /<section\b[^>]*aria-label="Independent brand notice"[^>]*>([\s\S]*?)<\/section>/i.exec(aboutHtml);
  ok("about Independent brand notice section rendered", Boolean(noticeSectionMatch));
  ok("about verbatim independence statement in visible body notice", Boolean(noticeSectionMatch && visibleOf(noticeSectionMatch[1]).includes(INDEPENDENCE_COPY)));
  ok("about verbatim independence statement in body", visibleOf(aboutHtml).includes(INDEPENDENCE_COPY));

  // 3D. /calculator/logistics Title & H1 byte-for-byte untouched + BL-324 preserved + 4-piece GEO SSR structure
  eq("logistics Title untouched", titleOf(logHtml), "UPH Calculator: Warehouse Units Per Hour & Pick Rate (Free)");
  eq("logistics H1 untouched", h1Of(logHtml), "UPH Calculator (Units Per Hour)");
  eq("logistics canonical", canonicalOf(logHtml), "https://productivitycalculator.work/calculator/logistics");
  const logVis = visibleOf(logHtml);
  ok("logistics preserves BL-324 phrase", logVis.toLowerCase().includes("warehouse units per hour benchmark"));

  // Direct Answer Card sits before calculator mount and contains 1-sentence def + formula + semantic HTML table
  const cardStart = logHtml.indexOf('aria-label="Direct answer: UPH formula and warehouse benchmark tiers"');
  const calcStart = logHtml.indexOf('data-calculator-slug="logistics"');
  ok("logistics AnswerCard precedes calculator", cardStart > -1 && calcStart > cardStart);
  const cardHtml = logHtml.slice(cardStart, calcStart);
  const cardVis = visibleOf(cardHtml);
  ok("logistics AnswerCard 1-sentence definition", cardVis.includes("Warehouse Units Per Hour (UPH) measures how many items"));
  ok("logistics AnswerCard mentions ProductivityCalculator.work", cardVis.includes("ProductivityCalculator.work"));
  ok("logistics AnswerCard mentions free, no-signup", cardVis.toLowerCase().includes("free, no-signup"));
  ok("logistics AnswerCard formula UPH", cardVis.includes("UPH = Total Units ÷ Total Labor Hours"));
  ok("logistics AnswerCard worked example 960/8=120", cardVis.includes("960 units picked ÷ 8 direct labor hours = 120 UPH"));
  ok("logistics AnswerCard CPO formula", cardVis.includes("Labor Cost per Order = (Loaded Hourly Wage × Units per Order) ÷ UPH"));
  ok("logistics AnswerCard has semantic HTML table", /<table\b[\s\S]*?<thead\b[\s\S]*?<tbody\b[\s\S]*?<\/table>/i.test(cardHtml));
  for (const cell of [
    "E-commerce fulfillment",
    "120 – 160 UPH",
    "960 – 1,280 units",
    "Wholesale pallet",
    "70 – 95 UPH",
    "Cold-chain",
    "60 – 85 UPH",
    "Retail cross-docking",
    "180 – 250 UPH",
  ]) {
    ok(`logistics AnswerCard table cell "${cell}"`, cardVis.includes(cell));
  }

  // Logistics JSON-LD: exactly 1 FAQPage (no duplicate), >= 9 Q&A 1:1 visible, >= 3 expanded <details open>
  const logSchemas = jsonLdOf(logHtml);
  const faqPages = logSchemas.filter((x) => x["@type"] === "FAQPage");
  eq("logistics exactly 1 FAQPage schema (no duplicates)", faqPages.length, 1);
  const faqItems = faqPages[0].mainEntity;
  ok("logistics FAQPage >= 9 items", Array.isArray(faqItems) && faqItems.length >= 9);
  for (const item of faqItems) {
    const q = dec(item.name);
    const a = dec(item.acceptedAnswer.text);
    ok(`logistics FAQ Q visible 1:1: ${q.slice(0, 32)}`, logVis.includes(q));
    ok(`logistics FAQ A visible 1:1: ${q.slice(0, 32)}`, logVis.includes(a));
  }
  for (const keyQ of [
    "What is UPH (Units Per Hour) in warehouse operations?",
    "What is a good warehouse UPH benchmark?",
    "How do you calculate pick rate per hour?",
  ]) {
    ok(`logistics key FAQ present: ${keyQ}`, faqItems.some((x) => dec(x.name) === keyQ));
  }
  const openDetailsCount = (logHtml.match(/<details\b[^>]*\bopen(?:\s*=\s*["'][^"']*["']|\b)/gi) || []).length;
  ok("logistics >= 3 details FAQs expanded in SSR", openDetailsCount >= 3);

  const logApp = logSchemas.find((x) => x["@type"] === "WebApplication");
  ok("logistics WebApplication present", Boolean(logApp));
  eq("logistics WebApplication.publisher.name", logApp.publisher?.name, "ProductivityCalculator.work");

  // 3E. Redlines: /es noindex preserved, rel=sponsored=0
  ok("/es noindex preserved", noindexOf(esHtml));
  ok("/es/calculator/logistics noindex preserved", noindexOf(esLogHtml));
  eq("/es rel=sponsored 0", sponsoredCount(esHtml), 0);

  return n;
}
