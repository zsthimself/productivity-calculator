/**
 * [INPUT]: 依赖 Node 内置 assert/child_process/fs/module/os/path/process 与 typescript；通过子进程调用 scripts/arch-guard.mjs 并编译测验 src/lib/numericInput.ts
 * [OUTPUT]: 离线测试套件（覆盖干净放行、假阳性免疫、A01-A08 全规则单测、A07 全部子项、A01-A03 +1 棘轮阻断、A02/A08 零豁免严格阻断与 parseQueryNumber 运行时单测）；
 *          全部通过退出码 0，任一断言失败抛错并以非零码退出，tmp 目录在 finally 中强制清理
 * [POS]: scripts/ 的 arch-guard 自证与回归守卫（npm run test:guard 核心执行体），零外部生产依赖
 * [PROTOCOL]: 新增或调整 scripts/arch-guard.mjs 规则或子项时同步增补对应断言用例
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootFlagIdx = process.argv.indexOf("--root");
const TARGET_ROOT = rootFlagIdx > -1 && process.argv[rootFlagIdx + 1]
  ? path.resolve(process.argv[rootFlagIdx + 1])
  : REPO_ROOT;
const GUARD_PATH = path.join(TARGET_ROOT, "scripts", "arch-guard.mjs");

function writeRel(root, rel, content) {
  const abs = path.join(root, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, "utf8");
}

function seedCleanFixture(root) {
  writeRel(
    root,
    "src/components/CleanCalc.tsx",
    [
      'import { NumericInput } from "@/components/NumericInput";',
      "// Math.max(0, x) and <input type=\"number\" /> inside comment must be ignored",
      "/* onChange={(e) => Math.min(10, Number(e.target.value))} */",
      "function computeSafe(v: number) { return Math.max(0, Math.min(100, v)); }",
      "export function CleanCalc({ val, onSet }: { val: number; onSet: (n: number) => void }) {",
      "  const x = computeSafe(val);",
      "  return (",
      "    <div>",
      "      <p>Don't panic: see https://productivitycalculator.work</p>",
      "      {/* <input type=\"number\" /> */}",
      '      <NumericInput value={x} onValueChange={(n) => { /* Math.max(0, n) */ onSet(n); }} />',
      "    </div>",
      "  );",
      "}",
    ].join("\n"),
  );
  writeRel(root, "src/lib/exact800.ts", Array(800).fill("export const ok = 1;").join("\n"));
  writeRel(root, "scripts/verify-numeric-input.mjs", "console.log('frozen legacy');\n");
  writeRel(root, "out/es.html", '<!doctype html><html><head><meta content="noindex, follow" name="robots"/></head></html>');
  writeRel(root, "out/_next/static/chunks/app.js", Buffer.alloc(230400, 97));
  writeRel(root, "out/calculator/graphic-design.html", '<input type="text" inputmode="decimal" />');
  writeRel(root, "out/calculator/time-card-with-lunch.html", '<input type="text" inputMode="decimal" />');
  for (const slug of [
    "take-home-pay",
    "billable-hours",
    "contractor-vs-employee-cost",
    "employee-burden-rate",
    "exempt-vs-non-exempt",
    "hours-tracker",
    "military-pay-2027",
    "percent-to-goal",
  ]) {
    writeRel(root, `out/calculator/${slug}.html`, '<input type="text" inputmode="decimal" />');
  }
  writeRel(root, "out/calculator/hours-tracker.html", '<input type="text" inputmode="numeric" />');
}

function runCli(root, checkHtml = true) {
  const args = [GUARD_PATH, "--root", root, "--json"];
  if (checkHtml) args.push("--check-html");
  try {
    const stdout = execFileSync(process.execPath, args, { encoding: "utf8" });
    return { status: 0, report: JSON.parse(stdout) };
  } catch (err) {
    const stdout = err.stdout ? String(err.stdout) : "";
    return { status: err.status ?? 1, report: JSON.parse(stdout) };
  }
}

function withFixture(setupFn, fn) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "arch-guard-test-"));
  try {
    seedCleanFixture(tmp);
    if (setupFn) setupFn(tmp);
    return fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

const CASES = [
  {
    name: "Clean fixture + comment/pure-function false-positive immunity + 225KB & 800-line boundary",
    expectedStatus: 0,
    assertReport: (r) => assert.equal(r.errors, 0),
  },
  {
    name: "Legacy exact-ceiling pass (A01=1, A03=802)",
    setup: (tmp) => {
      writeRel(tmp, "src/components/LotteryTaxCalculator.tsx", 'export const A = () => <input type="number" />;');
      writeRel(tmp, "src/components/CallCenterProductivityCalculator.tsx", Array(802).fill("export const c = 1;").join("\n"));
    },
    expectedStatus: 0,
    assertReport: (r) => assert.equal(r.errors, 0),
  },
  {
    name: "A01 fails on raw <input type=number>, {'number'}, {\"number\"} and multiline arrow prop",
    setup: (tmp) => {
      writeRel(
        tmp,
        "src/components/BadInput.tsx",
        [
          "export const Bad = () => (",
          '  <><input type="number" /><input type={\'number\'} /><input type={"number"} />',
          '  <input onChange={(e) => console.log(e)} type="number" /></>',
          ");",
        ].join("\n"),
      );
    },
    expectedStatus: 1,
    expectedRule: "A01",
    assertReport: (r) => {
      const f = r.findings.find((x) => x.rule === "A01");
      assert.ok(f?.message.includes("Found 4 "));
      assert.ok(f?.message.includes("<NumericInput />"));
      assert.ok(f?.message.includes("@/components/NumericInput"));
    },
  },
  {
    name: "A02 fails on onChange clamping with Math.max / Math.min",
    setup: (tmp) => {
      writeRel(
        tmp,
        "src/components/BadClamp.tsx",
        'export const Bad = () => <input type="text" onChange={(e) => setX(Math.max(0, Number(e.target.value)))} />;',
      );
    },
    expectedStatus: 1,
    expectedRule: "A02",
  },
  {
    name: "A03 fails on file > 800 lines",
    setup: (tmp) => writeRel(tmp, "src/lib/TooBig.ts", Array(801).fill("export const x = 1;").join("\n")),
    expectedStatus: 1,
    expectedRule: "A03",
  },
  {
    name: "A04 fails on eslint-disable comment in src/",
    setup: (tmp) => writeRel(tmp, "src/lib/SkipLint.ts", "// eslint-disable-next-line no-console\nexport const x = 1;"),
    expectedStatus: 1,
    expectedRule: "A04",
  },
  {
    name: "A05 fails on new scripts/verify-*.mjs outside frozen 9-file set",
    setup: (tmp) => writeRel(tmp, "scripts/verify-new-ticket.mjs", "console.log('sprawl');\n"),
    expectedStatus: 1,
    expectedRule: "A05",
  },
  {
    name: "A06 fails on rel=sponsored in src/",
    setup: (tmp) => writeRel(tmp, "src/components/Aff.tsx", 'export const Aff = () => <a rel="sponsored" href="/">ad</a>;'),
    expectedStatus: 1,
    expectedRule: "A06",
  },
  {
    name: "A06 fails on rel='sponsored' in out/ HTML",
    setup: (tmp) => writeRel(tmp, "out/index.html", "<a rel='sponsored' href='/'>ad</a>"),
    expectedStatus: 1,
    expectedRule: "A06",
  },
  {
    name: "A07a fails when out/es.html lacks noindex",
    setup: (tmp) => writeRel(tmp, "out/es.html", '<html><head><meta name="robots" content="index, follow"/></head></html>'),
    expectedStatus: 1,
    expectedRule: "A07",
  },
  {
    name: "A07b fails when chunk exceeds 225 KB (230,401 bytes)",
    setup: (tmp) => writeRel(tmp, "out/_next/static/chunks/app.js", Buffer.alloc(230401, 97)),
    expectedStatus: 1,
    expectedRule: "A07",
  },
  {
    name: "A07c fails when target calculator HTML lacks inputMode=(decimal|numeric) or contains type=number",
    setup: (tmp) => {
      writeRel(tmp, "out/calculator/graphic-design.html", '<input type="number" inputmode="decimal" />');
      writeRel(tmp, "out/calculator/time-card-with-lunch.html", '<input type="text" />');
    },
    expectedStatus: 1,
    expectedRule: "A07",
    assertReport: (r) => {
      const a07Files = new Set(r.findings.filter((x) => x.rule === "A07").map((x) => x.file));
      assert.ok(a07Files.has("out/calculator/graphic-design.html"));
      assert.ok(a07Files.has("out/calculator/time-card-with-lunch.html"));
      assert.ok(!a07Files.has("out/calculator/hours-tracker.html"));
    },
  },
  {
    name: "A07c2 fails when any BL-141 migrated target HTML is missing",
    setup: (tmp) => {
      for (const slug of [
        "take-home-pay",
        "billable-hours",
        "contractor-vs-employee-cost",
        "employee-burden-rate",
        "exempt-vs-non-exempt",
        "hours-tracker",
        "military-pay-2027",
        "percent-to-goal",
      ]) {
        fs.rmSync(path.join(tmp, `out/calculator/${slug}.html`));
      }
    },
    expectedStatus: 1,
    expectedRule: "A07",
    assertReport: (r) => {
      const a07Files = new Set(r.findings.filter((x) => x.rule === "A07").map((x) => x.file));
      for (const slug of [
        "take-home-pay",
        "billable-hours",
        "contractor-vs-employee-cost",
        "employee-burden-rate",
        "exempt-vs-non-exempt",
        "hours-tracker",
        "military-pay-2027",
        "percent-to-goal",
      ]) {
        assert.ok(a07Files.has(`out/calculator/${slug}.html`), `expected missing target finding for ${slug}`);
      }
    },
  },
  {
    name: "A07d fails clearly when --check-html is passed and out/ is missing",
    setup: (tmp) => fs.rmSync(path.join(tmp, "out"), { recursive: true, force: true }),
    expectedStatus: 1,
    expectedRule: "A07",
  },
  {
    name: "Ratchet A01 +1 regression fails (LotteryTaxCalculator 1 -> 2)",
    setup: (tmp) =>
      writeRel(tmp, "src/components/LotteryTaxCalculator.tsx", 'export const A = () => <><input type="number" /><input type="number" /></>;'),
    expectedStatus: 1,
    expectedRule: "A01",
  },
  {
    name: "Strict A02 zero-tolerance fails on TakeHomePayCalculator with 1 onChange Math.min (legacy exemption removed)",
    setup: (tmp) =>
      writeRel(
        tmp,
        "src/components/TakeHomePayCalculator.tsx",
        "export const B = () => <div onChange={(e) => Math.min(1, Number(e))} />;",
      ),
    expectedStatus: 1,
    expectedRule: "A02",
    assertReport: (r) => {
      const f = r.findings.find((x) => x.rule === "A02");
      assert.ok(f && f.file === "src/components/TakeHomePayCalculator.tsx");
      assert.ok(f.message.includes("Found 1 onChange handler(s) calling Math.max/Math.min"));
      assert.ok(!f.message.includes("Legacy"));
    },
  },
  {
    name: "Strict A01 zero-tolerance fails on BillableHoursCalculator with 1 raw <input type=number> (legacy exemption removed)",
    setup: (tmp) =>
      writeRel(tmp, "src/components/BillableHoursCalculator.tsx", 'export const A = () => <input type="number" />;'),
    expectedStatus: 1,
    expectedRule: "A01",
    assertReport: (r) => {
      const f = r.findings.find((x) => x.rule === "A01");
      assert.ok(f && f.file === "src/components/BillableHoursCalculator.tsx");
      assert.ok(f.message.includes('Found 1 raw <input type="number"> tag(s)'));
      assert.ok(!f.message.includes("Legacy"));
    },
  },
  {
    name: "Ratchet A03 +1 regression fails (CallCenterProductivityCalculator 802 -> 803)",
    setup: (tmp) =>
      writeRel(tmp, "src/components/CallCenterProductivityCalculator.tsx", Array(803).fill("export const c = 1;").join("\n")),
    expectedStatus: 1,
    expectedRule: "A03",
  },
  {
    name: 'A08 fails on Number(params.get("salary"))',
    setup: (tmp) =>
      writeRel(
        tmp,
        "src/components/BadQueryNumber.tsx",
        'export const f = (params: URLSearchParams) => Number(params.get("salary"));',
      ),
    expectedStatus: 1,
    expectedRule: "A08",
  },
  {
    name: 'A08 fails on parseFloat(p.get("rate"))',
    setup: (tmp) =>
      writeRel(
        tmp,
        "src/components/BadQueryFloat.tsx",
        'export const f = (p: URLSearchParams) => parseFloat(p.get("rate") || "");',
      ),
    expectedStatus: 1,
    expectedRule: "A08",
  },
  {
    name: 'A08 fails on parseInt(qs.get("days"), 10)',
    setup: (tmp) =>
      writeRel(
        tmp,
        "src/components/BadQueryInt.tsx",
        'export const f = (qs: URLSearchParams) => parseInt(qs.get("days") ?? "", 10);',
      ),
    expectedStatus: 1,
    expectedRule: "A08",
  },
  {
    name: 'A08 fails on unary +params.get("amount") and return +p.get("v")',
    setup: (tmp) =>
      writeRel(
        tmp,
        "src/components/BadQueryUnary.tsx",
        [
          'export const a = (params: URLSearchParams) => +params.get("amount");',
          "export function b(p: URLSearchParams) { return +p.get('v'); }",
        ].join("\n"),
      ),
    expectedStatus: 1,
    expectedRule: "A08",
    assertReport: (r) => {
      const f = r.findings.find((x) => x.rule === "A08");
      assert.ok(f?.message.includes("Found 2 "), `expected 2 unary findings, got ${JSON.stringify(f)}`);
    },
  },
  {
    name: "A08 fails with zero exemptions in src/lib/, legacy components, and template interpolation",
    setup: (tmp) => {
      writeRel(tmp, "src/lib/badQuery.ts", 'export const x = (p: URLSearchParams) => Number(p.get("k"));');
      writeRel(tmp, "src/components/LotteryTaxCalculator.tsx", 'export const x = (p: URLSearchParams) => `${+p.get("amount")}`;');
    },
    expectedStatus: 1,
    expectedRule: "A08",
    assertReport: (r) => {
      const files = new Set(r.findings.filter((x) => x.rule === "A08").map((x) => x.file));
      assert.ok(files.has("src/lib/badQuery.ts"));
      assert.ok(files.has("src/components/LotteryTaxCalculator.tsx"));
    },
  },
  {
    name: 'A08 fails on optional-chaining Number(params?.get("salary")) and +params?.get("amount")',
    setup: (tmp) =>
      writeRel(
        tmp,
        "src/components/BadOptionalQuery.tsx",
        [
          'export const a = (params?: URLSearchParams) => Number(params?.get("salary"));',
          'export const b = (params?: URLSearchParams) => +params?.get("amount");',
        ].join("\n"),
      ),
    expectedStatus: 1,
    expectedRule: "A08",
    assertReport: (r) => {
      const f = r.findings.find((x) => x.rule === "A08");
      assert.ok(f?.message.includes("Found 2 "), `expected 2 optional-chaining findings, got ${JSON.stringify(f)}`);
    },
  },
  {
    name: 'A08 passes on parseQueryNumber(params, "salary"), comments, string literals, and binary +',
    setup: (tmp) =>
      writeRel(
        tmp,
        "src/components/SafeQuery.tsx",
        [
          'import { parseQueryNumber } from "@/lib/numericInput";',
          '// Number(params.get("x"))',
          '/* parseFloat(p.get("rate")) + parseInt(qs.get("days"), 10) + +params.get("amount") */',
          'const doc = "Number(params.get(\\"salary\\")) + +params.get(\\"amount\\")";',
          "const tmpl = `parseFloat(p.get('rate'))`;",
          'export function Safe({ total, params }: { total: number; params: URLSearchParams }) {',
          '  const salary = parseQueryNumber(params, "salary");',
          '  const label = "q=" + params.get("q");',
          '  const joined = total + (params.get("tag") ?? "");',
          "  return { salary, label, joined, doc, tmpl };",
          "}",
        ].join("\n"),
      ),
    expectedStatus: 0,
    assertReport: (r) => assert.equal(r.errors, 0),
  },
];

for (const tc of CASES) {
  withFixture(tc.setup, (tmp) => {
    const { status, report } = runCli(tmp, true);
    assert.equal(status, tc.expectedStatus, `${tc.name}: expected exit ${tc.expectedStatus}, got ${status}`);
    if (tc.expectedRule) {
      assert.ok(
        report.findings.some((f) => f.rule === tc.expectedRule),
        `${tc.name}: expected rule ${tc.expectedRule}, got ${JSON.stringify(report.findings)}`,
      );
    }
    if (tc.assertReport) tc.assertReport(report);
  });
}

function loadTsLibModule(filename) {
  const tsc = path.join(REPO_ROOT, "node_modules", "typescript", "bin", "tsc");
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "arch-guard-ts-"));
  try {
    execFileSync(
      process.execPath,
      [
        tsc,
        "--module", "commonjs",
        "--target", "es2022",
        "--moduleResolution", "node",
        "--strict",
        "--skipLibCheck",
        "--outDir", outDir,
        path.join(TARGET_ROOT, "src", "lib", filename),
      ],
      { stdio: "pipe" },
    );
    fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "commonjs" }));
    const require = createRequire(import.meta.url);
    return require(path.join(outDir, filename.replace(/\.ts$/, ".js")));
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

function runParseQueryNumberUnitTests() {
  const { parseQueryNumber } = loadTsLibModule("numericInput.ts");
  const cases = [
    ["missing key (empty query)", new URLSearchParams(""), "salary", null],
    ["missing key (other params)", new URLSearchParams("state=CA"), "salary", null],
    ["empty string", new URLSearchParams("salary="), "salary", null],
    ["whitespace only", new URLSearchParams("salary=   "), "salary", null],
    ["non-numeric", new URLSearchParams("salary=abc"), "salary", null],
    ["Infinity", new URLSearchParams("salary=Infinity"), "salary", null],
    ["-Infinity", new URLSearchParams("salary=-Infinity"), "salary", null],
    ["NaN", new URLSearchParams("salary=NaN"), "salary", null],
    ["explicit zero", new URLSearchParams("salary=0"), "salary", 0],
    ["negative zero normalized to +0", new URLSearchParams("salary=-0"), "salary", 0],
    ["trimmed decimal", new URLSearchParams("salary= 42.5 "), "salary", 42.5],
    ["negative integer", new URLSearchParams("salary=-10"), "salary", -10],
  ];

  for (const [label, params, key, expected] of cases) {
    const actual = parseQueryNumber(params, key);
    assert.ok(
      Object.is(actual, expected),
      `parseQueryNumber [${label}]: expected ${String(expected)} (Object.is), got ${String(actual)}`,
    );
  }

  assert.equal(parseQueryNumber({ get: () => null }, "k"), null);
  assert.equal(parseQueryNumber({ get: () => "100000" }, "k"), 100000);
  return cases.length + 2;
}

function runRevenuePerEmployeeUnitTests() {
  const { parseQueryNumber } = loadTsLibModule("numericInput.ts");
  const rpe = loadTsLibModule("revenuePerEmployee.ts");
  let assertions = 0;
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `revenuePerEmployee [${label}]: expected ${String(expected)}, got ${String(actual)}`);
    assertions += 1;
  };

  // FTE conversion cases
  const fteMixed = rpe.computeFteEquivalent(24, 2, 20, 40);
  eq("mixed partTimeFte", fteMixed.partTimeFte, 1);
  eq("mixed totalFte", fteMixed.totalFte, 25);

  const fteFrac = rpe.computeFteEquivalent(10, 3, 15, 40);
  eq("fractional partTimeFte", fteFrac.partTimeFte, 1.13);
  eq("fractional totalFte", fteFrac.totalFte, 11.13);

  const fteZeroStd = rpe.computeFteEquivalent(4, 2, 20, 0);
  eq("zero stdHours fallback", fteZeroStd.standardHours, 40);
  eq("zero stdHours totalFte", fteZeroStd.totalFte, 5);

  const fteNeg = rpe.computeFteEquivalent(-5, -3, -10, -40);
  eq("negative FT clamped", fteNeg.fullTimeCount, 0);
  eq("negative PT clamped", fteNeg.partTimeCount, 0);
  eq("negative totalFte clamped", fteNeg.totalFte, 0);

  // Base SaaS calculation
  const base = rpe.computeRevenuePerEmployee({
    annualRevenue: 9_500_000,
    operatingProfit: 1_900_000,
    fullTimeCount: 24,
    partTimeCount: 2,
    avgPartTimeHoursPerWeek: 20,
    standardFullTimeHoursPerWeek: 40,
  });
  eq("base hasValidFte", base.hasValidFte, true);
  eq("base totalFte", base.totalFte, 25);
  eq("base revenuePerEmployee", base.revenuePerEmployee, 380000);
  eq("base monthlyRevenuePerEmployee", base.monthlyRevenuePerEmployee, 31666.67);
  eq("base profitPerEmployee", base.profitPerEmployee, 76000);
  eq("base operatingMarginPct", base.operatingMarginPct, 20);
  eq("base tier", base.tier, "High Leverage");
  eq("base benchmark count", base.benchmarkRows.length, 5);
  eq("base SaaS status", base.benchmarkRows.find((r) => r.sector.startsWith("SaaS"))?.status, "within");
  eq("base Services status", base.benchmarkRows.find((r) => r.sector === "Professional Services")?.status, "above");

  // Zero FTE boundary
  const zeroFte = rpe.computeRevenuePerEmployee({
    annualRevenue: 1_000_000,
    operatingProfit: 200_000,
    fullTimeCount: 0,
    partTimeCount: 0,
    avgPartTimeHoursPerWeek: 20,
    standardFullTimeHoursPerWeek: 40,
  });
  eq("zeroFte hasValidFte", zeroFte.hasValidFte, false);
  eq("zeroFte revenuePerEmployee", zeroFte.revenuePerEmployee, 0);
  eq("zeroFte monthlyRevenuePerEmployee", zeroFte.monthlyRevenuePerEmployee, 0);
  eq("zeroFte profitPerEmployee", zeroFte.profitPerEmployee, 0);
  eq("zeroFte operatingMarginPct", zeroFte.operatingMarginPct, 20);
  eq("zeroFte tier", zeroFte.tier, "No FTE");
  eq("zeroFte all benchmarks n/a", zeroFte.benchmarkRows.every((r) => r.status === "n/a"), true);

  // Negative profit & negative revenue/headcount clamping
  const loss = rpe.computeRevenuePerEmployee({
    annualRevenue: 1_000_000,
    operatingProfit: -500_000,
    fullTimeCount: 10,
    partTimeCount: 0,
    avgPartTimeHoursPerWeek: 0,
    standardFullTimeHoursPerWeek: 40,
  });
  eq("loss profitPerEmployee", loss.profitPerEmployee, -50000);
  eq("loss operatingMarginPct", loss.operatingMarginPct, -50);
  eq("loss tier", loss.tier, "Below Benchmark");

  const negInputs = rpe.computeRevenuePerEmployee({
    annualRevenue: -100,
    operatingProfit: Number.NaN,
    fullTimeCount: Number.POSITIVE_INFINITY,
    partTimeCount: -2,
    avgPartTimeHoursPerWeek: -0,
    standardFullTimeHoursPerWeek: Number.NaN,
  });
  eq("neg revenue clamped", negInputs.annualRevenue, 0);
  eq("NaN profit fallback", negInputs.operatingProfit, 0);
  eq("Infinity FT fallback", negInputs.fullTimeCount, 0);
  eq("negZero normalized", negInputs.avgPartTimeHoursPerWeek, 0);
  eq("negInputs no valid FTE", negInputs.hasValidFte, false);

  // Exact tier & benchmark boundary flips
  const elite = rpe.computeRevenuePerEmployee({ annualRevenue: 1_000_000, operatingProfit: 0, fullTimeCount: 2, partTimeCount: 0, avgPartTimeHoursPerWeek: 0, standardFullTimeHoursPerWeek: 40 });
  eq("elite tier exact 500k", elite.tier, "Elite Leverage");
  const healthy = rpe.computeRevenuePerEmployee({ annualRevenue: 300_000, operatingProfit: 0, fullTimeCount: 2, partTimeCount: 0, avgPartTimeHoursPerWeek: 0, standardFullTimeHoursPerWeek: 40 });
  eq("healthy tier exact 150k", healthy.tier, "Healthy Range");
  const justBelowHealthy = rpe.computeRevenuePerEmployee({ annualRevenue: 299_998, operatingProfit: 0, fullTimeCount: 2, partTimeCount: 0, avgPartTimeHoursPerWeek: 0, standardFullTimeHoursPerWeek: 40 });
  eq("below tier 149999", justBelowHealthy.tier, "Below Benchmark");
  const saasExactLow = rpe.computeRevenuePerEmployee({ annualRevenue: 250_000, operatingProfit: 0, fullTimeCount: 1, partTimeCount: 0, avgPartTimeHoursPerWeek: 0, standardFullTimeHoursPerWeek: 40 });
  eq("SaaS boundary exact low", saasExactLow.benchmarkRows[0].status, "within");
  const saasBelowLow = rpe.computeRevenuePerEmployee({ annualRevenue: 249_999, operatingProfit: 0, fullTimeCount: 1, partTimeCount: 0, avgPartTimeHoursPerWeek: 0, standardFullTimeHoursPerWeek: 40 });
  eq("SaaS boundary below low", saasBelowLow.benchmarkRows[0].status, "below");
  const saasExactHigh = rpe.computeRevenuePerEmployee({ annualRevenue: 750_000, operatingProfit: 0, fullTimeCount: 1, partTimeCount: 0, avgPartTimeHoursPerWeek: 0, standardFullTimeHoursPerWeek: 40 });
  eq("SaaS boundary exact high", saasExactHigh.benchmarkRows[0].status, "within");
  const saasAboveHigh = rpe.computeRevenuePerEmployee({ annualRevenue: 750_001, operatingProfit: 0, fullTimeCount: 1, partTimeCount: 0, avgPartTimeHoursPerWeek: 0, standardFullTimeHoursPerWeek: 40 });
  eq("SaaS boundary above high", saasAboveHigh.benchmarkRows[0].status, "above");

  // Zero revenue margin guard
  const zeroRev = rpe.computeRevenuePerEmployee({ annualRevenue: 0, operatingProfit: 1000, fullTimeCount: 5, partTimeCount: 0, avgPartTimeHoursPerWeek: 0, standardFullTimeHoursPerWeek: 40 });
  eq("zero revenue margin 0", zeroRev.operatingMarginPct, 0);

  // CSV escaping & content
  eq("csv escape plain", rpe.escapeCsvField("SaaS"), "SaaS");
  eq("csv escape comma+quote", rpe.escapeCsvField('A, "B"'), '"A, ""B"""');
  const csvLines = rpe.buildRevenuePerEmployeeCsv(base).split("\r\n");
  eq("csv header", csvLines[0], "Field,Value");
  eq("csv line count", csvLines.length, 19);
  eq("csv contains revPerEmployee", csvLines.some((l) => l === "Revenue per Employee (USD/FTE/yr),380000"), true);
  eq("csv contains profitPerEmployee", csvLines.some((l) => l === "Profit per Employee (USD/FTE/yr),76000"), true);

  // Share query round-trip with parseQueryNumber
  const query = rpe.buildRevenuePerEmployeeShareQuery({
    annualRevenue: 5_000_000,
    operatingProfit: -250_000,
    fullTimeCount: 12,
    partTimeCount: 4,
    avgPartTimeHoursPerWeek: 15,
    standardFullTimeHoursPerWeek: 0,
  });
  const params = new URLSearchParams(query);
  eq("share rev", parseQueryNumber(params, "rev"), 5_000_000);
  eq("share profit negative", parseQueryNumber(params, "profit"), -250_000);
  eq("share std fallback 40", parseQueryNumber(params, "std"), 40);

  return assertions;
}

const unitCount = runParseQueryNumberUnitTests();
const rpeCount = runRevenuePerEmployeeUnitTests();
console.log(`[test-arch-guard] PASS: ${CASES.length}/${CASES.length} fixture suites + ${unitCount} parseQueryNumber + ${rpeCount} revenuePerEmployee assertions green.`);
