/**
 * [INPUT]: src/lib/{calculatorMeta,calculatorMetaCore,calculatorMetaExtended,calculatorMetaExtra}.ts 与 src/lib/schemas/meta.ts（经 tsc 编译到系统临时目录后 require）；
 *          src/components/{TimeCardWithLunchSeoContent,LogisticsProductivitySeoContent}.tsx 源码；out/calculator/*.html、out/es.html、out/es/calculator/*.html、out/_next/static/chunks/*.js；
 *          支持 --root / --html / --src / --mutation
 * [OUTPUT]: 退出码 0 = 全部断言通过，非 0 = 至少一条断言失败；--mutation 在 os.tmpdir() 临时副本注入 6 个假 Bug，输出 KILLED/SURVIVED 表，核验原件 SHA-256 0 变化与 os.tmpdir() 0 残留
 * [POS]: scripts/ 的离线回归测试，不进入线上 bundle；覆盖 BL-075（graphic-design / writing / data-entry 三条 meta description 精确升级与 Title/H1/URL 不变）、
 *        BL-094（time-card-with-lunch 关键词密度 2-5 次且 <= 2.8%、logistics UPH Calculator H2 + 拣货/打包基准表 + UPH→单均人工成本、两页可见 details FAQ 与 FAQPage 1:1）、
 *        全局护栏（out/ 0 sponsored、/es 与 /es/calculator noindex+follow+canonical、最大 JS chunk <= 230400 bytes）与变异测试体检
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
const mutationMode = flag("--mutation");

const BASE_URL = "https://productivitycalculator.work";
const MAX_CHUNK_BYTES = 230400;
const LIB_FILES = ["calculatorMeta.ts", "calculatorMetaCore.ts", "calculatorMetaExtended.ts", "calculatorMetaExtra.ts", "schemas/meta.ts"];

const META_PAGES = [
    {
        slug: "graphic-design",
        keyword: "graphic design productivity calculator",
        expectedDescription:
            "Graphic design productivity calculator: turn billable hours into your real hourly rate, billable ratio and effective income per project.",
        expectedTitle: "Graphic Design Productivity Calculator: Real Hourly Rate",
        expectedH1: "Graphic Design & Creative Studio Productivity Calculator",
    },
    {
        slug: "writing",
        keyword: "writing productivity calculator",
        expectedDescription:
            "Writing productivity calculator: turn words per hour, draft-to-publish velocity and editing hours into your effective hourly rate per article.",
        expectedTitle: "Writing Productivity Calculator: Words Per Hour to Rate",
        expectedH1: "Writing & Content Creation Productivity Calculator",
    },
    {
        slug: "data-entry",
        keyword: "data entry productivity calculator",
        expectedDescription:
            "Data entry productivity calculator: convert KPH and WPM into accuracy-adjusted net speed and estimate batch completion time for any queue.",
        expectedTitle: "Data Entry Productivity Calculator: KPH, WPM & Error Rate",
        expectedH1: "Data Entry Speed & Accuracy Productivity Calculator",
    },
];

const TIME_CARD = {
    slug: "time-card-with-lunch",
    phrase: "time card calculator with lunch",
    practicalH2: "How to Use a Time Card Calculator with Lunch Breaks for Weekly Payroll",
    expectedTitle: "Time Card Calculator with Lunch Break: Weekly Hours & Pay",
    expectedH1: "Time Card Calculator with Lunch",
    expectedDescription:
        "Free time card calculator with lunch break deduction. Enter daily clock-in, clock-out, and meal minutes to total regular hours, overtime, and weekly pay.",
    faqCount: 7,
};

const LOGISTICS = {
    slug: "logistics",
    h2WithKeyword: "How to Use the UPH Calculator: Pick Rate vs Pack Rate Benchmarks",
    expectedTitle: "UPH Calculator – Units Per Hour (Warehouse & Pick Rate)",
    expectedH1: "UPH Calculator (Units Per Hour)",
    expectedDescription:
        "Free UPH calculator for warehouse teams. Measure units per hour, pick rate, order cycle time, and labor cost per order with real warehouse benchmarks.",
    faqCount: 6,
};

const MODIFIED_SOURCES = [
    "src/lib/calculatorMetaCore.ts",
    "src/lib/schemas/meta.ts",
    "src/components/TimeCardWithLunchSeoContent.tsx",
    "src/components/LogisticsProductivitySeoContent.tsx",
];

const WATCH_FILES = [
    ...MODIFIED_SOURCES,
    "src/components/_META.md",
    "out/calculator/graphic-design.html",
    "out/calculator/writing.html",
    "out/calculator/data-entry.html",
    "out/calculator/time-card-with-lunch.html",
    "out/calculator/logistics.html",
    "out/es.html",
];

/* ==================== Mutation audit (SOP-13 §2, temp-copy only) ==================== */

const MUTATIONS = [
    {
        id: "M1",
        label: "graphic-design meta description reverted to legacy copy (source registry)",
        edits: [
            {
                file: "src/lib/calculatorMetaCore.ts",
                from: 'metaDescription: "Graphic design productivity calculator: turn billable hours into your real hourly rate, billable ratio and effective income per project.",',
                to: 'metaDescription: "See what your design hours actually earn. Enter billable hours, project fees and revision time to get your effective hourly rate and revision cost.",',
            },
        ],
    },
    {
        id: "M2",
        label: "writing meta description in schemas/meta.ts drifts from registry",
        edits: [
            {
                file: "src/lib/schemas/meta.ts",
                from: '"Writing productivity calculator: turn words per hour, draft-to-publish velocity and editing hours into your effective hourly rate per article.",',
                to: '"Turn your writing speed into real money. Enter words per hour and hours worked to get your effective hourly rate, daily output and where you lose time.",',
            },
        ],
    },
    {
        id: "M3",
        label: "data-entry built HTML meta description reverted to legacy copy",
        edits: [
            {
                file: "out/calculator/data-entry.html",
                from: '<meta name="description" content="Data entry productivity calculator: convert KPH and WPM into accuracy-adjusted net speed and estimate batch completion time for any queue."',
                to: '<meta name="description" content="Measure data entry speed in keystrokes and words per hour. Enter your totals and error count to see throughput, accuracy and the cost of every mistake."',
            },
        ],
    },
    {
        id: "M4",
        label: "time-card-with-lunch body phrase stuffing exceeds 5x (density regression)",
        edits: [
            {
                file: "out/calculator/time-card-with-lunch.html",
                from: "This calculator removes both failure modes by",
                to: "A time card calculator with lunch removes both failure modes by",
                all: true,
            },
            {
                file: "out/calculator/time-card-with-lunch.html",
                from: "the calculator always shows both formats",
                to: "a time card calculator with lunch always shows both formats",
                all: true,
            },
            {
                file: "out/calculator/time-card-with-lunch.html",
                from: "treat the output of this time card tool as a gross-pay estimate",
                to: "treat the output of this time card calculator with lunch as a gross-pay estimate",
                all: true,
            },
        ],
    },
    {
        id: "M5",
        label: "logistics visible FAQ details markup broken (details != FAQPage Question count)",
        edits: [
            { file: "out/calculator/logistics.html", from: "<details class=", to: "<div class=", all: true },
            { file: "out/calculator/logistics.html", from: "</details>", to: "</div>", all: true },
        ],
    },
    {
        id: "M6",
        label: "rel=sponsored injected into a built page (global guard regression)",
        edits: [
            {
                file: "out/calculator/logistics.html",
                from: '<article class="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed">',
                to: '<a rel="sponsored" href="https://example.com">sponsored</a><article class="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed">',
            },
        ],
    },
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

function copyBuildArtifacts(sourceOut, destOut) {
    const chunksPrefix = path.join("_next", "static", "chunks") + path.sep;
    fs.cpSync(sourceOut, destOut, {
        recursive: true,
        filter: (src) => {
            const stat = fs.statSync(src);
            if (stat.isDirectory()) return true;
            const rel = path.relative(sourceOut, src);
            if (rel.endsWith(".html")) return true;
            if (rel.startsWith(chunksPrefix)) return true;
            return false;
        },
    });
}

function runMutationAudit() {
    const scriptPath = path.resolve(process.argv[1]);
    const snapshots = new Map();
    for (const rel of WATCH_FILES) {
        const filePath = path.join(root, rel);
        if (fs.existsSync(filePath)) snapshots.set(rel, sha256(fs.readFileSync(filePath, "utf8")));
    }
    const rows = [];
    let killed = 0;
    for (const mutation of MUTATIONS) {
        const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), `bl075-094-${mutation.id}-`));
        let status = "SURVIVED";
        let detail = "suite still passed with the bug injected";
        try {
            copyDir(path.join(root, "src", "lib"), path.join(tempRoot, "src", "lib"));
            for (const rel of ["src/components/TimeCardWithLunchSeoContent.tsx", "src/components/LogisticsProductivitySeoContent.tsx"]) {
                fs.mkdirSync(path.dirname(path.join(tempRoot, rel)), { recursive: true });
                fs.copyFileSync(path.join(root, rel), path.join(tempRoot, rel));
            }
            copyBuildArtifacts(htmlDir, path.join(tempRoot, "out"));
            let applied = true;
            for (const edit of mutation.edits) {
                const targetPath = path.join(tempRoot, edit.file);
                const original = fs.readFileSync(targetPath, "utf8");
                const occurrences = original.split(edit.from).length - 1;
                if (occurrences < 1 || (!edit.all && occurrences !== 1)) {
                    applied = false;
                    status = "INVALID";
                    detail = `pattern matched ${occurrences} times in ${edit.file}`;
                    break;
                }
                fs.writeFileSync(targetPath, edit.all ? original.split(edit.from).join(edit.to) : original.replace(edit.from, edit.to), "utf8");
            }
            if (applied) {
                try {
                    execFileSync(process.execPath, [scriptPath, "--root", tempRoot], { cwd: root, stdio: "pipe" });
                } catch (error) {
                    status = "KILLED";
                    const stderr = error.stderr ? error.stderr.toString() : "";
                    const lines = stderr.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith("- "));
                    detail = lines.length > 0 ? lines[0].slice(0, 160) : "non-zero exit";
                }
            }
        } finally {
            fs.rmSync(tempRoot, { recursive: true, force: true });
        }
        if (status === "KILLED") killed += 1;
        rows.push({ id: mutation.id, label: mutation.label, status, detail });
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
    const leftover = fs.readdirSync(os.tmpdir()).filter((name) => name.startsWith("bl075-094-"));
    console.log(`0 temp residue check: ${leftover.length === 0 ? "clean (os.tmpdir has 0 bl075-094-* entries)" : `FAILED (${leftover.join(", ")})`}`);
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

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "bl075-094-verify-"));
const tscCandidates = [path.join(process.cwd(), "node_modules", "typescript", "bin", "tsc"), path.join(root, "node_modules", "typescript", "bin", "tsc")];
const tsc = tscCandidates.find((candidate) => fs.existsSync(candidate)) ?? tscCandidates[0];
execFileSync(
    process.execPath,
    [tsc, "--module", "commonjs", "--target", "es2022", "--moduleResolution", "node", "--strict", "--skipLibCheck", "--outDir", outDir, ...LIB_FILES.map((file) => path.join(srcDir, file))],
    { stdio: "inherit" }
);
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
function checkTrue(name, value) {
    check(name, Boolean(value), true);
}
function truthy(pairs) {
    for (const [name, value] of pairs) checkTrue(name, value);
}

/* ==================== Source-level assertions ==================== */

function checkSources() {
    const registry = calculatorMeta.INDUSTRY_SUITE_META;
    for (const page of META_PAGES) {
        const meta = registry[page.slug];
        const schemaMeta = metaSchema.getIndustryMeta(page.slug, "fallback", "fallback");
        truthy([
            [`meta ${page.slug}: registered in INDUSTRY_SUITE_META`, Boolean(meta)],
            [`meta ${page.slug}: metaDescription exact`, Boolean(meta) && meta.metaDescription === page.expectedDescription],
            [`meta ${page.slug}: metaDescription length 130-160 (${meta ? meta.metaDescription.length : 0})`, Boolean(meta) && meta.metaDescription.length >= 130 && meta.metaDescription.length <= 160],
            [`meta ${page.slug}: metaDescription leads with "${page.keyword}"`, Boolean(meta) && meta.metaDescription.toLowerCase().startsWith(page.keyword)],
            [`meta ${page.slug}: metaTitle unchanged`, Boolean(meta) && meta.metaTitle === page.expectedTitle],
            [`meta ${page.slug}: H1 unchanged`, Boolean(meta) && `${meta.titlePrefix} ${meta.titleSuffix ?? "Productivity Calculator"}` === page.expectedH1],
            [`schemas/meta ${page.slug}: description synced`, schemaMeta.description === page.expectedDescription],
        ]);
    }
    for (const page of [TIME_CARD, LOGISTICS]) {
        const meta = registry[page.slug];
        truthy([
            [`meta ${page.slug}: metaTitle unchanged`, Boolean(meta) && meta.metaTitle === page.expectedTitle],
            [`meta ${page.slug}: metaDescription unchanged`, Boolean(meta) && meta.metaDescription === page.expectedDescription],
            [`meta ${page.slug}: H1 unchanged`, Boolean(meta) && `${meta.titlePrefix} ${meta.titleSuffix ?? "Productivity Calculator"}` === page.expectedH1],
        ]);
    }
    for (const rel of MODIFIED_SOURCES) {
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
    const tcPath = path.join(root, "src/components/TimeCardWithLunchSeoContent.tsx");
    const lgPath = path.join(root, "src/components/LogisticsProductivitySeoContent.tsx");
    const tcSrc = fs.existsSync(tcPath) ? fs.readFileSync(tcPath, "utf8") : "";
    const lgSrc = fs.existsSync(lgPath) ? fs.readFileSync(lgPath, "utf8") : "";
    truthy([
        ["source TimeCard: practical H2 present", tcSrc.includes(TIME_CARD.practicalH2)],
        ["source TimeCard: FAQ rendered as details/summary", tcSrc.includes("<details") && tcSrc.includes("<summary")],
        ["source Logistics: imports logisticsFaqs", lgSrc.includes('from "@/lib/schemas/faqs/logistics"')],
        ["source Logistics: FAQ rendered as details/summary", lgSrc.includes("<details") && lgSrc.includes("<summary")],
        ["source Logistics: pick-rate vs pack-rate benchmark table present", lgSrc.includes("Pick Rate (UPH)") && lgSrc.includes("Pack Rate (Orders / Hour)")],
        ["source Logistics: labor cost per order formula present", lgSrc.includes("Labor Cost per Order = (Loaded Hourly Rate × Units per Order) ÷ UPH")],
    ]);
}

checkSources();

/* ==================== Build artifact (SSR HTML) assertions ==================== */

const readText = (filePath) => fs.readFileSync(filePath, "utf8");
const countOccurrences = (haystack, needle) => haystack.split(needle).length - 1;
const decodeEntities = (text) =>
    text.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
function stripText(html) {
    return decodeEntities(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}
function extractTitle(html) {
    const match = html.match(/<title>([^<]*)<\/title>/);
    return match ? decodeEntities(match[1]).trim() : "";
}
function extractH1(html) {
    const match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    return match ? stripText(match[1]) : "";
}
function extractMetaDescription(html) {
    const match = html.match(/<meta name="description" content="([^"]*)"/);
    return match ? decodeEntities(match[1]) : "";
}
function extractCanonical(html) {
    const match = html.match(/<link rel="canonical" href="([^"]*)"/);
    return match ? decodeEntities(match[1]) : "";
}
function extractRobots(html) {
    const match = html.match(/<meta name="robots" content="([^"]*)"/);
    return match ? match[1].toLowerCase() : "";
}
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
function extractBetween(html, startMarker, endTag) {
    const start = html.indexOf(startMarker);
    if (start < 0) return "";
    const end = html.indexOf(endTag, start);
    if (end < 0) return "";
    return html.slice(start, end + endTag.length);
}
function extractHeadings(html, tag) {
    const rows = [];
    const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "gi");
    let match;
    while ((match = re.exec(html))) rows.push(stripText(match[1]));
    return rows;
}
function extractVisibleFaq(sectionHtml) {
    const rows = [];
    const re = /<details[^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/details>/gi;
    let match;
    while ((match = re.exec(sectionHtml))) {
        rows.push({ question: stripText(match[1]).replace(/▼/g, "").trim(), answer: stripText(match[2]) });
    }
    return rows;
}
function checkFaqParity(label, html, sectionHtml, expectedCount) {
    const schema = extractJsonLdBlocks(html).find((block) => block["@type"] === "FAQPage");
    const schemaRows = schema && Array.isArray(schema.mainEntity) ? schema.mainEntity.map((item) => ({ question: item.name, answer: item.acceptedAnswer?.text ?? "" })) : [];
    const visibleRows = extractVisibleFaq(sectionHtml);
    let mismatch = "";
    for (let index = 0; index < Math.max(visibleRows.length, schemaRows.length); index += 1) {
        const visible = visibleRows[index];
        const expected = schemaRows[index];
        if (!visible || !expected || visible.question !== expected.question || visible.answer !== expected.answer) {
            mismatch = `row ${index + 1}: visible="${(visible?.question ?? "missing").slice(0, 70)}" schema="${(expected?.question ?? "missing").slice(0, 70)}"`;
            break;
        }
    }
    truthy([
        [`${label}: FAQPage JSON-LD present`, Boolean(schema)],
        [`${label}: FAQPage Question count = ${expectedCount} (${schemaRows.length})`, schemaRows.length === expectedCount],
        [`${label}: visible <details> count = ${expectedCount} (${countOccurrences(html, "<details")})`, countOccurrences(html, "<details") === expectedCount],
        [`${label}: visible FAQ rows = ${expectedCount} (${visibleRows.length})`, visibleRows.length === expectedCount],
        [`${label}: visible FAQ 1:1 matches FAQPage JSON-LD${mismatch ? ` (${mismatch})` : ""}`, mismatch === ""],
    ]);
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
        const webApp = extractJsonLdBlocks(html).find((block) => block["@type"] === "WebApplication");
        truthy([
            [`html ${page.slug}: title unchanged`, title === page.expectedTitle],
            [`html ${page.slug}: h1 unchanged`, h1 === page.expectedH1],
            [`html ${page.slug}: exactly one h1`, countOccurrences(html, "<h1") === 1],
            [`html ${page.slug}: canonical unchanged`, canonical === `${BASE_URL}/calculator/${page.slug}`],
            [`html ${page.slug}: meta description exact`, description === page.expectedDescription],
            [`html ${page.slug}: meta description length 130-160 (${description.length})`, description.length >= 130 && description.length <= 160],
            [`html ${page.slug}: meta description leads with "${page.keyword}"`, description.toLowerCase().startsWith(page.keyword)],
            [`html ${page.slug}: WebApplication JSON-LD description synced`, Boolean(webApp) && webApp.description === page.expectedDescription],
            [`html ${page.slug}: indexable (no noindex)`, !robots.includes("noindex")],
            [`html ${page.slug}: no rel=sponsored`, !html.includes('rel="sponsored"')],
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
    const title = extractTitle(html);
    const h1 = extractH1(html);
    const description = extractMetaDescription(html);
    const canonical = extractCanonical(html);
    const robots = extractRobots(html);
    truthy([
        [`html time-card: title unchanged`, title === TIME_CARD.expectedTitle],
        [`html time-card: h1 unchanged`, h1 === TIME_CARD.expectedH1],
        [`html time-card: exactly one h1`, countOccurrences(html, "<h1") === 1],
        [`html time-card: canonical unchanged`, canonical === `${BASE_URL}/calculator/${TIME_CARD.slug}`],
        [`html time-card: meta description unchanged`, description === TIME_CARD.expectedDescription],
        [`html time-card: indexable (no noindex)`, !robots.includes("noindex")],
    ]);

    const sectionHtml = extractBetween(html, '<section class="mt-14', "</section>");
    const sectionText = stripText(sectionHtml);
    const faqIndex = sectionText.indexOf("Frequently Asked Questions");
    const bodyText = faqIndex > 0 ? sectionText.slice(0, faqIndex) : sectionText;
    const phrase = TIME_CARD.phrase;
    const bodyCi = countOccurrences(bodyText.toLowerCase(), phrase);
    const bodyExact = countOccurrences(bodyText, phrase);
    const sectionCi = countOccurrences(sectionText.toLowerCase(), phrase);
    const fullText = stripText(html);
    const fullCi = countOccurrences(fullText.toLowerCase(), phrase);
    const bodyDensity = bodyText.length > 0 ? (bodyCi * phrase.length) / bodyText.length : 0;
    const sectionDensity = sectionText.length > 0 ? (sectionCi * phrase.length) / sectionText.length : 0;
    const fullDensity = fullText.length > 0 ? (fullCi * phrase.length) / fullText.length : 0;
    const h2s = extractHeadings(sectionHtml, "h2");
    const firstParagraph = stripText((sectionHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1] ?? "");
    console.log(
        `time-card phrase audit: body=${bodyCi} (exact-case ${bodyExact}), section=${sectionCi}, page=${fullCi}; density body=${(bodyDensity * 100).toFixed(2)}% section=${(sectionDensity * 100).toFixed(2)}% page=${(fullDensity * 100).toFixed(2)}%`
    );
    truthy([
        [`html time-card: SEO section extracted (${sectionText.length} chars)`, sectionText.length > 2000],
        [`html time-card: phrase "${phrase}" present 2-5 times in body prose (ci=${bodyCi}, exact=${bodyExact})`, bodyCi >= 2 && bodyCi <= 5 && bodyExact >= 2 && bodyExact <= 5],
        [`html time-card: phrase density <= 2.8% in body prose (${(bodyDensity * 100).toFixed(2)}%)`, bodyDensity <= 0.028],
        [`html time-card: phrase density <= 2.8% in SEO section (${(sectionDensity * 100).toFixed(2)}%)`, sectionDensity <= 0.028],
        [`html time-card: phrase density <= 2.8% on full page (${(fullDensity * 100).toFixed(2)}%)`, fullDensity <= 0.028],
        [`html time-card: crisp practical H2 present`, h2s.includes(TIME_CARD.practicalH2)],
        [`html time-card: at least one H2 contains "${phrase}"`, h2s.some((heading) => heading.toLowerCase().includes(phrase))],
        [`html time-card: intro paragraph contains "${phrase}"`, firstParagraph.toLowerCase().includes(phrase)],
    ]);
    checkFaqParity("html time-card", html, sectionHtml, TIME_CARD.faqCount);
}

function checkLogistics() {
    const filePath = path.join(htmlDir, "calculator", `${LOGISTICS.slug}.html`);
    if (!fs.existsSync(filePath)) {
        failures.push(`html: missing ${filePath}`);
        return;
    }
    const html = readText(filePath);
    const title = extractTitle(html);
    const h1 = extractH1(html);
    const description = extractMetaDescription(html);
    const canonical = extractCanonical(html);
    const robots = extractRobots(html);
    truthy([
        [`html logistics: title unchanged`, title === LOGISTICS.expectedTitle],
        [`html logistics: h1 unchanged`, h1 === LOGISTICS.expectedH1],
        [`html logistics: exactly one h1`, countOccurrences(html, "<h1") === 1],
        [`html logistics: canonical unchanged`, canonical === `${BASE_URL}/calculator/${LOGISTICS.slug}`],
        [`html logistics: meta description unchanged`, description === LOGISTICS.expectedDescription],
        [`html logistics: indexable (no noindex)`, !robots.includes("noindex")],
    ]);

    const sectionHtml = extractBetween(html, '<article class="w-full max-w-4xl', "</article>");
    const sectionText = stripText(sectionHtml);
    const h2s = extractHeadings(sectionHtml, "h2");
    const tables = sectionHtml.match(/<table[\s\S]*?<\/table>/gi) || [];
    const benchmarkTable = tables.find((table) => {
        const text = stripText(table);
        return text.includes("Pick Rate (UPH)") && text.includes("Pack Rate (Orders / Hour)") && text.includes("Units per Order") && text.includes("Packing Labor Cost / Order");
    });
    const benchmarkText = benchmarkTable ? stripText(benchmarkTable) : "";
    truthy([
        [`html logistics: SEO article extracted (${sectionText.length} chars)`, sectionText.length > 2000],
        [`html logistics: H2 contains "UPH Calculator"`, h2s.some((heading) => heading.includes("UPH Calculator"))],
        [`html logistics: new practical H2 present`, h2s.includes(LOGISTICS.h2WithKeyword)],
        [`html logistics: pick-rate vs pack-rate benchmark table rendered`, Boolean(benchmarkTable)],
        [`html logistics: benchmark table has 4 warehouse profiles`, ["E-Commerce DTC", "3PL Multi-Client", "Retail Cross-Docking", "Cold Chain"].every((label) => benchmarkText.includes(label))],
        [`html logistics: UPH to labor cost per order formula present`, sectionText.includes("Labor Cost per Order = (Loaded Hourly Rate × Units per Order) ÷ UPH")],
        [`html logistics: UPH to labor cost per order worked example present`, sectionText.includes("$0.36 per order") && sectionText.includes("$0.27 per order")],
    ]);
    checkFaqParity("html logistics", html, sectionHtml, LOGISTICS.faqCount);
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
            // therapy.html is the /es 301 merge page; its canonical targets the same-domain /es physical-therapy page.
            const canonicalOk = canonical.startsWith(BASE_URL) && (file === "therapy.html" || !canonical.includes("/es"));
            const ok = robots.includes("noindex") && robots.includes("follow") && canonicalOk;
            if (!ok) broken += 1;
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
    checkTimeCard();
    checkLogistics();
    checkGlobalGuards();
}

checkBuildArtifacts();

/* ==================== Report ==================== */

fs.rmSync(outDir, { recursive: true, force: true });

if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} assertion(s) (${passed} passed):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
}

console.log(`OK: ${passed} assertions passed (sources + build artifacts)`);
