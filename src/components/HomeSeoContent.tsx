/**
 * [INPUT]: next/link（仅服务端渲染，无客户端 bundle）
 * [OUTPUT]: HomeSeoContent - 首页正文 SEO 长文块 + FAQ 区块 + FAQPage JSON-LD（全部 H2/H3 命中 Productivity/Calculator 词族；BL-317：66 specialized tools、Therapy Productivity Calculator H2、FAQ 9 条 1:1）
 * [POS]: src/components/HomeSeoContent.tsx 被 src/app/page.tsx 引用，拆出以保证 page.tsx <= 800 行
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import Link from "next/link";
import { LIVE_CALCULATOR_COUNT } from "@/lib/calculatorMeta";

const HOME_FAQS = [
  {
    question: "What is the formula for calculating productivity?",
    answer:
      "The basic productivity formula is Productivity = Total Output ÷ Total Input. Output can be measured as units produced, revenue earned, tasks completed, or any other measurable result. Input typically includes hours worked, number of employees, or resources invested.",
  },
  {
    question: "How do I improve my productivity rate?",
    answer:
      "To improve productivity: (1) Identify bottlenecks by measuring current performance, (2) Eliminate time-wasting activities, (3) Automate repetitive tasks, (4) Set clear goals and deadlines, (5) Take regular breaks to maintain focus, and (6) Use tools like this calculator to track progress over time.",
  },
  {
    question: "What is a good productivity rate?",
    answer:
      "A good productivity rate varies by industry. For example, in writing, 500-800 words per hour is average while 1200+ is excellent. In warehouse fulfillment, 120-160 units picked per hour is typical. Use industry-specific calculators to compare your rate against sector benchmarks.",
  },
  {
    question: "Can I use this calculator for team productivity?",
    answer:
      "Yes! For team productivity, enter the total output of the team and the total input (such as combined hours worked or number of team members). This gives you the average productivity per person or per hour.",
  },
  {
    question: "Is productivity the same as efficiency?",
    answer:
      "While related, they are different. Productivity measures the quantity of output relative to input. Efficiency measures how well resources are used to achieve a goal, often considering quality and waste.",
  },
  {
    question: "How often should I measure productivity?",
    answer:
      "It depends on your goals. For personal productivity, weekly tracking helps identify patterns. For teams, monthly reviews work well. For high-volume shift operations or sales pipelines, daily or shift-based tracking may be necessary. The key is consistency—choose a frequency you can maintain.",
  },
  {
    question: "How do you calculate productivity?",
    answer:
      "Productivity = Total Output ÷ Total Input. If a 4-person team packages 2,240 orders in a 160-hour week, productivity is 2,240 ÷ 160 = 14.0 orders per labor hour; swap in revenue for output and the same formula returns revenue per labor hour.",
  },
  {
    question: "How does a productivity calc work for percentages?",
    answer:
      "A percentage productivity calc divides productive or billable minutes by net paid minutes, then multiplies by 100. For example, 408 billable minutes out of 480 paid minutes is 408 ÷ 480 × 100 = 85.0%. Enter your own numbers in the shift productivity percentage calculator at /calculator/productivity-percentage to get the percentage and the clock-out time needed to hit a target.",
  },
  {
    question: "How do I use an employee productivity calculator?",
    answer:
      "Enter total revenue, employee headcount (or FTE), and fully loaded payroll cost. The employee productivity calculator at /calculator/employee returns revenue per employee, profit per FTE, and the payroll ROI multiple so you can compare teams or departments on one screen.",
  },
];

function renderFaqAnswer(answer: string) {
  return answer.split(/(\/calculator\/[a-z-]+)/g).map((part, index) =>
    part.startsWith("/calculator/") ? (
      <Link key={index} href={part} className="text-[var(--neon-cyan)] hover:underline font-semibold">
        {part}
      </Link>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

export default function HomeSeoContent() {
  return (
    <>
      {/* Therapy cluster: GSC related queries land on the homepage with no dedicated anchor */}
      <section className="mt-12 max-w-3xl mx-auto">
        <div className="card-neon rounded-2xl p-8 md:p-12 space-y-4">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient">
            Therapy Productivity Calculator (With Lunch Break)
          </h2>
          <p className="text-[var(--text-secondary)] font-body leading-relaxed">
            Physical therapists, PTAs, and outpatient rehab managers measure billable treatment minutes against paid
            shift minutes after the unpaid lunch break is removed. Use the{" "}
            <Link
              href="/calculator/physical-therapy"
              className="text-[var(--neon-cyan)] hover:underline font-semibold"
            >
              physical therapy productivity calculator
            </Link>{" "}
            for clinical utilization targets (or open the{" "}
            <Link
              href="/calculator/physical-therapy"
              className="text-[var(--neon-cyan)] hover:underline font-semibold"
            >
              PT / OT / SLP therapy productivity calculator
            </Link>{" "}
            with SNF, Outpatient, and concurrent/group presets), or the{" "}
            <Link
              href="/calculator/productivity-with-lunch-break"
              className="text-[var(--neon-cyan)] hover:underline font-semibold"
            >
              productivity calculator with lunch break
            </Link>{" "}
            to deduct 30, 45, or 60 minutes and solve clock-out time.
          </p>
        </div>
      </section>

      {/* SEO Content */}
      <section className="mt-12 max-w-3xl mx-auto">
        <div className="card-neon rounded-2xl p-8 md:p-12 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient mb-8">
            What Is Productivity? Formula Behind This Productivity Calculator
          </h2>

          <div className="space-y-6 text-[var(--text-secondary)] font-body leading-relaxed text-left mx-auto max-w-2xl">
            <p>
              Productivity is the ratio of output to input. Every standard{" "}
              <strong className="text-white">productivity calculation</strong> measures how efficiently resources
              (time, labor, money) are converted into goods, services, or results.
            </p>

            <div className="neon-border rounded-xl p-6 text-center my-8">
              <code className="font-display text-xl md:text-2xl text-[var(--neon-cyan)]">
                Productivity = Total Output ÷ Total Input
              </code>
            </div>

            <h3 className="font-display text-xl font-semibold text-white mt-10 mb-4">
              How to Use This Productivity Calculator
            </h3>
            <ol className="list-decimal list-inside space-y-3 text-[var(--text-secondary)]">
              <li>Enter your <span className="text-[var(--neon-cyan)]">Total Output</span> (units produced, revenue earned, tasks completed)</li>
              <li>Enter your <span className="text-[var(--neon-pink)]">Total Input</span> (hours worked, people employed, resources used)</li>
              <li>Click <span className="font-display text-white">CALCULATE</span> to see your productivity rate</li>
            </ol>

            <h3 className="font-display text-xl font-semibold text-white mt-10 mb-4">
              Why Measure Productivity With a Calculator?
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-[var(--neon-cyan)]">→</span>
                <span><strong className="text-white">Identify bottlenecks early:</strong> Spot where non-billable administrative overhead, rework loops, or machine downtime silently erode total shift output.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--neon-pink)]">→</span>
                <span><strong className="text-white">Set realistic staffing targets:</strong> Ground shift quotas and project timelines in historical empirical averages instead of guesswork.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--neon-purple)]">→</span>
                <span><strong className="text-white">Compare teams fairly:</strong> Normalize raw output by actual worked hours so small crews and enterprise departments share one objective yardstick.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--neon-blue)]">→</span>
                <span><strong className="text-white">Protect sustainable margins:</strong> Track whether revenue per labor hour grows faster than overtime, materials, and software costs.</span>
              </li>
            </ul>

            <div className="rounded-xl overflow-hidden border border-white/10 bg-black/30 p-3 my-8">
              <img
                src="/images/general-productivity-formula.svg"
                alt="Productivity formula comparison across single-factor labor output, Total Factor Productivity TFP, and multifactor efficiency"
                width={800}
                height={400}
                className="w-full h-auto rounded-lg"
                loading="lazy"
                decoding="async"
              />
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Labor productivity = output per worked hour — use our dedicated{" "}
              <Link href="/calculator/labor" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                Labor Productivity Calculator
              </Link>{" "}
              for shift hourly output, or our{" "}
              <Link href="/calculator/total-factor-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                Total Factor Productivity (TFP) Calculator
              </Link>{" "}
              for combined labor and capital efficiency. When the input you care about is shift clock time rather
              than units, our{" "}
              <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                time efficiency calculator
              </Link>{" "}
              turns standard versus actual task duration into a utilization percentage.{" "}
              <Link
                href="/guides/how-to-calculate-productivity"
                className="text-[var(--neon-cyan)] hover:underline font-semibold"
              >
                Same calculation, explained step by step →
              </Link>{" "}
              For factory assembly lines, OEE, scrap rates, and multi-shift plant capacity, switch to our dedicated{" "}
              <Link
                href="/calculator/manufacturing"
                className="text-[var(--neon-cyan)] hover:underline font-semibold"
              >
                Manufacturing Productivity Calculator
              </Link>{" "}
              instead of this general output ÷ input baseline. To measure revenue per FTE, profit per employee,
              compensation ROI, or department quotas, use the dedicated{" "}
              <Link
                href="/calculator/employee"
                className="text-[var(--neon-cyan)] hover:underline font-semibold"
              >
                Employee Productivity Calculator
              </Link>{" "}
              rather than this general calculator. For exterior job quoting, night-shift pay comparisons, and 2026–2027
              tip deduction planning, open our{" "}
              <Link
                href="/calculator/pressure-washing-pricing"
                className="text-[var(--neon-cyan)] hover:underline font-semibold"
              >
                pressure washing cost calculator
              </Link>
              ,{" "}
              <Link
                href="/calculator/shift-differential"
                className="text-[var(--neon-cyan)] hover:underline font-semibold"
              >
                shift differential calculator
              </Link>
              , and{" "}
              <Link
                href="/calculator/no-tax-on-tips"
                className="text-[var(--neon-cyan)] hover:underline font-semibold"
              >
                no tax on tips calculator 2026–2027
              </Link>
              .
            </p>

            <h3 className="font-display text-xl font-semibold text-white mt-10 mb-4">
              Input Scope Traps in a Productivity Calculator: Gross Paid Hours vs. Net Productive Time
            </h3>
            <p>
              Consistent input definitions matter more than spreadsheet complexity. When entering Total Input into this productivity calculator, decide upfront whether your denominator reflects gross scheduled payroll hours (including paid rest breaks, training, and team huddles) or net direct production hours. Mixing the two across quarters creates phantom efficiency spikes. For client-billing fields such as physical therapy, legal consulting, or field maintenance, always track unbillable documentation time separately from billable treatment or wrench time so capacity models remain honest.
            </p>

            <h3 className="font-display text-xl font-semibold text-white mt-10 mb-4">
              Cross-Industry Productivity Calculator Benchmark Reference
            </h3>
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/25">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead className="bg-white/5 text-white font-display uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-3 border-b border-white/10">Industry Sector</th>
                    <th className="p-3 border-b border-white/10">Primary Metric</th>
                    <th className="p-3 border-b border-white/10">Healthy Target Range</th>
                    <th className="p-3 border-b border-white/10">Primary Drag Factor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-[var(--text-secondary)]">
                  <tr>
                    <td className="p-3 font-semibold text-white">Physical Therapy &amp; Rehab</td>
                    <td className="p-3">Billable Utilization %</td>
                    <td className="p-3 font-mono text-[var(--neon-cyan)]">80% – 85%</td>
                    <td className="p-3">Patient cancellations &amp; SOAP notes</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-white">Warehouse &amp; Fulfillment</td>
                    <td className="p-3">Units Picked / Hour (UPH)</td>
                    <td className="p-3 font-mono text-[var(--neon-cyan)]">120 – 160 UPH</td>
                    <td className="p-3">Long travel paths &amp; stockouts</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-white">Customer Support Centers</td>
                    <td className="p-3">Tickets Resolved / Hour</td>
                    <td className="p-3 font-mono text-[var(--neon-cyan)]">8 – 14 TPH</td>
                    <td className="p-3">Reopened escalations &amp; low FCR</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-white">Commercial Copywriting</td>
                    <td className="p-3">Edited Words / Hour</td>
                    <td className="p-3 font-mono text-[var(--neon-cyan)]">600 – 1,000 WPH</td>
                    <td className="p-3">Research scope creep &amp; revisions</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="font-display text-xl font-semibold text-white mt-10 mb-4">
              Worked Productivity Calculator Examples
            </h3>
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-5">
                <h4 className="font-display text-sm font-bold text-[var(--neon-cyan)] mb-2">
                  Example 1: Productivity Calculator Overtime Check for a Small Operations Team
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed">
                  Suppose a 4-person fulfillment crew processes <strong>2,240 packaged orders</strong> during a 40-hour workweek (160 total paid hours). Dividing output by input yields <strong>14.0 orders per labor hour</strong>. If order volume rises to 2,800 packages the following week and the crew logs 20 overtime hours (180 total hours), output climbs 25% while hourly productivity increases to <strong>15.56 orders per hour (+11.1%)</strong>—confirming genuine process improvement rather than simple overtime padding.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-5">
                <h4 className="font-display text-sm font-bold text-[var(--neon-pink)] mb-2">
                  Example 2: Productivity Calculator Utilization Check for a Service Agency
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed">
                  A design consultancy bills $6,000 for a web sprint requiring 40 direct production hours, 8 client review calls, and 4 hours of rework (52 total hours). Looking only at billable scope suggests $150/hour, whereas true total-input productivity is <strong>$115.38 per hour</strong> ($6,000 &divide; 52). Tracking total hours exposes the 23% margin drag from unbilled revision cycles.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[var(--neon-cyan)]/5 p-5 mt-8 text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-white">Editorial &amp; Privacy Standard:</strong> All mathematical formulas on ProductivityCalculator.work reference standard economic definitions published by the BLS and OECD. Calculations run 100% client-side inside your browser; shift inputs, payroll assumptions, and business figures are never uploaded to external servers. For deep single-sector benchmarks, explore the {LIVE_CALCULATOR_COUNT} specialized tools listed below.
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mt-12 max-w-3xl mx-auto">
        <div className="card-neon rounded-2xl p-8 md:p-12">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient mb-8 text-center">
            Productivity Calculator FAQ: Frequently Asked Questions
          </h2>

          <div className="space-y-4">
            {HOME_FAQS.map((faq) => (
              <details key={faq.question} className="group neon-border rounded-xl p-4 cursor-pointer">
                <summary className="font-display text-lg font-semibold text-white list-none flex justify-between items-center">
                  {faq.question}
                  <span className="text-[var(--neon-cyan)] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 text-[var(--text-secondary)] font-body leading-relaxed">
                  {renderFaqAnswer(faq.answer)}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* FAQ Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: HOME_FAQS.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            }),
          }}
        />
      </section>
    </>
  );
}
