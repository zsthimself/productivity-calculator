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
const bl203Count = runBl203AndBl189Tests();
const bl212Count = runBl212Tests();
console.log(`[test-arch-guard] PASS: ${CASES.length}/${CASES.length} fixture suites + ${unitCount} parseQueryNumber + ${rpeCount} revenuePerEmployee + ${bl203Count} BL-203/189 + ${bl212Count} BL-212 assertions green.`);

function runBl203AndBl189Tests() {
  const btc = loadTsLibModule("biweeklyTimeCard.ts");
  const bp = loadTsLibModule("biweeklyPayroll.ts");
  let assertions = 0;
  const eq = (label, actual, expected) => {
    assert.ok(Object.is(actual, expected), `BL203 [${label}]: expected ${String(expected)}, got ${String(actual)}`);
    assertions += 1;
  };
  const ok = (label, cond) => {
    assert.ok(cond, `BL203 [${label}]`);
    assertions += 1;
  };

  // --- Biweekly Time Card: FLSA independent 40h workweek (45h + 35h = 75 reg + 5 OT) ---
  const flsaDays = btc.createEmptyBiweeklyDays();
  for (let i = 0; i < 5; i += 1) {
    flsaDays[i] = { ...flsaDays[i], directHours: 9, lunchMinutes: 0 }; // Week 1: 45h
    flsaDays[7 + i] = { ...flsaDays[7 + i], directHours: 7, lunchMinutes: 0 }; // Week 2: 35h
  }
  const flsaRes = btc.computeBiweeklyTimeCard(flsaDays, { ...btc.DEFAULT_TIME_CARD_CONFIG, mode: "hours", hourlyRate: 20 });
  eq("flsa totalHours", flsaRes.totalHours, 80);
  eq("flsa regularHours", flsaRes.regularHours, 75);
  eq("flsa overtimeHours", flsaRes.overtimeHours, 5);
  eq("flsa week1 OT", flsaRes.week1.overtimeHours, 5);
  eq("flsa week2 OT", flsaRes.week2.overtimeHours, 0);
  eq("flsa grossPay", flsaRes.grossPay, 1650);

  // Daily cap guard (cannot exceed 24h in one day)
  const overDay = btc.computeTimeCardDay({ week: 1, day: "Mon", clockIn: "", clockOut: "", lunchMinutes: 0, directHours: 30 }, "hours");
  eq("daily max 24h clamped", overDay.netHours, 24);

  // Sample preset: Week 1 = 44h (4 OT), Week 2 = 38h (0 OT)
  const sampleDays = btc.createSampleBiweeklyDays();
  const sampleRes = btc.computeBiweeklyTimeCard(sampleDays, btc.DEFAULT_TIME_CARD_CONFIG);
  eq("sample week1 hrs", sampleRes.week1.totalHours, 44);
  eq("sample week2 hrs", sampleRes.week2.totalHours, 38);
  eq("sample regular hrs", sampleRes.regularHours, 78);
  eq("sample overtime hrs", sampleRes.overtimeHours, 4);

  // Overnight shift, equal punch, lunch clamp, negative/NaN, malformed time
  const night = btc.computeTimeCardDay({ week: 1, day: "Mon", clockIn: "22:00", clockOut: "06:00", lunchMinutes: 30, directHours: 0 }, "clock");
  eq("overnight flag", night.isOvernight, true);
  eq("overnight netHours", night.netHours, 7.5);
  const samePunch = btc.computeTimeCardDay({ week: 1, day: "Mon", clockIn: "09:00", clockOut: "09:00", lunchMinutes: 30, directHours: 0 }, "clock");
  eq("equal punch netHours", samePunch.netHours, 0);
  const bigLunch = btc.computeTimeCardDay({ week: 1, day: "Mon", clockIn: "", clockOut: "", lunchMinutes: 999, directHours: 4 }, "hours");
  eq("oversized lunch clamped", bigLunch.netHours, 0);
  const negInputs = btc.computeTimeCardDay({ week: 1, day: "Mon", clockIn: "", clockOut: "", lunchMinutes: -30, directHours: -5 }, "hours");
  eq("negative hours clamped", negInputs.netHours, 0);
  eq("negative break clamped", negInputs.appliedBreakMinutes, 0);
  const badClock = btc.computeTimeCardDay({ week: 1, day: "Mon", clockIn: "25:99", clockOut: "17:00", lunchMinutes: 0, directHours: 0 }, "clock");
  eq("bad clock error set", badClock.error !== null, true);
  eq("bad clock netMinutes", badClock.netMinutes, 0);

  // Double-time split (65h week, OT=40, DT=60)
  const dtSplit = btc.splitWeeklyHoursAndPay(65, {
    hourlyRate: 20, overtimeThreshold: 40, overtimeMultiplier: 1.5,
    doubleTimeEnabled: true, doubleTimeThreshold: 60, doubleTimeMultiplier: 2,
  });
  eq("dt regularHours", dtSplit.regularHours, 40);
  eq("dt overtimeHours", dtSplit.overtimeHours, 20);
  eq("dt doubleTimeHours", dtSplit.doubleTimeHours, 5);
  eq("dt grossPay", dtSplit.grossPay, 1600);

  // CSV escaping & format
  eq("tc csv escape", btc.escapeCsvField('Mon, "OT"'), '"Mon, ""OT"""');
  const tcCsv = btc.buildBiweeklyTimeCardCsv(sampleDays, sampleRes);
  ok("tc csv header", tcCsv.startsWith("Week,Day,Clock In,Clock Out,Lunch (min),Net (HH:MM),Net (hrs),Overnight\r\n"));
  ok("tc csv total row", tcCsv.includes("BIWEEKLY TOTAL (FLSA)"));

  // --- Biweekly Payroll: salary ÷ 26 vs 27, pre-tax deduction order, FICA & employer FUTA ---
  const sal26 = bp.computeBiweeklyPayroll(bp.DEFAULT_SALARY_PAYROLL_INPUT);
  eq("salary 26 grossPay", sal26.grossPay, 3000);
  eq("salary 26 ficaWagesAnnual", sal26.ficaWagesAnnual, 74880); // 401k does NOT reduce FICA
  eq("salary 26 federalTaxableAnnual", sal26.federalTaxableAnnual, 54880); // 78000 - 3900 - 3120 - 16100
  eq("salary 26 employerFuta", sal26.employerFuta, 1.62); // 7000 * 0.006 / 26 = 1.615...
  eq("salary 26 employerFicaTotal", sal26.employerFicaTotal, 220.32); // 178.56 + 41.76
  eq("salary 26 employerTotalCost", sal26.employerTotalCost, 3221.94);

  const sal27 = bp.computeBiweeklyPayroll({ ...bp.DEFAULT_SALARY_PAYROLL_INPUT, payPeriodsPerYear: 27 });
  eq("salary 27 grossPay", sal27.grossPay, 2888.89);

  // High-income SS cap & Additional Medicare
  const highEarner = bp.computeBiweeklyPayroll({
    ...bp.DEFAULT_SALARY_PAYROLL_INPUT,
    annualSalary: 260_000, preTax401kPerPeriod: 0, preTaxHealthPerPeriod: 0, stateTaxRatePct: 0,
  });
  eq("high earner ssWageBaseCapped", highEarner.ssWageBaseCapped, true);
  eq("high earner addl medicare > 0", highEarner.employeeAdditionalMedicare > 0, true);

  // Hourly FLSA delegation & negative/zero/over-gross clamping
  const hourly = bp.computeBiweeklyPayroll(bp.SAMPLE_HOURLY_PAYROLL_INPUT);
  eq("hourly regularHours", hourly.regularHours, 78);
  eq("hourly overtimeHours", hourly.overtimeHours, 4);
  eq("hourly grossPay", hourly.grossPay, 2352);

  const zeroPay = bp.computeBiweeklyPayroll({
    ...bp.DEFAULT_SALARY_PAYROLL_INPUT,
    annualSalary: -5000, preTax401kPerPeriod: 999, preTaxHealthPerPeriod: 999, stateTaxRatePct: -5,
  });
  eq("neg salary clamped gross", zeroPay.grossPay, 0);
  eq("over-gross preTax clamped", zeroPay.preTaxTotal, 0);
  eq("neg salary netPay 0", zeroPay.netPay, 0);
  eq("neg salary employerTotalCost 0", zeroPay.employerTotalCost, 0);

  const bpCsv = bp.buildBiweeklyPayrollCsv(sal26);
  ok("bp csv net pay", bpCsv.includes(`Employee Biweekly Net Pay (USD),${sal26.netPay.toFixed(2)}`));
  ok("bp csv employer cost", bpCsv.includes(`Employer Biweekly True Labor Cost (USD),${sal26.employerTotalCost.toFixed(2)}`));

  // --- SEO, Meta Anti-Cannibalization, Sitemap, LLMS, Cluster, BL-189 Untouched Title/H1 & FAQ 1:1 ---
  const read = (rel) => fs.readFileSync(path.join(TARGET_ROOT, rel), "utf8");
  const sitemap = read("public/sitemap.xml");
  const llms = read("public/llms.txt");
  const cluster = read("src/components/PayrollClusterLinks.tsx");
  const metaExtra = read("src/lib/calculatorMetaExtra.ts");
  const metaCore = read("src/lib/calculatorMetaCore.ts");
  for (const slug of ["biweekly-time-card", "biweekly-payroll"]) {
    ok(`sitemap has ${slug}`, sitemap.includes(`/calculator/${slug}`));
    ok(`llms has ${slug}`, llms.includes(`/calculator/${slug}`));
    ok(`cluster has ${slug}`, cluster.includes(`"${slug}"`));
  }

  const tcMetaMatch = /BIWEEKLY_TIME_CARD_META[\s\S]*?metaTitle:\s*"([^"]+)"/.exec(metaExtra);
  const bpMetaMatch = /BIWEEKLY_PAYROLL_META[\s\S]*?metaTitle:\s*"([^"]+)"/.exec(metaExtra);
  ok("biweekly-time-card title <= 60", Boolean(tcMetaMatch && tcMetaMatch[1].length <= 60));
  ok("biweekly-time-card anti-cannibal", Boolean(tcMetaMatch && !/overtime calculator|\bpto\b/i.test(tcMetaMatch[1])));
  ok("biweekly-payroll title <= 60", Boolean(bpMetaMatch && bpMetaMatch[1].length <= 60));

  // BL-189: PT and Sales Title & H1 must remain byte-for-byte untouched
  ok("PT metaTitle preserved", metaCore.includes('metaTitle: "Physical Therapy Productivity Calculator | PT & OT"'));
  ok("PT titlePrefix preserved", metaCore.includes('titlePrefix: "Physical Therapy (PT)"'));
  ok("Sales metaTitle preserved", metaCore.includes('metaTitle: "Sales Productivity Calculator (2026): Free Sales Team Tool"'));
  ok("Sales titlePrefix preserved", metaCore.includes('titlePrefix: "Sales Pipeline & Quota"'));

  // BL-189: FAQ 1:1 verbatim match between schema & visible content
  const salesSchema = read("src/lib/schemas/faqs/sales.ts");
  const salesSeo = read("src/components/SalesProductivitySeoContent.tsx");
  const salesAnswer = "The best productivity calculator for sales teams measures three metrics together: Quota Attainment = (Actual Revenue ÷ Quota) × 100, Revenue per Rep = Closed Revenue ÷ Sales Reps, and Sales Velocity = (Opps × Win Rate % × ACV) ÷ Cycle Days, plus Sales per Selling Hour to spot CRM drag.";
  ok("sales FAQ schema sync", salesSchema.includes(salesAnswer));
  ok("sales SEO visible sync", salesSeo.includes(salesAnswer));
  ok("sales links revenue-per-employee", salesSeo.includes("/calculator/revenue-per-employee"));
  ok("sales links biweekly-payroll", salesSeo.includes("/calculator/biweekly-payroll"));

  const ptSchema = read("src/lib/schemas/faqs/physicalTherapy.ts");
  const ptSeo = read("src/components/PhysicalTherapySeoContent.tsx");
  const ptAnswer = "Most outpatient and skilled nursing clinics target 80%–85% physical therapy productivity: (Billable Minutes ÷ Paid Minutes) × 100 after subtracting unpaid lunch. Under the Medicare 8-Minute Rule, timed CPT codes earn 1 unit at 8–22 minutes, 2 at 23–37, 3 at 38–52, and 4 at 53–67 minutes.";
  ok("pt FAQ schema sync", ptSchema.includes(ptAnswer));
  ok("pt SEO visible sync", ptSeo.includes(ptAnswer));

  return assertions;
}

function runBl212Tests() {
  let n = 0;
  const ok = (label, cond) => { assert.ok(cond, `BL212 [${label}]`); n += 1; };
  const rd = (rel) => fs.readFileSync(path.join(TARGET_ROOT, rel), "utf8");
  const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
  const mainOnly = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<footer[\s\S]*?<\/footer>/gi, "").split('id="industries"')[0];
  const empAnchor = /<a\b[^>]*\bhref="\/calculator\/employee"[^>]*>Employee Productivity Calculator<\/a>/;
  ok("home Title src", rd("src/app/page.tsx").includes('const HOME_TITLE = "Productivity Calculator: 48 Free Tools, No Signup";'));
  ok("pct metaTitle src", rd("src/lib/calculatorMetaExtended.ts").includes('metaTitle: "Productivity Percentage Calculator: Shift & Lunch Break %"'));
  ok("emp metaTitle src", rd("src/lib/calculatorMetaCore.ts").includes('metaTitle: "Employee Productivity Calculator | Revenue per FTE"'));
  ok("emp FAQ maps schema", rd("src/components/EmployeeProductivitySeoContent.tsx").includes("employeeFaqs.map("));
  ok("emp AnswerCard wired", rd("src/app/calculator/[slug]/page.tsx").includes('slug === "employee" ? <EmployeeProductivityAnswerCard />'));
  for (const f of ["HomeSeoContent", "ProductivityPercentageSeoContent", "LaborProductivitySeoContent"]) ok(`${f} links /employee`, rd(`src/components/${f}.tsx`).includes('href="/calculator/employee"'));
  if (!fs.existsSync(path.join(TARGET_ROOT, "out/calculator/employee.html"))) return n;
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
