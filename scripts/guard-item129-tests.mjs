/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 调用
 * [OUTPUT]: 导出 countExactPhrase、parseLunch45TableRows 与 runItem129Tests(targetRoot) —— 校验 Item 129 两页
 *          （productivity-with-lunch-break / time-efficiency）正文补词各精确 1 次、45 分钟班次折算表 6 行精确数学、
 *          概念定义句零编造 tracker/软件功能、TDK/Canonical/JSON-LD 锁定、既有 BL-324/Item 115/Item 120 正文零丢失、
 *          拦截词 0 命中与 AdSense/合规红线
 * [POS]: scripts/ 的 Item 129 永久回归守卫模块（挂入 npm run test:guard 唯一入口，保持既有断言文件 <= 800 行）
 * [PROTOCOL]: 变更两页 TDK、45 分钟班次折算表或概念定义句时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export function countExactPhrase(text, phrase) {
  if (!text || !phrase) return 0;
  let count = 0;
  let idx = 0;
  while ((idx = text.indexOf(phrase, idx)) !== -1) {
    count += 1;
    idx += phrase.length;
  }
  return count;
}

export function parseLunch45TableRows(tableHtml) {
  const tbody = (/<tbody[\s\S]*?<\/tbody>/i.exec(tableHtml) || [""])[0];
  const rows = [];
  for (const tr of tbody.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
      m[1].replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim()
    );
    if (cells.length !== 6) continue;
    const grossMatch = /^(\d+(?:\.\d+)?)\s*h\s*\((\d+)\s*min\)$/i.exec(cells[0]);
    const netMinMatch = /^(\d+(?:\.\d+)?)\s*min$/i.exec(cells[1]);
    const netHrsMatch = /^(\d+(?:\.\d+)?)\s*h$/i.exec(cells[2]);
    const t80Match = /^(\d+(?:\.\d+)?)\s*min$/i.exec(cells[3]);
    const t85Match = /^(\d+(?:\.\d+)?)\s*min$/i.exec(cells[4]);
    const t90Match = /^(\d+(?:\.\d+)?)\s*min$/i.exec(cells[5]);
    rows.push({
      raw: cells,
      grossHours: grossMatch ? Number(grossMatch[1]) : Number.NaN,
      grossMins: grossMatch ? Number(grossMatch[2]) : Number.NaN,
      netMins: netMinMatch ? Number(netMinMatch[1]) : Number.NaN,
      netHours: netHrsMatch ? Number(netHrsMatch[1]) : Number.NaN,
      t80: t80Match ? Number(t80Match[1]) : Number.NaN,
      t85: t85Match ? Number(t85Match[1]) : Number.NaN,
      t90: t90Match ? Number(t90Match[1]) : Number.NaN,
    });
  }
  return rows;
}

export function isValidLunch45Row(row) {
  if (
    !row ||
    !Number.isFinite(row.grossHours) ||
    !Number.isFinite(row.grossMins) ||
    !Number.isFinite(row.netMins) ||
    !Number.isFinite(row.netHours) ||
    !Number.isFinite(row.t80) ||
    !Number.isFinite(row.t85) ||
    !Number.isFinite(row.t90)
  ) {
    return false;
  }
  return (
    Math.abs(row.grossMins - row.grossHours * 60) < 1e-6 &&
    Math.abs(row.netMins - (row.grossMins - 45)) < 1e-6 &&
    Math.abs(row.netHours - row.netMins / 60) < 1e-6 &&
    Math.abs(row.t80 - row.netMins * 0.8) < 1e-6 &&
    Math.abs(row.t85 - row.netMins * 0.85) < 1e-6 &&
    Math.abs(row.t90 - row.netMins * 0.9) < 1e-6
  );
}

export function runItem129Tests(targetRoot) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `ITEM129 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(
      Object.is(actual, expected),
      `ITEM129 [${label}]: expected ${String(expected)}, got ${String(actual)}`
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
  const noindexOf = (h) =>
    /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b[^"']*["']/i.test(h) ||
    /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']robots["']/i.test(h);
  const mainOf = (h) =>
    h
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<header[\s\S]*?<\/header>/gi, "")
      .replace(/<footer[\s\S]*?<\/footer>/gi, "");
  const visibleOf = (h) =>
    norm(dec(mainOf(h).replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")));
  const jsonLdTypesOf = (h) =>
    [...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .flatMap((m) => {
        const parsed = JSON.parse(m[1]);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        return list.map((item) => item?.["@type"] || "unknown");
      })
      .join(",");

  // 纯函数边界单测
  eq("valid 8.0h row passes", isValidLunch45Row({ grossHours: 8, grossMins: 480, netMins: 435, netHours: 7.25, t80: 348, t85: 369.75, t90: 391.5 }), true);
  eq("wrong netMins fails", isValidLunch45Row({ grossHours: 8, grossMins: 480, netMins: 450, netHours: 7.5, t80: 360, t85: 382.5, t90: 405 }), false);
  eq("wrong t85 fails", isValidLunch45Row({ grossHours: 8, grossMins: 480, netMins: 435, netHours: 7.25, t80: 348, t85: 370, t90: 391.5 }), false);
  eq("NaN row fails", isValidLunch45Row({ grossHours: 8, grossMins: Number.NaN, netMins: 435, netHours: 7.25, t80: 348, t85: 369.75, t90: 391.5 }), false);
  eq("empty table parses 0 rows", parseLunch45TableRows("<table><tbody></tbody></table>").length, 0);

  const blockedSubstrings = [
    "snf-productivity",
    "productiviteit berekenen",
    "link gift card",
    "virtualgift",
    "ideogram 4.6 dev nsfw",
    "efficiency time",
    "efficiency tracker",
    "snf ability value",
    "premier therapy",
  ];
  const blockedWords = [/\bppd\b/, /\bnhppd\b/, /\bnsfw\b/, /\bproductivity cal\b/];

  const industries = JSON.parse(rd("src/data/industries.json"));
  eq("LIVE_CALCULATOR_COUNT stays 69", industries.filter((x) => x.slug !== "therapy").length, 69);
  ok("ALLOW_SPONSORED_AFFILIATE stays false", rd("scripts/arch-guard.mjs").includes("export const ALLOW_SPONSORED_AFFILIATE = false;"));
  ok("public/ads.txt:1 preserved", (rd("public/ads.txt").split(/\r?\n/)[0] || "").includes("pub-5918682936014293"));

  const lunchRel = "out/calculator/productivity-with-lunch-break.html";
  const teRel = "out/calculator/time-efficiency.html";
  if (!fs.existsSync(path.join(targetRoot, lunchRel)) || !fs.existsSync(path.join(targetRoot, teRel))) {
    return n;
  }

  // ---------- 1. /calculator/productivity-with-lunch-break ----------
  const lunchHtml = rd(lunchRel);
  const lunchVis = visibleOf(lunchHtml).toLowerCase();
  eq("lunch title locked", titleOf(lunchHtml), "Productivity Calculator With Lunch Break — Free & Instant");
  eq("lunch h1 locked", h1Of(lunchHtml), "Productivity Calculator With Lunch Break");
  eq("lunch desc locked", descOf(lunchHtml), "Enter start time, end time and lunch minutes to get paid hours and productivity %. Free, 30/45/60-min presets, no signup.");
  eq("lunch canonical locked", canonicalOf(lunchHtml), "https://productivitycalculator.work/calculator/productivity-with-lunch-break");
  eq("lunch JSON-LD types locked", jsonLdTypesOf(lunchHtml), "WebSite,Organization,WebApplication,BreadcrumbList,FAQPage");
  ok("lunch EN indexable", !noindexOf(lunchHtml));
  ok("lunch /es noindex", noindexOf(rd("out/es/calculator/productivity-with-lunch-break.html")));
  ok("lunch zero static adsbygoogle.js", !/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(lunchHtml));
  eq("lunch zero rel=sponsored", (lunchHtml.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length, 0);

  // exact 1x new phrase & cross-page isolation & existing phrases preserved
  eq('lunch exact 1x "45 minute lunch break chart"', countExactPhrase(lunchVis, "45 minute lunch break chart"), 1);
  eq('lunch excludes "time efficiency definition"', countExactPhrase(lunchVis, "time efficiency definition"), 0);
  eq('lunch preserves 1x "non productive time calculation"', countExactPhrase(lunchVis, "non productive time calculation"), 1);
  eq('lunch preserves 1x "therapy productivity calculator with lunch"', countExactPhrase(lunchVis, "therapy productivity calculator with lunch"), 1);

  // 45-minute chart table wrapped in overflow-x-auto + exact 6 rows math
  const tableWrapMatch = /<div[^>]*class="[^"]*\boverflow-x-auto\b[^"]*"[^>]*>\s*(<table[^>]*data-lunch-45-chart="true"[\s\S]*?<\/table>)\s*<\/div>/i.exec(lunchHtml);
  ok("lunch 45-min table exists inside overflow-x-auto wrapper", Boolean(tableWrapMatch));
  const parsedRows = tableWrapMatch ? parseLunch45TableRows(tableWrapMatch[1]) : [];
  eq("lunch 45-min table has 6 rows", parsedRows.length, 6);
  const expectedGrossHours = [6, 7.5, 8, 8.5, 9, 10];
  for (let i = 0; i < expectedGrossHours.length; i += 1) {
    const row = parsedRows[i];
    ok(`lunch 45-min row ${expectedGrossHours[i]}h exists`, Boolean(row));
    if (row) {
      eq(`lunch 45-min row ${i} grossHours`, row.grossHours, expectedGrossHours[i]);
      ok(`lunch 45-min row ${expectedGrossHours[i]}h exact math`, isValidLunch45Row(row));
    }
  }

  for (const bad of blockedSubstrings) {
    eq(`lunch zero blocked "${bad}"`, countExactPhrase(lunchVis, bad), 0);
  }
  for (const re of blockedWords) {
    ok(`lunch zero blocked regex ${re}`, !re.test(lunchVis));
  }

  // ---------- 2. /calculator/time-efficiency ----------
  const teHtml = rd(teRel);
  const teVis = visibleOf(teHtml).toLowerCase();
  eq("te title locked", titleOf(teHtml), "Time Efficiency Calculator: Task Time, Formula & % Saved");
  eq("te h1 locked", h1Of(teHtml), "Time Efficiency Calculator");
  eq("te desc locked", descOf(teHtml), "Free time efficiency calculator: compare standard vs actual shift hours, calculate weekly time saved and utilization percentage with instant CSV export.");
  eq("te canonical locked", canonicalOf(teHtml), "https://productivitycalculator.work/calculator/time-efficiency");
  eq("te JSON-LD types locked", jsonLdTypesOf(teHtml), "WebSite,Organization,WebApplication,BreadcrumbList,FAQPage");
  ok("te EN indexable", !noindexOf(teHtml));
  ok("te /es noindex", noindexOf(rd("out/es/calculator/time-efficiency.html")));
  ok("te zero static adsbygoogle.js", !/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(teHtml));
  eq("te zero rel=sponsored", (teHtml.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length, 0);

  // exact 1x new phrase & cross-page isolation & existing phrases preserved
  eq('te exact 1x "time efficiency definition"', countExactPhrase(teVis, "time efficiency definition"), 1);
  eq('te excludes "45 minute lunch break chart"', countExactPhrase(teVis, "45 minute lunch break chart"), 0);
  eq('te preserves 1x "time efficient"', countExactPhrase(teVis, "time efficient"), 1);
  eq('te preserves 1x "time efficiency online"', countExactPhrase(teVis, "time efficiency online"), 1);
  eq('te preserves 1x "efficiency calculator hours"', countExactPhrase(teVis, "efficiency calculator hours"), 1);
  eq('te preserves 1x "efficiency calculator time"', countExactPhrase(teVis, "efficiency calculator time"), 1);

  // Definition paragraph exists, is conceptual, and fabricates 0 tracker/software claims
  const defMatch = /<p[^>]*data-te-definition="true"[^>]*>([\s\S]*?)<\/p>/i.exec(teHtml);
  ok("te conceptual definition paragraph exists", Boolean(defMatch));
  if (defMatch) {
    const defText = norm(dec(defMatch[1].replace(/<[^>]+>/g, " "))).toLowerCase();
    eq("te definition paragraph contains exact target phrase", countExactPhrase(defText, "time efficiency definition"), 1);
    ok("te definition covers ratio concept", defText.includes("percentage ratio") && defText.includes("standard") && defText.includes("actual"));
    for (const fabricated of ["tracker", "software", "dashboard", "extension", "app", "auto-track", "sync"]) {
      ok(`te definition zero fabricated "${fabricated}"`, !new RegExp(`\\b${fabricated}\\b`, "i").test(defText));
    }
  }

  for (const bad of blockedSubstrings) {
    eq(`te zero blocked "${bad}"`, countExactPhrase(teVis, bad), 0);
  }
  for (const re of blockedWords) {
    ok(`te zero blocked regex ${re}`, !re.test(teVis));
  }

  return n;
}
