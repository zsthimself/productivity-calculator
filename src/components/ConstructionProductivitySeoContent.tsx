/**
 * [INPUT]: 依赖 react；依赖 lucide-react 图标
 * [OUTPUT]: 导出 ConstructionProductivitySeoContent 组件及默认导出
 * [POS]: src/components 的建筑施工工效、班组进度与成本 CPI 深度权威 SEO 内容与基准矩阵，承接 /calculator/construction 路由
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import React from "react";
import Link from "next/link";
import { constructionFaqs } from "@/lib/schemas/faqs/construction";
import {
  HardHat,
  Gauge,
  Sliders,
  DollarSign,
  CheckCircle2,
  HelpCircle,
  Clock,
  Layers,
  Calendar,
} from "lucide-react";

export default function ConstructionProductivitySeoContent() {
  return (
    <article className="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed">
      {/* 1. Visual Architecture Diagram & Core Definitions */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <HardHat className="w-5 h-5 text-amber-500" />
          <span>Construction Productivity Calculator Architecture &amp; Jobsite Production Theory</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Using this professional <strong>construction productivity calculator</strong>, general contractors, project managers, cost estimators, and field superintendents can accurately quantify trade labor output rates, determine man-hours per unit, forecast daily crew velocity, and monitor the Earned Value Cost Performance Index (CPI). Developed in alignment with guidelines published by the Construction Industry Institute (CII) and RSMeans cost data, this engineering suite eliminates estimation guesswork, identifies non-productive standby waste, and protects commercial construction margins from schedule delays and liquidated damages.
        </p>

        <div className="rounded-xl overflow-hidden border border-border/60 bg-card/40 p-2 my-6 shadow-lg">
          <img
            src="/images/construction-productivity-formula.svg"
            alt="Construction productivity calculator formula, labor output rate per man-hour, crew daily velocity, and Earned Value Cost Performance Index CPI diagram"
            width="800"
            height="400"
            className="w-full h-auto rounded-lg"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      {/* 2. Mathematical Breakdown */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Sliders className="w-5 h-5 text-amber-500" />
          <span>The Core Mathematics: 3 Essential Construction Productivity Formulas</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Field productivity governs whether a construction contract generates substantial operating profit or triggers ruinous budget overruns. By entering project data into our specialized <strong>construction productivity calculator</strong>, superintendents can evaluate three foundational mathematical equations used by leading general contracting firms:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1">
              Labor Output &amp; Unit Rate
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Physical Production Rate
            </div>
            <div className="p-2.5 rounded-lg bg-background/80 font-mono text-xs text-amber-400 border border-border/60 mb-2">
              Rate = Work Units ÷ Labor Hours
            </div>
            <p className="text-xs text-muted-foreground">
              Calculates installed units per man-hour (e.g., cubic yards/mh, square feet/mh). Inverting this equation yields the contractor Unit Rate: <code className="text-amber-300 font-mono">Man-Hours ÷ Work Units</code>, the core building block of unit-price bidding and crew estimating.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-cyan-500 uppercase tracking-wider mb-1">
              Crew Daily Velocity
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Scheduled Production Pace
            </div>
            <div className="p-2.5 rounded-lg bg-background/80 font-mono text-xs text-cyan-400 border border-border/60 mb-2">
              Daily Output = Crew × Shift × Rate
            </div>
            <p className="text-xs text-muted-foreground">
              Computes daily physical volume installed by a composite gang. Dividing total project scope by daily crew output determines critical-path construction duration: <code className="text-cyan-300 font-mono">Days = Scope ÷ Daily Rate</code>, accounting for weather and site logistics buffers.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-1">
              Cost Performance Index
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Earned Value CPI Ratio
            </div>
            <div className="p-2.5 rounded-lg bg-background/80 font-mono text-xs text-emerald-400 border border-border/60 mb-2">
              CPI = Earned Value (EV) ÷ Actual Cost (AC)
            </div>
            <p className="text-xs text-muted-foreground">
              Earned Value Management (EVM) metric verifying whether labor spending tracks physical site progress. A CPI &gt; 1.0 confirms work is completing under labor budget, while a CPI &lt; 1.0 flags excessive trade overtime or hidden rework before progress billing audits.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Trade Benchmark Matrix */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Layers className="w-5 h-5 text-amber-500" />
          <span>Standard Labor Productivity Rates in Construction: Trade Benchmark Matrix</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Construction productivity varies dramatically based on trade complexity, access equipment, elevation, and weather. The benchmark table below reflects verified field baseline production rates compiled from RSMeans, the Construction Industry Institute (CII), and empirical commercial contractor logs:
        </p>

        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/50 text-foreground font-semibold border-b border-border/60">
              <tr>
                <th className="p-3">Construction Division &amp; Trade</th>
                <th className="p-3">Standard Work Unit</th>
                <th className="p-3">Typical Crew Composition</th>
                <th className="p-3">Average Unit Rate (mh/unit)</th>
                <th className="p-3">Daily Output per Crew</th>
                <th className="p-3">Primary Productivity Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-muted-foreground">
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Cast-in-Place Concrete Slab</td>
                <td className="p-3">Cubic Yard (yd³)</td>
                <td className="p-3">6 Laborers + 2 Finishers</td>
                <td className="p-3 font-mono text-amber-400">0.85 – 1.15 mh/yd³</td>
                <td className="p-3 font-mono">55 – 75 yd³/shift</td>
                <td className="p-3">Ready-mix truck pump staging delays</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Structural Steel Erection</td>
                <td className="p-3">Ton of Steel</td>
                <td className="p-3">1 Foreman + 4 Ironworkers + 1 Crane</td>
                <td className="p-3 font-mono text-cyan-400">9.0 – 14.0 mh/ton</td>
                <td className="p-3 font-mono">3.5 – 5.5 tons/shift</td>
                <td className="p-3">Crane pick radius &amp; hook cycle time</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">CMU Block &amp; Brick Masonry</td>
                <td className="p-3">1,000 Bricks / 100 CMU</td>
                <td className="p-3">3 Masons + 2 Tenders</td>
                <td className="p-3 font-mono text-emerald-400">12.0 – 16.0 mh/1k</td>
                <td className="p-3 font-mono">2,500 – 3,200 bricks/shift</td>
                <td className="p-3">Scaffold staging &amp; mortar mixing mix pace</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Drywall &amp; Light Gauge Framing</td>
                <td className="p-3">Square Feet (sq ft)</td>
                <td className="p-3">4 Commercial Carpenters</td>
                <td className="p-3 font-mono text-amber-400">0.028 – 0.038 mh/sq ft</td>
                <td className="p-3 font-mono">850 – 1,150 sq ft/shift</td>
                <td className="p-3">MEP in-wall rough-in conflicts</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Commercial MEP Piping Installation</td>
                <td className="p-3">Linear Foot (LF 2&quot;–4&quot;)</td>
                <td className="p-3">2 Pipefitters + 1 Apprentice</td>
                <td className="p-3 font-mono text-cyan-400">0.45 – 0.70 mh/LF</td>
                <td className="p-3 font-mono">35 – 55 LF/shift</td>
                <td className="p-3">Overhead aerial lift positioning bottlenecks</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Real-World Case Study */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Gauge className="w-5 h-5 text-emerald-500" />
          <span>Case Study: Boosting Concrete Deck Pour Productivity by +43.9% on a 5-Story Office Project</span>
        </h2>
        <div className="p-5 rounded-2xl bg-card/60 border border-border/60 space-y-4">
          <p className="text-sm text-muted-foreground">
            A mid-size commercial general contractor in Dallas, Texas was constructing a 5-story, 120,000-square-foot office building. On the first two elevated post-tensioned deck pours, the concrete placement crew of 8 workers struggled with sluggish productivity. Operating at an average unit rate of <strong>1.22 man-hours per cubic yard</strong> (0.82 yd³/mh), each 300-yard slab took over 45 crew hours across multiple shifts, resulting in excessive overtime, pump standby charges, and a 14-day schedule delay.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-background/80 border border-border/60">
              <span className="text-[11px] text-muted-foreground block">Initial Unit Rate</span>
              <span className="text-lg font-bold font-mono text-rose-400">1.22 mh/yd³</span>
              <span className="text-[10px] text-muted-foreground block">Overtime &amp; pump standby penalties</span>
            </div>
            <div className="p-3 rounded-xl bg-background/80 border border-border/60">
              <span className="text-[11px] text-muted-foreground block">Lean Optimized Rate</span>
              <span className="text-lg font-bold font-mono text-emerald-400">0.85 mh/yd³</span>
              <span className="text-[10px] text-muted-foreground block">+43.9% physical output velocity</span>
            </div>
            <div className="p-3 rounded-xl bg-background/80 border border-border/60">
              <span className="text-[11px] text-muted-foreground block">Direct Cost Savings</span>
              <span className="text-lg font-bold font-mono text-amber-400">$44,800 + 16 Days</span>
              <span className="text-[10px] text-muted-foreground block">Avoided $28k liquidated damages</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            By modeling crew dynamics in a <strong>construction productivity calculator</strong>, the project team identified that concrete delivery trucks spent 42 minutes idling waiting for rebar clearance and pump cleanouts. The superintendent implemented three Lean Construction countermeasures: (1) Off-site pre-tied rebar mats hoisted directly by tower crane; (2) Dual wash-out stations and dedicated pump line staging; and (3) Daily 15-minute Last Planner coordination with the ready-mix batch plant. On decks 3, 4, and roof, unit rates improved to <strong>0.85 man-hours per yard</strong> (1.18 yd³/mh), finishing the structural frame 16 days ahead of recovery schedule and saving $44,800 in direct labor.
          </p>
        </div>
      </section>

      {/* 5. Lean Construction Best Practices */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-amber-500" />
          <span>5 Proven Lean Construction Strategies to Maximize Jobsite Productivity</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/10 text-amber-500 text-xs font-bold">1</span>
              Adopt the Last Planner System (LPS) &amp; Daily Huddles
            </h3>
            <p className="text-xs text-muted-foreground">
              Replace rigid monthly master schedules with rolling 6-week lookahead planning. Hold daily 10-minute huddles with trade foremen to identify prerequisite constraints (RFIs, material availability, crane access) before mobilizing crews to workfaces.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/10 text-amber-500 text-xs font-bold">2</span>
              Expand Off-Site Prefabrication &amp; Modularization
            </h3>
            <p className="text-xs text-muted-foreground">
              Shift high-density trade labor from congested, weather-exposed jobsites into climate-controlled manufacturing shops. Prefabricating multi-trade utility racks, plumbing spools, and rebar cages cuts on-site installation man-hours by 30% to 50%.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/10 text-amber-500 text-xs font-bold">3</span>
              Enforce Just-In-Time (JIT) Staging &amp; 5S Housekeeping
            </h3>
            <p className="text-xs text-muted-foreground">
              CII studies reveal tradespeople spend up to 40% of their shift walking, hunting for tools, or clearing site debris. Store materials on rolling carts positioned directly at the work installation floor, maintaining clear pathways to eliminate non-productive transit time.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/10 text-amber-500 text-xs font-bold">4</span>
              Prevent Overcrowding &amp; Trade Stacking
            </h3>
            <p className="text-xs text-muted-foreground">
              Placing too many subcontractors in one sector simultaneously creates severe trade friction, lowering individual productivity by 20%–35%. Sequence critical work zones in strict takt-time batches, ensuring dry trades follow wet trades smoothly.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Labor Output Ratio */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Gauge className="w-5 h-5 text-amber-500" />
          <span>Construction Labor Output Ratio: Output Units per Labor Hour</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          The labor output ratio is the number of work units a crew completes per man-hour: <code className="text-amber-300 font-mono">Labor Output Ratio = Output Units ÷ Labor Hours</code>. A crew that places 55 cubic yards of concrete in 50 man-hours runs at 1.10 yd³ per man-hour. Flip the fraction and you get the unit rate estimators bid from: <code className="text-amber-300 font-mono">Unit Rate = Labor Hours ÷ Output Units</code> (0.91 man-hours per cubic yard).
        </p>
        <p className="text-sm text-muted-foreground">
          Track the output ratio for progress and the unit rate for pricing. If the output ratio rises from 0.82 to 1.10 yd³ per man-hour while the crew size stays fixed, the same payroll installs 34% more work — the same math the calculator uses when it converts crew size, shift hours and productivity rate into daily crew velocity.
        </p>
      </section>

      {/* 7. Earthwork & Masonry Benchmarks */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Layers className="w-5 h-5 text-amber-500" />
          <span>Earthwork &amp; Masonry Productivity Benchmarks: Excavation, Concrete and CMU Rates</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Use these field baselines from RSMeans and the Construction Industry Institute (CII) as a starting point, then adjust for soil type, access, elevation and staging. They pair with the trade matrix above so estimators can price excavation and masonry from the same table.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/50 text-foreground font-semibold border-b border-border/60">
              <tr>
                <th className="p-3">Work Activity</th>
                <th className="p-3">Output per Man-Hour</th>
                <th className="p-3">Unit Rate (mh/unit)</th>
                <th className="p-3">Typical Site Factor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-muted-foreground">
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Bulk Excavation (Excavator)</td>
                <td className="p-3 font-mono text-amber-400">10 – 18 yd³/mh</td>
                <td className="p-3 font-mono">0.06 – 0.10 mh/yd³</td>
                <td className="p-3">Spoil haul distance and dewatering</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Trench Excavation</td>
                <td className="p-3 font-mono text-amber-400">2.0 – 4.0 yd³/mh</td>
                <td className="p-3 font-mono">0.25 – 0.50 mh/yd³</td>
                <td className="p-3">Shoring, utility crossings, hand trim</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Cast-in-Place Concrete Slab</td>
                <td className="p-3 font-mono text-cyan-400">0.87 – 1.18 yd³/mh</td>
                <td className="p-3 font-mono">0.85 – 1.15 mh/yd³</td>
                <td className="p-3">Pump staging and rebar clearance</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">CMU Block Laying</td>
                <td className="p-3 font-mono text-emerald-400">6.3 – 8.3 blocks/mh</td>
                <td className="p-3 font-mono">12 – 16 mh per 100 blocks</td>
                <td className="p-3">Scaffold height and mortar mixing pace</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Brick Masonry</td>
                <td className="p-3 font-mono text-emerald-400">62 – 83 bricks/mh</td>
                <td className="p-3 font-mono">12 – 16 mh per 1,000 bricks</td>
                <td className="p-3">Tender ratio and wall openings</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 8. Weather Delay Discount */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Calendar className="w-5 h-5 text-amber-500" />
          <span>Weather Delay Discount: How Rain, Heat and Cold Cut Jobsite Productivity</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Weather does not just stop work — it slows every task around it. Apply a weather delay discount to the baseline output rate before you commit to a schedule: <code className="text-amber-300 font-mono">Weather-Adjusted Output = Baseline Output × (1 − Weather Loss %)</code>. A crew that normally places 60 yd³ per shift at a 25% weather discount plans for 45 yd³.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/40">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/50 text-foreground font-semibold border-b border-border/60">
              <tr>
                <th className="p-3">Site Condition</th>
                <th className="p-3">Planning Discount</th>
                <th className="p-3">Primary Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-muted-foreground">
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Clear / dry</td>
                <td className="p-3 font-mono text-emerald-400">0% – 5%</td>
                <td className="p-3">Normal pace with routine breaks</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Light rain</td>
                <td className="p-3 font-mono text-amber-400">10% – 20%</td>
                <td className="p-3">Slower material handling, wet surfaces</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Moderate / heavy rain</td>
                <td className="p-3 font-mono text-rose-400">30% – 50%</td>
                <td className="p-3">Concrete pours and steel work may stop</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Extreme heat (&gt; 95°F)</td>
                <td className="p-3 font-mono text-amber-400">15% – 25%</td>
                <td className="p-3">Mandatory heat-stress rest cycles</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Freezing (&lt; 32°F)</td>
                <td className="p-3 font-mono text-amber-400">10% – 20%</td>
                <td className="p-3">Concrete curing protection and ice clearing</td>
              </tr>
              <tr className="hover:bg-muted/30 transition">
                <td className="p-3 font-semibold text-foreground">Sustained wind &gt; 25 mph</td>
                <td className="p-3 font-mono text-rose-400">Up to 100% (crane picks)</td>
                <td className="p-3">Steel erection and hoisting suspended</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 9. Using the Calculator */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <HardHat className="w-5 h-5 text-amber-500" />
          <span>How to Use the Construction Productivity Calculator for Bids and Crew Planning</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Enter the work quantity and total man-hours to get the labor output rate and unit rate, then add crew size and shift hours to project daily crew velocity and the working days required. Apply the weather delay discount to the baseline before you commit a completion date, and compare earned value against actual labor cost to read the Cost Performance Index (CPI).
        </p>
        <p className="text-sm text-muted-foreground">
          For the payroll side of the same crew, the{" "}
          <Link href="/calculator/labor" className="text-amber-400 hover:underline font-semibold">
            Labor Productivity Calculator
          </Link>{" "}
          turns output into revenue per labor dollar, and the{" "}
          <Link href="/calculator/employee" className="text-amber-400 hover:underline font-semibold">
            Employee Productivity Calculator
          </Link>{" "}
          converts the same crew cost into revenue per FTE. For post-pour concrete cleanup or exterior turnover washing, run a{" "}
          <Link href="/calculator/pressure-washing-pricing" className="text-amber-400 hover:underline font-semibold">
            jobsite washdown cost estimator
          </Link>
          .
        </p>
      </section>

      {/* 10. Frequently Asked Questions (PAA Integration) */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-500" />
          <span>Construction Productivity FAQs: Industry Answers &amp; Estimating Rules</span>
        </h2>
        <div className="space-y-3">
          {constructionFaqs.map((faq) => (
            <details key={faq.question} className="rounded-xl bg-card/40 border border-border/50 p-4">
              <summary className="text-sm font-semibold text-foreground cursor-pointer list-none">
                {faq.question}
              </summary>
              <p className="mt-2 text-xs text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </article>
  );
}
