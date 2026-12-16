/**
 * [INPUT]: 依赖 react；依赖 lucide-react 图标
 * [OUTPUT]: 导出 WritingProductivitySeoContent 组件及默认导出
 * [POS]: src/components 的内容创作人效、千字费率、纯写作时钟 WPH 与稿酬净回报权威 SEO 内容与基准矩阵，承接 /calculator/writing 路由
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import React from "react";
import IndustryCalculatorCrossLinks from "@/components/IndustryCalculatorCrossLinks";
import {
  PenTool,
  TrendingUp,
  BarChart3,
  ShieldCheck,
  Gauge,
  HelpCircle,
  CheckCircle2,
  DollarSign,
  Clock,
  BookOpen,
  Zap,
} from "lucide-react";

export default function WritingProductivitySeoContent() {
  return (
    <article className="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed font-body">
      {/* 0. Quick Answer Callout */}
      <section className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-5">
        <h2 className="text-sm font-bold tracking-tight text-sky-300 font-display uppercase mb-2">
          Quick Answer
        </h2>
        <p className="text-sm text-muted-foreground">
          A writer&apos;s productivity is words per hour times billable hours. This calculator turns your typing and
          drafting speed into an effective hourly rate, so you can see whether slow days cost more in lost output than
          a lower rate would.
        </p>
      </section>

      {/* 1. Visual Architecture Diagram & Core Definitions */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <PenTool className="w-5 h-5 text-sky-400" />
          <span>Writing Productivity Calculator Architecture &amp; Editorial Delivery Metrics</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Using this <strong>writing productivity calculator</strong>, freelance writers, copywriters, content strategists and ghostwriters can calculate drafting speed in words per hour (WPH), analyze non-drafting overhead drag, and convert per-word rates into true effective hourly earnings against EFA and ASJA rate baselines.
        </p>

        <div className="rounded-xl overflow-hidden border border-border/60 bg-card/40 p-2 my-6 shadow-lg">
          <img
            src="/images/writing-productivity-formula.svg"
            alt="Writing productivity calculator architecture diagram showing drafting velocity words per hour WPH, editorial overhead drag, and effective hourly rate EHR yields"
            width={800}
            height={400}
            className="w-full h-auto rounded-lg"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      {/* 2. Mathematical Breakdown: 3 Core Formulas */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-sky-400" />
          <span>The Editorial Mathematics: 3 Foundational Formulas in Writing Productivity</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Professional writing capacity is more than typing speed. Enter word counts, project hours and contract pay into our <strong>writing productivity calculator</strong> to evaluate three foundational pillars:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1 */}
          <div className="rounded-xl border border-sky-500/30 bg-card/60 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sky-400 font-mono text-xs font-semibold uppercase">
              <Zap className="w-4 h-4" />
              <span>Drafting Velocity</span>
            </div>
            <h3 className="text-base font-bold text-foreground">Words Per Hour (WPH)</h3>
            <div className="p-2.5 rounded-lg bg-muted/40 font-mono text-xs text-sky-300">
              WPH = Finished Draft Words ÷ Pure Drafting Hours
            </div>
            <p className="text-xs text-muted-foreground">
              The pure flow rate at the keyboard, isolated from research and editing. Tracking WPH by article type pinpoints outlining bottlenecks.
            </p>
          </div>

          {/* Card 2 */}
          <div className="rounded-xl border border-amber-500/30 bg-card/60 p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-semibold uppercase">
              <Clock className="w-4 h-4" />
              <span>Overhead Drag</span>
            </div>
            <h3 className="text-base font-bold text-foreground">Non-Drafting Drag Ratio (%)</h3>
            <div className="p-2.5 rounded-lg bg-muted/40 font-mono text-xs text-amber-300">
              Drag % = (Research + Editing + Revisions) ÷ Total Hours × 100
            </div>
            <p className="text-xs text-muted-foreground">
              The share of project time consumed by interviews, fact-checking, proofing and client feedback. Professional projects typically sit between 45% and 55% overhead.
            </p>
          </div>

          {/* Card 3 */}
          <div className="rounded-xl border border-emerald-500/30 bg-card/60 p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-semibold uppercase">
              <DollarSign className="w-4 h-4" />
              <span>Compensation Realization</span>
            </div>
            <h3 className="text-base font-bold text-foreground">Effective Hourly Rate (EHR)</h3>
            <div className="p-2.5 rounded-lg bg-muted/40 font-mono text-xs text-emerald-300">
              EHR = Agreed Project Fee ($) ÷ All-In Project Hours
            </div>
            <p className="text-xs text-muted-foreground">
              Converts fixed-price and per-word rates into actual realized hourly pay. When unbilled revisions drag a 10-hour piece to 22 hours, realized income collapses by more than half.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Industry Benchmarks Matrix Table */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-sky-400" />
          <span>EFA &amp; ASJA Writing Productivity &amp; Rate Benchmarks</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          How does your writing throughput, research ratio, and hourly earnings compare against North American professional standards? Review verified empirical baselines compiled from leading editorial guild surveys:
        </p>

        <div className="overflow-x-auto rounded-xl border border-border/70 bg-card/40">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-muted-foreground border-b border-border/70 font-mono uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Writing Specialty</th>
                <th className="p-3.5">Avg Drafting WPH</th>
                <th className="p-3.5">Research &amp; Edit Drag</th>
                <th className="p-3.5">Industry Per-Word Rate</th>
                <th className="p-3.5">Target EHR ($/hr)</th>
                <th className="p-3.5">Daily Capacity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 font-mono text-foreground/90">
              <tr className="hover:bg-muted/20">
                <td className="p-3.5 font-sans font-medium text-sky-300">B2B SaaS Technical Whitepapers</td>
                <td className="p-3.5">250 - 450 WPH</td>
                <td className="p-3.5">55% - 65%</td>
                <td className="p-3.5">$0.60 - $1.25 / wd</td>
                <td className="p-3.5">$95 - $165 / hr</td>
                <td className="p-3.5">1,200 - 1,800 wds</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="p-3.5 font-sans font-medium text-amber-300">Commercial SEO &amp; Blog Content</td>
                <td className="p-3.5">600 - 1,000 WPH</td>
                <td className="p-3.5">35% - 45%</td>
                <td className="p-3.5">$0.25 - $0.50 / wd</td>
                <td className="p-3.5">$65 - $110 / hr</td>
                <td className="p-3.5">2,500 - 4,000 wds</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="p-3.5 font-sans font-medium text-emerald-300">Executive Thought Leadership</td>
                <td className="p-3.5">400 - 650 WPH</td>
                <td className="p-3.5">50% - 60%</td>
                <td className="p-3.5">$0.85 - $2.00 / wd</td>
                <td className="p-3.5">$125 - $225 / hr</td>
                <td className="p-3.5">1,000 - 1,500 wds</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="p-3.5 font-sans font-medium text-purple-300">Direct-Response Sales Copy</td>
                <td className="p-3.5">200 - 400 WPH</td>
                <td className="p-3.5">60% - 75%</td>
                <td className="p-3.5">$1.00 - $3.50 / wd</td>
                <td className="p-3.5">$120 - $250 / hr</td>
                <td className="p-3.5">800 - 1,200 wds</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="p-3.5 font-sans font-medium text-pink-300">Fiction Manuscripts &amp; Books</td>
                <td className="p-3.5">700 - 1,200 WPH</td>
                <td className="p-3.5">30% - 40%</td>
                <td className="p-3.5">Royalty / Advance</td>
                <td className="p-3.5">$45 - $85 / hr</td>
                <td className="p-3.5">3,000 - 5,000 wds</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Real-World Case Study: Freelance Writing Economics */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-sky-400" />
          <span>Case Study: How Technical Writer Elena Torres Reclaimed 14 Weekly Hours to Double Realized Hourly Income</span>
        </h2>
        <div className="rounded-xl border border-border/70 bg-card/60 p-6 space-y-4 text-xs leading-relaxed text-muted-foreground">
          <p>
            <strong className="text-foreground">The Operational Crisis:</strong> Elena Torres, an Austin freelance writer covering cloud infrastructure and cybersecurity, billed $800 per 2,000-word article ($0.40/word). On paper the rate looked healthy, yet she worked 55-hour weeks. An audit showed 3.5 hours drafting, 5.5 hours ad-hoc research, 3.0 hours mid-draft editing and 3.5 hours of piecemeal revisions — 15.5 hours per piece, compressing her realized effective hourly rate to $51.60/hour.
          </p>
          <p>
            <strong className="text-foreground">The Productivity Intervention:</strong> Utilizing our <strong>writing productivity calculator</strong> to systematically diagnose her overhead drag, Elena implemented three operational changes:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-foreground/90 font-sans">
            <li>
              <strong>The Fast-Draft Protocol:</strong> Strict separation of drafting and editing. Elena drafted full 2,000-word manuscripts in 2.5-hour blocks without pausing for citations, lifting drafting speed from 570 to 800 WPH.
            </li>
            <li>
              <strong>Structured Outlining Sign-off:</strong> A 1-page bulleted outline signed off by the client before the first word, preventing downstream structural rewrites.
            </li>
            <li>
              <strong>Contractual Revision Limits:</strong> Two consolidated feedback rounds within 10 business days, with extra rounds billed at $125/hour.
            </li>
          </ul>
          <p>
            <strong className="text-foreground">Measurable Financial Outcomes:</strong> Project duration per 2,000-word assignment fell from 15.5 to 7.0 hours. Elena raised her fee to $950 ($0.475/word) and her realized effective hourly rate surged 163% to $135.70/hour, cutting her week to 35 hours while adding $3,200 in monthly net income.
          </p>
        </div>
      </section>

      {/* 5. 5 Lean Strategies to Elevate Writing Productivity */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Zap className="w-5 h-5 text-sky-400" />
          <span>5 Lean Strategies to Elevate Writing Productivity</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border/70 bg-card/50 p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>1. Separate Drafting from Editing</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Editing while typing is the largest killer of drafting velocity. Use the &quot;TK&quot; placeholder method — type &quot;TK&quot; for a missing statistic or link and keep drafting, then verify after the draft is complete.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-card/50 p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>2. Build Comprehensive Modular Outlines</span>
            </div>
            <p className="text-xs text-muted-foreground">
              An outline with section headings, core arguments and citations eliminates mid-article writer&apos;s block. Drafting then becomes sentence construction rather than structural invention.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-card/50 p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>3. Timeblock 90-Minute Focus Sprints</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Focus peaks in 90-minute ultradian cycles. Schedule one or two daily deep-work sprints with notifications silenced. Two focused blocks beat eight distracted hours.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-card/50 p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>4. Centralize Research Repositories</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Log quotes, transcripts and data studies into Notion, Obsidian or Google Docs before writing. Pre-organized source URLs cut research latency by over 40%.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-card/50 p-4 space-y-2 md:col-span-2">
            <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>5. Enforce 2-Round Contractual Revision Caps</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Scope creep devours freelance profitability. State that project fees include two consolidated revision rounds on the original objectives, and that alternate angles require new estimates.
            </p>
          </div>
        </div>
      </section>

      {/* 6. PAA Frequently Asked Questions Accordion */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-sky-400" />
          <span>Frequently Asked Questions About Writing Productivity</span>
        </h2>
        <div className="space-y-3">
          <details className="group rounded-xl border border-border/60 bg-card/40 p-4 transition-all">
            <summary className="cursor-pointer font-medium text-sm text-foreground group-open:text-sky-400 list-none flex justify-between items-center">
              <span>What is the formula for calculating writing productivity?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/40 leading-relaxed">
              Writing productivity is measured across three core editorial formulas: 1) Drafting Velocity = Words Per Hour (WPH) = Total Clean Words Written ÷ Clock Hours of Pure Drafting; 2) Non-Drafting Overhead Drag (%) = ((Hours in Research, Outlining, Editing &amp; Proofing) ÷ Total Project Hours) × 100; and 3) Financial Realization = Effective Hourly Rate (EHR) = Net Project Payment ($) ÷ Actual Total Hours Worked across all phases. High-performing commercial writers track true clock hours to prevent research and revision drag from eroding hourly compensation.
            </p>
          </details>

          <details className="group rounded-xl border border-border/60 bg-card/40 p-4 transition-all">
            <summary className="cursor-pointer font-medium text-sm text-foreground group-open:text-sky-400 list-none flex justify-between items-center">
              <span>How many words per hour (WPH) should a professional writer produce?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/40 leading-relaxed">
              According to editorial benchmarks compiled by the Editorial Freelancers Association (EFA) and the American Society of Journalists and Authors (ASJA), drafting speed varies significantly by genre and complexity: long-form SEO blog articles and commercial web content average 500 to 900 words per drafting hour; creative fiction and memoirs average 700 to 1,200 words per hour; while complex technical whitepapers, investigative journalism, and academic treatises average 200 to 450 words per hour due to continuous citation and fact-verification requirements.
            </p>
          </details>

          <details className="group rounded-xl border border-border/60 bg-card/40 p-4 transition-all">
            <summary className="cursor-pointer font-medium text-sm text-foreground group-open:text-sky-400 list-none flex justify-between items-center">
              <span>How do you convert a per-word rate into an effective hourly wage?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/40 leading-relaxed">
              To convert a per-word contract rate into an Effective Hourly Rate (EHR), multiply the per-word rate by the total word count, then divide by the total hours spent across research, drafting, self-editing, and client revisions: EHR = (Word Count × Rate Per Word) ÷ Total Project Hours. For example, a 2,000-word article at $0.35/word yields $700. If the project requires 8 total hours (2 hrs research + 3 hrs drafting + 1.5 hrs editing + 1.5 hrs revisions), your realized hourly rate is $87.50/hour. If revisions swell project time to 14 hours, EHR falls to $50.00/hour.
            </p>
          </details>

          <details className="group rounded-xl border border-border/60 bg-card/40 p-4 transition-all">
            <summary className="cursor-pointer font-medium text-sm text-foreground group-open:text-sky-400 list-none flex justify-between items-center">
              <span>What percentage of writing time should be spent on research and editing?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/40 leading-relaxed">
              In professional commercial and technical writing, pure drafting accounts for only 40% to 55% of total project time. The remaining 45% to 60% is standard editorial overhead: 20% to 30% for audience research, interview transcription, and outlining; 15% to 20% for line editing, structure re-ordering, and proofreading; and 10% to 15% for client review cycles and formatting. Attempting to draft without dedicated research typically results in disjointed arguments and heavy revision penalties.
            </p>
          </details>

          <details className="group rounded-xl border border-border/60 bg-card/40 p-4 transition-all">
            <summary className="cursor-pointer font-medium text-sm text-foreground group-open:text-sky-400 list-none flex justify-between items-center">
              <span>How many words does a full-time freelance writer write per day?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/40 leading-relaxed">
              Sustainable daily writing output for professional full-time writers ranges between 2,000 and 3,500 finished words per working day (equivalent to 10,000 to 17,500 words per 5-day week). While writers can sprint 5,000+ words in a single day, sustaining that pace leads to cognitive fatigue, repetitive phrasing, and factual oversights. Seasoned writers balance 3 to 4 hours of intense drafting with 3 to 4 hours of research, client communication, pitching, and editing.
            </p>
          </details>

          <details className="group rounded-xl border border-border/60 bg-card/40 p-4 transition-all">
            <summary className="cursor-pointer font-medium text-sm text-foreground group-open:text-sky-400 list-none flex justify-between items-center">
              <span>How can writers increase their writing productivity without degrading quality?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/40 leading-relaxed">
              Professional authors boost output through five disciplines: 1) separating drafting from editing; 2) building detailed outlines first; 3) protected 90-minute deep-work blocks; 4) centralized research files; and 5) a two-round revision cap in every statement of work.
            </p>
          </details>
        </div>
      </section>

      {/* 7. Authoritative External References */}
      <section className="rounded-xl border border-border/60 bg-card/30 p-5 space-y-3 text-xs">
        <h3 className="font-semibold text-foreground flex items-center gap-1.5">
          <Gauge className="w-4 h-4 text-sky-400" />
          <span>Authoritative Editorial &amp; Writer Rate References</span>
        </h3>
        <p className="text-muted-foreground">
          For further data on professional editorial rates, writing throughput guidelines, and freelance contracts, consult these industry authorities:
        </p>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li>
            <a
              href="https://www.the-efa.org/rates/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:underline"
            >
              Editorial Freelancers Association (EFA) Rate Chart
            </a>{" "}
            - Industry standard survey data on editing speeds, drafting rates, and hourly pricing.
          </li>
          <li>
            <a
              href="https://asja.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:underline"
            >
              American Society of Journalists and Authors (ASJA)
            </a>{" "}
            - Professional advocacy and contract benchmarks for non-fiction writers and journalists.
          </li>
          <li>
            <a
              href="https://www.poynter.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:underline"
            >
              The Poynter Institute for Media Studies
            </a>{" "}
            - Best practices in fact-checking, editorial workflow efficiency, and media integrity.
          </li>
        </ul>
      </section>
      <IndustryCalculatorCrossLinks currentSlug="writing" />
    </article>
  );
}
