/**
 * @INPUT: industries.json (静态数据) - 获取 "general" 通用行业配置
 * @OUTPUT: HomePage React 组件 - 生产力计算器首页
 * @POS: 路由入口 - 网站首页，展示通用版计算器和行业列表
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
import { IndustryData } from "@/types/industry";

const industryData = industries as IndustryData[];
const generalIndustry = industryData.find((i) => i.slug === "general")!;

const BASE_URL = "https://productivitycalculator.work";

const HOME_TITLE = "Productivity Calculator: 48 Free Tools, No Signup";
const HOME_DESCRIPTION =
  "Pick a productivity calculator and get your number on one screen — work hours, output, cleaning rates, labor and billing units. 48 free tools, no signup.";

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
    siteName: "Productivity Calculator",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Productivity Calculator — 48 Free Online Tools",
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
  name: "Productivity Calculator",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web Browser",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free online productivity calculator for measuring output vs input efficiency across 48 industries including construction, sales, writing, and more.",
  featureList: [
    "Calculate productivity rate",
    "Calculate required output",
    "Calculate required input",
    "Industry benchmarks comparison",
    "Calculation history tracking",
  ],
};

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
              48 free calculators for work hours, output, cleaning rates, labor, and billing units.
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

          {/* Trending High-Intent Vertical Suites (Cannibalization Relief) */}
          <div className="mb-10 p-5 md:p-6 rounded-2xl neon-border bg-[var(--bg-card)]/80 backdrop-blur-md">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)] text-xl">⚡</span>
                <div>
                  <h2 className="font-display text-sm md:text-base font-bold text-white tracking-wide">
                    Popular Industry Productivity Tools
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] font-body mt-0.5">
                    Focused ratios for daily clinical, production, and revenue workflows:
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Link
                href="/calculator/physical-therapy"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-cyan)] bg-white/5 hover:bg-[var(--neon-cyan)]/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🩺</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-[var(--neon-cyan)] transition-colors">
                      PT Billable Utilization
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Billable utilization &amp; clock-out pacing
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-cyan)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/labor"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-cyan)] bg-white/5 hover:bg-[var(--neon-cyan)]/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">👷</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-[var(--neon-cyan)] transition-colors">
                      Labor Units per Hour
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Units per labor hour &amp; cost per unit
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-cyan)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/employee"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-cyan)] bg-white/5 hover:bg-[var(--neon-cyan)]/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">👔</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-[var(--neon-cyan)] transition-colors">
                      Revenue per Employee
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Revenue per FTE &amp; compensation ROI
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-cyan)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/retail"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-emerald-400 bg-white/5 hover:bg-emerald-500/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🛒</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                      Retail SPLH
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Sales per labor hour &amp; space density
                    </div>
                  </div>
                </div>
                <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/logistics"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-amber-400 bg-white/5 hover:bg-amber-500/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">📦</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                      Logistics UPH
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Warehouse units per hour &amp; dock pace
                    </div>
                  </div>
                </div>
                <span className="text-xs text-amber-300 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/billing-units"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-emerald-400 bg-white/5 hover:bg-emerald-500/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🧾</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                      CMS 8-Minute Billing Units
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      CMS 8-min rule &amp; multi-CPT split
                    </div>
                  </div>
                </div>
                <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/time-efficiency"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-cyan)] bg-white/5 hover:bg-[var(--neon-cyan)]/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">⏱️</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-[var(--neon-cyan)] transition-colors">
                      Time Efficiency %
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Standard vs. actual time &amp; utilization
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-cyan)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/total-factor-productivity"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-purple-400 bg-white/5 hover:bg-purple-500/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">⚖️</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                      Total Factor Productivity
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Cobb-Douglas TFP &amp; KLEMS MFP index
                    </div>
                  </div>
                </div>
                <span className="text-xs text-purple-300 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/snf-productivity"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-teal-400 bg-white/5 hover:bg-teal-500/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🏥</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-teal-300 transition-colors">
                      SNF Rehab Productivity
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      SNF rehab % &amp; PDPM 25% cap
                    </div>
                  </div>
                </div>
                <span className="text-xs text-teal-300 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/video-production"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-pink)] bg-white/5 hover:bg-[var(--neon-pink)]/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🎬</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-[var(--neon-pink)] transition-colors">
                      Video Production Cost
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Editing hours vs delivered minutes
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-pink)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/sales"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-purple)] bg-white/5 hover:bg-[var(--neon-purple)]/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">💼</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-[var(--neon-purple)] transition-colors">
                      Sales Quota Attainment
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Quota attainment &amp; revenue per hour
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-purple)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/productivity-percentage"
                className="group p-3.5 rounded-xl border border-amber-400/30 hover:border-amber-400 bg-amber-500/5 hover:bg-amber-500/15 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">📊</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors flex items-center gap-1.5">
                      <span>Shift Productivity %</span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-mono uppercase">NEW</span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Shift % with lunch &amp; clock-out time
                    </div>
                  </div>
                </div>
                <span className="text-xs text-amber-300 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/agriculture"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-emerald-400 bg-white/5 hover:bg-emerald-500/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🌾</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                      Agriculture Yield
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Crop yield per acre &amp; farm labor ROI
                    </div>
                  </div>
                </div>
                <span className="text-xs text-emerald-300 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/data-entry"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-cyan)] bg-white/5 hover:bg-[var(--neon-cyan)]/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">⌨️</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-[var(--neon-cyan)] transition-colors">
                      Data Entry KPH
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Records/hr, KPH &amp; error accuracy
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-cyan)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/customer-support"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-sky-400 bg-white/5 hover:bg-sky-500/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">💬</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors">
                      Support Tickets per Hour
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Tickets/hr, AHT &amp; SLA attainment
                    </div>
                  </div>
                </div>
                <span className="text-xs text-sky-300 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/calculator/education"
                className="group p-3.5 rounded-xl border border-white/10 hover:border-indigo-400 bg-white/5 hover:bg-indigo-500/10 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🎓</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                      Education Ratios
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Instructional hours &amp; grading ratio
                    </div>
                  </div>
                </div>
                <span className="text-xs text-indigo-300 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>

          {/* Calculator */}
          <Calculator industry={generalIndustry} />

          {/* Guide pointer #1 (lightweight block below the calculator grid) */}
          <div className="mt-6 text-left">
            <Link
              href="/guides/how-to-calculate-productivity"
              className="inline-flex items-center gap-2 text-sm text-[var(--neon-cyan)] hover:underline font-semibold"
            >
              How to calculate productivity (formula + 3 worked examples) →
            </Link>
          </div>

          {/* Tax-Season, Analytical & Rehab Calculators */}
          <div className="mt-10 mb-10 p-5 md:p-6 rounded-2xl neon-border bg-[var(--bg-card)]/80 backdrop-blur-md">
            <div className="mb-4">
              <h2 className="font-display text-sm md:text-base font-bold text-white tracking-wide">
                Tax-Season, Analytical &amp; Rehab Tools
              </h2>
              <p className="text-xs text-[var(--text-secondary)] font-body mt-0.5">
                Federal deduction suites, indexed efficiency tracking, and clinical rehab workloads:
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Link href="/calculator/no-tax-on-overtime" className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-cyan)] bg-white/5 hover:bg-[var(--neon-cyan)]/10 transition-all flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-[var(--neon-cyan)] transition-colors">
                    No Tax on Overtime
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Schedule 1-A 0.5x premium &amp; caps
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-cyan)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <Link href="/calculator/no-tax-on-tips" className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-cyan)] bg-white/5 hover:bg-[var(--neon-cyan)]/10 transition-all flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-[var(--neon-cyan)] transition-colors">
                    No Tax on Tips
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    $25,000 tip cap &amp; tipped wages
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-cyan)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <Link href="/calculator/rehab-productivity" className="group p-3.5 rounded-xl border border-white/10 hover:border-emerald-400 bg-white/5 hover:bg-emerald-500/10 transition-all flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                    Rehab Productivity
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    PT / OT / SLP shift percentage
                  </div>
                </div>
                <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <Link href="/calculator/productivity-index" className="group p-3.5 rounded-xl border border-white/10 hover:border-emerald-400 bg-white/5 hover:bg-emerald-500/10 transition-all flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                    Productivity Index
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Base-100 period-over-period gains
                  </div>
                </div>
                <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <Link href="/calculator/net-primary-productivity" className="group p-3.5 rounded-xl border border-white/10 hover:border-emerald-400 bg-white/5 hover:bg-emerald-500/10 transition-all flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                    Net Primary Productivity
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    NPP = GPP − R biomass solver
                  </div>
                </div>
                <span className="text-xs text-emerald-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <Link href="/calculator/general" className="group p-3.5 rounded-xl border border-white/10 hover:border-[var(--neon-pink)] bg-white/5 hover:bg-[var(--neon-pink)]/10 transition-all flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-[var(--neon-pink)] transition-colors">
                    General Output ÷ Input
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Output per hour &amp; shift efficiency
                  </div>
                </div>
                <span className="text-xs text-[var(--neon-pink)] group-hover:translate-x-1 transition-transform">→</span>
              </Link>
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
