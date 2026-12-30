/**
 * [INPUT]: 依赖 Node 内置 assert/fs/path；由 scripts/test-arch-guard.mjs 传入 targetRoot、loadTsLibModule 与 fixture helpers（withFixture / runCli）
 * [OUTPUT]: 导出 runAdSenseGateTests(targetRoot, loadTsLibModule, helpers) —— 覆盖 src/lib/adsenseGate.ts 全部 12 路纯门禁分支、A09 架构护栏负向回归、源码防回退与 out/ 静态 HTML 零 adsbygoogle.js 断言
 * [POS]: scripts/ 的 HYP-016 AdSense 客户端 3 门禁永久回归守卫模块（挂入 npm run test:guard 唯一入口，严守 A05 禁增 verify-*.mjs 碎片）
 * [PROTOCOL]: 变更 src/lib/adsenseGate.ts、src/components/AdSenseLoader.tsx 或 A09 门禁规则时同步更新本文件断言
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function walkHtmlFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtmlFiles(full));
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out.sort();
}

export function runAdSenseGateTests(targetRoot, loadTsLibModule, { withFixture, runCli, writeRel }) {
  let n = 0;
  const ok = (label, cond) => {
    assert.ok(cond, `ADSENSE_GATE [${label}]`);
    n += 1;
  };
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `ADSENSE_GATE [${label}]: expected ${String(expected)}, got ${String(actual)}`);
    n += 1;
  };

  /* ==================== 1. Pure Function Unit Tests (All 12 Branches) ==================== */

  const gate = loadTsLibModule("adsenseGate.ts");

  eq("ADSENSE_CLIENT_ID preserved", gate.ADSENSE_CLIENT_ID, "ca-pub-5918682936014293");
  eq(
    "ADSENSE_SCRIPT_SRC preserved",
    gate.ADSENSE_SCRIPT_SRC,
    "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5918682936014293",
  );
  eq("ADSENSE_LOADER_ATTR", gate.ADSENSE_LOADER_ATTR, "data-adsense-loader");

  const prodBase = {
    nodeEnv: "production",
    hostname: "productivitycalculator.work",
    pathname: "/calculator/logistics",
    robotsMetaContents: ["index, follow"],
    webdriver: false,
    visibilityState: "visible",
    hasExistingScript: false,
  };

  // Branch 1: prod apex host allowed
  const dApex = gate.evaluateAdSenseGate(prodBase);
  eq("prod apex host allow", dApex.allow, true);
  eq("prod apex host reason", dApex.reason, "allowed");
  eq("shouldLoadAdSense prod apex", gate.shouldLoadAdSense(prodBase), true);

  // Branch 2: www prod host allowed (including case/whitespace normalization)
  const dWww = gate.evaluateAdSenseGate({ ...prodBase, hostname: "www.productivitycalculator.work", pathname: "/" });
  eq("www host allow", dWww.allow, true);
  eq("www host reason", dWww.reason, "allowed");
  eq("www host mixed case", gate.shouldLoadAdSense({ ...prodBase, hostname: " WWW.ProductivityCalculator.Work " }), true);

  // Branch 3: localhost blocked
  const dLocalhost = gate.evaluateAdSenseGate({ ...prodBase, hostname: "localhost" });
  eq("localhost blocked", dLocalhost.allow, false);
  eq("localhost reason", dLocalhost.reason, "disallowed-host");

  // Branch 4: 127.0.0.1 blocked
  const dLoopback = gate.evaluateAdSenseGate({ ...prodBase, hostname: "127.0.0.1" });
  eq("127.0.0.1 blocked", dLoopback.allow, false);
  eq("127.0.0.1 reason", dLoopback.reason, "disallowed-host");

  // Branch 5: *.pages.dev & mirror/spoof hosts blocked
  for (const host of [
    "productivity-calculator.pages.dev",
    "abc123.productivity-calculator.pages.dev",
    "staging.productivitycalculator.work",
    "productivitycalculator.work.evil.com",
    "productivitycalculator.co",
    "",
  ]) {
    const d = gate.evaluateAdSenseGate({ ...prodBase, hostname: host });
    eq(`disallowed host (${host || "empty"}) allow`, d.allow, false);
    eq(`disallowed host (${host || "empty"}) reason`, d.reason, "disallowed-host");
  }

  // Branch 6: noindex robots meta blocked (single & multi-meta array as in Next.js 404.html)
  for (const metas of [
    ["noindex"],
    ["noindex, follow"],
    ["NOINDEX, NOFOLLOW"],
    ["index, follow", "noindex"],
    ["noindex", "index, follow"],
  ]) {
    const d = gate.evaluateAdSenseGate({ ...prodBase, robotsMetaContents: metas });
    eq(`noindex (${metas.join("|")}) allow`, d.allow, false);
    eq(`noindex (${metas.join("|")}) reason`, d.reason, "noindex-robots");
  }
  eq("empty robots meta allowed", gate.shouldLoadAdSense({ ...prodBase, robotsMetaContents: [] }), true);

  // Branch 7: /404 & error routes blocked
  for (const p of ["/404", "/404/", "/404.html", "/_not-found", "/_not-found.html", "/500"]) {
    const d = gate.evaluateAdSenseGate({ ...prodBase, pathname: p });
    eq(`error path (${p}) allow`, d.allow, false);
    eq(`error path (${p}) reason`, d.reason, "excluded-path");
  }

  // Branch 8: /privacy & /terms blocked (and non-excluded paths like /about or /calculator/work-efficiency allowed)
  for (const p of ["/privacy", "/privacy/", "/privacy.html", "/PRIVACY", "/terms", "/terms/", "/terms.html", "/terms/eu"]) {
    const d = gate.evaluateAdSenseGate({ ...prodBase, pathname: p });
    eq(`legal path (${p}) allow`, d.allow, false);
    eq(`legal path (${p}) reason`, d.reason, "excluded-path");
  }
  eq("/about allowed", gate.shouldLoadAdSense({ ...prodBase, pathname: "/about" }), true);
  eq("/calculator/privacy-check not falsely blocked", gate.shouldLoadAdSense({ ...prodBase, pathname: "/calculator/privacy-check" }), true);

  // Branch 9: navigator.webdriver === true blocked
  const dWebdriver = gate.evaluateAdSenseGate({ ...prodBase, webdriver: true });
  eq("webdriver blocked", dWebdriver.allow, false);
  eq("webdriver reason", dWebdriver.reason, "webdriver");

  // Branch 10: document.visibilityState === "prerender" blocked ("hidden" & "visible" allowed)
  const dPrerender = gate.evaluateAdSenseGate({ ...prodBase, visibilityState: "prerender" });
  eq("prerender blocked", dPrerender.allow, false);
  eq("prerender reason", dPrerender.reason, "prerender");
  eq("hidden visibility allowed", gate.shouldLoadAdSense({ ...prodBase, visibilityState: "hidden" }), true);

  // Branch 11: non-production NODE_ENV blocked
  for (const env of ["development", "test", "", undefined]) {
    const d = gate.evaluateAdSenseGate({ ...prodBase, nodeEnv: env });
    eq(`non-prod NODE_ENV (${String(env)}) allow`, d.allow, false);
    eq(`non-prod NODE_ENV (${String(env)}) reason`, d.reason, "non-production");
  }

  // Branch 12: duplicate injection guard (idempotency)
  const dDup = gate.evaluateAdSenseGate({ ...prodBase, hasExistingScript: true });
  eq("duplicate script blocked", dDup.allow, false);
  eq("duplicate script reason", dDup.reason, "already-loaded");

  /* ==================== 2. A09 Arch-Guard Fixture Negative Tests ==================== */

  const a09Cases = [
    {
      name: "A09a fails if layout.tsx reintroduces static adsbygoogle.js",
      setup: (tmp) =>
        writeRel(
          tmp,
          "src/app/layout.tsx",
          'import AdSenseLoader from "@/components/AdSenseLoader";\nexport default function R(){return <html><head><script src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5918682936014293"/></head><body><AdSenseLoader /></body></html>;}',
        ),
    },
    {
      name: "A09b fails if layout.tsx drops <AdSenseLoader />",
      setup: (tmp) => writeRel(tmp, "src/app/layout.tsx", "export default function R(){return <html><body/></html>;}"),
    },
    {
      name: "A09c fails if public/ads.txt loses pub-5918682936014293",
      setup: (tmp) => writeRel(tmp, "public/ads.txt", "google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n"),
    },
    {
      name: "A09d fails if AdSenseLoader/gate misses required gate token (prerender)",
      setup: (tmp) =>
        writeRel(
          tmp,
          "src/lib/adsenseGate.ts",
          'export const X = ["production","productivitycalculator.work","www.productivitycalculator.work","noindex","/privacy","/terms","/404","webdriver","data-adsense-loader","ca-pub-5918682936014293","adsbygoogle.js"];',
        ),
    },
    {
      name: "A09e fails if built out/*.html contains static adsbygoogle.js",
      setup: (tmp) =>
        writeRel(
          tmp,
          "out/index.html",
          '<!doctype html><html><head><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5918682936014293"></script></head></html>',
        ),
    },
    {
      name: "A09f fails if out/404.html lacks noindex meta",
      setup: (tmp) => writeRel(tmp, "out/404.html", '<!doctype html><html><head><meta name="robots" content="index, follow"/></head></html>'),
    },
  ];

  for (const tc of a09Cases) {
    withFixture(tc.setup, (tmp) => {
      const { status, report } = runCli(tmp, true);
      eq(`${tc.name} exits 1`, status, 1);
      ok(`${tc.name} reports A09`, report.findings.some((f) => f.rule === "A09"));
    });
  }

  /* ==================== 3. Real Repo & Built HTML Assertions ==================== */

  const outDir = path.join(targetRoot, "out");
  if (!fs.existsSync(outDir)) return n;

  const htmlFiles = walkHtmlFiles(outDir);
  ok("out/ has >= 360 built HTML files", htmlFiles.length >= 360);
  const leaked = [];
  const legacyPvuvLeaked = [];
  for (const abs of htmlFiles) {
    const html = fs.readFileSync(abs, "utf8");
    if (/adsbygoogle\.js|pagead2\.googlesyndication\.com/i.test(html)) {
      leaked.push(path.relative(targetRoot, abs).replace(/\\/g, "/"));
    }
    if (/st-analytics\.win|FTQtoiYB/i.test(html)) {
      legacyPvuvLeaked.push(path.relative(targetRoot, abs).replace(/\\/g, "/"));
    }
  }
  eq(`0 built HTML files contain static adsbygoogle.js (leaked: ${leaked.join(",")})`, leaked.length, 0);
  eq(`0 built HTML files contain legacy st-analytics.win/FTQtoiYB (leaked: ${legacyPvuvLeaked.join(",")})`, legacyPvuvLeaked.length, 0);

  const indexHtml = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
  ok("out/index.html mounts hosted pvuv.ai/f.js", indexHtml.includes('src="https://www.pvuv.ai/f.js"'));
  ok("out/index.html sets data-site=bi4TZ67e", indexHtml.includes('data-site="bi4TZ67e"'));
  ok("out/index.html sets data-api=https://in.pvuv.ai", indexHtml.includes('data-api="https://in.pvuv.ai"'));
  const privacyHtml = fs.readFileSync(path.join(outDir, "privacy.html"), "utf8");
  ok("out/privacy.html discloses pvuv.ai", privacyHtml.includes("pvuv.ai"));

  const html404 = fs.readFileSync(path.join(outDir, "404.html"), "utf8");
  ok(
    "out/404.html declares noindex robots meta",
    (html404.match(/<meta\b[^>]*>/gi) || []).some(
      (tag) => /\bname\s*=\s*["']robots["']/i.test(tag) && /\bcontent\s*=\s*["'][^"']*\bnoindex\b[^"']*["']/i.test(tag),
    ),
  );

  const adsTxt = fs.readFileSync(path.join(targetRoot, "public", "ads.txt"), "utf8").split(/\r?\n/)[0].trim();
  eq("public/ads.txt:1 untouched", adsTxt, "google.com, pub-5918682936014293, DIRECT, f08c47fec0942fa0");

  return n;
}
