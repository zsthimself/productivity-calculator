/**
 * [INPUT]: src/lib/{calculatorMeta,calculatorMetaCore,calculatorMetaExtended,calculatorMetaExtra}.ts 与 src/lib/schemas/meta.ts；
 *          src/app/page.tsx 与 src/components/*.tsx 源码；out/index.html、out/calculator/*.html、out/es.html、out/es/calculator/*.html、out/_next/static/chunks/*.js；
 *          支持 --root / --html / --src / --no-html / --mutation
 * [OUTPUT]: 退出码 0 = 全部断言通过，非 0 = 至少一条断言失败；--mutation 在 os.tmpdir() 临时副本注入 8 个假 Bug，输出 KILLED/SURVIVED 表，
 *          核验原件 SHA-256 0 变化与 os.tmpdir() 0 残留，随后在真实 root 重跑全量断言
 * [POS]: scripts/ 的离线回归测试，不进入线上 bundle；覆盖 BL-135 Phase 2（9 页 Title/Description/H1/URL 与 0da7a25 逐字节不变、
 *        8 页词群互链与无死链校验、首页与 manufacturing 分工、writing 与 data-entry 主词分工、time-efficiency 与 productivity-percentage 首屏直答卡/算例、
 *        9 页可见 FAQ 与 FAQPage JSON-LD 1:1 一致、/es noindex、rel=sponsored=0、最大 JS chunk <= 225 KB 与 SOP-13 变异体检）
 * [PROTOCOL]: 变更时更新此头部，并确保与测试范围同步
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
const MAX_CHUNK_BYTES = 230400;
const LIB_FILES = ["calculatorMeta.ts", "calculatorMetaCore.ts", "calculatorMetaExtended.ts", "calculatorMetaExtra.ts", "schemas/meta.ts"];

/* ==================== 0da7a25 Baseline (Byte-Exact Immutability Lock) ==================== */

const HOME_BASELINE = {
    title: "Productivity Calculator: 48 Free Tools, No Signup",
    description:
        "Pick a productivity calculator and get your number on one screen — work hours, output, cleaning rates, labor and billing units. 48 free tools, no signup.",
    h1: "Productivity Calculator",
    faqCount: 6,
};

const SUITE_PAGES = [
    {
        slug: "time-efficiency",
        expectedTitle: "Time Efficiency Calculator: Standard vs Actual Shift Time",
        expectedDescription:
            "Calculate work and time efficiency in seconds. Compare standard vs actual task duration, shift utilization percentage, and weekly hours saved—free tool.",
        expectedH1: "Time Efficiency Calculator",
        faqCount: 8,
        requiredLinks: [
            "/guides/how-to-calculate-productivity",
            "/calculator/productivity-percentage",
            "/calculator/productivity-with-lunch-break",
            "/calculator/billing-units",
            "/calculator/cleaning-services",
            "/calculator/logistics",
            "/calculator/manufacturing",
            "/calculator/labor",
        ],
    },
    {
        slug: "productivity-percentage",
        expectedTitle: "Productivity Percentage Calculator: Shift & Lunch Break %",
        expectedDescription:
            "Calculate your exact productivity percentage with unpaid lunch break deduction. Enter billable minutes and shift hours to see your real shift score.",
        expectedH1: "Productivity Percentage Calculator",
        faqCount: 8,
        requiredLinks: [
            "/guides/how-to-calculate-productivity",
            "/calculator/productivity-with-lunch-break",
            "/calculator/billing-units",
            "/calculator/cleaning-services",
            "/calculator/logistics",
            "/calculator/time-efficiency",
            "/calculator/productivity-index",
            "/calculator/general",
        ],
    },
    {
        slug: "logistics",
        expectedTitle: "UPH Calculator – Units Per Hour (Warehouse & Pick Rate)",
        expectedDescription:
            "Free UPH calculator for warehouse teams. Measure units per hour, pick rate, order cycle time, and labor cost per order with real warehouse benchmarks.",
        expectedSchemaDescription:
            "Free logistics productivity calculator. Calculate warehouse units per hour (UPH), pick and pack labor velocity, dock-to-stock latency, order fulfillment cycle time, and fleet cost per parcel.",
        expectedH1: "UPH Calculator (Units Per Hour)",
        faqCount: 6,
        requiredLinks: [
            "/guides/how-to-calculate-productivity",
            "/calculator/cleaning-services",
            "/calculator/manufacturing",
            "/calculator/time-efficiency",
            "/calculator/productivity-with-lunch-break",
            "/calculator/billing-units",
            "/calculator/dimensional-weight",
            "/calculator/time-card-with-lunch",
            "/calculator/labor",
        ],
    },
    {
        slug: "video-production",
        expectedTitle: "Video Production Cost Calculator: Budget & Crew Rates",
        expectedDescription:
            "Free video production cost calculator to estimate budget per finished minute, crew day rates, shooting ratios, and post-production editing turnaround time.",
        expectedSchemaDescription:
            "Free video production calculator. Estimate cost per finished minute, post-production editing turnaround time, shooting ratio, and crew labor efficiency.",
        expectedH1: "Video Production Cost Calculator",
        faqCount: 6,
        requiredLinks: [
            "/guides/how-to-calculate-productivity",
            "/calculator/writing",
            "/calculator/graphic-design",
            "/calculator/time-efficiency",
            "/calculator/billable-hours",
            "/calculator/productivity-percentage",
        ],
    },
    {
        slug: "writing",
        expectedTitle: "Writing Productivity Calculator: Words Per Hour to Rate",
        expectedDescription:
            "Writing productivity calculator: turn words per hour, draft-to-publish velocity and editing hours into your effective hourly rate per article.",
        expectedH1: "Writing & Content Creation Productivity Calculator",
        faqCount: 8,
        requiredLinks: [
            "/guides/how-to-calculate-productivity",
            "/calculator/data-entry",
            "/calculator/video-production",
            "/calculator/graphic-design",
            "/calculator/time-efficiency",
            "/calculator/billable-hours",
            "/calculator/productivity-percentage",
        ],
    },
    {
        slug: "data-entry",
        expectedTitle: "Data Entry Productivity Calculator: KPH, WPM & Error Rate",
        expectedDescription:
            "Data entry productivity calculator: convert KPH and WPM into accuracy-adjusted net speed and estimate batch completion time for any queue.",
        expectedH1: "Data Entry Speed & Accuracy Productivity Calculator",
        faqCount: 8,
        requiredLinks: [
            "/guides/how-to-calculate-productivity",
            "/calculator/writing",
            "/calculator/billing-units",
            "/calculator/logistics",
            "/calculator/time-efficiency",
            "/calculator/customer-support",
            "/calculator/productivity-percentage",
        ],
    },
    {
        slug: "productivity-with-lunch-break",
        expectedTitle: "Productivity Calculator With Lunch Break | Net Shift %",
        expectedDescription:
            "Free productivity calculator with lunch break deduction. Subtract unpaid 30, 45, or 60-min meal breaks, calculate net efficiency %, and solve clock-out time.",
        expectedSchemaDescription:
            "Free productivity calculator with lunch break deduction. Subtract unpaid 30, 45, or 60-minute meal periods, compute net efficiency %, and solve clock-out times.",
        expectedH1: "Productivity Calculator With Lunch Break",
        faqCount: 8,
        requiredLinks: [
            "/guides/how-to-calculate-productivity",
            "/calculator/billing-units",
            "/calculator/time-efficiency",
            "/calculator/logistics",
            "/calculator/cleaning-services",
            "/calculator/productivity-percentage",
            "/calculator/time-card-with-lunch",
            "/calculator/snf-productivity",
            "/calculator/physical-therapy",
        ],
    },
    {
        slug: "manufacturing",
        expectedTitle: "Manufacturing Productivity Calculator | OEE & Labor Rate",
        expectedDescription:
            "Free manufacturing productivity calculator. Measure factory output, labor productivity per hour, machine cycle efficiency, and OEE benchmarks instantly.",
        expectedSchemaDescription:
            "Free industrial manufacturing productivity calculator. Calculate gross and net production rates per hour, factory shift capacity projections, and Overall Equipment Effectiveness (OEE) with standard industry benchmarks.",
        expectedH1: "Manufacturing Productivity Calculator",
        faqCount: 8,
        requiredLinks: [
            "/guides/how-to-calculate-productivity",
            "/calculator/logistics",
            "/calculator/cleaning-services",
            "/calculator/time-efficiency",
            "/calculator/productivity-percentage",
            "/calculator/billing-units",
            "/calculator/machine",
            "/calculator/welding",
            "/calculator/construction",
            "/calculator/labor",
        ],
    },
];

const MANAGED_SOURCES = [
    "src/app/calculator/[slug]/page.tsx",
    "src/components/ProductivityClusterLinks.tsx",
    "src/components/TimeEfficiencyAnswerCard.tsx",
    "src/components/ProductivityPercentageAnswerCard.tsx",
    "src/components/HomeSeoContent.tsx",
    "src/components/ManufacturingSeoContent.tsx",
    "src/components/TimeEfficiencySeoContent.tsx",
    "src/components/ProductivityPercentageSeoContent.tsx",
    "src/components/LogisticsProductivitySeoContent.tsx",
    "src/components/VideoProductionSeoContent.tsx",
    "src/components/WritingProductivitySeoContent.tsx",
    "src/components/DataEntryProductivitySeoContent.tsx",
    "src/components/ProductivityLunchBreakSeoContent.tsx",
    "src/lib/schemas/faqs/manufacturing.ts",
    "src/lib/schemas/faqs/timeEfficiency.ts",
    "src/lib/schemas/faqs/productivityPercentage.ts",
    "src/lib/schemas/faqs/writing.ts",
    "src/lib/schemas/faqs/dataEntry.ts",
];

/* ==================== Mutation audit (SOP-13 §2, temp-copy only) ==================== */

const MUTATIONS = [
    {
        id: "M1",
        label: "篡改 time-efficiency metaTitle（违反禁改 Title 红线）",
        edits: [
            {
                file: "src/lib/calculatorMetaExtended.ts",
                from: 'metaTitle: "Time Efficiency Calculator: Standard vs Actual Shift Time",',
                to: 'metaTitle: "Time Efficiency Calculator: Free Online Tool (2026)",',
            },
        ],
    },
    {
        id: "M2",
        label: "篡改首页 HOME_TITLE（违反禁改首页 Title 红线）",
        edits: [
            {
                file: "src/app/page.tsx",
                from: 'const HOME_TITLE = "Productivity Calculator: 48 Free Tools, No Signup";',
                to: 'const HOME_TITLE = "Manufacturing & General Productivity Calculator";',
            },
        ],
    },
    {
        id: "M3",
        label: "删除 HomeSeoContent 对 /calculator/manufacturing 的精准导流内链",
        edits: [
            {
                file: "src/components/HomeSeoContent.tsx",
                from: 'href="/calculator/manufacturing"',
                to: 'href="/calculator/labor"',
            },
        ],
    },
    {
        id: "M4",
        label: "破坏 writing 正文与 H2 写作专属词（drafting vs editing ratio）",
        edits: [
            {
                file: "out/calculator/writing.html",
                from: "drafting vs editing ratio",
                to: "general workflow ratio",
                all: true,
            },
            {
                file: "out/calculator/writing.html",
                from: "Drafting vs Editing Ratio",
                to: "General Workflow Ratio",
                all: true,
            },
        ],
    },
    {
        id: "M5",
        label: "破坏 data-entry 正文与 H2 录入专属词（error-adjusted net entry rate）",
        edits: [
            {
                file: "out/calculator/data-entry.html",
                from: "error-adjusted net entry rate",
                to: "general throughput score",
                all: true,
            },
            {
                file: "out/calculator/data-entry.html",
                from: "Error-Adjusted Net Entry Rate",
                to: "General Throughput Score",
                all: true,
            },
        ],
    },
    {
        id: "M6",
        label: "破坏 manufacturing 可见 FAQ 文案使其与 FAQPage JSON-LD 1:1 失配",
        edits: [
            {
                file: "out/calculator/manufacturing.html",
                from: "<span>How do you find the bottleneck lowering a shift OEE score?</span>",
                to: "<span>How do you fix an assembly bottleneck?</span>",
            },
        ],
    },
    {
        id: "M7",
        label: "移除 time-efficiency 首屏直答卡标志",
        edits: [
            {
                file: "out/calculator/time-efficiency.html",
                from: 'aria-label="Direct answer: how to calculate time efficiency percentage"',
                to: 'aria-label="Removed answer block"',
            },
        ],
    },
    {
        id: "M8",
        label: "在 video-production 构建页注入 rel=sponsored（全局护栏回归）",
        edits: [
            {
                file: "out/calculator/video-production.html",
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
            if (fs.statSync(src).isDirectory()) return true;
            const rel = path.relative(sourceOut, src);
            return rel.endsWith(".html") || rel.startsWith(chunksPrefix);
        },
    });
}

function runMutationAudit() {
    const scriptPath = path.resolve(process.argv[1]);
    const watchFiles = [...MANAGED_SOURCES, "src/app/page.tsx", "src/lib/calculatorMetaCore.ts", "src/lib/calculatorMetaExtended.ts", "src/lib/schemas/meta.ts"];
    const snapshots = new Map();
    for (const rel of watchFiles) {
        const filePath = path.join(root, rel);
        if (fs.existsSync(filePath)) snapshots.set(rel, sha256(fs.readFileSync(filePath, "utf8")));
    }

    const rows = [];
    let killed = 0;
    for (const mutation of MUTATIONS) {
        const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), `bl135p2-${mutation.id}-`));
        let status = "SURVIVED";
        let detail = "suite still passed with the bug injected";
        try {
            copyDir(path.join(root, "src", "lib"), path.join(tempRoot, "src", "lib"));
            for (const rel of [...MANAGED_SOURCES, "src/app/page.tsx"]) {
                if (rel.startsWith("src/lib/")) continue;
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
                const next = edit.all ? original.split(edit.from).join(edit.to) : original.replace(edit.from, edit.to);
                fs.writeFileSync(targetPath, next, "utf8");
            }
            if (applied) {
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
    const leftover = fs.readdirSync(os.tmpdir()).filter((name) => name.startsWith("bl135p2-"));
    console.log(`0 temp residue check: ${leftover.length === 0 ? "clean (os.tmpdir has 0 bl135p2-* entries)" : `FAILED (${leftover.join(", ")})`}`);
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

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "bl135p2-verify-"));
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

const readRel = (rel) => {
    const filePath = path.join(root, rel);
    return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
};

function checkSources() {
    const registry = calculatorMeta.INDUSTRY_SUITE_META;
    for (const page of SUITE_PAGES) {
        const meta = registry[page.slug];
        const schemaMeta = metaSchema.getIndustryMeta(page.slug, "fallback", "fallback");
        const title = meta ? meta.metaTitle : "";
        const description = meta ? meta.metaDescription : "";
        const h1 = meta ? `${meta.titlePrefix} ${meta.titleSuffix ?? "Productivity Calculator"}`.trim() : "";
        const schemaDesc = page.expectedSchemaDescription ?? page.expectedDescription;
        truthy([
            [`meta ${page.slug}: registered`, Boolean(meta)],
            [`meta ${page.slug}: metaTitle byte-exact to 0da7a25`, title === page.expectedTitle],
            [`meta ${page.slug}: metaDescription byte-exact to 0da7a25`, description === page.expectedDescription],
            [`meta ${page.slug}: H1 unchanged`, h1 === page.expectedH1],
            [`schemas/meta ${page.slug}: description byte-exact to 0da7a25`, schemaMeta.description === schemaDesc],
        ]);
    }

    const homePageSrc = readRel("src/app/page.tsx");
    const homeSeoSrc = readRel("src/components/HomeSeoContent.tsx");
    truthy([
        ["source home: HOME_TITLE byte-exact to 0da7a25", homePageSrc.includes(`const HOME_TITLE = "${HOME_BASELINE.title}";`)],
        ["source home: HOME_DESCRIPTION byte-exact to 0da7a25", homePageSrc.includes(HOME_BASELINE.description)],
        ["source home: delegation link to /calculator/manufacturing present", homeSeoSrc.includes('href="/calculator/manufacturing"') && homeSeoSrc.includes("Manufacturing Productivity Calculator")],
        ["source home: Manufacturing & Assembly table row removed", !homeSeoSrc.includes("Manufacturing &amp; Assembly") && !homeSeoSrc.includes("75% – 85% OEE")],
    ]);

    for (const rel of MANAGED_SOURCES) {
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
}

checkSources();

/* ==================== Build artifact (SSR HTML) assertions ==================== */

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
function extractVisibleFaq(html) {
    const rows = [];
    const re = /<details[^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/details>/gi;
    let match;
    while ((match = re.exec(html))) {
        rows.push({
            question: stripText(match[1]).replace(/\s*[▼+]\s*$/, "").trim(),
            answer: stripText(match[2]),
        });
    }
    return rows;
}
function extractInternalHrefs(html) {
    const hrefs = [];
    const re = /href="(\/[^"#?]*)/gi;
    let match;
    while ((match = re.exec(html))) hrefs.push(match[1]);
    return [...new Set(hrefs)];
}
function routeExistsInOut(href) {
    if (href === "/") return fs.existsSync(path.join(htmlDir, "index.html"));
    const clean = href.replace(/^\//, "");
    return fs.existsSync(path.join(htmlDir, `${clean}.html`)) || fs.existsSync(path.join(htmlDir, clean, "index.html"));
}
function walkFiles(dir, extension, sink) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkFiles(full, extension, sink);
        else if (entry.name.endsWith(extension)) sink.push(full);
    }
}

function checkFaqParity(label, html, expectedCount) {
    const schema = extractJsonLdBlocks(html).find((block) => block["@type"] === "FAQPage");
    const schemaRows = schema && Array.isArray(schema.mainEntity) ? schema.mainEntity.map((item) => ({ question: item.name, answer: item.acceptedAnswer?.text ?? "" })) : [];
    const visibleRows = extractVisibleFaq(html);
    let mismatch = "";
    for (let i = 0; i < Math.max(visibleRows.length, schemaRows.length); i += 1) {
        const vis = visibleRows[i];
        const exp = schemaRows[i];
        if (!vis || !exp || vis.question !== exp.question || vis.answer !== exp.answer) {
            mismatch = `row ${i + 1}: visible="${(vis?.question ?? "missing").slice(0, 60)}" schema="${(exp?.question ?? "missing").slice(0, 60)}"`;
            break;
        }
    }
    truthy([
        [`${label}: FAQPage JSON-LD present`, Boolean(schema)],
        [`${label}: FAQPage count = ${expectedCount} (${schemaRows.length})`, schemaRows.length === expectedCount],
        [`${label}: visible <details> count = ${expectedCount} (${countOccurrences(html, "<details")})`, countOccurrences(html, "<details") === expectedCount],
        [`${label}: visible FAQ 1:1 matches FAQPage JSON-LD${mismatch ? ` (${mismatch})` : ""}`, mismatch === ""],
    ]);
}

function checkHomeHtml() {
    const filePath = path.join(htmlDir, "index.html");
    if (!fs.existsSync(filePath)) {
        failures.push(`html: missing ${filePath}`);
        return;
    }
    const html = readText(filePath);
    const text = stripText(html);
    truthy([
        ["html home: title byte-exact to 0da7a25", extractTitle(html) === HOME_BASELINE.title],
        ["html home: meta description byte-exact to 0da7a25", extractMetaDescription(html) === HOME_BASELINE.description],
        ["html home: H1 unchanged", extractH1(html) === HOME_BASELINE.h1],
        ["html home: exactly one h1", countOccurrences(html, "<h1") === 1],
        ["html home: canonical points to root", /^https:\/\/productivitycalculator\.work\/?$/.test(extractCanonical(html))],
        ["html home: delegates to /calculator/manufacturing", html.includes('href="/calculator/manufacturing"') && text.includes("Manufacturing Productivity Calculator")],
        ["html home: no competing OEE benchmark table row", !text.includes("Manufacturing & Assembly") && !text.includes("75% – 85% OEE")],
        ["html home: no competing manufacturing FAQ example", !text.includes("In manufacturing, it depends")],
    ]);
    checkFaqParity("html home", html, HOME_BASELINE.faqCount);
}

function checkSuitePagesHtml() {
    for (const page of SUITE_PAGES) {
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
        const text = stripText(html);
        const h2s = extractHeadings(html, "h2").map((item) => item.toLowerCase());
        truthy([
            [`html ${page.slug}: title byte-exact to 0da7a25`, title === page.expectedTitle],
            [`html ${page.slug}: meta description byte-exact to 0da7a25`, description === page.expectedDescription],
            [`html ${page.slug}: H1 unchanged`, h1 === page.expectedH1],
            [`html ${page.slug}: exactly one h1`, countOccurrences(html, "<h1") === 1],
            [`html ${page.slug}: canonical self`, canonical === `${BASE_URL}/calculator/${page.slug}`],
            [`html ${page.slug}: indexable (no noindex)`, !robots.includes("noindex")],
            [`html ${page.slug}: no rel=sponsored`, !html.includes('rel="sponsored"')],
        ]);

        for (const href of page.requiredLinks) {
            truthy([
                [`html ${page.slug}: links to ${href}`, html.includes(`href="${href}"`)],
                [`html ${page.slug}: target ${href} resolves to exported route`, routeExistsInOut(href)],
            ]);
        }

        // Check all internal links in page resolve cleanly (excluding asset paths like /_next, /images, /favicon, /og-image)
        const internalLinks = extractInternalHrefs(html).filter(
            (href) => !href.startsWith("/_next") && !href.startsWith("/images") && !/\.(svg|png|ico|xml|txt|css|js|webmanifest)$/i.test(href)
        );
        const deadLinks = internalLinks.filter((href) => !routeExistsInOut(href));
        truthy([[`html ${page.slug}: zero dead internal links (dead=${deadLinks.join(",")})`, deadLinks.length === 0]]);

        checkFaqParity(`html ${page.slug}`, html, page.faqCount);

        if (page.slug === "writing") {
            const lower = text.toLowerCase();
            truthy([
                ["html writing: H2 covers words per hour", h2s.some((h) => h.includes("words per hour"))],
                ["html writing: H2 covers drafting vs editing ratio", h2s.some((h) => h.includes("drafting vs editing ratio"))],
                ["html writing: body covers freelance writing output", lower.includes("freelance writing output")],
                ["html writing: removes generic IndustryCalculatorCrossLinks spam", !text.includes("Choose a Calculator by Industry")],
            ]);
        }
        if (page.slug === "data-entry") {
            truthy([
                ["html data-entry: H2 covers keystrokes per hour (KPH)", h2s.some((h) => h.includes("keystrokes per hour (kph)"))],
                ["html data-entry: H2 covers records per hour", h2s.some((h) => h.includes("records per hour"))],
                ["html data-entry: H2 covers error-adjusted net entry rate", h2s.some((h) => h.includes("error-adjusted net entry rate"))],
                ["html data-entry: removes generic IndustryCalculatorCrossLinks spam", !text.includes("Choose a Calculator by Industry")],
            ]);
        }
        if (page.slug === "manufacturing") {
            truthy([
                ["html manufacturing: H2 covers takt time & line balancing", h2s.some((h) => h.includes("takt time"))],
                ["html manufacturing: takt time worked example present", text.includes("120 seconds/unit")],
            ]);
        }
        if (page.slug === "time-efficiency") {
            truthy([
                ["html time-efficiency: first-screen direct answer card present", html.includes('aria-label="Direct answer: how to calculate time efficiency percentage"')],
                ["html time-efficiency: shift utilization worked example 2 present", text.includes("83.3%")],
            ]);
        }
        if (page.slug === "productivity-percentage") {
            truthy([
                ["html productivity-percentage: first-screen direct answer card present", html.includes('aria-label="Direct answer: how to calculate productivity percentage"')],
                ["html productivity-percentage: 3 worked examples present", text.includes("Example 1: 8.5h Shift + 30m Lunch") && text.includes("Example 2: Warehouse Quota %") && text.includes("Example 3: 10-Hour Shift Reverse Clock-Out")],
            ]);
        }
        if (page.slug === "logistics") {
            truthy([
                ["html logistics: container UPH example present", text.includes("UPH for 6 Freight Containers") && text.includes("120 units per hour")],
            ]);
        }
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
            [`html es/calculator: all pages noindex, follow (broken=${broken})`, broken === 0],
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

if (!noHtml) {
    if (!fs.existsSync(htmlDir)) {
        failures.push(`build artifacts: ${htmlDir} does not exist — run npm run build before verifying HTML`);
    } else {
        checkHomeHtml();
        checkSuitePagesHtml();
        checkGlobalGuards();
    }
}

/* ==================== Report ==================== */

fs.rmSync(outDir, { recursive: true, force: true });

if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} assertion(s) (${passed} passed):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
}

console.log(`OK: ${passed} assertions passed${noHtml ? " (sources only)" : " (sources + build artifacts)"}`);
