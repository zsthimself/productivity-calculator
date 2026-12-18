/**
 * @INPUT: src/lib/{calculatorMeta,calculatorMetaCore,calculatorMetaExtended,calculatorMetaExtra}.ts 与 src/lib/schemas/meta.ts（经 tsc 编译到系统临时目录后 require）；
 *          src/components/*.tsx、src/app/guides/how-to-calculate-productivity/page.tsx、src/data/industries.json 源码；
 *          out/calculator/*.html、out/guides/how-to-calculate-productivity.html、out/es.html、out/es/calculator/*.html、out/_next/static/chunks/*.js；
 *          支持 --root / --html / --src / --lib-only / --no-html / --mutation
 * @OUTPUT: 退出码 0 = 全部断言通过，非 0 = 至少一条断言失败；--mutation 在 os.tmpdir() 临时副本注入 9 个假 Bug，输出 KILLED/SURVIVED 表，
 *          核验原件 SHA-256 0 变化与 os.tmpdir() 0 残留，随后在真实 root 重跑全量断言
 * @POS: scripts/ 的离线回归测试，不进入线上 bundle；覆盖 BL-131（take-home-pay 去连字符 + 5 页 Description 120-160 + billing-units Title/H1/直答卡/5 条真实 FAQ +
 *        cleaning-services Title 54c/H1 补 sq ft per hour + time-card-with-lunch 词组 + handyman-pricing 主词落地 + welding/lawn/pressure Title/H1 +
 *        4 页图片 alt 主词）与 BL-135（guides H1 补 Productivity Formula + 内链 billing-units/cleaning-services/logistics）、
 *        全局护栏（/es noindex、rel=sponsored=0、最大 JS chunk <= 230400 bytes）与变异测试体检
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释。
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
const libOnly = flag("--lib-only");
const noHtml = flag("--no-html");
const mutationMode = flag("--mutation");

const BASE_URL = "https://productivitycalculator.work";
const MAX_CHUNK_BYTES = 230400;
const LIB_FILES = ["calculatorMeta.ts", "calculatorMetaCore.ts", "calculatorMetaExtended.ts", "calculatorMetaExtra.ts", "schemas/meta.ts"];

const META_PAGES = [
    {
        slug: "take-home-pay", keyword: "take home pay calculator", faqCount: 8, altKeyword: "take home pay calculator", density: [0.015, 0.025], requireFirst100: true, requireH2: true,
        expectedTitle: "Take Home Pay Calculator: 50-State Net Salary (2026)",
        expectedH1: "Take Home Pay Calculator: 50-State Net Salary (2026)",
        expectedDescription: "Free take home pay calculator for 2026. See net annual, monthly, biweekly and weekly pay after federal tax, FICA and state income tax in all 50 states.",
    },
    {
        slug: "handyman-pricing", keyword: "handyman pricing calculator", faqCount: 8, density: [0.015, 0.025], requireFirst100: true, requireH2: true,
        expectedTitle: "Handyman Pricing Calculator: Hourly & Flat Rate Estimator",
        expectedH1: "Handyman Pricing Calculator",
        expectedDescription: "Free handyman pricing calculator. Turn hourly rate, hours, helpers, material markup, mileage and overhead into a flat-rate quote with a minimum service fee.",
    },
    {
        slug: "billing-units", keyword: "8 minute rule billing units", faqCount: 13, altKeyword: "8 minute rule billing units", requireFirst100: true, requireH2: true,
        expectedTitle: "8 Minute Rule Billing Units Calculator & Chart (Free)",
        expectedH1: "8 Minute Rule Billing Units Calculator",
        expectedDescription: "8 minute rule billing units calculator: 55 minutes equals 4 billing units under Medicare. See the full minutes-to-units chart, rounding table and FAQ.",
    },
    {
        slug: "exempt-vs-non-exempt", keyword: "exempt vs non-exempt calculator", faqCount: 8, altKeyword: "exempt vs non-exempt calculator", requireH2: true,
        expectedTitle: "Exempt vs Non-Exempt Calculator: FLSA Salary & Duties Test",
        expectedH1: "Exempt vs Non-Exempt Calculator FLSA Salary & Duties Test",
        expectedDescription: "Free exempt vs non-exempt calculator. Check the FLSA salary basis, salary level and duties tests, compare state thresholds, and estimate overtime exposure.",
    },
    {
        slug: "lottery-tax", keyword: "lottery tax calculator", faqCount: 8, altKeyword: "lottery tax calculator", requireH2: true,
        expectedTitle: "Lottery Tax Calculator: Lump Sum vs Annuity & State Tax",
        expectedH1: "Lottery Tax Calculator",
        expectedDescription: "Free lottery tax calculator. Compare lump sum vs 30-year annuity, see 24% federal withholding against your real federal tax, and add state lottery tax.",
    },
    {
        slug: "dimensional-weight", keyword: "dimensional weight calculator", faqCount: 7, altKeyword: "dimensional weight calculator", requireH2: true,
        expectedTitle: "Dimensional Weight Calculator (DIM Weight) – in, cm, kg, lb",
        expectedH1: "Dimensional Weight Calculator (DIM Weight) – in, cm, kg, lb",
        expectedDescription: "Free dimensional weight calculator (DIM weight) in inches, centimeters, kilograms and pounds. Compare UPS, FedEx, USPS and DHL divisors and billable weight.",
    },
    {
        slug: "military-pay-2027", keyword: "military pay chart 2027", faqCount: 6, altKeyword: "military pay chart 2027",
        expectedTitle: "Military Pay Chart 2027: Raise Calculator & Pay Table",
        expectedH1: "Military Pay Chart 2027 Raise Calculator & Pay Table",
        expectedDescription: "Military pay chart 2027 projected from the 2026 DFAS table. Switch the raise assumption, compare 2026 vs 2027 by grade and years of service, and export CSV.",
    },
    {
        slug: "cleaning-services", keyword: "cleaning services productivity calculator", faqCount: 9, requireH2: true,
        expectedTitle: "Cleaning Services Productivity Calculator (ISSA Rates)",
        expectedH1: "Cleaning Services Productivity Calculator (Sq Ft Per Hour)",
        expectedDescription: "Free cleaning services productivity calculator for janitorial crews. Estimate square feet per hour, labor hours per 1,000 sq ft, and bid margins with ISSA 612.",
    },
    {
        slug: "welding", keyword: "welding productivity calculator", faqCount: 6,
        expectedTitle: "Welding Productivity Calculator | Deposition Rate & AWS",
        expectedH1: "Welding Productivity Calculator",
        expectedDescription: "Free welding productivity calculator to measure filler metal deposition rate, arc-on operating factor, joint volume consumption, and fabrication cost per foot.",
    },
    {
        slug: "lawn-mowing-cost", keyword: "lawn mowing cost calculator", faqCount: 8, titleKeywordFirst: true,
        expectedTitle: "Lawn Mowing Cost Calculator: Price Per Acre & Sq Ft",
        expectedH1: "Lawn Mowing Cost Calculator",
        expectedDescription: "Free lawn mowing cost calculator. Quote lawns per square foot or acre with grass height, slope and obstacle multipliers, add-ons and season discounts.",
    },
    {
        slug: "pressure-washing-pricing", keyword: "pressure washing pricing calculator", faqCount: 6, titleKeywordFirst: true,
        expectedTitle: "Pressure Washing Pricing Calculator: Cost Per Sq Ft",
        expectedH1: "Pressure Washing Pricing Calculator",
        expectedDescription: "Free pressure washing pricing calculator. Quote driveways, soft wash siding, decks, and roofs per sq ft with minimum charge math.",
    },
];

const TIME_CARD = {
    slug: "time-card-with-lunch",
    expectedTitle: "Time Card Calculator with Lunch Break: Weekly Hours & Pay",
    expectedH1: "Time Card Calculator with Lunch",
    expectedDescription: "Free time card calculator with lunch break deduction. Enter daily clock-in, clock-out, and meal minutes to total regular hours, overtime, and weekly pay.",
    phrase: "time card with lunch",
    mainPhrase: "time card calculator with lunch",
    density: [0.015, 0.025],
    h2: "How a time card with lunch handles unpaid meal minutes",
};

const GUIDE = {
    rel: "guides/how-to-calculate-productivity",
    expectedTitle: "How to Calculate Productivity: Formula & 3 Examples",
    h1Phrase: "productivity formula",
    links: ["/calculator/billing-units", "/calculator/cleaning-services", "/calculator/logistics"],
};

// BL-155：首页 HTML 体积 / 三页压词数 / 餐饮 FAQ 1:1 / 挂卡 5 页集群互链与直答 / guides 问句式 H2
const BL155 = {
    wordLimit: 1800, wordPages: ["take-home-pay", "billing-units", "restaurant"], homeMaxBytes: 172000, homeHeadingMin: 0.8,
    cluster: ["time-card-with-lunch", "overtime-pay", "pto-accrual", "cost-of-an-employee", "shift-differential"], adjacent: ["take-home-pay", "exempt-vs-non-exempt"],
    tdk: {
        "time-card-with-lunch": ["Time Card Calculator with Lunch Break: Weekly Hours & Pay", "Time Card Calculator with Lunch"], "overtime-pay": ["Overtime Pay & Time and a Half Calculator (1.5x & 2x Rate)", "Overtime Pay & Time and a Half Calculator"],
        "pto-accrual": ["PTO Accrual Calculator: Paid Time Off Per Pay Period & Hr", "PTO Accrual Calculator"], "cost-of-an-employee": ["Cost of an Employee Calculator | True Loaded Cost", "Cost of an Employee Calculator"],
        "shift-differential": ["Shift Differential Calculator | Night & Weekend Pay", "Shift Differential Calculator"],
    },
};

const BILLING_FAQ_TARGETS = [
    { label: "units is 55 minutes reimbursement", test: (q) => /55 minutes/i.test(q) && /reimbursement/i.test(q) },
    { label: "units is 55 minutes medicare billing", test: (q) => /55 minutes/i.test(q) && /medicare billing/i.test(q) },
    { label: "how many units is 55 minutes", test: (q) => /^how many units is 55 minutes\?$/i.test(q.trim()) },
    { label: "8-minute rule cheat sheet", test: (q) => /8-minute rule cheat sheet/i.test(q) },
    { label: "how many units is 23 minutes", test: (q) => /^how many units is 23 minutes\?$/i.test(q.trim()) },
];

const MODIFIED_SOURCES = [
    "src/lib/calculatorMetaCore.ts", "src/lib/calculatorMetaExtended.ts", "src/lib/calculatorMetaExtra.ts", "src/lib/schemas/meta.ts",
    "src/lib/schemas/faqs/billingUnits.ts", "src/lib/schemas/faqs/takeHomePay.ts", "src/lib/schemas/faqs/handymanPricing.ts",
    "src/components/TakeHomePaySeoContent.tsx", "src/components/TakeHomePayCalculator.tsx",
    "src/components/HandymanPricingSeoContent.tsx", "src/components/HandymanPricingCalculator.tsx",
    "src/components/BillingUnitsAnswerCard.tsx", "src/components/BillingUnitsSeoContent.tsx",
    "src/components/ExemptStatusSeoContent.tsx", "src/components/LotteryTaxSeoContent.tsx",
    "src/components/DimensionalWeightSeoContent.tsx", "src/components/MilitaryPay2027SeoContent.tsx",
    "src/components/CleaningServicesProductivitySeoContent.tsx", "src/components/TimeCardWithLunchSeoContent.tsx",
    "src/app/guides/how-to-calculate-productivity/page.tsx", "src/data/industries.json",
    "src/app/page.tsx", "src/app/globals.css", "src/components/HomeSeoContent.tsx", "src/components/IndustryList.tsx",
    "src/components/PayrollClusterLinks.tsx", "src/components/RestaurantProductivitySeoContent.tsx", "src/components/OvertimePaySeoContent.tsx",
    "src/components/PtoAccrualSeoContent.tsx", "src/components/CostOfAnEmployeeSeoContent.tsx", "src/components/ShiftDifferentialSeoContent.tsx",
    "src/lib/takeHomePay.ts", "src/lib/schemas/faqs/restaurant.ts", "public/images/handyman-pricing-formula.svg",
];

const MUTATION_SOURCES = [...MODIFIED_SOURCES.filter((rel) => !rel.startsWith("src/lib/")), "src/lib/calculatorMetaExtra.ts", "src/lib/calculatorMetaCore.ts", "src/lib/calculatorMetaExtended.ts", "src/lib/schemas/faqs/billingUnits.ts"];

/* ==================== Mutation audit (SOP-13 §2, temp-copy only) ==================== */

const MUTATIONS = [
    { id: "M1", label: "take-home-pay Title 改回带连字符 Take-Home Pay Calculator", file: "src/lib/calculatorMetaExtra.ts", from: 'metaTitle: "Take Home Pay Calculator: 50-State Net Salary (2026)",', to: 'metaTitle: "Take-Home Pay Calculator: 50-State Net Salary (2026)",' },
    { id: "M2", label: "lottery-tax Description 撑回 178 字符超长版", file: "src/lib/calculatorMetaExtra.ts", from: '"Free lottery tax calculator. Compare lump sum vs 30-year annuity, see 24% federal withholding against your real federal tax, and add state lottery tax.",', to: '"Free lottery tax calculator. Compare lump sum vs 30-year annuity, see 24% federal withholding against your real federal tax, add state lottery tax, and export the 50-state table.",' },
    { id: "M3", label: "billing-units 删除 55 minutes medicare billing FAQ", file: "out/calculator/billing-units.html", from: "How many units is 55 minutes for Medicare billing?", to: "How many units is 55 minutes for a claim?", all: true },
    { id: "M4", label: "time-card-with-lunch 破坏完整词组 time card with lunch", file: "out/calculator/time-card-with-lunch.html", from: "time card with lunch", to: "timecard with lunch", all: true },
    { id: "M5", label: "cleaning-services Title 撑回 70 字符旧版", file: "src/lib/calculatorMetaCore.ts", from: 'metaTitle: "Cleaning Services Productivity Calculator (ISSA Rates)",', to: 'metaTitle: "Cleaning Services Productivity Calculator: ISSA Rates & Sq Ft per Hour",' },
    { id: "M6", label: "guides H1 去掉 Productivity Formula 词组", file: "src/app/guides/how-to-calculate-productivity/page.tsx", from: "Productivity Formula: How to Calculate Productivity Step-by-Step", to: "How to Calculate Productivity" },
    { id: "M7", label: "welding H1 退回宽词 Welding & Fabrication Productivity Calculator", file: "src/lib/calculatorMetaCore.ts", from: 'titlePrefix: "Welding",', to: 'titlePrefix: "Welding & Fabrication",' },
    { id: "M8", label: "billing-units H1 改回问句 How Many Units Is 55 Minutes?", file: "src/lib/calculatorMetaExtended.ts", from: 'titlePrefix: "8 Minute Rule Billing Units Calculator",', to: 'titlePrefix: "How Many Units Is 55 Minutes?",' },
    { id: "M9", label: "out/calculator/logistics.html 注入 rel=sponsored（全局护栏回归）", file: "out/calculator/logistics.html", from: '<article class="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed">', to: '<a rel="sponsored" href="https://example.com">sponsored</a><article class="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed">' },
    { id: "M10", label: "take-home-pay 正文回涨 60 词突破 1800 词红线", edits: [{ file: "out/calculator/take-home-pay.html", from: "Frequently Asked Questions</h2>", to: "Frequently Asked Questions</h2><p>" + "word ".repeat(60) + "</p>" }] },
    { id: "M11", label: "首页 61 张 industry-chip 回填 300 字符长类串撑破体积预算", edits: [{ file: "out/index.html", from: 'class="industry-chip"', to: 'class="industry-chip ' + "x".repeat(300) + '"', all: true }] },
    { id: "M12", label: "首页 3 个 H2 去掉 Productivity/Calculator 词族跌破 80% 覆盖", edits: [{ file: "out/index.html", from: "Popular Industry Productivity Calculators", to: "Popular Industry Tools", all: true }, { file: "out/index.html", from: "Tax-Season, Analytical &amp; Rehab Calculators", to: "Tax-Season, Analytical &amp; Rehab Tools", all: true }, { file: "out/index.html", from: "What Is Productivity? Formula Behind This Productivity Calculator", to: "What Is Output? Formula Behind This Tool", all: true }] },
    { id: "M13", label: "restaurant 可见 FAQ 文案与 FAQPage JSON-LD 失配", edits: [{ file: "out/calculator/restaurant.html", from: "<span>What is the difference between RevPASH and RevPAR?</span>", to: "<span>How does RevPASH differ from RevPAR?</span>" }] },
    { id: "M14", label: "shift-differential 断掉 cost-of-an-employee cluster 互链", edits: [{ file: "out/calculator/shift-differential.html", from: 'href="/calculator/cost-of-an-employee"', to: 'href="/calculator/holiday-pay"', all: true }] },
    { id: "M15", label: "handyman-pricing 公式图 alt 去掉 handyman pricing calculator", edits: [{ file: "out/calculator/handyman-pricing.html", from: 'alt="Handyman pricing calculator formula diagram', to: 'alt="Pricing formula diagram' }] },
    { id: "M16", label: "guides 问句式 H2 回退成旧标题", edits: [{ file: "out/guides/how-to-calculate-productivity.html", from: "What Is the Productivity Formula? Output ÷ Input Explained", to: "The Universal Productivity Formula (Output ÷ Input)", all: true }, { file: "out/guides/how-to-calculate-productivity.html", from: "How to Calculate Productivity: 4 Worked Examples (Labor, Shift %, Multifactor, Team)", to: "4 Worked Examples: Labor, Shift Percentage, Multifactor, and Team Output", all: true }] },
];

const sha256 = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");

function copyDir(source, destination) {
    fs.mkdirSync(destination, { recursive: true });
    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
        const from = path.join(source, entry.name);
        const to = path.join(destination, entry.name);
        if (entry.isDirectory()) copyDir(from, to);
        else fs.copyFileSync(from, to);
    }
}

function copyHtmlTree(sourceOut, destOut) {
    const chunksDirRel = path.join("_next", "static", "chunks");
    const chunksPrefix = chunksDirRel + path.sep;
    const walk = (current) => {
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
            const from = path.join(current, entry.name);
            const rel = path.relative(sourceOut, from);
            if (entry.isDirectory()) {
                if (rel === chunksDirRel || rel.startsWith(chunksPrefix) || entry.name === "images") copyDir(from, path.join(destOut, rel));
                else walk(from);
                continue;
            }
            if (entry.name.endsWith(".html")) {
                fs.mkdirSync(path.dirname(path.join(destOut, rel)), { recursive: true });
                fs.copyFileSync(from, path.join(destOut, rel));
            }
        }
    };
    walk(sourceOut);
}

function runMutationAudit() {
    const scriptPath = path.resolve(process.argv[1]);
    const watchFiles = [...MODIFIED_SOURCES, "public/llms.txt", "public/sitemap.xml"];
    const snapshots = new Map();
    for (const rel of watchFiles) {
        const filePath = path.join(root, rel);
        if (fs.existsSync(filePath)) snapshots.set(rel, sha256(fs.readFileSync(filePath, "utf8")));
    }

    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "bl131-bl135-mut-"));
    const rows = [];
    let killed = 0;
    try {
        copyDir(path.join(root, "src", "lib"), path.join(tempRoot, "src", "lib"));
        for (const rel of MUTATION_SOURCES) {
            if (rel.startsWith("src/lib/")) continue;
            fs.mkdirSync(path.dirname(path.join(tempRoot, rel)), { recursive: true });
            fs.copyFileSync(path.join(root, rel), path.join(tempRoot, rel));
        }
        copyHtmlTree(htmlDir, path.join(tempRoot, "out"));
        execFileSync(process.execPath, [scriptPath, "--root", tempRoot], { cwd: root, stdio: "pipe" });

        for (const mutation of MUTATIONS) {
            const edits = mutation.edits ?? [{ file: mutation.file, from: mutation.from, to: mutation.to, all: mutation.all }];
            const originals = new Map();
            let status = "SURVIVED";
            let detail = "suite still passed with the bug injected";
            try {
                let invalid = "";
                for (const edit of edits) {
                    const targetPath = path.join(tempRoot, edit.file);
                    if (!originals.has(targetPath)) originals.set(targetPath, fs.readFileSync(targetPath, "utf8"));
                    const current = fs.readFileSync(targetPath, "utf8");
                    const occurrences = current.split(edit.from).length - 1;
                    if (occurrences < 1 || (!edit.all && occurrences !== 1)) { invalid = `pattern matched ${occurrences} times in ${edit.file}`; break; }
                    fs.writeFileSync(targetPath, edit.all ? current.split(edit.from).join(edit.to) : current.replace(edit.from, edit.to), "utf8");
                }
                if (invalid) {
                    status = "INVALID";
                    detail = invalid;
                } else {
                    try {
                        execFileSync(process.execPath, [scriptPath, "--root", tempRoot], { cwd: root, stdio: "pipe" });
                    } catch (error) {
                        status = "KILLED";
                        const stderr = error.stderr ? error.stderr.toString() : "";
                        const lines = stderr.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith("- "));
                        detail = lines.length > 0 ? lines[0].slice(0, 150) : "non-zero exit";
                    }
                }
            } finally {
                for (const [targetPath, original] of originals.entries()) fs.writeFileSync(targetPath, original, "utf8");
            }
            if (status === "KILLED") killed += 1;
            rows.push({ id: mutation.id, label: mutation.label, status, detail });
        }
    } finally {
        fs.rmSync(tempRoot, { recursive: true, force: true });
    }

    console.log("\n=== Mutation audit (SOP-13 §2, temp-copy only) ===");
    for (const row of rows) console.log(`| ${row.id} | ${row.label} | ${row.status} | ${row.detail} |`);
    console.log(`MUTATION AUDIT: KILLED ${killed}/${MUTATIONS.length}`);
    let residueClean = true;
    for (const [relativePath, originalHash] of snapshots.entries()) {
        if (sha256(fs.readFileSync(path.join(root, relativePath), "utf8")) !== originalHash) {
            residueClean = false;
            console.error(`RESIDUE DETECTED in ${relativePath}`);
        }
    }
    console.log(`0 residue check: ${residueClean ? "clean (all originals byte-identical to pre-audit SHA-256)" : "FAILED"}`);
    const leftover = fs.readdirSync(os.tmpdir()).filter((name) => name.startsWith("bl131-bl135-mut-"));
    console.log(`0 temp residue check: ${leftover.length === 0 ? "clean (os.tmpdir has 0 bl131-bl135-mut-* entries)" : `FAILED (${leftover.join(", ")})`}`);
    if (!residueClean || leftover.length > 0) process.exit(1);
    if (killed < MUTATIONS.length) {
        console.error(`\nSURVIVED or INVALID mutations: ${MUTATIONS.length - killed}`);
        process.exit(1);
    }
    execFileSync(process.execPath, [scriptPath, "--root", root], { cwd: root, stdio: "inherit" });
    console.log("post-restore suite: OK");
    process.exit(0);
}

if (mutationMode) runMutationAudit();

/* ==================== Compile pure TS modules into a temp dir ==================== */

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "bl131-bl135-verify-"));
const tscCandidates = [path.join(process.cwd(), "node_modules", "typescript", "bin", "tsc"), path.join(root, "node_modules", "typescript", "bin", "tsc")];
const tsc = tscCandidates.find((candidate) => fs.existsSync(candidate)) ?? tscCandidates[0];
execFileSync(process.execPath, [tsc, "--module", "commonjs", "--target", "es2022", "--moduleResolution", "node", "--strict", "--skipLibCheck", "--outDir", outDir, ...LIB_FILES.map((file) => path.join(srcDir, file))], { stdio: "inherit" });
fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "commonjs" }));
const require = createRequire(import.meta.url);
const calculatorMeta = require(path.join(outDir, "calculatorMeta.js"));
const metaSchema = require(path.join(outDir, "schemas", "meta.js"));

let passed = 0;
const failures = [];
function check(name, actual, expected) {
    if (JSON.stringify(actual) === JSON.stringify(expected)) passed += 1;
    else failures.push(`${name}: expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
}
function checkTrue(name, value) { check(name, Boolean(value), true); }
function truthy(pairs) { for (const [name, value] of pairs) checkTrue(name, value); }

/* ==================== Source-level assertions ==================== */

function checkSources() {
    const registry = calculatorMeta.INDUSTRY_SUITE_META;
    for (const page of META_PAGES) {
        const meta = registry[page.slug];
        const schemaMeta = metaSchema.getIndustryMeta(page.slug, "fallback", "fallback");
        const description = meta ? meta.metaDescription : "";
        const title = meta ? meta.metaTitle : "";
        const h1 = meta ? `${meta.titlePrefix} ${meta.titleSuffix ?? "Productivity Calculator"}`.trim() : "";
        const keywordIndex = description.toLowerCase().indexOf(page.keyword);
        truthy([
            [`meta ${page.slug}: registered in INDUSTRY_SUITE_META`, Boolean(meta)],
            [`meta ${page.slug}: metaTitle exact`, title === page.expectedTitle],
            [`meta ${page.slug}: metaTitle <= 60 chars (${title.length})`, title.length <= 60],
            [`meta ${page.slug}: metaDescription exact`, description === page.expectedDescription],
            [`meta ${page.slug}: metaDescription 120-160 chars (${description.length})`, description.length >= 120 && description.length <= 160],
            [`meta ${page.slug}: keyword "${page.keyword}" inside first 110 chars (index ${keywordIndex})`, keywordIndex >= 0 && keywordIndex < 110],
            [`meta ${page.slug}: H1 exact`, h1 === page.expectedH1],
            [`schemas/meta ${page.slug}: description synced`, schemaMeta.description === page.expectedDescription],
        ]);
    }
    const takeHome = registry["take-home-pay"];
    if (takeHome) {
        const surface = [takeHome.badgeText, takeHome.titlePrefix, takeHome.titleSuffix, takeHome.subtitle, takeHome.metaTitle, takeHome.metaDescription, ...takeHome.keywords].join(" ");
        truthy([
            ["meta take-home-pay: no hyphenated take-home in badge/title/H1/subtitle/desc/keywords", !surface.toLowerCase().includes("take-home")],
            ["meta take-home-pay: subtitle contains take home pay calculator", takeHome.subtitle.toLowerCase().includes("take home pay calculator")],
        ]);
    }
    const billing = registry["billing-units"];
    if (billing) {
        truthy([
            ["meta billing-units: subtitle contains 8 minute rule billing units", billing.subtitle.toLowerCase().includes("8 minute rule billing units")],
            ["meta billing-units: keywords include units is 55 minutes reimbursement", billing.keywords.includes("units is 55 minutes reimbursement")],
            ["meta billing-units: keywords include 8-minute rule cheat sheet", billing.keywords.includes("8-minute rule cheat sheet")],
        ]);
    }
    const handyman = registry["handyman-pricing"];
    if (handyman) truthy([["meta handyman-pricing: subtitle contains handyman pricing calculator", handyman.subtitle.toLowerCase().includes("handyman pricing calculator")]]);
    const timeCard = registry["time-card-with-lunch"];
    if (timeCard) {
        truthy([
            ["meta time-card-with-lunch: subtitle contains time card with lunch", timeCard.subtitle.toLowerCase().includes(TIME_CARD.phrase)],
            ["meta time-card-with-lunch: Title unchanged", timeCard.metaTitle === TIME_CARD.expectedTitle],
            ["meta time-card-with-lunch: Description unchanged", timeCard.metaDescription === TIME_CARD.expectedDescription],
            ["meta time-card-with-lunch: H1 unchanged", `${timeCard.titlePrefix} ${timeCard.titleSuffix ?? "Productivity Calculator"}`.trim() === TIME_CARD.expectedH1],
        ]);
    }

    const codeSources = MODIFIED_SOURCES.filter((rel) => rel.endsWith(".ts") || rel.endsWith(".tsx"));
    for (const rel of codeSources) {
        const filePath = path.join(root, rel);
        const exists = fs.existsSync(filePath);
        const text = exists ? fs.readFileSync(filePath, "utf8") : "";
        const lines = text.split(/\r?\n/).length;
        const hasContract = (token) => text.includes(`[${token}]`) || text.includes(`@${token}:`);
        truthy([
            [`source ${rel}: exists`, exists],
            [`source ${rel}: <= 800 lines (${lines})`, lines <= 800],
            [`source ${rel}: [INPUT]/[OUTPUT]/[POS] contract header`, hasContract("INPUT") && hasContract("OUTPUT") && hasContract("POS")],
            [`source ${rel}: no eslint-disable`, !text.includes("eslint-disable")],
            [`source ${rel}: no @ts-ignore`, !text.includes("@ts-ignore")],
        ]);
    }

    const read = (rel) => {
        const p = path.join(root, rel);
        return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
    };
    const timeCardSrc = read("src/components/TimeCardWithLunchSeoContent.tsx");
    const guidesSrc = read("src/app/" + GUIDE.rel + "/page.tsx");
    const billingFaqSrc = read("src/lib/schemas/faqs/billingUnits.ts");
    const billingCardSrc = read("src/components/BillingUnitsAnswerCard.tsx");
    const billingSeoSrc = read("src/components/BillingUnitsSeoContent.tsx");
    const takeHomeSeoSrc = read("src/components/TakeHomePaySeoContent.tsx");
    const handymanSeoSrc = read("src/components/HandymanPricingSeoContent.tsx");
    const industries = JSON.parse(read("src/data/industries.json") || "[]");
    const takeHomeIndustry = industries.find((item) => item.slug === "take-home-pay");
    truthy([
        ["source TimeCard: first paragraph contains time card with lunch", timeCardSrc.includes('<strong className="text-white">time card with lunch</strong>')],
        ["source TimeCard: H2 contains time card with lunch", timeCardSrc.includes(TIME_CARD.h2)],
        ["source TimeCard: keeps time card calculator with lunch phrase", timeCardSrc.includes("time card calculator with lunch")],
        ["source guides: H1 contains Productivity Formula", guidesSrc.includes("Productivity Formula: How to Calculate Productivity Step-by-Step")],
        ["source guides: Title constant unchanged", guidesSrc.includes('const GUIDE_TITLE = "How to Calculate Productivity: Formula & 3 Examples";')],
        [`source guides: link to ${GUIDE.links[0]}`, guidesSrc.includes(`href="${GUIDE.links[0]}"`)],
        [`source guides: link to ${GUIDE.links[1]}`, guidesSrc.includes(`href="${GUIDE.links[1]}"`)],
        [`source guides: link to ${GUIDE.links[2]}`, guidesSrc.includes(`href="${GUIDE.links[2]}"`)],
        ["source billing-units FAQ: 55 minutes reimbursement entry", billingFaqSrc.includes("How many units is 55 minutes for insurance reimbursement?")],
        ["source billing-units FAQ: how many units is 55 minutes entry", billingFaqSrc.includes('question: "How many units is 55 minutes?"')],
        ["source billing-units FAQ: 8-minute rule cheat sheet entry", billingFaqSrc.includes("What is the 8-minute rule cheat sheet?")],
        ["source billing-units FAQ: 55 minutes medicare billing entry", billingFaqSrc.includes("How many units is 55 minutes for Medicare billing?")],
        ["source billing-units FAQ: 23 minutes entry", billingFaqSrc.includes("How many units is 23 minutes?")],
        ["source billing-units answer card: 55 minutes = 4 billing units", billingCardSrc.includes("55 minutes = 4 billing units")],
        ["source billing-units answer card: rounding table caption", billingCardSrc.includes("8 Minute Rule Billing Units rounding table")],
        ["source billing-units SEO: H2 chart contains 8 Minute Rule Billing Units", billingSeoSrc.includes("8 Minute Rule Billing Units Chart (1 to 10 Units)")],
        ["source billing-units SEO: renders FAQ from billingUnitsFaqs", billingSeoSrc.includes("billingUnitsFaqs.map")],
        ["source take-home-pay SEO: no hyphenated Take-Home Pay", !takeHomeSeoSrc.includes("Take-Home Pay") && !takeHomeSeoSrc.includes("take-home pay")],
        ["source take-home-pay SEO: H2 Take Home Pay Calculator: How Each State Withholds", takeHomeSeoSrc.includes("Take Home Pay Calculator: How Each State Withholds")],
        ["source take-home-pay SEO: image alt contains keyword", takeHomeSeoSrc.includes("Take Home Pay Calculator formula diagram")],
        ["source handyman-pricing SEO: H2 contains handyman pricing calculator", handymanSeoSrc.includes("How the Handyman Pricing Calculator Builds a Quote")],
        ["source handyman-pricing SEO: first paragraph contains keyword", handymanSeoSrc.includes("This handyman pricing calculator builds a flat-rate quote")],
        ["industries.json take-home-pay: title unhyphenated", Boolean(takeHomeIndustry) && takeHomeIndustry.title === "Take Home Pay Calculator"],
        ["industries.json take-home-pay: name unhyphenated", Boolean(takeHomeIndustry) && takeHomeIndustry.name === "Take Home Pay"],
    ]);
}

checkSources();

/* ==================== Build artifact (SSR HTML) assertions ==================== */

const readText = (filePath) => fs.readFileSync(filePath, "utf8");
const countOccurrences = (haystack, needle) => haystack.split(needle).length - 1;
const decodeEntities = (text) => text.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
function stripText(html) {
    return decodeEntities(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}
function extractTitle(html) { const match = html.match(/<title>([^<]*)<\/title>/); return match ? decodeEntities(match[1]).trim() : ""; }
function extractH1(html) { const match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/); return match ? stripText(match[1]) : ""; }
function extractMetaDescription(html) { const match = html.match(/<meta name="description" content="([^"]*)"/); return match ? decodeEntities(match[1]) : ""; }
function extractCanonical(html) { const match = html.match(/<link rel="canonical" href="([^"]*)"/); return match ? decodeEntities(match[1]) : ""; }
function extractRobots(html) { const match = html.match(/<meta name="robots" content="([^"]*)"/); return match ? match[1].toLowerCase() : ""; }
function extractJsonLdBlocks(html) {
    const blocks = [];
    const re = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = re.exec(html))) {
        try {
            const parsed = JSON.parse(match[1]);
            if (Array.isArray(parsed)) blocks.push(...parsed);
            else blocks.push(parsed);
        } catch {
            // ignore malformed JSON-LD blocks
        }
    }
    return blocks;
}
function extractHeadings(html, tag) {
    const rows = [];
    const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "gi");
    let match;
    while ((match = re.exec(html))) rows.push(stripText(match[1]));
    return rows;
}
function extractAlts(html) {
    const rows = [];
    const re = /alt="([^"]*)"/gi;
    let match;
    while ((match = re.exec(html))) rows.push(decodeEntities(match[1]));
    return rows;
}
function keywordDensity(html, phrase) {
    const text = stripText(html);
    const words = text.split(/\s+/).filter(Boolean);
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const occurrences = (text.match(new RegExp(escaped, "gi")) || []).length;
    const phraseWords = phrase.split(/\s+/).length;
    return { occurrences, words: words.length, density: words.length > 0 ? (occurrences * phraseWords) / words.length : 0 };
}
function walkFiles(dir, extension, sink) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkFiles(full, extension, sink);
        else if (entry.name.endsWith(extension)) sink.push(full);
    }
}

function checkMetaPages() {
    for (const page of META_PAGES) {
        const filePath = path.join(htmlDir, "calculator", `${page.slug}.html`);
        if (!fs.existsSync(filePath)) {
            failures.push(`html: missing ${filePath}`);
            continue;
        }
        const html = readText(filePath);
        const title = extractTitle(html);
        const h1 = extractH1(html);
        const description = extractMetaDescription(html);
        const canonical = extractCanonical(html);
        const robots = extractRobots(html);
        const blocks = extractJsonLdBlocks(html);
        const webApp = blocks.find((block) => block["@type"] === "WebApplication");
        const breadcrumb = blocks.find((block) => block["@type"] === "BreadcrumbList");
        const faq = blocks.find((block) => block["@type"] === "FAQPage");
        const questions = faq && Array.isArray(faq.mainEntity) ? faq.mainEntity.map((item) => item.name) : [];
        const h2s = extractHeadings(html, "h2");
        const keywordIndex = description.toLowerCase().indexOf(page.keyword);
        truthy([
            [`html ${page.slug}: title exact`, title === page.expectedTitle],
            [`html ${page.slug}: title <= 60 chars (${title.length})`, title.length <= 60],
            [`html ${page.slug}: h1 exact`, h1 === page.expectedH1],
            [`html ${page.slug}: exactly one h1`, countOccurrences(html, "<h1") === 1],
            [`html ${page.slug}: canonical self`, canonical === `${BASE_URL}/calculator/${page.slug}`],
            [`html ${page.slug}: meta description exact`, description === page.expectedDescription],
            [`html ${page.slug}: meta description 120-160 chars (${description.length})`, description.length >= 120 && description.length <= 160],
            [`html ${page.slug}: keyword "${page.keyword}" inside first 110 chars (index ${keywordIndex})`, keywordIndex >= 0 && keywordIndex < 110],
            [`html ${page.slug}: WebApplication JSON-LD valid`, Boolean(webApp) && webApp.description === page.expectedDescription],
            [`html ${page.slug}: BreadcrumbList JSON-LD present`, Boolean(breadcrumb) && Array.isArray(breadcrumb.itemListElement)],
            [`html ${page.slug}: FAQPage JSON-LD Question count = ${page.faqCount} (${questions.length})`, Boolean(faq) && questions.length === page.faqCount],
            [`html ${page.slug}: indexable (no noindex)`, !robots.includes("noindex")],
            [`html ${page.slug}: no rel=sponsored`, !html.includes('rel="sponsored"')],
        ]);
        if (page.requireH2) truthy([[`html ${page.slug}: an H2 contains "${page.keyword}"`, h2s.some((heading) => heading.toLowerCase().includes(page.keyword))]]);
        if (page.requireFirst100) {
            const first100 = stripText(html).split(/\s+/).slice(0, 100).join(" ").toLowerCase();
            truthy([[`html ${page.slug}: first 100 words contain "${page.keyword}"`, first100.includes(page.keyword)]]);
        }
        if (page.altKeyword) {
            const alts = extractAlts(html);
            truthy([[`html ${page.slug}: an image alt contains "${page.altKeyword}"`, alts.some((alt) => alt.toLowerCase().includes(page.altKeyword))]]);
        }
        if (page.density) {
            const stats = keywordDensity(html, page.keyword);
            truthy([[`html ${page.slug}: keyword density ${(stats.density * 100).toFixed(2)}% within 1.5-2.5% (${stats.occurrences} occurrences / ${stats.words} words)`, stats.density >= page.density[0] && stats.density <= page.density[1]]]);
        }
        if (page.titleKeywordFirst) {
            const lowerTitle = title.toLowerCase();
            const keywordPos = lowerTitle.indexOf(page.keyword);
            const sqftPos = lowerTitle.indexOf("sq ft");
            truthy([
                [`html ${page.slug}: title leads with "${page.keyword}" (index ${keywordPos})`, keywordPos === 0],
                [`html ${page.slug}: "sq ft" sits after the main keyword (index ${sqftPos})`, sqftPos > keywordPos],
            ]);
        }
        if (page.slug === "take-home-pay") {
            truthy([
                ["html take-home-pay: no hyphenated take-home pay phrase", !html.toLowerCase().includes("take-home pay")],
                ["html take-home-pay: no Take-Home Pay Calculator anywhere", !html.toLowerCase().includes("take-home pay calculator")],
                ["html take-home-pay: H2 Take Home Pay Calculator: How Each State Withholds", h2s.includes("Take Home Pay Calculator: How Each State Withholds")],
            ]);
        }
    }
}

function checkBillingUnits() {
    const filePath = path.join(htmlDir, "calculator", "billing-units.html");
    if (!fs.existsSync(filePath)) {
        failures.push(`html: missing ${filePath}`);
        return;
    }
    const html = readText(filePath);
    const blocks = extractJsonLdBlocks(html);
    const faq = blocks.find((block) => block["@type"] === "FAQPage");
    const schemaQuestions = faq && Array.isArray(faq.mainEntity) ? faq.mainEntity.map((item) => item.name) : [];
    const visibleQuestions = [];
    const re = /<h3 class="font-bold text-white mb-2 text-base">([\s\S]*?)<\/h3>/gi;
    let match;
    while ((match = re.exec(html))) visibleQuestions.push(stripText(match[1]));
    const h2Index = html.indexOf("8 Minute Rule Billing Units Chart (1 to 10 Units)");
    const nextH2 = h2Index > -1 ? html.indexOf("<h2", h2Index + 10) : -1;
    const chartSegment = h2Index > -1 ? html.slice(h2Index, nextH2 > 0 ? nextH2 : h2Index + 20000) : "";
    truthy([
        ["html billing-units: H1 is 8 Minute Rule Billing Units Calculator", extractH1(html) === "8 Minute Rule Billing Units Calculator"],
        ["html billing-units: Title is 8 Minute Rule Billing Units Calculator & Chart (Free)", extractTitle(html) === "8 Minute Rule Billing Units Calculator & Chart (Free)"],
        ["html billing-units: H2 8 Minute Rule Billing Units Chart present", h2Index > -1],
        ["html billing-units: conversion table sits under the 8 Minute Rule Billing Units Chart H2", chartSegment.includes("<table") && chartSegment.includes("10 Units")],
        ["html billing-units: answer card direct answer 55 minutes = 4 billing units", html.includes("55 minutes = 4 billing units")],
        ["html billing-units: answer card rounding table caption", html.includes("8 Minute Rule Billing Units rounding table")],
        ["html billing-units: answer card highlights 55-minute row", html.includes('data-highlight="55-minutes-4-units"')],
        [`html billing-units: FAQPage has 13 questions (${schemaQuestions.length})`, schemaQuestions.length === 13],
        [`html billing-units: visible FAQ has 13 questions (${visibleQuestions.length})`, visibleQuestions.length === 13],
        ["html billing-units: FAQPage + WebApplication + BreadcrumbList all present", ["FAQPage", "WebApplication", "BreadcrumbList"].every((type) => blocks.some((block) => block["@type"] === type))],
    ]);
    for (const target of BILLING_FAQ_TARGETS) {
        truthy([
            [`html billing-units: FAQPage covers "${target.label}"`, schemaQuestions.some(target.test)],
            [`html billing-units: visible FAQ covers "${target.label}"`, visibleQuestions.some(target.test)],
        ]);
    }
}

function checkTimeCard() {
    const filePath = path.join(htmlDir, "calculator", `${TIME_CARD.slug}.html`);
    if (!fs.existsSync(filePath)) {
        failures.push(`html: missing ${filePath}`);
        return;
    }
    const html = readText(filePath);
    const sectionStart = html.indexOf('<section class="mt-14');
    const sectionEnd = sectionStart > -1 ? html.indexOf("</section>", sectionStart) : -1;
    const sectionHtml = sectionStart > -1 && sectionEnd > -1 ? html.slice(sectionStart, sectionEnd) : "";
    const firstParagraph = stripText((sectionHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1] ?? "");
    const h2s = extractHeadings(sectionHtml, "h2");
    const mainStats = keywordDensity(html, TIME_CARD.mainPhrase);
    truthy([
        ["html time-card: title unchanged", extractTitle(html) === TIME_CARD.expectedTitle],
        ["html time-card: h1 unchanged", extractH1(html) === TIME_CARD.expectedH1],
        ["html time-card: meta description unchanged", extractMetaDescription(html) === TIME_CARD.expectedDescription],
        ["html time-card: exactly one h1", countOccurrences(html, "<h1") === 1],
        ["html time-card: canonical unchanged", extractCanonical(html) === `${BASE_URL}/calculator/${TIME_CARD.slug}`],
        [`html time-card: SEO first paragraph contains "${TIME_CARD.phrase}"`, firstParagraph.toLowerCase().includes(TIME_CARD.phrase)],
        [`html time-card: SEO first paragraph still contains "${TIME_CARD.mainPhrase}"`, firstParagraph.toLowerCase().includes(TIME_CARD.mainPhrase)],
        [`html time-card: an H2 contains "${TIME_CARD.phrase}"`, h2s.some((heading) => heading.toLowerCase().includes(TIME_CARD.phrase))],
        [`html time-card: H2 "${TIME_CARD.h2}" present`, h2s.includes(TIME_CARD.h2)],
        [`html time-card: "${TIME_CARD.mainPhrase}" density ${(mainStats.density * 100).toFixed(2)}% within 1.5-2.5%`, mainStats.density >= TIME_CARD.density[0] && mainStats.density <= TIME_CARD.density[1]],
    ]);
}

function checkGuide() {
    const filePath = path.join(htmlDir, `${GUIDE.rel}.html`);
    if (!fs.existsSync(filePath)) {
        failures.push(`html: missing ${filePath}`);
        return;
    }
    const html = readText(filePath);
    const title = extractTitle(html);
    const h1 = extractH1(html);
    const description = extractMetaDescription(html);
    truthy([
        ["html guides: title unchanged", title === GUIDE.expectedTitle],
        ["html guides: title <= 60 chars", title.length <= 60],
        [`html guides: h1 contains "${GUIDE.h1Phrase}"`, h1.toLowerCase().includes(GUIDE.h1Phrase)],
        ["html guides: h1 also contains how to calculate productivity", h1.toLowerCase().includes("how to calculate productivity")],
        ["html guides: description 120-160 chars", description.length >= 120 && description.length <= 160],
        ["html guides: exactly one h1", countOccurrences(html, "<h1") === 1],
        ["html guides: no rel=sponsored", !html.includes('rel="sponsored"')],
    ]);
    for (const link of GUIDE.links) truthy([[`html guides: internal link ${link}`, html.includes(`href="${link}"`)]]);
}

function checkBl155() {
    const wordsOf = (html) => stripText(html).split(/\s+/).filter(Boolean).length;
    for (const slug of BL155.wordPages) {
        const filePath = path.join(htmlDir, "calculator", `${slug}.html`);
        if (!fs.existsSync(filePath)) { failures.push(`bl155: missing ${filePath}`); continue; }
        const wc = wordsOf(readText(filePath));
        truthy([[`bl155 ${slug}: rendered words ${wc} <= ${BL155.wordLimit}`, wc <= BL155.wordLimit]]);
    }
    const homePath = path.join(htmlDir, "index.html");
    if (!fs.existsSync(homePath)) failures.push(`bl155: missing ${homePath}`);
    else {
        const html = readText(homePath);
        const bytes = Buffer.byteLength(html, "utf8");
        const heads = [...extractHeadings(html, "h2"), ...extractHeadings(html, "h3")];
        const hits = heads.filter((h) => /productivity|calculator/i.test(h)).length;
        truthy([[`bl155 home: out/index.html ${bytes} bytes <= ${BL155.homeMaxBytes}`, bytes <= BL155.homeMaxBytes], [`bl155 home: H2/H3 keyword coverage ${hits}/${heads.length} >= 80%`, heads.length > 0 && hits / heads.length >= BL155.homeHeadingMin],
            ["bl155 home: HOME_TITLE unchanged", extractTitle(html) === "Productivity Calculator: 48 Free Tools, No Signup"], ["bl155 home: H1 unchanged", extractH1(html) === "Productivity Calculator"]]);
    }
    const restPath = path.join(htmlDir, "calculator", "restaurant.html");
    if (!fs.existsSync(restPath)) failures.push(`bl155: missing ${restPath}`);
    else {
        const html = readText(restPath);
        const text = stripText(html);
        const faq = extractJsonLdBlocks(html).find((block) => block["@type"] === "FAQPage");
        const schema = (faq && Array.isArray(faq.mainEntity) ? faq.mainEntity : []).map((q) => [decodeEntities(q.name), decodeEntities(q.acceptedAnswer.text)]);
        const visible = [...html.matchAll(/<details[^>]*>[\s\S]*?<span>([\s\S]*?)<\/span>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/details>/gi)].map((m) => [stripText(m[1]), stripText(m[2])]);
        truthy([[`bl155 restaurant: visible FAQ ${visible.length} === FAQPage ${schema.length} 1:1`, schema.length > 0 && schema.length === visible.length && schema.every(([q, a], i) => visible[i] && visible[i][0] === q && visible[i][1] === a)],
            ["bl155 restaurant: RevPASH formula kept", text.includes("RevPASH = Total Revenue ÷ (Available Seats × Operating Hours)")], ["bl155 restaurant: RevPASH vs RevPAR table kept", text.includes("RevPASH vs. RevPAR") && text.includes("Revenue per available room night")]]);
    }
    const billingPath = path.join(htmlDir, "calculator", "billing-units.html");
    if (fs.existsSync(billingPath)) {
        const h2s = extractHeadings(readText(billingPath), "h2").map((h) => h.toLowerCase());
        truthy([["bl155 billing-units: an H2 covers billing units calculator", h2s.some((h) => h.includes("billing units calculator"))], ["bl155 billing-units: an H2 covers minute rule billing units", h2s.some((h) => h.includes("minute rule billing units"))]]);
    }
    const handymanPath = path.join(htmlDir, "calculator", "handyman-pricing.html");
    if (fs.existsSync(handymanPath)) {
        const html = readText(handymanPath);
        const img = html.match(/<img[^>]*handyman-pricing-formula\.svg[^>]*>/i);
        truthy([["bl155 handyman: formula SVG image rendered", Boolean(img)], ["bl155 handyman: image alt covers handyman pricing calculator", Boolean(img) && /alt="[^"]*handyman pricing calculator/i.test(img[0])],
            ["bl155 handyman: image width/height set", Boolean(img) && /\bwidth="800"/.test(img[0]) && /\bheight="400"/.test(img[0])], ["bl155 handyman: SVG exported to out/images", fs.existsSync(path.join(htmlDir, "images", "handyman-pricing-formula.svg"))]]);
    }
    for (const slug of BL155.cluster) {
        const filePath = path.join(htmlDir, "calculator", `${slug}.html`);
        if (!fs.existsSync(filePath)) { failures.push(`bl155: missing ${filePath}`); continue; }
        const html = readText(filePath);
        const text = stripText(html);
        const missing = [...BL155.cluster.filter((s) => s !== slug), ...BL155.adjacent].filter((s) => !html.includes(`href="/calculator/${s}"`));
        const faq = extractJsonLdBlocks(html).find((block) => block["@type"] === "FAQPage");
        const pairs = (faq && Array.isArray(faq.mainEntity) ? faq.mainEntity : []).map((q) => [decodeEntities(q.name), decodeEntities(q.acceptedAnswer.text)]);
        truthy([[`bl155 ${slug}: cluster links complete (missing=${missing.join(",") || "none"})`, missing.length === 0], [`bl155 ${slug}: Quick Answer formula summary present`, html.includes("Quick Answer")],
            [`bl155 ${slug}: visible FAQ mirrors FAQPage JSON-LD (${pairs.length} Q/A)`, pairs.length > 0 && pairs.every(([q, a]) => text.includes(q) && text.includes(a))],
            [`bl155 ${slug}: Title unchanged`, extractTitle(html) === BL155.tdk[slug][0]], [`bl155 ${slug}: H1 unchanged`, extractH1(html) === BL155.tdk[slug][1]], [`bl155 ${slug}: no rel=sponsored`, !html.includes('rel="sponsored"')]]);
    }
    const guidePath = path.join(htmlDir, "guides", "how-to-calculate-productivity.html");
    if (fs.existsSync(guidePath)) {
        const html = readText(guidePath);
        const h2s = extractHeadings(html, "h2");
        const heads = [...h2s, ...extractHeadings(html, "h3")];
        const hits = heads.filter((h) => /productivity|formula|calculat/i.test(h)).length;
        truthy([["bl155 guides: H2 asks What Is the Productivity Formula?", h2s.some((h) => /^what is the productivity formula\?/i.test(h))], ["bl155 guides: H2 carries How to Calculate Productivity", h2s.some((h) => /how to calculate productivity/i.test(h))],
            [`bl155 guides: H2/H3 keyword coverage ${hits}/${heads.length} >= 90%`, heads.length > 0 && hits / heads.length >= 0.9], ["bl155 guides: Title unchanged", extractTitle(html) === GUIDE.expectedTitle], ["bl155 guides: H1 unchanged", extractH1(html) === "Productivity Formula: How to Calculate Productivity Step-by-Step"]]);
    }
}

function checkGlobalGuards() {
    const esPath = path.join(htmlDir, "es.html");
    if (!fs.existsSync(esPath)) {
        failures.push(`html: ${esPath} is missing`);
    } else {
        const esHtml = readText(esPath);
        const esRobots = extractRobots(esHtml);
        const esCanonical = extractCanonical(esHtml);
        truthy([
            ["html es.html: noindex, follow preserved", esRobots.includes("noindex") && esRobots.includes("follow")],
            [`html es.html: canonical points to root (${esCanonical})`, /^https:\/\/productivitycalculator\.work\/?$/.test(esCanonical)],
        ]);
    }

    const esCalcDir = path.join(htmlDir, "es", "calculator");
    if (!fs.existsSync(esCalcDir)) {
        failures.push(`html: ${esCalcDir} is missing`);
    } else {
        const esCalcFiles = fs.readdirSync(esCalcDir).filter((name) => name.endsWith(".html"));
        let broken = 0;
        for (const file of esCalcFiles) {
            const html = readText(path.join(esCalcDir, file));
            const robots = extractRobots(html);
            const canonical = extractCanonical(html);
            const canonicalOk = canonical.startsWith(BASE_URL) && (file === "therapy.html" || !canonical.includes("/es"));
            if (!(robots.includes("noindex") && robots.includes("follow") && canonicalOk)) broken += 1;
        }
        truthy([
            [`html es/calculator: at least 60 pages scanned (${esCalcFiles.length})`, esCalcFiles.length >= 60],
            [`html es/calculator: all pages noindex, follow + canonical to ${BASE_URL} (broken=${broken})`, broken === 0],
        ]);
    }

    const htmlFiles = [];
    walkFiles(htmlDir, ".html", htmlFiles);
    let sponsored = 0;
    for (const file of htmlFiles) sponsored += countOccurrences(readText(file), 'rel="sponsored"');
    truthy([
        ["html: rel=sponsored count across out/ = 0", sponsored === 0],
        [`html: scanned at least 300 exported pages (${htmlFiles.length})`, htmlFiles.length >= 300],
    ]);

    const chunksDir = path.join(htmlDir, "_next", "static", "chunks");
    if (!fs.existsSync(chunksDir)) {
        failures.push(`html: ${chunksDir} is missing`);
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
    console.log(`largest JS chunk: ${largestName} = ${largest} bytes (${(largest / 1024).toFixed(1)} KB), limit 225 KB (${MAX_CHUNK_BYTES} bytes)`);
    truthy([[`html: largest JS chunk <= 230400 bytes (${largestName} = ${largest} bytes)`, largest <= MAX_CHUNK_BYTES]]);
}

function checkBuildArtifacts() {
    if (!fs.existsSync(htmlDir)) {
        failures.push(`build artifacts: ${htmlDir} does not exist — run npm run build before verifying HTML`);
        return;
    }
    checkMetaPages();
    checkBillingUnits();
    checkTimeCard();
    checkGuide();
    checkBl155();
    checkGlobalGuards();
}

if (!noHtml) checkBuildArtifacts();

/* ==================== Report ==================== */

fs.rmSync(outDir, { recursive: true, force: true });

if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} assertion(s) (${passed} passed):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
}

console.log(`OK: ${passed} assertions passed${libOnly ? " (lib only)" : " (sources + build artifacts)"}`);
