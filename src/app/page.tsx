/**
 * @INPUT: industries.json (静态数据) - 获取 "general" 通用行业配置；LIVE_CALCULATOR_COUNT 动态工具总数
 * @OUTPUT: HomePage React 组件 - 生产力计算器首页（BL-346：Title 去目录化、首屏 3 场景切换卡 + 核心计算器置顶于 16 卡行业网格之前，保留副区动态 69 计数）
 * @POS: 路由入口 - 网站首页，展示通用版计算器、3 高频场景快捷入口与行业列表
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 app/_META.md。
 */
import { Metadata } from "next";
import Link from "next/link";
import Calculator from "@/components/Calculator";
import IndustryList from "@/components/IndustryList";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HomeSeoContent from "@/components/HomeSeoContent";
import industries from "@/data/industries.json";
import { LIVE_CALCULATOR_COUNT } from "@/lib/calculatorMeta";
import { SITE_BASE_URL, SITE_BRAND_NAME, buildOrganizationRef } from "@/lib/brand";
import { IndustryData } from "@/types/industry";

const industryData = industries as IndustryData[];
const generalIndustry = industryData.find((i) => i.slug === "general")!;

const BASE_URL = SITE_BASE_URL;

const HOME_TITLE = "Free Productivity Calculator (PT, Staff & Hours — No Login)";
const HOME_DESCRIPTION =
  "Free productivity calculator with no login: compute output per hour, PT therapy utilization, staff ratios, CSV export & printable results right away.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  keywords: [
    "productivity calculator",
    "efficiency calculator",
    "output input calculator",
    "work productivity",
    "labor productivity",
  ],
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: BASE_URL,
    type: "website",
    siteName: SITE_BRAND_NAME,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${SITE_BRAND_NAME} — ${LIVE_CALCULATOR_COUNT} Free Online Tools`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

// SoftwareApplication Schema for home page
const appSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_BRAND_NAME,
  alternateName: "Productivity Calculator",
  url: BASE_URL,
  publisher: buildOrganizationRef(BASE_URL),
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web Browser",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    `Free online productivity calculator for measuring output vs input efficiency across ${LIVE_CALCULATOR_COUNT} industry calculators including construction, sales, writing, and more.`,
  featureList: [
    "Calculate productivity rate",
    "Calculate required output",
    "Calculate required input",
    "Industry benchmarks comparison",
    "Calculation history tracking",
  ],
};

type ToolAccent = "emerald" | "amber" | "purple" | "teal" | "pink" | "violet" | "sky" | "indigo";

interface HomeTool {
  href: string;
  icon?: string;
  title: string;
  desc: string;
  accent?: ToolAccent;
  badge?: string;
}

const SCENARIO_CARDS: HomeTool[] = [
  {
    href: "/calculator/physical-therapy",
    icon: "🩺",
    title: "PT / OT / SLP Therapy",
    desc: "Billable %, lunch break & clock-out",
  },
  {
    href: "/calculator/data-entry",
    icon: "⌨️",
    title: "Data Entry KPH/WPM",
    desc: "Live WPM ↔ KPH & accuracy net speed",
    accent: "sky",
  },
  {
    href: "/calculator/billing-units",
    icon: "🧾",
    title: "8-Minute Billing Units",
    desc: "Medicare CMS vs AMA timed CPT split",
    accent: "emerald",
  },
];

// 首页快捷工具网格：数据驱动 + .home-tool-card（globals.css）短类名，
// 避免 22 张卡片各自携带 1.2 KB Tailwind 类串（SSR HTML 与内联 RSC payload 各复制一份）。
const POPULAR_TOOLS: HomeTool[] = [
  { href: "/calculator/physical-therapy", icon: "🩺", title: "PT Billable Utilization", desc: "Billable utilization & clock-out pacing" },
  { href: "/calculator/labor", icon: "👷", title: "Labor Units per Hour", desc: "Units per labor hour & cost per unit" },
  { href: "/calculator/revenue-per-employee", icon: "💼", title: "Revenue per Employee", desc: "Revenue & profit per FTE benchmarks" },
  { href: "/calculator/retail", icon: "🛒", title: "Retail SPLH", desc: "Sales per labor hour & space density", accent: "emerald" },
  { href: "/calculator/logistics", icon: "📦", title: "UPH Calculator (Units Per Hour)", desc: "Logistics & warehouse dock pace", accent: "amber" },
  { href: "/calculator/billing-units", icon: "🧾", title: "CMS 8-Minute Billing Units", desc: "CMS 8-min rule & multi-CPT split", accent: "emerald" },
  { href: "/calculator/time-efficiency", icon: "⏱️", title: "Time Efficiency %", desc: "Standard vs. actual time & utilization" },
  { href: "/calculator/total-factor-productivity", icon: "⚖️", title: "Total Factor Productivity", desc: "Cobb-Douglas TFP & KLEMS MFP index", accent: "purple" },
  { href: "/calculator/snf-productivity", icon: "🏥", title: "SNF Productivity Calculator", desc: "SNF rehab % & PDPM 25% cap", accent: "teal" },
  { href: "/calculator/video-production", icon: "🎬", title: "Video Production Cost", desc: "Editing hours vs delivered minutes", accent: "pink" },
  { href: "/calculator/sales", icon: "💼", title: "Sales Productivity Calculator (Quota Attainment)", desc: "Quota attainment & revenue per rep-hour", accent: "violet" },
  { href: "/calculator/productivity-percentage", icon: "📊", title: "Shift Productivity %", desc: "Shift % with lunch & clock-out time", accent: "amber", badge: "NEW" },
  { href: "/calculator/agriculture", icon: "🌾", title: "Agriculture Yield", desc: "Crop yield per acre & farm labor ROI", accent: "emerald" },
  { href: "/calculator/data-entry", icon: "⌨️", title: "Data Entry KPH", desc: "Records/hr, KPH & error accuracy" },
  { href: "/calculator/customer-support", icon: "💬", title: "Support Tickets per Hour", desc: "Tickets/hr, AHT & SLA attainment", accent: "sky" },
  { href: "/calculator/education", icon: "🎓", title: "Education Ratios", desc: "Instructional hours & grading ratio", accent: "indigo" },
];

const TAX_SEASON_TOOLS: HomeTool[] = [
  { href: "/calculator/no-tax-on-overtime", title: "No Tax on Overtime", desc: "Schedule 1-A 0.5x premium & caps" },
  { href: "/calculator/no-tax-on-tips", title: "No Tax on Tips", desc: "$25,000 tip cap & tipped wages" },
  { href: "/calculator/rehab-productivity", title: "Rehab Productivity", desc: "PT / OT / SLP shift percentage", accent: "emerald" },
  { href: "/calculator/productivity-index", title: "Productivity Index", desc: "Base-100 period-over-period gains", accent: "emerald" },
  { href: "/calculator/net-primary-productivity", title: "Net Primary Productivity", desc: "NPP = GPP − R biomass solver", accent: "emerald" },
  { href: "/calculator/general", title: "General Output ÷ Input", desc: "Output per hour & shift efficiency", accent: "pink" },
];

function HomeToolCard({ tool }: { tool: HomeTool }) {
  return (
    <Link href={tool.href} className="home-tool-card" data-accent={tool.accent}>
      <span className="flex items-center gap-2.5">
        {tool.icon ? (
          <span className="home-tool-icon" aria-hidden="true">
            {tool.icon}
          </span>
        ) : null}
        <span>
          <span className="home-tool-title">
            {tool.title}
            {tool.badge ? <span className="home-tool-badge">{tool.badge}</span> : null}
          </span>
          <span className="home-tool-desc">{tool.desc}</span>
        </span>
      </span>
      <span className="home-tool-arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-radial bg-grid relative overflow-hidden">
      {/* Header */}
      <Header />

      {/* Schema.org structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />

      {/* Scan line effect removed for CWV: continuous full-screen repaint delayed LCP paint */}

      <div className="relative z-10 pt-8 pb-12 md:pt-12 md:pb-20 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Hero Header */}
          <div className="text-center mb-6 md:mb-8">
            {/* Tagline */}
            <p className="font-display text-xs md:text-sm tracking-[0.3em] text-[var(--neon-cyan)] uppercase mb-3">
              Measure • Optimize • Excel
            </p>

            {/* Main Title */}
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-3 tracking-tight">
              <span className="text-gradient neon-text-subtle">Productivity</span>{" "}
              <span className="text-white">Calculator</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto font-body leading-relaxed">
              {LIVE_CALCULATOR_COUNT} free calculators for work hours, output, cleaning rates, labor, and billing units.
            </p>

            {/* Direct answer paragraph (left-aligned, above the tool grid) */}
            <p className="mt-6 text-left max-w-3xl mx-auto text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
              A productivity calculator turns output into a number you can act on: divide output by input hours (or billable minutes by worked minutes) and you get productivity per hour, per employee or as a percentage. Pick a calculator below, enter your own figures, and read the result on the same screen.
            </p>

            {/* Decorative line */}
            <div className="mt-4 mx-auto flex items-center justify-center gap-4">
              <div className="w-16 h-px bg-gradient-to-r from-transparent to-[var(--neon-cyan)]"></div>
              <div className="w-2 h-2 rounded-full bg-[var(--neon-cyan)] animate-pulse"></div>
              <div className="w-16 h-px bg-gradient-to-l from-transparent to-[var(--neon-cyan)]"></div>
            </div>
          </div>

          {/* 3 High-Frequency Scenario Quick-Switch Cards */}
          <section
            aria-label="Top productivity calculator scenarios"
            className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto"
          >
            {SCENARIO_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                data-home-scenario-card={card.href}
                className="home-tool-card"
                data-accent={card.accent}
              >
                <span className="flex items-center gap-2.5">
                  <span className="home-tool-icon" aria-hidden="true">
                    {card.icon}
                  </span>
                  <span>
                    <span className="home-tool-title">{card.title}</span>
                    <span className="home-tool-desc">{card.desc}</span>
                  </span>
                </span>
                <span className="home-tool-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </section>

          {/* Core Calculator (above the 16-card directory grid) */}
          <Calculator industry={generalIndustry} />

          {/* Guide pointer #1 (lightweight block directly below the calculator) */}
          <div className="mt-6 mb-10 text-center sm:text-left max-w-lg mx-auto">
            <Link
              href="/guides/how-to-calculate-productivity"
              className="inline-flex items-center gap-2 text-sm text-[var(--neon-cyan)] hover:underline font-semibold"
            >
              How to calculate productivity (formula + 3 worked examples) →
            </Link>
          </div>

          {/* Trending High-Intent Vertical Suites (Cannibalization Relief) */}
          <div className="mb-10 p-5 md:p-6 rounded-2xl neon-border bg-[var(--bg-card)]/80 backdrop-blur-md">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)] text-xl">⚡</span>
                <div>
                  <h2 className="font-display text-sm md:text-base font-bold text-white tracking-wide">
                    Popular Industry Productivity Calculators
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] font-body mt-0.5">
                    Focused ratios across {LIVE_CALCULATOR_COUNT} specialized clinical, production, and revenue workflows:
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {POPULAR_TOOLS.map((tool) => (
                <HomeToolCard key={tool.href} tool={tool} />
              ))}
            </div>
          </div>

          {/* Tax-Season, Analytical & Rehab Calculators */}
          <div className="mt-10 mb-10 p-5 md:p-6 rounded-2xl neon-border bg-[var(--bg-card)]/80 backdrop-blur-md">
            <div className="mb-4">
              <h2 className="font-display text-sm md:text-base font-bold text-white tracking-wide">
                Tax-Season, Analytical &amp; Rehab Calculators
              </h2>
              <p className="text-xs text-[var(--text-secondary)] font-body mt-0.5">
                Federal deduction suites, indexed efficiency tracking, and clinical rehab workloads:
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TAX_SEASON_TOOLS.map((tool) => (
                <HomeToolCard key={tool.href} tool={tool} />
              ))}
            </div>
          </div>

          {/* Long-form SEO content + FAQ (extracted server component) */}
          <HomeSeoContent />

          {/* Internal Links to Industry Calculators */}
          <IndustryList compact />

          {/* Global Footer */}
          <Footer />
        </div>
      </div>

      {/* Background Orbs */}
      <div className="fixed -z-10 top-0 left-1/4 w-[600px] h-[600px] bg-[var(--neon-purple)] rounded-full blur-[200px] opacity-10"></div>
      <div className="fixed -z-10 bottom-0 right-1/4 w-[500px] h-[500px] bg-[var(--neon-cyan)] rounded-full blur-[200px] opacity-10"></div>
      <div className="fixed -z-10 top-1/2 right-0 w-[400px] h-[400px] bg-[var(--neon-pink)] rounded-full blur-[200px] opacity-5"></div>
    </main>
  );
}
