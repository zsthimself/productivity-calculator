/**
 * [INPUT]: Header, Footer, Next/Image, Next/Link
 * [OUTPUT]: 支柱内容指南页 /guides/how-to-calculate-productivity（合并覆盖 how to calculate productivity & productivity formula；H2/H3 全部命中问句式主词）
 * [POS]: src/app/guides/how-to-calculate-productivity/page.tsx 为 36 个行业计算器提供权威信息入口与内链权重漏斗（BL-155 H2 问句式补词）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE_BASE_URL, SITE_BRAND_NAME } from "@/lib/brand";

const CANONICAL_URL = `${SITE_BASE_URL}/guides/how-to-calculate-productivity`;

const GUIDE_TITLE = "How to Calculate Productivity: Formula & 3 Examples";
const GUIDE_DESCRIPTION =
  "How to calculate productivity step by step: the output ÷ input formula, labor and multifactor productivity, plus three worked examples with real numbers.";

export const metadata: Metadata = {
  title: { absolute: GUIDE_TITLE },
  description: GUIDE_DESCRIPTION,
  keywords: [
    "how to calculate productivity",
    "productivity formula",
    "labor productivity formula",
    "multifactor productivity formula",
    "productivity calculation example",
  ],
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: GUIDE_TITLE,
    description: GUIDE_DESCRIPTION,
    url: CANONICAL_URL,
    type: "article",
    siteName: SITE_BRAND_NAME,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "How to Calculate Productivity Formula Guide",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: GUIDE_TITLE,
    description: GUIDE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

const GUIDE_FAQS = [
  {
    question: "What is the standard productivity formula?",
    answer:
      "The universal productivity formula is Productivity = Total Output ÷ Total Input. Output can be units produced, billable minutes, or revenue generated, while input is typically labor hours, employees, or combined labor, capital, and material costs.",
  },
  {
    question: "How do you calculate employee productivity as a percentage?",
    answer:
      "Divide actual output (or billable hours) by the expected standard target (or net paid shift hours), then multiply by 100. For example, 390 billable minutes divided by 480 net paid shift minutes equals 81.25% productivity.",
  },
  {
    question: "What is the difference between partial factor and multifactor productivity?",
    answer:
      "Partial factor productivity measures output against a single input, such as output per labor hour. Multifactor productivity (MFP) divides total output value by the combined cost of labor, capital equipment, energy, and materials.",
  },
  {
    question: "How do you calculate productivity in Excel?",
    answer:
      "Place total output in cell A2 and total input hours or cost in cell B2, then enter =A2/B2 for unit productivity or =(A2/B2)*100 for percentage efficiency. Use =IF(B2>0, A2/B2, 0) to prevent divide-by-zero errors.",
  },
  {
    question: "How do you measure productivity for knowledge workers?",
    answer:
      "Knowledge work has no physical units, so measure delivered outcomes against effective hours: count completed work items (shipped features, resolved tickets, published articles, closed deals) and divide by net focused hours after subtracting meetings, context switching, and administrative overhead. Pair the quantity ratio with a quality guardrail such as rework rate, defect escape rate, or client satisfaction so that speed is never rewarded at the expense of correctness. Most teams review a rolling four-week average rather than a single day or sprint.",
  },
  {
    question: "What is the difference between productivity and efficiency?",
    answer:
      "Productivity compares output against the resources consumed (output ÷ input), while efficiency compares actual performance against a defined standard (standard time ÷ actual time, or actual output ÷ target output). A team can be highly efficient at a low-value task and still show poor productivity once the output is weighed against total paid hours and cost. Productivity answers 'how much value did we create per hour or dollar', whereas efficiency answers 'how close are we to the best possible way of doing this task'.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": `${CANONICAL_URL}#article`,
      headline: "How to Calculate Productivity: Complete Productivity Formula Guide",
      description:
        "Step-by-step guide to the universal productivity formula, labor productivity, utilization percentages, multifactor TFP ratios, and Excel equations.",
      author: {
        "@type": "Organization",
        "@id": `${SITE_BASE_URL}/#organization`,
        name: SITE_BRAND_NAME,
        url: SITE_BASE_URL,
      },
      publisher: {
        "@type": "Organization",
        "@id": `${SITE_BASE_URL}/#organization`,
        name: SITE_BRAND_NAME,
        url: SITE_BASE_URL,
      },
      mainEntityOfPage: CANONICAL_URL,
    },
    {
      "@type": "FAQPage",
      "@id": `${CANONICAL_URL}#faq`,
      mainEntity: GUIDE_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

export default function HowToCalculateProductivityGuide() {
  return (
    <main className="min-h-screen bg-gradient-radial bg-grid relative overflow-hidden flex flex-col justify-between">
      <Header />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="relative z-10 pt-28 pb-16 px-4 max-w-4xl mx-auto flex-1 w-full space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs font-mono text-[var(--text-muted)] flex items-center gap-2">
          <Link href="/" className="hover:text-[var(--neon-cyan)] transition-colors">Home</Link>
          <span>/</span>
          <span className="text-[var(--neon-cyan)]">How to Calculate Productivity</span>
        </nav>

        {/* Hero Header */}
        <header className="space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/30">
            Formula &amp; Operations Guide
          </span>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white tracking-tight leading-tight">
            Productivity Formula: How to Calculate Productivity Step-by-Step
          </h1>
          <p className="text-base md:text-lg text-[var(--text-secondary)] font-body leading-relaxed">
            Whether you manage a warehouse floor, a software team, or an outpatient clinic, knowing <strong>how to calculate productivity</strong> starts with one universal equation: dividing measurable output by the resources consumed to produce it. Below are the exact formulas, worked examples, Excel templates, and the reasoning behind each denominator. Need a number right now? Run your own figures on the{" "}
            <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              main output ÷ input tool
            </Link>.
          </p>
        </header>

        {/* First-screen Quick Formula & Worked Example card */}
        <section className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
          <h2 className="font-display text-xl md:text-2xl font-bold text-white">
            How to Calculate Productivity: Quick Formula &amp; Worked Example
          </h2>
          <div className="neon-border rounded-xl p-5 text-center bg-[var(--bg-elevated)]/70">
            <code className="font-display text-lg md:text-2xl text-[var(--neon-cyan)] block">
              Productivity = Total Output ÷ Total Input
            </code>
          </div>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            <strong className="text-white">Worked example:</strong> a packaging crew produces{" "}
            <strong className="text-white">480 finished units</strong> across{" "}
            <strong className="text-white">40 combined labor hours</strong>, so productivity is{" "}
            <code className="text-white font-mono">480 ÷ 40 = 12.0 units per hour</code>. At a $24 hourly wage that is{" "}
            <code className="text-white font-mono">$24 ÷ 12 = $2.00 of labor cost per unit</code>. Run your own shift figures in our{" "}
            <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              online productivity calculator
            </Link>
            .
          </p>
        </section>

        {/* 3 Direct Answer Blocks for Informational Long-Tail Capture */}
        <section aria-label="Quick productivity formula answers" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card-neon rounded-2xl p-5 space-y-2">
            <h2 className="font-display text-base font-bold text-white">Productivity Formula</h2>
            <code className="block font-mono text-xs text-[var(--neon-cyan)]">Output ÷ Input</code>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Divide measurable output (units, tasks, or revenue) by input (hours, headcount, or cost). Test your
              numbers on the{" "}
              <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                Productivity Calculator
              </Link>.
            </p>
          </div>
          <div className="card-neon rounded-2xl p-5 space-y-2">
            <h2 className="font-display text-base font-bold text-white">Output Per Hour</h2>
            <code className="block font-mono text-xs text-[var(--neon-cyan)]">Total Units ÷ Net Labor Hours</code>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Example: 180 units in 6 net hours equals 30 units/hour. Compare shift payroll rates in the{" "}
              <Link href="/calculator/labor" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                Labor Calculator
              </Link>.
            </p>
          </div>
          <div className="card-neon rounded-2xl p-5 space-y-2">
            <h2 className="font-display text-base font-bold text-white">Productivity Percentage Increase</h2>
            <code className="block font-mono text-xs text-[var(--neon-cyan)]">((New − Old) ÷ Old) × 100</code>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Example: rising from 12 to 15 units/hour is ((15 − 12) ÷ 12) × 100 = +25%. Track trends with the{" "}
              <Link href="/calculator/productivity-index" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                Productivity Index
              </Link>.
            </p>
          </div>
        </section>

        {/* 0-CLS Visual Diagram */}
        <div className="card-neon rounded-2xl p-6 md:p-8">
          <Image
            src="/images/how-to-calculate-productivity-formula.svg"
            alt="How to calculate productivity diagram showing labor, utilization percentage, and multifactor productivity formulas"
            width={800}
            height={400}
            className="rounded-xl border border-white/10 w-full h-auto"
            priority
          />
        </div>

        {/* Section 1: Universal Formula */}
        <section className="card-neon rounded-2xl p-8 md:p-10 space-y-5">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            What Is the Productivity Formula? Output ÷ Input Explained
          </h2>
          <div className="neon-border rounded-xl p-6 text-center bg-[var(--bg-elevated)]/70">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
              Standard Productivity Formula
            </div>
            <code className="font-display text-lg md:text-2xl text-[var(--neon-cyan)] block">
              Productivity = Total Output ÷ Total Input
            </code>
          </div>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            In economics and business operations, the <strong>productivity formula</strong> adapts to whatever unit creates value in your organization. Choosing the wrong denominator is the most common measurement mistake—for example, counting unpaid lunch breaks in clinical shifts or mixing capital equipment costs into pure labor-hour ratios.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 space-y-1.5">
              <div className="text-xs font-mono font-bold text-[var(--neon-cyan)]">1. Single-Factor (Labor)</div>
              <div className="font-mono text-sm text-white font-semibold">Units ÷ Paid Hours</div>
              <p className="text-xs text-slate-400">Best for manufacturing lines, warehouses, and hourly shift crews.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 space-y-1.5">
              <div className="text-xs font-mono font-bold text-blue-400">2. Service Utilization %</div>
              <div className="font-mono text-sm text-white font-semibold">(Billable ÷ Net Shift) × 100</div>
              <p className="text-xs text-slate-400">Standard for physical therapists, agencies, and legal billers.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 space-y-1.5">
              <div className="text-xs font-mono font-bold text-emerald-400">3. Multifactor (MFP / TFP)</div>
              <div className="font-mono text-sm text-white font-semibold">Output ÷ (Labor + Capital + Materials)</div>
              <p className="text-xs text-slate-400">Measures total firm efficiency across automation and human labor.</p>
            </div>
          </div>
        </section>

        {/* Section 2: Worked Examples */}
        <section className="card-neon rounded-2xl p-8 md:p-10 space-y-5">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            How to Calculate Productivity: 4 Worked Examples (Labor, Shift %, Multifactor, Team)
          </h2>
          <div className="space-y-4 text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            <div className="p-5 rounded-xl bg-slate-950/70 border border-white/10 space-y-2">
              <h3 className="font-display text-lg font-bold text-white">Example 1: Labor Productivity (Units per Hour)</h3>
              <p>
                A packaging team produces <strong>480 finished units</strong> during a combined <strong>40 labor hours</strong>. Applying <code className="text-white font-mono">480 ÷ 40 = 12.0 units/hour</code>. If each worker costs $24/hr, the unit labor cost is <code className="text-white font-mono">$24 ÷ 12 = $2.00/unit</code>. Run your own shift numbers in the{" "}
                <Link href="/calculator/labor" className="text-[var(--neon-cyan)] hover:underline font-semibold">Labor Productivity Calculator</Link>.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-950/70 border border-white/10 space-y-2">
              <h3 className="font-display text-lg font-bold text-white">Example 2: Healthcare &amp; Service Utilization Productivity (%)</h3>
              <p>
                A therapist works an 8.5-hour shift (510 minutes) with a 30-minute unpaid lunch break, leaving <strong>480 net paid minutes</strong>. Logging <strong>390 billable treatment minutes</strong> gives <code className="text-white font-mono">(390 ÷ 480) × 100 = 81.25%</code>. Calculate clinical targets with our{" "}
                <Link href="/calculator/physical-therapy" className="text-[var(--neon-cyan)] hover:underline font-semibold">Physical Therapy Productivity Calculator</Link>{" "}
                or <Link href="/calculator/productivity-with-lunch-break" className="text-[var(--neon-cyan)] hover:underline font-semibold">productivity calculator with lunch break</Link>.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-950/70 border border-white/10 space-y-2">
              <h3 className="font-display text-lg font-bold text-white">Example 3: Multifactor Productivity (MFP / TFP)</h3>
              <p>
                If a plant generates <strong>$120,000</strong> in weekly output using <strong>$45,000</strong> in labor, <strong>$20,000</strong> in machine capital, and <strong>$15,000</strong> in materials ($80,000 total input), multifactor productivity is <code className="text-white font-mono">$120,000 ÷ $80,000 = 1.50</code> ($1.50 generated per $1.00 spent). Model Cobb-Douglas and MFP ratios in our{" "}
                <Link href="/calculator/total-factor-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">Total Factor Productivity Calculator</Link>.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-950/70 border border-white/10 space-y-2">
              <h3 className="font-display text-lg font-bold text-white">Example 4: B2B Team Productivity — Knowledge Output per FTE</h3>
              <p>
                A B2B customer success team of <strong>6.5 FTE</strong> (five full-time specialists plus three half-time contractors) works a 40-hour week. After subtracting meetings, internal administration, and training, each FTE averages <strong>26 effective delivery hours</strong> per week, so the team delivers <code className="text-white font-mono">6.5 × 26 = 169 effective hours</code>. If the team closes <strong>338 client requests</strong> in the month, output per effective hour is <code className="text-white font-mono">338 ÷ 169 = 2.0 completed requests per effective hour</code>. Converting to a per-person view, revenue of <strong>$78,000</strong> against 6.5 FTE equals <code className="text-white font-mono">$12,000 per FTE per month</code>. Model both ratios in the{" "}
                <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">Employee Productivity Calculator</Link>{" "}
                and benchmark quota-driven revenue teams in the{" "}
                <Link href="/calculator/sales" className="text-[var(--neon-cyan)] hover:underline font-semibold">Sales Productivity Calculator</Link>. The lesson is that FTE alone is a weak denominator: always restate the ratio on effective hours before concluding that a team is underperforming.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2B: Cross-Industry Formula Reference */}
        <section className="card-neon rounded-2xl p-8 md:p-10 space-y-5">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            Cross-Industry Productivity Formula Reference Table
          </h2>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            Every industry below still runs on output ÷ input, but the numerator and denominator change to match what creates value in that sector. Use this reference table to pick the right definition before you benchmark against peers or set a target.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm border border-white/10 rounded-xl overflow-hidden">
              <thead className="bg-slate-900/90 text-slate-200 uppercase text-xs font-mono">
                <tr>
                  <th className="p-3.5 border-b border-white/10">Industry</th>
                  <th className="p-3.5 border-b border-white/10">Core Formula</th>
                  <th className="p-3.5 border-b border-white/10">Typical Unit</th>
                  <th className="p-3.5 border-b border-white/10">Calculator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-300 text-xs">
                <tr>
                  <td className="p-3.5 text-white font-semibold">Manufacturing</td>
                  <td className="p-3.5 font-mono text-[var(--neon-cyan)]">Good Units ÷ Total Direct Labor Hours</td>
                  <td className="p-3.5 text-slate-400">Units per labor hour, plus OEE and scrap-adjusted yield</td>
                  <td className="p-3.5"><Link href="/calculator/manufacturing" className="text-[var(--neon-cyan)] hover:underline font-semibold">Manufacturing Calculator</Link></td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Retail (SPLH)</td>
                  <td className="p-3.5 font-mono text-[var(--neon-cyan)]">Net Sales ($) ÷ Total Labor Hours</td>
                  <td className="p-3.5 text-slate-400">Sales per labor hour (SPLH), tracked by store and shift</td>
                  <td className="p-3.5"><Link href="/calculator/retail" className="text-[var(--neon-cyan)] hover:underline font-semibold">Retail Calculator</Link></td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Logistics (UPH)</td>
                  <td className="p-3.5 font-mono text-[var(--neon-cyan)]">Units Handled ÷ Total Warehouse Labor Hours</td>
                  <td className="p-3.5 text-slate-400">Units per hour (UPH) for picks, packs, and pallet moves</td>
                  <td className="p-3.5"><Link href="/calculator/logistics" className="text-[var(--neon-cyan)] hover:underline font-semibold">warehouse UPH calculator</Link></td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Cleaning Services</td>
                  <td className="p-3.5 font-mono text-[var(--neon-cyan)]">Cleanable Sq Ft ÷ (Labor Hours × Cleaners)</td>
                  <td className="p-3.5 text-slate-400">Sq ft per hour from ISSA 612 production rates</td>
                  <td className="p-3.5"><Link href="/calculator/cleaning-services" className="text-[var(--neon-cyan)] hover:underline font-semibold">Cleaning Services Calculator</Link></td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Software Development</td>
                  <td className="p-3.5 font-mono text-[var(--neon-cyan)]">Delivered Work Items ÷ Effective Engineering Hours</td>
                  <td className="p-3.5 text-slate-400">Story points or shipped increments per effective hour</td>
                  <td className="p-3.5"><Link href="/calculator/software-development" className="text-[var(--neon-cyan)] hover:underline font-semibold">Software Development Calculator</Link></td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Call Center</td>
                  <td className="p-3.5 font-mono text-[var(--neon-cyan)]">Resolved Contacts ÷ Total Agent Handle Hours</td>
                  <td className="p-3.5 text-slate-400">Contacts per agent hour, paired with first-contact resolution</td>
                  <td className="p-3.5"><Link href="/calculator/call-center" className="text-[var(--neon-cyan)] hover:underline font-semibold">Call Center Calculator</Link></td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Healthcare (wRVU / HPPD)</td>
                  <td className="p-3.5 font-mono text-[var(--neon-cyan)]">wRVU ÷ Provider FTE, or Patient Days ÷ Nursing Hours</td>
                  <td className="p-3.5 text-slate-400">Work RVU per FTE and hours per patient day (HPPD)</td>
                  <td className="p-3.5"><Link href="/calculator/healthcare" className="text-[var(--neon-cyan)] hover:underline font-semibold">Healthcare Calculator</Link></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            Two sectors can show identical headline ratios while hiding very different economics. A retail store at $180 SPLH and a clinic at $180 of billed revenue per labor hour are not comparable because the clinic carries far higher equipment and compliance cost. Always state whether a ratio is single-factor or multifactor before publishing it.
          </p>
        </section>

        {/* Section 2C: Common Mistakes */}
        <section className="card-neon rounded-2xl p-8 md:p-10 space-y-5">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            5 Common Productivity Formula Mistakes to Avoid
          </h2>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            Most productivity reports that trigger bad decisions fail on the denominator, not the numerator. Audit your measurement process against these five recurring errors before trusting a trend line.
          </p>
          <ul className="space-y-4 text-sm md:text-base text-[var(--text-secondary)] font-body">
            <li>
              <strong className="text-white block">1. Mixing gross hours with net hours</strong>
              A shift of 8.5 hours with a 30-minute unpaid lunch yields 480 net paid minutes, not 510. Dividing billable minutes by gross scheduled minutes silently inflates every utilization percentage by roughly 6%. Pick one convention, document it, and apply it to every period in the comparison.
            </li>
            <li>
              <strong className="text-white block">2. Counting output volume while ignoring rework quality</strong>
              If 12% of finished units are reworked or refunded, raw throughput overstates real productivity. Use good units produced, first-pass yield, or net accepted deliverables as the numerator so that speed never masks defects.
            </li>
            <li>
              <strong className="text-white block">3. Ignoring equipment and capital inputs</strong>
              Single-factor labor ratios can improve simply because a new machine, forklift, or software license was purchased. When automation is involved, add a multifactor productivity check that divides output value by combined labor, capital, and material cost.
            </li>
            <li>
              <strong className="text-white block">4. Failing to discount the new-hire ramp period</strong>
              A trainee in their first four weeks produces far less than a tenured operator. Including ramp hours in a team ratio makes an otherwise healthy crew look unproductive; either exclude onboarding hours or report tenure cohorts separately.
            </li>
            <li>
              <strong className="text-white block">5. Reacting to single-day outliers instead of a moving average</strong>
              One weather-disrupted shift, system outage, or holiday week can swing a daily ratio by 30% or more. Report a rolling weekly or monthly moving average, and annotate known disruptions so leaders do not chase noise.
            </li>
          </ul>
        </section>

        {/* Section 3: Excel Formulas */}
        <section className="card-neon rounded-2xl p-8 md:p-10 space-y-5">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            Productivity Formula Cheat Sheet for Excel &amp; Google Sheets
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm border border-white/10 rounded-xl overflow-hidden">
              <thead className="bg-slate-900/90 text-slate-200 uppercase text-xs font-mono">
                <tr>
                  <th className="p-3.5 border-b border-white/10">Metric</th>
                  <th className="p-3.5 border-b border-white/10">Excel Formula</th>
                  <th className="p-3.5 border-b border-white/10">Column Mapping</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-300 font-mono text-xs">
                <tr>
                  <td className="p-3.5 text-white font-semibold">Output per Hour</td>
                  <td className="p-3.5 text-[var(--neon-cyan)]">=IF(B2&gt;0, A2/B2, 0)</td>
                  <td className="p-3.5 text-slate-400">A2 = Units, B2 = Hours</td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Productivity % (with Lunch)</td>
                  <td className="p-3.5 text-[var(--neon-cyan)]">=A2/((B2*60)-C2)</td>
                  <td className="p-3.5 text-slate-400">A2 = Billable Min, B2 = Shift Hrs, C2 = Lunch Min</td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Revenue per Employee</td>
                  <td className="p-3.5 text-[var(--neon-cyan)]">=A2/B2</td>
                  <td className="p-3.5 text-slate-400">A2 = Total Revenue, B2 = Headcount FTE</td>
                </tr>
                <tr>
                  <td className="p-3.5 text-white font-semibold">Time Efficiency %</td>
                  <td className="p-3.5 text-[var(--neon-cyan)]">=(A2/B2)*100</td>
                  <td className="p-3.5 text-slate-400">A2 = Standard Time, B2 = Actual Time</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            Run any row above through the{" "}
            <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              time efficiency formula &amp; calculator
            </Link>{" "}
            to see standard vs. actual minutes, variance per task and annual hours saved.
          </p>
        </section>

        {/* Section 4: Specialized Calculators Directory */}
        <section className="card-neon rounded-2xl p-8 md:p-10 space-y-5">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            Choose a Specialized Productivity Calculator by Industry
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <Link href="/calculator/employee" className="p-4 rounded-xl bg-slate-950/70 border border-white/10 hover:border-[var(--neon-cyan)] transition">
              <div className="font-bold text-white">Employee Productivity Calculator</div>
              <div className="text-xs text-slate-400 mt-1">Department quotas, team output ratios, and compensation ROI.</div>
            </Link>
            <Link href="/calculator/revenue-per-employee" className="p-4 rounded-xl bg-slate-950/70 border border-white/10 hover:border-[var(--neon-cyan)] transition">
              <div className="font-bold text-white">Revenue Per Employee Calculator</div>
              <div className="text-xs text-slate-400 mt-1">Annual revenue &amp; profit per FTE with part-time conversion and benchmarks.</div>
            </Link>
            <Link href="/calculator/time-efficiency" className="p-4 rounded-xl bg-slate-950/70 border border-white/10 hover:border-[var(--neon-cyan)] transition">
              <div className="font-bold text-white">Time Efficiency Calculator</div>
              <div className="text-xs text-slate-400 mt-1">Standard vs. actual cycle time and annual FTE hours saved.</div>
            </Link>
            <Link href="/calculator/manufacturing" className="p-4 rounded-xl bg-slate-950/70 border border-white/10 hover:border-[var(--neon-cyan)] transition">
              <div className="font-bold text-white">Manufacturing Productivity Calculator</div>
              <div className="text-xs text-slate-400 mt-1">OEE, throughput per machine hour, and scrap-adjusted yield.</div>
            </Link>
            <Link href="/calculator/8-minute-rule" className="p-4 rounded-xl bg-slate-950/70 border border-white/10 hover:border-[var(--neon-cyan)] transition">
              <div className="font-bold text-white">8 Minute Rule Calculator</div>
              <div className="text-xs text-slate-400 mt-1">Medicare Part B timed CPT units and multi-code allocator.</div>
            </Link>
            <Link href="/calculator/cleaning-services" className="p-4 rounded-xl bg-slate-950/70 border border-white/10 hover:border-[var(--neon-cyan)] transition">
              <div className="font-bold text-white">Cleaning Services Productivity Calculator</div>
              <div className="text-xs text-slate-400 mt-1">ISSA 612 sq ft per hour rates, crew hours, and janitorial bid margins.</div>
            </Link>
          </div>
        </section>

        {/* Section 4B: Therapists */}
        <section className="card-neon rounded-2xl p-8 md:p-10 space-y-5">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            Productivity for Therapists (Billable Minutes ÷ Worked Minutes)
          </h2>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            Clinical productivity is measured in minutes, not units. A therapist works an 8.5-hour shift with a 30-minute unpaid lunch, leaving <strong>480 net worked minutes</strong>. If 390 of those minutes are billable treatment time, productivity is <code className="text-white font-mono">390 ÷ 480 = 81.25%</code>, which is the range most outpatient clinics treat as a healthy target. The same 390 billable minutes convert into timed CPT units under the Medicare 8-minute rule: 8–22 minutes equal 1 unit, 23–37 minutes equal 2 units, and each additional 15 minutes add one more unit.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 space-y-1.5">
              <h3 className="font-display text-base font-bold text-white">Shift Percentage Productivity</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Divide billable treatment minutes by net worked minutes, then multiply by 100. Documentation, cancellations, and team huddles sit in the denominator, which is why an 85% target rarely leaves room for same-day reschedules.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 space-y-1.5">
              <h3 className="font-display text-base font-bold text-white">8-Minute Rule Units &amp; Productivity</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                52 timed minutes in one session bill as 3 units (38–52 minute band). Splitting the same minutes across two CPT codes can change the unit count, so always total the timed minutes before allocating.
              </p>
            </div>
          </div>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
            Run a full shift through the{" "}
            <Link href="/calculator/physical-therapy" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              physical therapy productivity tool
            </Link>{" "}
            for the percentage, and convert timed minutes into billable units with the{" "}
            <Link href="/calculator/billing-units" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              CMS billing units tool
            </Link>.
          </p>
        </section>

        {/* Section 5: FAQs */}
        <section className="card-neon rounded-2xl p-8 md:p-10 space-y-5">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            How to Calculate Productivity: Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {GUIDE_FAQS.map((faq) => (
              <div key={faq.question} className="p-4 rounded-xl bg-slate-950/70 border border-white/10 space-y-1.5">
                <h3 className="font-display text-base font-bold text-white">{faq.question}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </article>

      <Footer />
    </main>
  );
}
