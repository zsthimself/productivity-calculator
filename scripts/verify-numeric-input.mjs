/**
 * [INPUT]: src/lib/numericInput.ts、src/components/NumericInput.tsx、13 个迁移后的计算器组件源码、
 *          src/components/RehabProductivityCalculator.tsx、以及 out/ 静态导出构建产物；
 *          支持 --root / --src / --html / --no-html / --mutation
 * [OUTPUT]: 退出码 0 = 全量单测 + 静态护栏 + 构建产物校验通过；--mutation 在 os.tmpdir() 临时副本注入 8 个假 Bug，
 *          输出 KILLED/SURVIVED 表，校验原件 SHA-256 零变化与临时目录零残留，并在真实 root 重跑全量断言
 * [POS]: scripts/ 的 SOP-13 Tier 1 离线验收与变异体检脚本，不进入线上 bundle，专责守卫 NumericInput 状态机与全站受控数字框改造
 * [PROTOCOL]: 变更时更新此头部，并确保与目标组件清单及断言范围同步
 */

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const valueOf = (name, fallback) => {
  const index = args.indexOf(name);
  return index > -1 && args[index + 1] ? args[index + 1] : fallback;
};

const root = path.resolve(valueOf("--root", process.cwd()));
const srcDir = path.resolve(valueOf("--src", path.join(root, "src", "lib")));
const htmlDir = path.resolve(valueOf("--html", path.join(root, "out")));
const noHtml = flag("--no-html");
const mutationMode = flag("--mutation");

const BASE_URL = "https://productivitycalculator.work";
const MAX_CHUNK_BYTES = 230400; // 225 KB

const TARGET_COMPONENTS = [
  { file: "GraphicDesignProductivityCalculator.tsx", slug: "graphic-design", ssrHasNumericInput: true },
  { file: "CleaningServicesProductivityCalculator.tsx", slug: "cleaning-services", ssrHasNumericInput: true },
  { file: "CostOfAnEmployeeCalculator.tsx", slug: "cost-of-an-employee", ssrHasNumericInput: true },
  { file: "EightMinuteRuleCalculator.tsx", slug: "8-minute-rule", ssrHasNumericInput: true },
  { file: "GeneralProductivityCalculator.tsx", slug: "general", ssrHasNumericInput: true },
  { file: "HolidayPayCalculator.tsx", slug: "holiday-pay", ssrHasNumericInput: true },
  { file: "LogisticsProductivityCalculator.tsx", slug: "logistics", ssrHasNumericInput: true },
  { file: "OvertimePayCalculator.tsx", slug: "overtime-pay", ssrHasNumericInput: true },
  { file: "PtoAccrualCalculator.tsx", slug: "pto-accrual", ssrHasNumericInput: true },
  { file: "SalesProductivityCalculator.tsx", slug: "sales", ssrHasNumericInput: false },
  { file: "ShiftDifferentialCalculator.tsx", slug: "shift-differential", ssrHasNumericInput: true },
  { file: "TimeCardWithLunchCalculator.tsx", slug: "time-card-with-lunch", ssrHasNumericInput: true },
  { file: "WritingProductivityCalculator.tsx", slug: "writing", ssrHasNumericInput: true },
];

const WATCH_FILES = [
  "src/lib/numericInput.ts",
  "src/components/NumericInput.tsx",
  "src/components/RehabProductivityCalculator.tsx",
  ...TARGET_COMPONENTS.map((item) => `src/components/${item.file}`),
];

/* ==================== Mutation audit (SOP-13 §2, temp-copy only) ==================== */

const MUTATIONS = [
  {
    id: "M1",
    label: "numericInput: 破坏空字符串/小数点中间态放行（isIntermediateNumericDraft 分支短路）",
    edits: [
      {
        file: "src/lib/numericInput.ts",
        from: "  if (isIntermediateNumericDraft(trimmed)) {",
        to: "  if (false && isIntermediateNumericDraft(trimmed)) {",
      },
    ],
  },
  {
    id: "M2",
    label: "numericInput: 输入中途用 min/max 夹紧并覆盖 draft（复现打 5 弹回 10 缺陷）",
    edits: [
      {
        file: "src/lib/numericInput.ts",
        from: "  return {\n    accept: true,\n    draft: trimmed,\n    emittedValue: normalizeZero(parsed),\n    isIntermediate: false,\n  };",
        to: "  return {\n    accept: true,\n    draft: String(clampNumericValue(parsed, constraints.min, constraints.max)),\n    emittedValue: normalizeZero(parsed),\n    isIntermediate: false,\n  };",
      },
    ],
  },
  {
    id: "M3",
    label: "numericInput: commitNumericDraft 失焦时跳过 min/max 夹紧",
    edits: [
      {
        file: "src/lib/numericInput.ts",
        from: "  const committed = clampNumericValue(safeBase, constraints.min, constraints.max);",
        to: "  const committed = safeBase;",
      },
    ],
  },
  {
    id: "M4",
    label: "numericInput: 移除 Infinity 有限性守卫允许溢出泄漏",
    edits: [
      {
        file: "src/lib/numericInput.ts",
        from: "  if (!Number.isFinite(parsed)) {",
        to: "  if (false && !Number.isFinite(parsed)) {",
      },
    ],
  },
  {
    id: "M5",
    label: "numericInput: min=0 边界翻转 (< 改为 <=) 导致误放行负号",
    edits: [
      {
        file: "src/lib/numericInput.ts",
        from: "    constraints.min === undefined || !Number.isFinite(constraints.min) || constraints.min < 0;",
        to: "    constraints.min === undefined || !Number.isFinite(constraints.min) || constraints.min <= 0;",
      },
    ],
  },
  {
    id: "M6",
    label: "NumericInput: 聚焦态丢弃 draft 直接显示外部 value",
    edits: [
      {
        file: "src/components/NumericInput.tsx",
        from: "  const displayValue = isFocused ? draft : formatNumericValue(value);",
        to: "  const displayValue = formatNumericValue(value);",
      },
    ],
  },
  {
    id: "M7",
    label: "GraphicDesign: 退化回 onChange Math.max 原生 <input type=number> 反模式",
    edits: [
      {
        file: "src/components/GraphicDesignProductivityCalculator.tsx",
        from: "<NumericInput\n                    min={1}\n                    max={500}\n                    value={weeklyAssets}\n                    onValueChange={setWeeklyAssets}",
        to: '<input type="number" min={1} max={500} value={weeklyAssets} onChange={(e) => setWeeklyAssets(Math.max(1, Number(e.target.value)))}',
      },
    ],
  },
  ...(!noHtml
    ? [
        {
          id: "M8",
          label: "graphic-design 构建页注入 rel=sponsored 假联盟链接",
          edits: [
            {
              file: "out/calculator/graphic-design.html",
              from: "</body>",
              to: '<a rel="sponsored" href="https://example.com">sponsored</a></body>',
            },
          ],
        },
      ]
    : []),
];

const sha256 = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");

function copyBuildArtifacts(sourceOut, destOut) {
  const chunksPrefix = path.join("_next", "static", "chunks") + path.sep;
  fs.cpSync(sourceOut, destOut, {
    recursive: true,
    filter: (src) => {
      if (fs.statSync(src).isDirectory()) return true;
      const rel = path.relative(sourceOut, src);
      return rel.endsWith(".html") || rel.startsWith(chunksPrefix);
    },
  });
}

function normalizeEol(text) {
  return text.replace(/\r\n/g, "\n");
}

function runMutationAudit() {
  const scriptPath = path.resolve(process.argv[1]);
  const snapshots = new Map(
    WATCH_FILES.map((rel) => [rel, sha256(fs.readFileSync(path.join(root, rel), "utf8"))])
  );

  const rows = [];
  let killed = 0;
  for (const mutation of MUTATIONS) {
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), `d3num-${mutation.id}-`));
    let status = "SURVIVED";
    let detail = "suite still passed with the bug injected";
    try {
      for (const rel of WATCH_FILES) {
        const dest = path.join(tempRoot, rel);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(path.join(root, rel), dest);
      }
      if (!noHtml && fs.existsSync(htmlDir)) {
        copyBuildArtifacts(htmlDir, path.join(tempRoot, "out"));
      }

      let applied = true;
      for (const edit of mutation.edits) {
        const targetPath = path.join(tempRoot, edit.file);
        const original = fs.readFileSync(targetPath, "utf8");
        const usesCrlf = original.includes("\r\n");
        const normOriginal = normalizeEol(original);
        const normFrom = normalizeEol(edit.from);
        const occurrences = normOriginal.split(normFrom).length - 1;
        if (occurrences !== 1) {
          applied = false;
          status = "INVALID";
          detail = `pattern matched ${occurrences} times in ${edit.file}`;
          break;
        }
        const normNext = normOriginal.replace(normFrom, normalizeEol(edit.to));
        const finalNext = usesCrlf ? normNext.replace(/\n/g, "\r\n") : normNext;
        fs.writeFileSync(targetPath, finalNext, "utf8");
      }

      if (applied) {
        const childArgs = [scriptPath, "--root", tempRoot];
        if (noHtml) childArgs.push("--no-html");
        try {
          execFileSync(process.execPath, childArgs, { cwd: root, stdio: "pipe" });
        } catch (error) {
          status = "KILLED";
          const stderr = error.stderr ? error.stderr.toString() : "";
          const lines = stderr
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line.startsWith("- "));
          detail = lines.length > 0 ? lines[0].slice(0, 140) : "non-zero exit";
        }
      }
    } finally {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
    if (status === "KILLED") killed += 1;
    rows.push({ id: mutation.id, label: mutation.label, status, detail });
  }

  console.log("\n=== Mutation audit (SOP-13 §2, temp-copy only) ===");
  for (const row of rows) {
    console.log(`| ${row.id} | ${row.label} | ${row.status} | ${row.detail} |`);
  }
  console.log(`MUTATION AUDIT: KILLED ${killed}/${MUTATIONS.length}`);

  let residueClean = true;
  for (const [relativePath, originalHash] of snapshots.entries()) {
    if (sha256(fs.readFileSync(path.join(root, relativePath), "utf8")) !== originalHash) {
      residueClean = false;
      console.error(`RESIDUE DETECTED in ${relativePath}`);
    }
  }
  console.log(
    `0 residue check: ${residueClean ? "clean (all originals byte-identical to pre-audit SHA-256)" : "FAILED"}`
  );
  const leftover = fs.readdirSync(os.tmpdir()).filter((name) => name.startsWith("d3num-"));
  console.log(
    `0 temp residue check: ${leftover.length === 0 ? "clean (os.tmpdir has 0 d3num-* entries)" : `FAILED (${leftover.join(", ")})`}`
  );
  if (!residueClean || leftover.length > 0 || killed < MUTATIONS.length) {
    process.exit(1);
  }

  const finalArgs = [scriptPath, "--root", root];
  if (noHtml) finalArgs.push("--no-html");
  execFileSync(process.execPath, finalArgs, { cwd: root, stdio: "inherit" });
  console.log("post-restore suite: OK");
  process.exit(0);
}

if (mutationMode) runMutationAudit();

/* ==================== Compile pure TS module into a temp dir ==================== */

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "d3num-verify-"));
const tscCandidates = [
  path.join(process.cwd(), "node_modules", "typescript", "bin", "tsc"),
  path.join(root, "node_modules", "typescript", "bin", "tsc"),
];
const tsc = tscCandidates.find((candidate) => fs.existsSync(candidate)) ?? tscCandidates[0];

const require = createRequire(import.meta.url);
let ni;
try {
  execFileSync(
    process.execPath,
    [
      tsc,
      "--module",
      "commonjs",
      "--target",
      "es2022",
      "--moduleResolution",
      "node",
      "--strict",
      "--skipLibCheck",
      "--outDir",
      outDir,
      path.join(srcDir, "numericInput.ts"),
    ],
    { stdio: "inherit" }
  );
  fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "commonjs" }));
  ni = require(path.join(outDir, "numericInput.js"));
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}

let passed = 0;
const failures = [];
function check(name, actual, expected) {
  if (JSON.stringify(actual) === JSON.stringify(expected)) passed += 1;
  else failures.push(`${name}: expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
}
function checkTrue(name, value) {
  check(name, Boolean(value), true);
}
function truthy(pairs) {
  for (const [name, value] of pairs) checkTrue(name, value);
}

/* ==================== 1. Pure state-machine unit tests ==================== */

function testNumericInputPureLogic() {
  // 1) Clearing to empty string "" does NOT bounce back to min
  const cleared = ni.applyNumericDraftChange("", { min: 10, max: 500 });
  truthy([
    ["clear empty: accepted", cleared.accept],
    ["clear empty: draft stays empty string", cleared.draft === ""],
    ["clear empty: emitted safe fallback 0", cleared.emittedValue === 0],
    ["clear empty: marked intermediate", cleared.isIntermediate],
  ]);

  const clearedFallback = ni.applyNumericDraftChange("   ", { min: 1, max: 168, emptyFallback: 40 });
  truthy([
    ["clear whitespace with emptyFallback: accepted", clearedFallback.accept],
    ["clear whitespace with emptyFallback: draft normalized to empty", clearedFallback.draft === ""],
    ["clear whitespace with emptyFallback: emits 40", clearedFallback.emittedValue === 40],
  ]);

  // 2) Typing prefix "5" in min=10 input does NOT bounce, then typing "00" yields 500
  const step1 = ni.applyNumericDraftChange("5", { min: 10, max: 1000 });
  const step2 = ni.applyNumericDraftChange("50", { min: 10, max: 1000 });
  const step3 = ni.applyNumericDraftChange("500", { min: 10, max: 1000 });
  truthy([
    ["prefix '5' under min=10: accepted", step1.accept],
    ["prefix '5' under min=10: draft stays '5' without bounce to '10'", step1.draft === "5"],
    ["prefix '5' under min=10: emits 5", step1.emittedValue === 5],
    ["prefix '50': draft stays '50'", step2.draft === "50" && step2.emittedValue === 50],
    ["full '500': draft '500' and emits 500", step3.draft === "500" && step3.emittedValue === 500],
  ]);

  // 3) Decimal intermediate states preserved ("6.", "0.", ".", "0.50")
  const dot6 = ni.applyNumericDraftChange("6.", { min: 0, max: 100 });
  const dot0 = ni.applyNumericDraftChange("0.", { min: 0 });
  const dotOnly = ni.applyNumericDraftChange(".", { min: 0 });
  const dec50 = ni.applyNumericDraftChange("0.50", { min: 0 });
  truthy([
    ["decimal '6.': preserved in draft", dot6.accept && dot6.draft === "6." && dot6.emittedValue === 6],
    ["decimal '0.': preserved in draft", dot0.accept && dot0.draft === "0." && dot0.emittedValue === 0],
    ["decimal '.': intermediate preserved", dotOnly.accept && dotOnly.draft === "." && dotOnly.emittedValue === 0 && dotOnly.isIntermediate],
    ["decimal '0.50': trailing zero preserved in draft", dec50.accept && dec50.draft === "0.50" && dec50.emittedValue === 0.5],
  ]);

  // 4) Negative sign rules
  const negAllowed = ni.applyNumericDraftChange("-", { min: -10, max: 10 });
  const negTyped = ni.applyNumericDraftChange("-4.5", { min: -10, max: 10 });
  const negBlockedZero = ni.applyNumericDraftChange("-", { min: 0 });
  const negBlockedPos = ni.applyNumericDraftChange("-5", { min: 10 });
  const negZero = ni.applyNumericDraftChange("-0", { min: -10 });
  truthy([
    ["negative allowed when min=-10: '-' preserved", negAllowed.accept && negAllowed.draft === "-" && negAllowed.emittedValue === 0],
    ["negative '-4.5' when min=-10: emits -4.5", negTyped.accept && negTyped.draft === "-4.5" && negTyped.emittedValue === -4.5],
    ["negative '-' blocked when min=0", !negBlockedZero.accept && negBlockedZero.emittedValue === null],
    ["negative '-5' blocked when min=10", !negBlockedPos.accept && negBlockedPos.emittedValue === null],
    ["'-0' normalized to +0 in emittedValue while keeping '-0' draft", negZero.accept && negZero.draft === "-0" && negZero.emittedValue === 0 && !Object.is(negZero.emittedValue, -0)],
  ]);

  // 5) Non-numeric & NaN / Infinity zero leakage
  const alpha = ni.applyNumericDraftChange("12abc", { min: 0 });
  const doubleDot = ni.applyNumericDraftChange("1.2.3", { min: 0 });
  const overflow = ni.applyNumericDraftChange("9".repeat(400), { min: 0 });
  truthy([
    ["rejects non-numeric '12abc'", !alpha.accept && alpha.emittedValue === null],
    ["rejects malformed '1.2.3'", !doubleDot.accept && doubleDot.emittedValue === null],
    ["rejects overflow to Infinity", !overflow.accept && overflow.emittedValue === null],
    ["formatNumericValue(NaN) === '0'", ni.formatNumericValue(Number.NaN) === "0"],
    ["formatNumericValue(Infinity) === '0'", ni.formatNumericValue(Number.POSITIVE_INFINITY) === "0"],
    ["formatNumericValue(-0) === '0'", ni.formatNumericValue(-0) === "0"],
    ["clampNumericValue(NaN, 10, 100) === 10", ni.clampNumericValue(Number.NaN, 10, 100) === 10],
  ]);

  // 6) onBlur commit clamping
  check("commit '5' with min=10", ni.commitNumericDraft("5", { min: 10, max: 500 }), { value: 10, draft: "10" });
  check("commit '999' with max=500", ni.commitNumericDraft("999", { min: 10, max: 500 }), { value: 500, draft: "500" });
  check("commit '' with min=10", ni.commitNumericDraft("", { min: 10, max: 500 }), { value: 10, draft: "10" });
  check("commit '' with emptyFallback=40", ni.commitNumericDraft("", { min: 1, max: 168, emptyFallback: 40 }), { value: 40, draft: "40" });
  check("commit '6.'", ni.commitNumericDraft("6.", { min: 0, max: 100 }), { value: 6, draft: "6" });
  check("commit '-.'", ni.commitNumericDraft("-.", { min: -10, max: 10 }), { value: 0, draft: "0" });
  check("commit 'Infinity' guarded", ni.commitNumericDraft("Infinity", { min: 0, max: 100 }), { value: 0, draft: "0" });

  // 7) Focus / draft / blur / external Preset lifecycle simulation
  let parentValue = 4800;
  let isFocused = false;
  let draft = ni.formatNumericValue(parentValue);
  const display = () => (isFocused ? draft : ni.formatNumericValue(parentValue));

  check("lifecycle init display", display(), "4800");
  // Focus
  isFocused = true;
  draft = ni.formatNumericValue(parentValue);
  // Clear -> type 5 -> type 500
  const r1 = ni.applyNumericDraftChange("", { min: 100, max: 100000 });
  if (r1.accept) { draft = r1.draft; parentValue = r1.emittedValue; }
  check("lifecycle after clear display", display(), "");
  check("lifecycle after clear parentValue safe", parentValue, 0);

  const r2 = ni.applyNumericDraftChange("5", { min: 100, max: 100000 });
  if (r2.accept) { draft = r2.draft; parentValue = r2.emittedValue; }
  check("lifecycle after '5' display stays '5'", display(), "5");

  const r3 = ni.applyNumericDraftChange("500", { min: 100, max: 100000 });
  if (r3.accept) { draft = r3.draft; parentValue = r3.emittedValue; }
  check("lifecycle after '500' display & parent", [display(), parentValue], ["500", 500]);

  // Blur
  const c1 = ni.commitNumericDraft(draft, { min: 100, max: 100000 });
  isFocused = false;
  draft = c1.draft;
  parentValue = c1.value;
  check("lifecycle after blur", [display(), parentValue], ["500", 500]);

  // External Preset change while blurred overwrites display 100%
  parentValue = 2200;
  check("lifecycle external Preset sync while blurred", display(), "2200");
}

testNumericInputPureLogic();

/* ==================== 2. Static source-level assertions ==================== */

const readRel = (rel) => {
  const filePath = path.join(root, rel);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
};

function checkSources() {
  const helperSrc = readRel("src/lib/numericInput.ts");
  const helperLines = helperSrc.split(/\r?\n/).length;
  truthy([
    ["source numericInput.ts: exists", helperSrc.length > 0],
    [`source numericInput.ts: <= 200 lines (${helperLines})`, helperLines <= 200],
    ["source numericInput.ts: GEB L3 contract header", ["[INPUT]", "[OUTPUT]", "[POS]", "[PROTOCOL]"].every((t) => helperSrc.includes(t))],
    ["source numericInput.ts: zero React dependency", !/from\s+["']react["']/.test(helperSrc)],
    ["source numericInput.ts: no eslint-disable / @ts-ignore", !helperSrc.includes("eslint-disable") && !helperSrc.includes("@ts-ignore")],
  ]);

  const compSrc = readRel("src/components/NumericInput.tsx");
  const compLines = compSrc.split(/\r?\n/).length;
  truthy([
    ["source NumericInput.tsx: exists", compSrc.length > 0],
    [`source NumericInput.tsx: <= 120 lines (${compLines})`, compLines <= 120],
    ["source NumericInput.tsx: GEB L3 contract header", ["[INPUT]", "[OUTPUT]", "[POS]", "[PROTOCOL]"].every((t) => compSrc.includes(t))],
    ["source NumericInput.tsx: imports @/lib/numericInput", compSrc.includes("@/lib/numericInput")],
    ["source NumericInput.tsx: tracks isFocused & draft", compSrc.includes("isFocused") && compSrc.includes("draft") && compSrc.includes("isFocused ? draft : formatNumericValue(value)")],
    ["source NumericInput.tsx: uses type='text' to preserve intermediate dots/minus", compSrc.includes('type="text"')],
    ["source NumericInput.tsx: no useEffect cascade", !compSrc.includes("useEffect")],
    ["source NumericInput.tsx: no eslint-disable / @ts-ignore", !compSrc.includes("eslint-disable") && !compSrc.includes("@ts-ignore")],
  ]);

  for (const item of TARGET_COMPONENTS) {
    const rel = `src/components/${item.file}`;
    const src = readRel(rel);
    const lines = src.split(/\r?\n/).length;
    const hasHeader = ["[INPUT]", "[OUTPUT]", "[POS]", "[PROTOCOL]"].every((t) => src.includes(t));
    const hasMathMaxOnChange = /onChange\s*=\s*\{[\s\S]{0,160}?Math\.max/.test(src);
    const hasTypeNumber = /type\s*=\s*(?:"number"|'number'|\{"number"\})/.test(src);
    truthy([
      [`source ${item.file}: exists`, src.length > 0],
      [`source ${item.file}: <= 800 lines (${lines})`, lines <= 800],
      [`source ${item.file}: GEB L3 header & [INPUT] cites NumericInput`, hasHeader && /\[INPUT\][^\n]*NumericInput/.test(src)],
      [`source ${item.file}: imports NumericInput`, src.includes("@/components/NumericInput")],
      [`source ${item.file}: renders <NumericInput`, src.includes("<NumericInput")],
      [`source ${item.file}: zero onChange Math.max anti-pattern`, !hasMathMaxOnChange],
      [`source ${item.file}: zero leftover type='number'`, !hasTypeNumber],
      [`source ${item.file}: no eslint-disable / @ts-ignore`, !src.includes("eslint-disable") && !src.includes("@ts-ignore")],
    ]);
  }

  const rehabSrc = readRel("src/components/RehabProductivityCalculator.tsx");
  truthy([
    ["source RehabProductivityCalculator.tsx: exists", rehabSrc.length > 0],
    ["source RehabProductivityCalculator.tsx: no Number(e.target.value) bounce bug", !/Number\([^\)]*\.value\)/.test(rehabSrc)],
    ["source RehabProductivityCalculator.tsx: no onChange Math.max anti-pattern", !/onChange\s*=\s*\{[\s\S]{0,160}?Math\.max/.test(rehabSrc)],
  ]);
}

checkSources();

/* ==================== 3. Build artifact (SSR HTML & bundle) assertions ==================== */

const readText = (filePath) => fs.readFileSync(filePath, "utf8");
const countOccurrences = (haystack, needle) => haystack.split(needle).length - 1;
const decodeEntities = (text) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");

function extractTitle(html) {
  const m = html.match(/<title>([^<]*)<\/title>/);
  return m ? decodeEntities(m[1]).trim() : "";
}
function extractH1(html) {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  return m ? decodeEntities(m[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() : "";
}
function extractMetaDescription(html) {
  const m = html.match(/<meta name="description" content="([^"]*)"/);
  return m ? decodeEntities(m[1]) : "";
}
function extractCanonical(html) {
  const m = html.match(/<link rel="canonical" href="([^"]*)"/);
  return m ? decodeEntities(m[1]) : "";
}
function extractRobots(html) {
  const m = html.match(/<meta name="robots" content="([^"]*)"/);
  return m ? m[1].toLowerCase() : "";
}
function walkFiles(dir, extension, sink) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, extension, sink);
    else if (entry.name.endsWith(extension)) sink.push(full);
  }
}

function checkBuildArtifacts() {
  if (!fs.existsSync(htmlDir)) {
    failures.push(`build artifacts: ${htmlDir} does not exist — run npm run build first`);
    return;
  }

  for (const item of TARGET_COMPONENTS) {
    const filePath = path.join(htmlDir, "calculator", `${item.slug}.html`);
    if (!fs.existsSync(filePath)) {
      failures.push(`html: missing ${filePath}`);
      continue;
    }
    const html = readText(filePath);
    const title = extractTitle(html);
    const h1 = extractH1(html);
    const desc = extractMetaDescription(html);
    const canonical = extractCanonical(html);
    const robots = extractRobots(html);
    truthy([
      [`html ${item.slug}: non-empty <title>`, title.length > 10],
      [`html ${item.slug}: non-empty meta description`, desc.length > 20],
      [`html ${item.slug}: single <h1> (${h1})`, countOccurrences(html, "<h1") === 1 && h1.length > 5],
      [`html ${item.slug}: self canonical`, canonical === `${BASE_URL}/calculator/${item.slug}`],
      [`html ${item.slug}: indexable (no noindex)`, !robots.includes("noindex")],
      [`html ${item.slug}: no rel=sponsored`, !html.includes('rel="sponsored"')],
      [`html ${item.slug}: SSR zero <input type="number">`, !/<input[^>]*type="number"/i.test(html)],
      ...(item.ssrHasNumericInput
        ? [[`html ${item.slug}: SSR renders NumericInput (type="text" + inputMode="decimal")`, html.includes('type="text"') && /inputmode="decimal"/i.test(html)]]
        : []),
    ]);
  }

  const htmlFiles = [];
  walkFiles(htmlDir, ".html", htmlFiles);
  let sponsoredCount = 0;
  for (const file of htmlFiles) {
    sponsoredCount += countOccurrences(readText(file), 'rel="sponsored"');
  }
  truthy([
    [`html: scanned >= 300 exported pages (${htmlFiles.length})`, htmlFiles.length >= 300],
    [`html: rel=sponsored count across out/ = 0 (${sponsoredCount})`, sponsoredCount === 0],
  ]);

  const esHtmlPath = path.join(htmlDir, "es.html");
  if (fs.existsSync(esHtmlPath)) {
    const esRobots = extractRobots(readText(esHtmlPath));
    truthy([["html es.html: noindex, follow preserved", esRobots.includes("noindex") && esRobots.includes("follow")]]);
  }

  const chunksDir = path.join(htmlDir, "_next", "static", "chunks");
  if (!fs.existsSync(chunksDir)) {
    failures.push(`html: ${chunksDir} missing`);
    return;
  }
  const chunkFiles = [];
  walkFiles(chunksDir, ".js", chunkFiles);
  let largest = 0;
  let largestName = "";
  for (const file of chunkFiles) {
    const size = fs.statSync(file).size;
    if (size > largest) {
      largest = size;
      largestName = path.basename(file);
    }
  }
  console.log(
    `largest JS chunk: ${largestName} = ${largest} bytes (${(largest / 1024).toFixed(1)} KB), limit 225 KB (${MAX_CHUNK_BYTES} bytes)`
  );
  truthy([[`html: largest JS chunk <= 230400 bytes (${largestName} = ${largest} bytes)`, largest <= MAX_CHUNK_BYTES]]);
}

if (!noHtml) checkBuildArtifacts();

/* ==================== Report ==================== */

if (failures.length > 0) {
  console.error(`\nFAILED ${failures.length} assertion(s) (${passed} passed):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`OK: ${passed} assertions passed${noHtml ? " (sources + unit tests)" : " (sources + unit tests + build artifacts)"}`);
