/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot 调用
 * [OUTPUT]: 导出 countExactPhrase 与 runItem120Tests(targetRoot) —— 校验 Item 120 Y3+Y5 三页（productivity-percentage / logistics / time-efficiency）
 *          残余自然正文词各出现精确 1 次、姐妹页 lunch-break 防互抢不重复写入、TDK/Canonical/JSON-LD 结构锁死、拦截词 0 命中与 AdSense/合规红线
 * [POS]: scripts/ 的 Item 120 Y3+Y5 永久回归守卫模块（挂入 npm run test:guard 唯一入口，保持既有断言文件 <= 800 行）
 * [PROTOCOL]: 变更三页 TDK、正文目标短语或姐妹页归属时同步更新本文件断言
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

export function runItem120Tests(targetRoot) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `ITEM120 [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(
      Object.is(actual, expected),
      `ITEM120 [${label}]: expected ${String(expected)}, got ${String(actual)}`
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

  // 纯函数边界断言（空值 / 大小写精确匹配 / 多次计数）
  eq("countExactPhrase empty text", countExactPhrase("", "abc"), 0);
  eq("countExactPhrase empty phrase", countExactPhrase("abc", ""), 0);
  eq("countExactPhrase double match", countExactPhrase("x time efficient y time efficient z", "time efficient"), 2);

  const specs = [
    {
      slug: "productivity-percentage",
      title: "Productivity Percentage Calculator — Formula & Shift Score",
      h1: "Productivity Percentage Calculator",
      desc: "Free productivity percentage calculator: score actual output vs target, with 2026 industry percentile benchmarks for SNF, PT, warehouse and call center.",
      jsonLdTypes: "WebSite,Organization,WebApplication,BreadcrumbList,FAQPage",
      exactOnce: [
        "how to calculate productivity percentage",
        "productivity calculation",
        "calculate productivity rate",
        "therapist productivity calculator with lunch",
      ],
      absent: [
        "non productive time calculation",
        "non-productive time calculation",
        "warehouse labor productivity",
        "units per hour warehouse",
        "time efficient",
      ],
    },
    {
      slug: "productivity-with-lunch-break",
      title: "Productivity Calculator With Lunch Break — Free & Instant",
      h1: "Productivity Calculator With Lunch Break",
      desc: "Enter start time, end time and lunch minutes to get paid hours and productivity %. Free, 30/45/60-min presets, no signup.",
      jsonLdTypes: "WebSite,Organization,WebApplication,BreadcrumbList,FAQPage",
      exactOnce: [
        "non productive time calculation",
        "therapy productivity calculator with lunch",
      ],
      absent: [
        "how to calculate productivity percentage",
        "warehouse labor productivity",
        "units per hour warehouse",
        "time efficient",
      ],
    },
    {
      slug: "logistics",
      title: "UPH Calculator: Warehouse Units Per Hour & Pick Rate (Free)",
      h1: "UPH Calculator (Units Per Hour)",
      desc: "Free warehouse UPH calculator: enter units picked, labor hours and shifts to calculate units per hour, pick rate benchmarks and labor cost per order.",
      jsonLdTypes: "WebSite,Organization,WebApplication,BreadcrumbList,FAQPage",
      exactOnce: [
        "warehouse labor productivity",
        "units per hour warehouse",
        "how to calculate uph",
        "uph calculation",
        "units per hour calculator",
        "warehouse units per hour benchmark",
      ],
      absent: [
        "how to calculate productivity percentage",
        "productivity calculation",
        "non productive time calculation",
        "time efficient",
      ],
    },
    {
      slug: "time-efficiency",
      title: "Time Efficiency Calculator: Task Time, Formula & % Saved",
      h1: "Time Efficiency Calculator",
      desc: "Free time efficiency calculator: compare standard vs actual shift hours, calculate weekly time saved and utilization percentage with instant CSV export.",
      jsonLdTypes: "WebSite,Organization,WebApplication,BreadcrumbList,FAQPage",
      exactOnce: [
        "time efficient",
        "time efficiency online",
        "efficiency calculator hours",
        "efficiency calculator time",
      ],
      absent: [
        "how to calculate productivity percentage",
        "productivity calculation",
        "non productive time calculation",
        "warehouse labor productivity",
        "units per hour warehouse",
      ],
    },
  ];

  const blockedSubstrings = [
    "snf-productivity",
    "productiviteit berekenen",
    "link gift card",
    "virtualgift",
    "ideogram 4.6 dev nsfw",
    "efficiency time",
    "efficiency tracker",
  ];
  const blockedWords = [/\bppd\b/, /\bnhppd\b/, /\bnsfw\b/, /\bproductivity cal\b/];

  const industries = JSON.parse(rd("src/data/industries.json"));
  eq("LIVE_CALCULATOR_COUNT stays 69", industries.filter((x) => x.slug !== "therapy").length, 69);
  ok("ALLOW_SPONSORED_AFFILIATE stays false", rd("scripts/arch-guard.mjs").includes("export const ALLOW_SPONSORED_AFFILIATE = false;"));
  ok("public/ads.txt:1 preserved", (rd("public/ads.txt").split(/\r?\n/)[0] || "").includes("pub-5918682936014293"));

  if (!specs.every((s) => fs.existsSync(path.join(targetRoot, `out/calculator/${s.slug}.html`)))) {
    return n;
  }

  for (const s of specs) {
    const html = rd(`out/calculator/${s.slug}.html`);
    const vis = visibleOf(html).toLowerCase();
    eq(`${s.slug} title locked`, titleOf(html), s.title);
    eq(`${s.slug} h1 locked`, h1Of(html), s.h1);
    eq(`${s.slug} desc locked`, descOf(html), s.desc);
    eq(`${s.slug} canonical locked`, canonicalOf(html), `https://productivitycalculator.work/calculator/${s.slug}`);
    eq(`${s.slug} JSON-LD structure locked`, jsonLdTypesOf(html), s.jsonLdTypes);
    ok(`${s.slug} EN indexable`, !noindexOf(html));
    ok(`${s.slug} /es noindex`, noindexOf(rd(`out/es/calculator/${s.slug}.html`)));
    ok(`${s.slug} zero static adsbygoogle.js`, !/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(html));
    eq(`${s.slug} zero rel=sponsored`, (html.match(/\brel\s*=\s*["'][^"']*\bsponsored\b[^"']*["']/gi) || []).length, 0);

    for (const ph of s.exactOnce) {
      eq(`${s.slug} exact 1x "${ph}"`, countExactPhrase(vis, ph), 1);
    }
    for (const ph of s.absent) {
      eq(`${s.slug} excludes "${ph}"`, countExactPhrase(vis, ph), 0);
    }
    for (const bad of blockedSubstrings) {
      eq(`${s.slug} zero blocked "${bad}"`, countExactPhrase(vis, bad), 0);
    }
    for (const re of blockedWords) {
      ok(`${s.slug} zero blocked regex ${re}`, !re.test(vis));
    }
  }
  return n;
}
