/**
 * [INPUT]: None (Static semantic workforce labor productivity content, SVG diagram, and benchmark tables)
 * [OUTPUT]: LaborProductivitySeoContent component for /calculator/labor
 * [POS]: High-density workforce reference, industry benchmark matrix, step-by-step examples, and FAQ section
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import Image from "next/image";
import Link from "next/link";

export default function LaborProductivitySeoContent() {
  return (
    <section className="mt-20 max-w-4xl mx-auto space-y-12 text-left">
      {/* Visual Diagram Card */}
      <div className="card-neon rounded-2xl p-6 md:p-10">
        <div className="text-center mb-8">
          <span className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] block mb-2">
            Visual Guide &amp; Economic Framework
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            How Labor Productivity is Calculated
          </h2>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body max-w-2xl mx-auto mt-2">
            Understand how physical throughput, gross revenue output, labor payroll costs, and workforce utilization rates interact across modern business operations.
          </p>
        </div>

        <div className="my-6 flex justify-center">
          <Image
            src="/images/labor-productivity-formula.svg"
            alt="Labor productivity calculator formula, units per labor hour, and labor cost per unit diagram"
            width={800}
            height={400}
            className="rounded-xl border border-white/10 w-full max-w-2xl h-auto shadow-2xl"
            loading="lazy"
          />
        </div>
      </div>

      {/* Core Formulas */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient">
          Labor Productivity Calculator Formulas: Output, Revenue, and Cost Ratios
        </h2>

        <div className="space-y-4 text-[var(--text-secondary)] font-body text-sm md:text-base leading-relaxed">
          <p>
            A dedicated <strong className="text-white">labor productivity calculator</strong> measures <strong className="text-white">units per labor hour</strong>, <strong className="text-white">output per hour</strong>, and <strong className="text-white">labor cost per unit</strong> produced for every hour of direct work. According to the Bureau of Labor Statistics (BLS) and organizational economists, operations leaders evaluate labor productivity across three primary hourly dimensions (see{" "}
            <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              how to calculate productivity
            </Link>{" "}
            for the universal output ÷ input framework):
          </p>

          {/* Formula 1: Physical Labor Productivity */}
          <div className="neon-border rounded-xl p-6 text-center my-6 bg-[var(--bg-elevated)]/70">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
              1. Physical Labor Productivity Formula (Units per Labor Hour)
            </div>
            <code className="font-display text-base md:text-xl text-[var(--neon-cyan)] block">
              Units per Labor Hour = Total Units Produced ÷ Total Direct Labor Hours Worked
            </code>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
              Primary operational benchmark for output per hour in manufacturing plants, assembly lines, and field crews.
            </p>
          </div>

          {/* Formula 2: Financial Productivity */}
          <div className="neon-border rounded-xl p-6 text-center my-6 bg-[var(--bg-elevated)]/70">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
              2. Financial Labor Productivity Formula (Revenue-to-Labor Ratio)
            </div>
            <code className="font-display text-base md:text-xl text-[var(--neon-pink)] block">
              Revenue-to-Labor Ratio = Total Gross Revenue ($) ÷ Total Labor Payroll Cost ($)
            </code>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
              Measures dollars generated for every dollar spent on workforce wages, benefits, and payroll taxes.
            </p>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
              Every labor ratio on this page is the same underlying productivity rate = output ÷ input per period, so shift, weekly, and monthly comparisons stay consistent only when the period boundary is identical. Always state whether the period is a single shift, a calendar week, or a full month before comparing two crews.
            </p>
          </div>

          {/* Formula 3: Labor Cost Per Unit */}
          <div className="neon-border rounded-xl p-6 text-center my-6 bg-[var(--bg-elevated)]/70">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
              3. Labor Cost Per Unit Formula
            </div>
            <code className="font-display text-base md:text-xl text-[var(--neon-green)] block">
              Labor Cost Per Unit ($) = Total Labor Payroll Cost ($) ÷ Total Output Units
            </code>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
              Equivalently, divide the blended hourly wage by units per labor hour to track direct unit margin.
            </p>
          </div>
        </div>
      </div>

      {/* Direct vs Indirect & Utilization */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Direct vs Indirect Labor &amp; Workforce Utilization Rate Formulas
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body">
          To accurately diagnose labor efficiency, organizations must distinguish between productive client-facing hours and non-productive administrative overhead:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-xl bg-[var(--bg-elevated)]/60 border border-white/10 space-y-2">
            <h3 className="font-display text-base font-bold text-white flex items-center justify-between">
              <span>Direct Labor (Billable / Value-Add)</span>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">Target: 75%–85%</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] font-body leading-relaxed">
              Hours spent directly fabricating products, delivering client services, writing code, or performing billable clinical treatments. These hours generate revenue directly.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-elevated)]/60 border border-white/10 space-y-2">
            <h3 className="font-display text-base font-bold text-white flex items-center justify-between">
              <span>Indirect Labor (Overhead / Non-Billable)</span>
              <span className="text-xs font-mono text-amber-400">Target: &lt; 20%</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] font-body leading-relaxed">
              Hours allocated to internal company meetings, administrative compliance, tool calibration, travel, and paid breaks. While necessary, excessive indirect time inflates unit cost.
            </p>
          </div>
        </div>

        <div className="neon-border rounded-xl p-6 text-center my-6 bg-[var(--bg-elevated)]/70">
          <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
            Universal Workforce Utilization Rate Formula
          </div>
          <code className="font-display text-base md:text-xl text-white block">
            Labor Utilization Rate (%) = [ Total Direct (Billable) Hours ÷ Total Paid Scheduled Hours ] × 100
          </code>
          <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
            Used by consulting firms, digital agencies, and engineering teams to forecast staffing capacity and billing realization.
          </p>
        </div>
      </div>

      {/* Industry Benchmarks Table */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Labor Productivity Benchmarks Across Key Industries
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body">
          Healthy labor productivity targets vary substantially by sector based on capital intensity, professional billing rates, and automation levels:
        </p>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left font-body text-xs md:text-sm border border-white/10 rounded-xl overflow-hidden">
            <thead className="bg-white/5 font-mono text-white uppercase text-xs">
              <tr>
                <th className="p-3.5 border-b border-white/10">Industry Sector</th>
                <th className="p-3.5 border-b border-white/10">Output per Labor Hour</th>
                <th className="p-3.5 border-b border-white/10">Revenue-to-Labor Ratio</th>
                <th className="p-3.5 border-b border-white/10">Target Utilization Rate</th>
                <th className="p-3.5 border-b border-white/10">Primary Productivity Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono text-[var(--text-secondary)]">
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-[var(--neon-green)]">Software &amp; Digital Teams</td>
                <td className="p-3.5 text-white">$120 – $220 / hr</td>
                <td className="p-3.5 text-white">3.5x – 5.0x</td>
                <td className="p-3.5 text-white">80% – 85%</td>
                <td className="p-3.5 font-body">Reusable automation pipelines and low rework overhead.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-[var(--neon-cyan)]">Professional Services &amp; Consulting</td>
                <td className="p-3.5 text-white">$85 – $150 / hr</td>
                <td className="p-3.5 text-white">2.5x – 3.2x</td>
                <td className="p-3.5 text-white">75% – 85%</td>
                <td className="p-3.5 font-body">Billable hourly realization rates and multi-tier crew mix.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-white">Commercial Construction</td>
                <td className="p-3.5 text-white">12 – 22 units / man-hr</td>
                <td className="p-3.5 text-white">2.0x – 2.8x</td>
                <td className="p-3.5 text-white">70% – 80%</td>
                <td className="p-3.5 font-body">Crew site coordination, weather downtime management, and staging.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-white">Manufacturing &amp; Assembly</td>
                <td className="p-3.5 text-white">18 – 35 units / labor hr</td>
                <td className="p-3.5 text-white">1.8x – 2.4x</td>
                <td className="p-3.5 text-white">85% – 90%</td>
                <td className="p-3.5 font-body">Units per labor hour, line balance, and low scrap rates.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-amber-400">Healthcare Clinics &amp; Therapy</td>
                <td className="p-3.5 text-white">$65 – $110 / hr</td>
                <td className="p-3.5 text-white">2.2x – 3.0x</td>
                <td className="p-3.5 text-white">80% – 88%</td>
                <td className="p-3.5 font-body">Direct patient treatment minutes vs EHR documentation time.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Labor Productivity Calculator by Industry */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Labor Productivity Calculator by Industry
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
          The same formula — output ÷ labor hours — produces numbers that only make sense against the right industry
          baseline. Manufacturing plants measure physical units per labor hour, retail and food service measure revenue
          per labor hour, and construction or logistics crews measure installed or moved units per man-hour. Use the
          calculator above with your own output unit, then compare against the sector ranges below before deciding
          whether a crew is underperforming.
        </p>

        <div className="overflow-x-auto my-4">
          <table className="w-full text-left font-body text-xs md:text-sm border border-white/10 rounded-xl overflow-hidden">
            <thead className="bg-white/5 font-mono text-white uppercase text-xs">
              <tr>
                <th className="p-3.5 border-b border-white/10">Industry</th>
                <th className="p-3.5 border-b border-white/10">Typical Output Unit</th>
                <th className="p-3.5 border-b border-white/10">Healthy Range</th>
                <th className="p-3.5 border-b border-white/10">What Usually Breaks It</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono text-[var(--text-secondary)]">
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-[var(--neon-green)]">Manufacturing</td>
                <td className="p-3.5 text-white">Units per labor hour</td>
                <td className="p-3.5 text-white">18 – 35 units/hr</td>
                <td className="p-3.5 font-body">Line imbalance, changeover time, and scrap inflating hours without output.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-[var(--neon-cyan)]">Retail</td>
                <td className="p-3.5 text-white">Revenue per labor hour (SPLH)</td>
                <td className="p-3.5 text-white">$160 – $340/hr</td>
                <td className="p-3.5 font-body">Overstaffed off-peak shifts and floor coverage that ignores traffic curves.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-amber-400">Food Service</td>
                <td className="p-3.5 text-white">Revenue per labor hour</td>
                <td className="p-3.5 text-white">$45 – $95/hr</td>
                <td className="p-3.5 font-body">Prep hours booked against the wrong service window and idle pre-rush time.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-white">Construction &amp; Logistics</td>
                <td className="p-3.5 text-white">Installed or moved units per man-hour</td>
                <td className="p-3.5 text-white">12 – 22 units/man-hr</td>
                <td className="p-3.5 font-body">Weather downtime, staging delays, and travel counted as productive hours.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
          When the output is revenue rather than units, the{" "}
          <Link href="/calculator/sales" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            sales productivity calculator
          </Link>{" "}
          adds quota attainment and pipeline velocity on top of revenue per rep. When the question is annual revenue
          per FTE, profit per employee, compensation ROI, or department quotas rather than hourly units, switch to the{" "}
          <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            Employee Productivity Calculator
          </Link>
          , and for plant-level OEE and units per hour the{" "}
          <Link href="/calculator/manufacturing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            manufacturing productivity calculator
          </Link>{" "}
          is the closer fit. Warehouse and fulfillment supervisors tracking hourly pick speed can use the{" "}
          <Link href="/calculator/logistics" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            pick rate &amp; UPH calculator
          </Link>
          , while facility and janitorial teams can benchmark shift coverage with the{" "}
          <Link href="/calculator/cleaning-services" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            cleaning team sq ft per hour calculator
          </Link>
          . When comparing private-sector hourly labor wages against uniformed federal base pay, check the{" "}
          <Link href="/calculator/military-pay-2027" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            military pay chart 2027
          </Link>
          .
        </p>
      </div>

      {/* Step-by-Step Worked Math Problems */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient">
          Step-by-Step Workforce Productivity Calculation Examples
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body">
          Learn how to compute labor efficiency metrics step-by-step for operational audits and management reporting:
        </p>

        {/* Problem 1 */}
        <div className="space-y-4 my-6 font-mono text-xs md:text-sm bg-white/5 p-6 rounded-xl border border-white/10">
          <div className="text-white font-bold text-sm">
            Example 1: Computing Physical Labor Productivity Rate
          </div>
          <p className="text-[var(--text-secondary)] font-sans">
            A manufacturing fulfillment warehouse processes 6,400 orders during a work week. The warehouse employs 8 full-time workers, each logging a standard 40-hour work week:
          </p>
          <div className="text-[var(--neon-cyan)] pt-2 space-y-1">
            <p>Step 1: Calculate total direct labor hours = 8 workers × 40 hours = 320 man-hours</p>
            <p>Step 2: Apply the productivity equation = 6,400 units ÷ 320 labor hours</p>
            <p>Step 3: Physical Labor Productivity = <strong>20.0 units per man-hour</strong></p>
            <p>Step 4: At an average wage of $22/hour, the labor cost per order is $22 ÷ 20 = $1.10 per unit</p>
          </div>
        </div>

        {/* Problem 2 */}
        <div className="space-y-4 my-6 font-mono text-xs md:text-sm bg-white/5 p-6 rounded-xl border border-white/10">
          <div className="text-white font-bold text-sm">
            Example 2: Calculating Extra Work Rate Needed to Match Productivity Benchmarks
          </div>
          <p className="text-[var(--text-secondary)] font-sans">
            An engineering consultancy bills 28 hours per consultant on a 40-hour schedule (70% utilization), but company standards mandate an 80% utilization rate:
          </p>
          <div className="text-[var(--neon-green)] pt-2 space-y-1">
            <p>Step 1: Determine target billable hours = 40 scheduled hours × 80% = 32.0 target billable hours</p>
            <p>Step 2: Identify the performance shortfall = 32.0 target hours − 28.0 actual hours = <strong>4.0 billable hours gap</strong></p>
            <p>Step 3: Required operational adjustment: Reduce non-billable internal meetings by 4 hours per week to achieve the 80% benchmark without overtime</p>
          </div>
        </div>
      </div>

      {/* 5 Proven Strategies */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          5 Industry-Proven Strategies to Increase Workforce Labor Productivity
        </h2>
        <ul className="space-y-4 text-sm md:text-base text-[var(--text-secondary)] font-body">
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">01</span>
            <div>
              <strong className="text-white block">Audit &amp; Eliminate Non-Value-Add Administrative Overhead</strong>
              Studies show knowledge workers spend 28% of their week reading and answering emails and attending redundant syncs. Cutting low-impact meetings immediately reallocates hours into direct billable execution.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">02</span>
            <div>
              <strong className="text-white block">Optimize Workforce Skill Mix (Blended Labor Leveraging)</strong>
              Assign routine tasks to junior associates or automation tools so that senior specialists spend 100% of their time on high-margin, specialized deliverables.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">03</span>
            <div>
              <strong className="text-white block">Implement Standard Operating Procedures (SOPs)</strong>
              Documenting step-by-step best practices eliminates variance across shift workers, reducing training ramp-up time and preventing costly rework cycles.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">04</span>
            <div>
              <strong className="text-white block">Provide Modern Ergonomic Tools &amp; Automation</strong>
              Equipping teams with modern software, barcode scanners, or mechanical lifting aids prevents physical fatigue and reduces cycle times by 15% to 30%.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">05</span>
            <div>
              <strong className="text-white block">Establish Transparent KPIs &amp; Incentive Alignment</strong>
              When workers have clear visibility into daily targets and share in the financial rewards of exceeding benchmarks, engagement and output velocity surge.
            </div>
          </li>
        </ul>
      </div>

      {/* Frequently Asked Questions */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-8">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Frequently Asked Questions About Labor Productivity
        </h2>

        <div className="space-y-6">
          <div className="space-y-2 border-b border-white/10 pb-5">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)]">
              How is labor productivity calculated?
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              Labor productivity is calculated by dividing total output by the labor hours invested: <code>Labor Productivity = Total Output Units (or Revenue) ÷ Total Labor Hours Worked</code>. For example, producing 500 units in 50 labor hours yields a productivity rate of 10 units per labor hour.
            </p>
          </div>

          <div className="space-y-2 border-b border-white/10 pb-5">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)]">
              What is a good labor productivity ratio?
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              For financial productivity (Revenue-to-Labor ratio), a healthy target is 2.5x to 4.0x: generating at least $2.50 to $4.00 of gross revenue for every $1.00 spent on labor payroll. In professional services and consulting, a billable workforce utilization rate between 75% and 85% is considered top-tier.
            </p>
          </div>

          <div className="space-y-2 border-b border-white/10 pb-5">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)]">
              What is the difference between direct and indirect labor?
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              Direct labor refers to workers and hours directly involved in producing goods or delivering billable client services (e.g., assembly technicians, developers, treating clinicians). Indirect labor refers to support and administrative functions (e.g., HR, accounting, facility maintenance) that support operations but do not directly generate units of output.
            </p>
          </div>

          <div className="space-y-2 border-b border-white/10 pb-5">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)]">
              How do you calculate labor cost per unit?
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              Labor cost per unit is calculated by dividing total labor payroll costs by the number of units produced: <code>Labor Cost Per Unit = Total Labor Cost ($) ÷ Total Units Produced</code>. Alternatively, divide the hourly wage by your hourly productivity rate.
            </p>
          </div>

          <div className="space-y-2 border-b border-white/10 pb-5">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)]">
              What causes low labor productivity in an organization?
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              The primary causes of low labor productivity include excessive administrative meetings, inadequate tooling or legacy software, poor onboarding processes, unaddressed process bottlenecks, lack of standardized work procedures, and employee burnout or misalignment with organizational goals.
            </p>
          </div>

          <div className="space-y-2 border-b border-white/10 pb-5">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)]">
              How does workforce labor utilization impact profitability?
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              Higher direct utilization directly converts fixed payroll expenses into recognized output per hour. For example, increasing a 10-person crew&apos;s billable utilization from 70% to 80% unlocks 40 additional direct labor hours per week—lowering labor cost per unit without adding headcount.
            </p>
          </div>

          <div className="space-y-2 border-b border-white/10 pb-5">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)]">
              How do you calculate labor utilization?
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              Labor utilization is calculated as <code>Labor Utilization (%) = (Direct Productive Labor Hours ÷ Total Paid Available Hours) × 100</code>. Direct productive hours are the hours spent on billable client work, fabrication, or value-adding tasks; total paid available hours are the scheduled paid hours before any non-productive deductions. Most professional services and manufacturing organizations benchmark a healthy utilization rate between 75% and 85%. The remaining 15% to 25% absorbs non-productive losses such as internal meetings, administrative compliance, paid breaks, travel, tool calibration, training, and equipment downtime.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)]">
              How do you find average labor productivity?
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              Average labor productivity is found by dividing total output by the total labor input used across the whole period: <code>Average Labor Productivity = Total Output Produced ÷ Total Labor Hours (or Total Workers)</code>. For example, if a plant produces 9,600 units in a month using 800 total labor hours, average labor productivity is 9,600 ÷ 800 = 12.0 units per labor hour. Average labor productivity is a period-wide ratio for the entire workforce, whereas marginal labor productivity measures only the additional output created by adding one more labor hour or one more worker—marginal figures are usually lower because of diminishing returns and fixed capital constraints.
            </p>
          </div>
        </div>
      </div>

      {/* Related Reading */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-4">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Related Reading &amp; Formula References
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
          Need the underlying economics behind units per labor hour, revenue-to-labor ratios, and multifactor productivity? Read the{" "}
          <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            Complete Productivity Formula Guide
          </Link>{" "}
          for the universal output ÷ input equation, worked cross-industry examples, Excel templates, and the five measurement mistakes that distort labor reporting. To compare company-wide headcount leverage instead of shift hours, open the{" "}
          <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            Employee Productivity Calculator
          </Link>
          . For a fast general-purpose baseline with CSV export, try our{" "}
          <Link href="/" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            free productivity calculator
          </Link>
          , or benchmark back-office keying output with the{" "}
          <Link href="/calculator/data-entry" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            data entry team throughput calculator
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
