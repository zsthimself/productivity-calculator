/**
 * [INPUT]: 依赖 Node 内置 fs/path/process；读取目标仓库 src/、scripts/ 与可选 out/ 静态构建产物；
 *          支持 CLI 参数 --root <dir>、--check-html、--json
 * [OUTPUT]: 导出 ALLOW_SPONSORED_AFFILIATE 常量与 runArchGuard()；CLI 退出码 0 = 0 违规，1 = 存在违规或缺失产物；
 *          --json 输出 { root, errors, findings: [{ rule, file, message }] }
 * [POS]: scripts/ 的确定性静态架构与构建门禁（A01-A09；A02/A08 全仓 0 豁免、A01 存量 42 文件/315 标签只减不增、A07 校验 10 条迁移路由 SSR inputMode、A09 守护 AdSense 三门禁与 0 静态标签及 ads.txt），将历史故障固化为 <1s 机械护栏，接替散文约束
 * [PROTOCOL]: 新增或清理存量棘轮条目、修改规则阈值 A01-A09 时同步更新本文件头部与 scripts/test-arch-guard.mjs
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

/* ==================== Policy Constants & Frozen Ratchets ==================== */

export const ALLOW_SPONSORED_AFFILIATE = false;
const MAX_FILE_LINES = 800;
const MAX_CHUNK_BYTES = 230400; // 225 KB

const FROZEN_VERIFY_SCRIPTS = new Set([
  "verify-bl075-094.mjs", "verify-bl093-bl054.mjs", "verify-bl113-calculators.mjs",
  "verify-bl113-phase2.mjs", "verify-bl131-bl135.mjs", "verify-bl135-phase2.mjs",
  "verify-numeric-input.mjs", "verify-waveD-bl059-077.mjs", "verify-waveF-suites59-62.mjs",
]);

const compMap = (entries) => Object.fromEntries(entries.map(([name, limit]) => [`src/components/${name}`, limit]));

// A01 存量冻结基线：DEC-060 迁移 13 套 + BL-141 迁移 8 套，其余 42 文件严禁新增（只减不增）
const LEGACY_A01_INPUT_NUMBER = compMap([
  ["AgricultureProductivityCalculator.tsx", 10],
  ["BillingUnitsCalculator.tsx", 5], ["Calculator.tsx", 5],
  ["CallCenterProductivityCalculator.tsx", 12], ["CommercialCleaningPricingCalculator.tsx", 2],
  ["ConstructionProductivityCalculator.tsx", 12],
  ["CustomerSupportProductivityCalculator.tsx", 3], ["DataEntryProductivityCalculator.tsx", 3],
  ["DimensionalWeightCalculator.tsx", 3], ["EducationProductivityCalculator.tsx", 6],
  ["EmployeeProductivityCalculator.tsx", 10],
  ["EmployeeUtilizationCalculator.tsx", 7],
  ["HandymanPricingCalculator.tsx", 10], ["HealthcareProductivityCalculator.tsx", 6],
  ["HouseCleaningPriceCalculator.tsx", 1],
  ["LaborProductivityCalculator.tsx", 17], ["LawnMowingCostCalculator.tsx", 7],
  ["LotteryTaxCalculator.tsx", 1], ["MachineProductivityCalculator.tsx", 15],
  ["ManufacturingCalculator.tsx", 14], ["MarketingProductivityCalculator.tsx", 8],
  ["NetPrimaryProductivityCalculator.tsx", 6],
  ["NoTaxOnOvertimeCalculator.tsx", 1], ["NoTaxOnTipsCalculator.tsx", 1],
  ["PaidSickLeaveCalculator.tsx", 2],
  ["PhysicalTherapyCalculator.tsx", 5], ["PressureWashingPricingCalculator.tsx", 1],
  ["ProductivityIndexCalculator.tsx", 10], ["ProductivityLunchBreakCalculator.tsx", 9],
  ["ProductivityPercentageCalculator.tsx", 9], ["RealEstateProductivityCalculator.tsx", 6],
  ["RehabProductivityCalculator.tsx", 6], ["RestaurantProductivityCalculator.tsx", 12],
  ["RetailProductivityCalculator.tsx", 6], ["SnfProductivityCalculator.tsx", 12],
  ["SoftwareDevelopmentProductivityCalculator.tsx", 7],
  ["TechnicianProductivityCalculator.tsx", 9], ["TimeEfficiencyCalculator.tsx", 13],
  ["TotalFactorProductivityCalculator.tsx", 17], ["VideoProductionCalculator.tsx", 11],
  ["WeldingProductivityCalculator.tsx", 5], ["WorkEfficiencyCalculator.tsx", 10],
]);

// A02 存量冻结基线：已清零（BL-141 将最后 8 个遗留文件全部迁移至 <NumericInput />，全仓严格 0 豁免）
const LEGACY_A02_ONCHANGE_CLAMP = {};

// A03 存量冻结基线：3 个历史组件已超 800 行（严禁再涨 1 行）
const LEGACY_A03_LINE_CEILINGS = compMap([
  ["CallCenterProductivityCalculator.tsx", 802],
  ["RetailProductivityCalculator.tsx", 821],
  ["VideoProductionCalculator.tsx", 833],
]);

const A07_TARGET_HTML = [
  "out/calculator/graphic-design.html",
  "out/calculator/time-card-with-lunch.html",
  "out/calculator/take-home-pay.html",
  "out/calculator/billable-hours.html",
  "out/calculator/contractor-vs-employee-cost.html",
  "out/calculator/employee-burden-rate.html",
  "out/calculator/exempt-vs-non-exempt.html",
  "out/calculator/hours-tracker.html",
  "out/calculator/military-pay-2027.html",
  "out/calculator/percent-to-goal.html",
];
const SPONSORED_JSX_RE = /\brel\s*=\s*(?:"[^"]*\bsponsored\b[^"]*"|'[^']*\bsponsored\b[^']*'|\{\s*(?:"[^"]*\bsponsored\b[^"]*"|'[^']*\bsponsored\b[^']*')\s*\})/i;
const SPONSORED_HTML_RE = /\brel\s*=\s*(?:"[^"]*\bsponsored\b[^"]*"|'[^']*\bsponsored\b[^']*')/i;
const STATIC_ADSENSE_RE = /adsbygoogle\.js|pagead2\.googlesyndication\.com/i;
const ADSENSE_PUB_ID = "pub-5918682936014293";
const ADSENSE_GATE_REQUIRED_TOKENS = [
  ["NODE_ENV", /\bNODE_ENV\b/],
  ['"production"', /["']production["']/],
  ["productivitycalculator.work", /["']productivitycalculator\.work["']/],
  ["www.productivitycalculator.work", /["']www\.productivitycalculator\.work["']/],
  ["noindex", /\bnoindex\b/i],
  ["/privacy", /["']\/privacy["']/],
  ["/terms", /["']\/terms["']/],
  ["/404", /["']\/404["']/],
  ["webdriver", /\bwebdriver\b/],
  ["prerender", /["']prerender["']/],
  ["data-adsense-loader", /["']data-adsense-loader["']/],
  ["ca-pub-5918682936014293", /ca-pub-5918682936014293/],
  ["adsbygoogle.js", /adsbygoogle\.js/],
];

/* ==================== Filesystem & Lexer Helpers ==================== */

const toPosixRel = (root, absPath) => path.relative(root, absPath).replace(/\\/g, "/");

function walkFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out.sort();
}

function countLines(content) {
  if (content.length === 0) return 0;
  return (content.endsWith("\n") ? content.slice(0, -1) : content).split(/\r?\n/).length;
}

function scanQuoted(code, idx, quote) {
  for (let i = idx + 1; i < code.length; i++) {
    if (code[i] === "\\") { i++; continue; }
    if (code[i] === quote) return i + 1;
    // 单/双引号不跨行，防止 JSX 文本撇号（如 Don't）吞噬后续代码
    if (quote !== "`" && code[i] === "\n") return i;
  }
  return code.length;
}

function stripComments(code, { maskStrings = false } = {}) {
  function scan(startIdx, stopOnBrace) {
    let out = "";
    let i = startIdx;
    let braceDepth = stopOnBrace ? 1 : 0;
    while (i < code.length) {
      const ch = code[i];
      if (stopOnBrace) {
        if (ch === "{") { braceDepth++; out += ch; i++; continue; }
        if (ch === "}") {
          braceDepth--;
          out += ch;
          i++;
          if (braceDepth === 0) return { text: out, end: i };
          continue;
        }
      }
      if (ch === '"' || ch === "'") {
        const end = scanQuoted(code, i, ch);
        const isClosed = end > i + 1 && code[end - 1] === ch;
        out += maskStrings && isClosed ? `${ch}${ch}` : code.slice(i, end);
        i = end;
      } else if (ch === "`") {
        if (!maskStrings) {
          const end = scanQuoted(code, i, ch);
          out += code.slice(i, end);
          i = end;
        } else {
          out += "`";
          i++;
          while (i < code.length) {
            if (code[i] === "\\") { i += 2; continue; }
            if (code[i] === "`") { out += "`"; i++; break; }
            if (code[i] === "$" && code[i + 1] === "{") {
              out += "${";
              const nested = scan(i + 2, true);
              out += nested.text;
              i = nested.end;
              continue;
            }
            if (code[i] === "\n") out += "\n";
            i++;
          }
        }
      } else if (ch === "/" && code[i + 1] === "/" && code[i - 1] !== ":") {
        i += 2;
        while (i < code.length && code[i] !== "\n") i++;
      } else if (ch === "/" && code[i + 1] === "*") {
        out += " ";
        i += 2;
        while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) {
          if (code[i] === "\n") out += "\n";
          i++;
        }
        i += 2;
      } else {
        out += ch;
        i++;
      }
    }
    return { text: out, end: i };
  }
  return scan(0, false).text;
}

function extractBalanced(code, startIdx, openCh, closeCh) {
  let depth = 0;
  for (let i = startIdx; i < code.length;) {
    const ch = code[i];
    if (ch === '"' || ch === "'" || ch === "`") { i = scanQuoted(code, i, ch); continue; }
    if (ch === openCh) depth++;
    else if (ch === closeCh && --depth === 0) return { text: code.slice(startIdx, i + 1), end: i + 1 };
    i++;
  }
  return { text: code.slice(startIdx), end: code.length };
}

function firstTopLevelArg(parensText) {
  const inner = parensText.startsWith("(") && parensText.endsWith(")")
    ? parensText.slice(1, -1)
    : parensText.slice(1);
  let pDepth = 0, bDepth = 0, cDepth = 0;
  for (let i = 0; i < inner.length;) {
    const ch = inner[i];
    if (ch === '"' || ch === "'" || ch === "`") { i = scanQuoted(inner, i, ch); continue; }
    if (ch === "(") pDepth++;
    else if (ch === ")" && pDepth > 0) pDepth--;
    else if (ch === "[") bDepth++;
    else if (ch === "]" && bDepth > 0) bDepth--;
    else if (ch === "{") cDepth++;
    else if (ch === "}" && cDepth > 0) cDepth--;
    else if (ch === "," && pDepth === 0 && bDepth === 0 && cDepth === 0) return inner.slice(0, i);
    i++;
  }
  return inner;
}

function countInputNumberTags(stripped) {
  let count = 0;
  const tagStartRe = /<(?:input|Input)(?=[\s/>])/g;
  let match;
  while ((match = tagStartRe.exec(stripped)) !== null) {
    let i = match.index + match[0].length;
    let braceDepth = 0;
    while (i < stripped.length) {
      const ch = stripped[i];
      if (ch === '"' || ch === "'" || ch === "`") { i = scanQuoted(stripped, i, ch); continue; }
      if (ch === "{") braceDepth++;
      else if (ch === "}" && braceDepth > 0) braceDepth--;
      else if (ch === ">" && braceDepth === 0) { i++; break; }
      i++;
    }
    const tag = stripped.slice(match.index, i);
    if (/\btype\s*=\s*(?:"number"|'number'|\{\s*(?:"number"|'number')\s*\})/.test(tag)) count++;
    tagStartRe.lastIndex = i;
  }
  return count;
}

function countOnChangeClamps(stripped) {
  let count = 0;
  const re = /\bonChange\s*=\s*\{/g;
  let match;
  while ((match = re.exec(stripped)) !== null) {
    const { text, end } = extractBalanced(stripped, match.index + match[0].length - 1, "{", "}");
    if (/\bMath\.(?:max|min)\s*\(/.test(text)) count++;
    re.lastIndex = end;
  }
  return count;
}

const UNARY_PREFIX_CHARS = "=([{,;?:!~&|^<>*/%+-}";
const UNARY_PREFIX_KEYWORDS = new Set([
  "return", "throw", "yield", "await", "case", "default", "else",
  "typeof", "void", "delete", "in", "of", "instanceof",
]);
const GET_CALL_RE = /\??\.\s*get\s*\(/;
const UNARY_GET_TAIL_RE = /^\s*(?:\(\s*)*[A-Za-z_$][\w$]*(?:\s*\??\.\s*[A-Za-z_$][\w$]*|\s*\[[^\]\n;]*\])*\s*\??\.\s*get\s*\(/;

function isUnaryPosition(code, plusIdx) {
  let j = plusIdx - 1;
  while (j >= 0 && /\s/.test(code[j])) j--;
  if (j < 0) return true;
  if (UNARY_PREFIX_CHARS.includes(code[j])) return true;
  if (/[A-Za-z0-9_$]/.test(code[j])) {
    let start = j;
    while (start > 0 && /[A-Za-z0-9_$]/.test(code[start - 1])) start--;
    return UNARY_PREFIX_KEYWORDS.has(code.slice(start, j + 1));
  }
  return false;
}

function countBareQueryCoercions(masked) {
  let count = 0;
  const fnRe = /\b(?:Number|parseFloat|parseInt)\s*\(/g;
  let match;
  while ((match = fnRe.exec(masked)) !== null) {
    const openIdx = match.index + match[0].length - 1;
    const { text } = extractBalanced(masked, openIdx, "(", ")");
    if (GET_CALL_RE.test(firstTopLevelArg(text))) count++;
  }
  for (let i = 0; i < masked.length; i++) {
    if (masked[i] !== "+" || masked[i - 1] === "+" || masked[i + 1] === "+") continue;
    if (isUnaryPosition(masked, i) && UNARY_GET_TAIL_RE.test(masked.slice(i + 1))) count++;
  }
  return count;
}

/* ==================== Rule Evaluators (A01 - A08) ==================== */

function pushRatchetFinding(findings, rule, file, actual, legacyMap, defaultLimit, formatMsg) {
  const isLegacy = Object.hasOwn(legacyMap, file);
  const limit = isLegacy ? legacyMap[file] : defaultLimit;
  if (actual > limit) findings.push({ rule, file, message: formatMsg(actual, limit, isLegacy) });
}

function checkComponents(root, findings) {
  for (const abs of walkFiles(path.join(root, "src", "components"), [".ts", ".tsx"])) {
    const file = toPosixRel(root, abs);
    const stripped = stripComments(fs.readFileSync(abs, "utf8"));
    pushRatchetFinding(findings, "A01", file, countInputNumberTags(stripped), LEGACY_A01_INPUT_NUMBER, 0,
      (actual, limit, isLegacy) =>
        `${isLegacy ? `Legacy <input type="number"> count ${actual} exceeds frozen ${limit}` : `Found ${actual} raw <input type="number"> tag(s)`}; use <NumericInput /> from @/components/NumericInput.`);
    pushRatchetFinding(findings, "A02", file, countOnChangeClamps(stripped), LEGACY_A02_ONCHANGE_CLAMP, 0,
      (actual, limit, isLegacy) =>
        `${isLegacy ? `Legacy onChange Math.max/Math.min count ${actual} exceeds frozen ${limit}` : `Found ${actual} onChange handler(s) calling Math.max/Math.min`}; use <NumericInput /> from @/components/NumericInput.`);
  }
}

function checkSourceAndScripts(root, findings) {
  const srcFiles = walkFiles(path.join(root, "src"), [".ts", ".tsx"]);
  const scriptsDir = path.join(root, "scripts");
  const scriptFiles = fs.existsSync(scriptsDir)
    ? fs.readdirSync(scriptsDir, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith(".mjs"))
        .map((d) => path.join(scriptsDir, d.name)).sort()
    : [];

  for (const abs of [...srcFiles, ...scriptFiles]) {
    const file = toPosixRel(root, abs);
    const raw = fs.readFileSync(abs, "utf8");
    pushRatchetFinding(findings, "A03", file, countLines(raw), LEGACY_A03_LINE_CEILINGS, MAX_FILE_LINES,
      (actual, limit, isLegacy) =>
        isLegacy
          ? `Legacy file grew to ${actual} lines (frozen ceiling ${limit}); split below ${MAX_FILE_LINES} lines.`
          : `File has ${actual} lines (budget <= ${MAX_FILE_LINES}); split per GEB 2.1.`);
    if (!file.startsWith("src/")) continue;
    if (/eslint-disable/.test(raw)) {
      findings.push({ rule: "A04", file, message: "eslint-disable escape hatch is forbidden in src/ (fix root cause instead)." });
    }
    if (!ALLOW_SPONSORED_AFFILIATE && SPONSORED_JSX_RE.test(stripComments(raw))) {
      findings.push({ rule: "A06", file, message: 'rel="sponsored" is blocked while ALLOW_SPONSORED_AFFILIATE = false.' });
    }
    const bareQueryCoercions = countBareQueryCoercions(stripComments(raw, { maskStrings: true }));
    if (bareQueryCoercions > 0) {
      findings.push({
        rule: "A08",
        file,
        message: `Found ${bareQueryCoercions} bare numeric coercion(s) on .get(...); use parseQueryNumber(params, key) from @/lib/numericInput.`,
      });
    }
  }
}

function checkVerifyScripts(root, findings) {
  const scriptsDir = path.join(root, "scripts");
  if (!fs.existsSync(scriptsDir)) return;
  for (const entry of fs.readdirSync(scriptsDir, { withFileTypes: true })) {
    if (!entry.isFile() || !/^verify-.*\.mjs$/.test(entry.name)) continue;
    if (!FROZEN_VERIFY_SCRIPTS.has(entry.name)) {
      findings.push({
        rule: "A05",
        file: `scripts/${entry.name}`,
        message: "New scripts/verify-*.mjs files are frozen; add permanent invariants to scripts/arch-guard.mjs or unified tests instead.",
      });
    }
  }
}

const hasNoindexRobotsMeta = (html) =>
  (html.match(/<meta\b[^>]*>/gi) || []).some(
    (tag) => /\bname\s*=\s*["']robots["']/i.test(tag) && /\bcontent\s*=\s*["'][^"']*\bnoindex\b[^"']*["']/i.test(tag),
  );

function checkAdSenseSource(root, findings) {
  const layoutAbs = path.join(root, "src", "app", "layout.tsx");
  if (!fs.existsSync(layoutAbs)) {
    findings.push({ rule: "A09", file: "src/app/layout.tsx", message: "Missing src/app/layout.tsx for AdSense gate verification." });
  } else {
    const layoutStripped = stripComments(fs.readFileSync(layoutAbs, "utf8"));
    if (STATIC_ADSENSE_RE.test(layoutStripped)) {
      findings.push({ rule: "A09", file: "src/app/layout.tsx", message: "Static adsbygoogle.js / googlesyndication script is forbidden in layout.tsx; use <AdSenseLoader />." });
    }
    if (!/<AdSenseLoader\b/.test(layoutStripped)) {
      findings.push({ rule: "A09", file: "src/app/layout.tsx", message: "src/app/layout.tsx must mount <AdSenseLoader />." });
    }
  }

  const adsTxtAbs = path.join(root, "public", "ads.txt");
  if (!fs.existsSync(adsTxtAbs)) {
    findings.push({ rule: "A09", file: "public/ads.txt", message: "Missing public/ads.txt." });
  } else {
    const firstLine = (fs.readFileSync(adsTxtAbs, "utf8").split(/\r?\n/)[0] || "").trim();
    if (!firstLine.includes(ADSENSE_PUB_ID) || !firstLine.includes("google.com") || !firstLine.includes("DIRECT")) {
      findings.push({ rule: "A09", file: "public/ads.txt", message: `public/ads.txt:1 must preserve google.com, ${ADSENSE_PUB_ID}, DIRECT.` });
    }
  }

  const loaderAbs = path.join(root, "src", "components", "AdSenseLoader.tsx");
  const gateAbs = path.join(root, "src", "lib", "adsenseGate.ts");
  if (!fs.existsSync(loaderAbs)) {
    findings.push({ rule: "A09", file: "src/components/AdSenseLoader.tsx", message: "Missing src/components/AdSenseLoader.tsx." });
  }
  if (!fs.existsSync(gateAbs)) {
    findings.push({ rule: "A09", file: "src/lib/adsenseGate.ts", message: "Missing src/lib/adsenseGate.ts." });
  }
  if (fs.existsSync(loaderAbs) && fs.existsSync(gateAbs)) {
    const combined = `${stripComments(fs.readFileSync(gateAbs, "utf8"))}\n${stripComments(fs.readFileSync(loaderAbs, "utf8"))}`;
    const missing = ADSENSE_GATE_REQUIRED_TOKENS.filter(([, re]) => !re.test(combined)).map(([label]) => label);
    if (missing.length > 0) {
      findings.push({
        rule: "A09",
        file: "src/components/AdSenseLoader.tsx",
        message: `AdSense 3-gate implementation is missing required token(s): ${missing.join(", ")}.`,
      });
    }
  }
}

function checkOutArtifacts(root, findings) {
  const outDir = path.join(root, "out");
  if (!fs.existsSync(outDir) || !fs.statSync(outDir).isDirectory()) {
    findings.push({ rule: "A07", file: "out", message: "Missing out/ static export directory (--check-html requires built out/)." });
    return;
  }
  const esHtml = path.join(outDir, "es.html");
  if (!fs.existsSync(esHtml) || !hasNoindexRobotsMeta(fs.readFileSync(esHtml, "utf8"))) {
    findings.push({ rule: "A07", file: "out/es.html", message: 'out/es.html must exist and declare <meta name="robots" content="noindex...">.' });
  }
  const notFoundHtml = path.join(outDir, "404.html");
  if (!fs.existsSync(notFoundHtml) || !hasNoindexRobotsMeta(fs.readFileSync(notFoundHtml, "utf8"))) {
    findings.push({ rule: "A09", file: "out/404.html", message: 'out/404.html must exist and declare <meta name="robots" content="noindex...">.' });
  }
  const outAdsTxt = path.join(outDir, "ads.txt");
  if (!fs.existsSync(outAdsTxt) || !(fs.readFileSync(outAdsTxt, "utf8").split(/\r?\n/)[0] || "").includes(ADSENSE_PUB_ID)) {
    findings.push({ rule: "A09", file: "out/ads.txt", message: `out/ads.txt:1 must exist and preserve ${ADSENSE_PUB_ID}.` });
  }
  const chunksDir = path.join(outDir, "_next", "static", "chunks");
  if (!fs.existsSync(chunksDir)) {
    findings.push({ rule: "A07", file: "out/_next/static/chunks", message: "Missing out/_next/static/chunks directory." });
  } else {
    for (const name of fs.readdirSync(chunksDir).sort()) {
      if (!name.endsWith(".js")) continue;
      const bytes = fs.statSync(path.join(chunksDir, name)).size;
      if (bytes > MAX_CHUNK_BYTES) {
        findings.push({ rule: "A07", file: `out/_next/static/chunks/${name}`, message: `Chunk size ${bytes} bytes exceeds ${MAX_CHUNK_BYTES} bytes.` });
      }
    }
  }
  for (const rel of A07_TARGET_HTML) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) { findings.push({ rule: "A07", file: rel, message: `Missing built HTML artifact ${rel}.` }); continue; }
    const html = fs.readFileSync(abs, "utf8");
    if (!/\binputmode\s*=\s*["'](?:decimal|numeric)["']/i.test(html)) findings.push({ rule: "A07", file: rel, message: `${rel} is missing inputMode="decimal" or inputMode="numeric".` });
    if (/\btype\s*=\s*["']number["']/i.test(html)) findings.push({ rule: "A07", file: rel, message: `${rel} contains forbidden type="number".` });
  }
  for (const abs of walkFiles(outDir, [".html"])) {
    const html = fs.readFileSync(abs, "utf8");
    if (!ALLOW_SPONSORED_AFFILIATE && SPONSORED_HTML_RE.test(html)) {
      findings.push({ rule: "A06", file: toPosixRel(root, abs), message: 'Built HTML contains rel="sponsored" while ALLOW_SPONSORED_AFFILIATE = false.' });
    }
    if (STATIC_ADSENSE_RE.test(html)) {
      findings.push({ rule: "A09", file: toPosixRel(root, abs), message: "Built static HTML must not contain unconditional adsbygoogle.js / googlesyndication script tags." });
    }
  }
}

/* ==================== Runner & CLI ==================== */

export function runArchGuard({ root = process.cwd(), checkHtml = false } = {}) {
  const resolvedRoot = path.resolve(root);
  const findings = [];
  checkComponents(resolvedRoot, findings);
  checkSourceAndScripts(resolvedRoot, findings);
  checkVerifyScripts(resolvedRoot, findings);
  checkAdSenseSource(resolvedRoot, findings);
  if (checkHtml) checkOutArtifacts(resolvedRoot, findings);
  return { root: resolvedRoot, errors: findings.length, findings };
}

function parseCli(argv) {
  let root = process.cwd();
  let checkHtml = false;
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--check-html") checkHtml = true;
    else if (argv[i] === "--json") json = true;
    else if (argv[i] === "--root") {
      if (!argv[i + 1]) throw new Error("--root requires a directory argument");
      root = argv[++i];
    } else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  return { root, checkHtml, json };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const { root, checkHtml, json } = parseCli(process.argv.slice(2));
    const report = runArchGuard({ root, checkHtml });
    if (json) console.log(JSON.stringify(report, null, 2));
    else if (report.errors === 0) console.log(`[arch-guard] PASS: 0 findings (${report.root})`);
    else {
      for (const f of report.findings) console.error(`[${f.rule}] ${f.file}: ${f.message}`);
      console.error(`[arch-guard] FAIL: ${report.errors} finding(s)`);
    }
    process.exit(report.errors === 0 ? 0 : 1);
  } catch (err) {
    console.error(`[arch-guard] ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
