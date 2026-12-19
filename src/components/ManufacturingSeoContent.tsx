/**
 * [INPUT]: manufacturingFaqs from @/lib/schemas/faqs/manufacturing, Next/Image, Next/Link, ProductivityClusterLinks
 * [OUTPUT]: ManufacturingSeoContent component for /calculator/manufacturing
 * [POS]: High-density manufacturing reference, OEE & takt time pacing, word problem solutions, cluster cross-links, and 1:1 FAQ section
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md
 */
import Image from "next/image";
import Link from "next/link";
import { manufacturingFaqs } from "@/lib/schemas/faqs/manufacturing";
import ProductivityClusterLinks from "@/components/ProductivityClusterLinks";

export default function ManufacturingSeoContent() {
  return (
    <section className="mt-20 max-w-4xl mx-auto space-y-12 text-left">
      {/* Visual Diagram Card */}
      <div className="card-neon rounded-2xl p-6 md:p-10">
        <div className="text-center mb-8">
          <span className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] block mb-2">
            Visual Guide & Engineering Architecture
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            How Manufacturing Productivity is Calculated
          </h2>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body max-w-2xl mx-auto mt-2">
            Understand how gross factory output, machine availability, scrap rate, and labor hours interact across modern industrial production lines.
          </p>
        </div>

        <div className="my-6 flex justify-center">
          <Image
            src="/images/manufacturing-productivity-formula.svg"
            alt="Manufacturing productivity calculator formula and OEE workflow diagram"
            width={800}
            height={400}
            className="rounded-xl border border-white/10 w-full max-w-2xl h-auto shadow-2xl"
            loading="lazy"
          />
        </div>
      </div>

      {/* Core Formula & Mathematical Framework */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient">
          Manufacturing Productivity Calculator Formulas: Labor, Machine, and OEE
        </h2>

        <div className="space-y-4 text-[var(--text-secondary)] font-body text-sm md:text-base leading-relaxed">
          <p>
            In modern factory operations, manufacturing productivity evaluates how efficiently labor, capital equipment, and raw materials are transformed into finished goods. Industrial engineers and plant managers rely on three distinct levels of calculation:
          </p>

          {/* Formula 1: Labor Productivity */}
          <div className="neon-border rounded-xl p-6 text-center my-6 bg-[var(--bg-elevated)]/70">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
              1. Labor Productivity Formula (Output per Hour)
            </div>
            <code className="font-display text-base md:text-xl text-[var(--neon-cyan)] block">
              Labor Productivity = Total Usable Finished Units ÷ Total Direct Labor Hours Worked
            </code>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
              Measures human workforce throughput while excluding rework and defect hours.
            </p>
          </div>

          {/* Formula 2: Machine Throughput */}
          <div className="neon-border rounded-xl p-6 text-center my-6 bg-[var(--bg-elevated)]/70">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
              2. Net Machine Production Rate (Units per Operating Hour)
            </div>
            <code className="font-display text-base md:text-xl text-[var(--neon-cyan)] block">
              Net Production Rate = (Total Units Produced − Scrap & Reject Units) ÷ Machine Operating Hours
            </code>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
              Directly reflects true yield by isolating scrap losses and tool downtime.
            </p>
          </div>

          {/* Formula 3: OEE Composite */}
          <div className="neon-border rounded-xl p-6 text-center my-6 bg-[var(--bg-elevated)]/70">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
              3. Overall Equipment Effectiveness (OEE) Composite Formula
            </div>
            <code className="font-display text-base md:text-xl text-[var(--neon-green)] block">
              OEE (%) = Availability × Performance × Quality × 100
            </code>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
              Where Availability = Operating Time ÷ Planned Time; Performance = Ideal Cycle Time ÷ Operating Time; Quality = Good Units ÷ Total Units.
            </p>
          </div>
        </div>
      </div>

      {/* OEE Benchmark Standards Table */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          OEE (Overall Equipment Effectiveness) Benchmarks for Modern Factories
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body">
          OEE is the gold standard metric across Six Sigma, Lean Manufacturing, and TPM (Total Productive Maintenance). Compare your plant performance against recognized global standards:
        </p>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left font-body text-xs md:text-sm border border-white/10 rounded-xl overflow-hidden">
            <thead className="bg-white/5 font-mono text-white uppercase text-xs">
              <tr>
                <th className="p-3.5 border-b border-white/10">OEE Score Tier</th>
                <th className="p-3.5 border-b border-white/10">Availability</th>
                <th className="p-3.5 border-b border-white/10">Performance</th>
                <th className="p-3.5 border-b border-white/10">Quality Rate</th>
                <th className="p-3.5 border-b border-white/10">Operational Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono text-[var(--text-secondary)]">
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-[var(--neon-green)]">&gt; 85% (World-Class)</td>
                <td className="p-3.5 text-white">90.0%</td>
                <td className="p-3.5 text-white">95.0%</td>
                <td className="p-3.5 text-white">99.9%</td>
                <td className="p-3.5 font-body">Top-tier manufacturing excellence with zero unplanned stops and minimal changeovers.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-[var(--neon-cyan)]">65% – 84% (Typical / Good)</td>
                <td className="p-3.5 text-white">80.0%</td>
                <td className="p-3.5 text-white">85.0%</td>
                <td className="p-3.5 text-white">96.0%</td>
                <td className="p-3.5 font-body">Standard discrete manufacturing floor. Profitable but has clear room for setup and maintenance optimization.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-amber-400">50% – 64% (Acceptable)</td>
                <td className="p-3.5 text-white">70.0%</td>
                <td className="p-3.5 text-white">78.0%</td>
                <td className="p-3.5 text-white">92.0%</td>
                <td className="p-3.5 font-body">Common in plants starting digital transformation. Suffers from chronic bottleneck shifts and tool change delays.</td>
              </tr>
              <tr className="hover:bg-white/[0.02]">
                <td className="p-3.5 font-bold text-rose-400">&lt; 50% (Underperforming)</td>
                <td className="p-3.5 text-white">&lt; 60.0%</td>
                <td className="p-3.5 text-white">&lt; 70.0%</td>
                <td className="p-3.5 text-white">&lt; 88.0%</td>
                <td className="p-3.5 font-body">Critical equipment downtime, frequent operator starvation, and high scrap loss requiring urgent Kaizen intervention.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Sector Benchmarks */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Sector Benchmarks: Automotive, Electronics, Food & Beverage, and Metal Fabrication
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body">
          Productivity rates and scrap allowances fluctuate drastically by industrial sector due to automation levels, tooling complexities, and tolerance requirements:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-xl bg-[var(--bg-elevated)]/60 border border-white/10 space-y-2">
            <h3 className="font-display text-base font-bold text-white flex items-center justify-between">
              <span>Automotive & Aerospace</span>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">Target OEE: 85%+</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] font-body leading-relaxed">
              Dominated by automated robotic weld cells and synchronized conveyors. Scrap tolerances are under 0.1% (PPM metrics), and takt time is strictly tracked per minute.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-elevated)]/60 border border-white/10 space-y-2">
            <h3 className="font-display text-base font-bold text-white flex items-center justify-between">
              <span>Electronics SMT & Assembly</span>
              <span className="text-xs font-mono text-[var(--neon-green)]">Target OEE: 90%+</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] font-body leading-relaxed">
              Ultra-high-speed surface mount technology placing 20,000+ components per hour. Primary productivity focus is reducing feeder reload stops and thermal profile errors.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-elevated)]/60 border border-white/10 space-y-2">
            <h3 className="font-display text-base font-bold text-white flex items-center justify-between">
              <span>Food, Beverage & Packaging</span>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">Target OEE: 80%–88%</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] font-body leading-relaxed">
              Continuous rotary bottling and cartoning lines running at 100–500 units/min. Productivity is influenced by washdown CIP (clean-in-place) cycles and packaging foil jams.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-elevated)]/60 border border-white/10 space-y-2">
            <h3 className="font-display text-base font-bold text-white flex items-center justify-between">
              <span>Precision CNC & Fabrication</span>
              <span className="text-xs font-mono text-amber-400">Target OEE: 70%–80%</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] font-body leading-relaxed">
              High-mix low-volume milling and turning. Productivity revolves around setup reduction (SMED), multi-axis fixture loading, and cutting tool wear management.
            </p>
          </div>
        </div>
      </div>

      {/* Production Output Equations & Word Problem Solutions */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient">
          Factory Production Output Equations & Word Problem Solutions
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body">
          Factory capacity planning frequently requires solving multi-shift production math problems. Here is the exact mathematical breakdown for standard manufacturing homework and operational schedule queries:
        </p>

        <div className="space-y-4 my-6 font-mono text-xs md:text-sm bg-white/5 p-6 rounded-xl border border-white/10">
          <div className="text-white font-bold text-sm">
            Example Problem: &quot;A factory produces 450 units per hour. Operating 2 shifts per day (8 hours each), how many units are produced in 5 days across 3 parallel lines?&quot;
          </div>
          <div className="text-[var(--neon-cyan)] pt-2 space-y-1">
            <p>Step 1: Calculate total operating hours per line = 2 shifts × 8 hours = 16 hours/day</p>
            <p>Step 2: Calculate daily output for 1 line = 450 units/hr × 16 hours = 7,200 units/day</p>
            <p>Step 3: Multiply across 3 lines = 7,200 units/day × 3 lines = 21,600 units/day</p>
            <p>Step 4: Total 5-day factory output = 21,600 units/day × 5 days = <strong>108,000 units</strong></p>
          </div>
          <div className="text-[var(--text-muted)] text-[11px] font-sans pt-1">
            Our interactive Factory Capacity Planner tab above computes this multi-line horizon instantly with customizable shift lengths and scrap adjustments.
          </div>
        </div>
      </div>

      {/* 5 Industry-Proven Strategies */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          5 Industry-Proven Strategies to Increase Manufacturing Productivity
        </h2>
        <ul className="space-y-4 text-sm md:text-base text-[var(--text-secondary)] font-body">
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">01</span>
            <div>
              <strong className="text-white block">Implement SMED (Single-Minute Exchange of Die)</strong>
              Convert internal tooling changeovers into external prep activities. Shrinking product changeover times from 60 minutes to 8 minutes unlocks immediate daily production capacity without adding equipment.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">02</span>
            <div>
              <strong className="text-white block">Eliminate the Six Big Losses of TPM</strong>
              Target equipment breakdowns, lengthy changeovers, minor idling stops, reduced operating speed, startup reject loss, and production scrap to recover lost OEE points.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">03</span>
            <div>
              <strong className="text-white block">Standardize Work Instructions (SOPs)</strong>
              Conduct time-and-motion studies to balance line tasks across operators, preventing line starvation and bottleneck pileups.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">04</span>
            <div>
              <strong className="text-white block">Automate Material Handling & Kanban Feeding</strong>
              Replace manual parts delivery with automated guided vehicles (AGVs) or gravity-fed flow racks to ensure machine operators never leave their station for raw stock.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] mt-0.5">05</span>
            <div>
              <strong className="text-white block">Deploy Real-Time IoT Machine Telemetry</strong>
              Monitor cycle times and micro-stoppages automatically via PLC sensors instead of relying on end-of-shift paper logs, catching speed dips before they compound.
            </div>
          </li>
        </ul>
      </div>

      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <div className="text-center">
          <span className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] block mb-2">
            Labor Accounting
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            Direct Labor Hours vs. Total Hours
          </h2>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body max-w-2xl mx-auto mt-2">
            The two numbers look interchangeable and are not. Mixing them is the most common reason a plant&apos;s
            reported productivity does not match the floor reality.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left text-xs md:text-sm">
            <caption className="px-4 py-3 text-left text-xs text-slate-400">
              What each labor-hour definition includes and which productivity metric it belongs in.
            </caption>
            <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3">Measure</th>
                <th className="px-4 py-3">Includes</th>
                <th className="px-4 py-3">Excludes</th>
                <th className="px-4 py-3">Use it for</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-mono tabular-nums">
              <tr className="hover:bg-white/5">
                <td className="px-4 py-3 text-white">Direct labor hours</td>
                <td className="px-4 py-3 text-slate-300">Operators touching the product, setup, in-line inspection</td>
                <td className="px-4 py-3 text-slate-400">Maintenance, material handling, supervision, breaks</td>
                <td className="px-4 py-3 text-[var(--neon-cyan)]">Units per labor hour</td>
              </tr>
              <tr className="hover:bg-white/5">
                <td className="px-4 py-3 text-white">Total hours (paid)</td>
                <td className="px-4 py-3 text-slate-300">Every paid hour on the shift, including idle and support time</td>
                <td className="px-4 py-3 text-slate-400">Nothing on payroll</td>
                <td className="px-4 py-3 text-[var(--neon-cyan)]">Labor cost per unit</td>
              </tr>
              <tr className="hover:bg-white/5">
                <td className="px-4 py-3 text-white">Machine hours</td>
                <td className="px-4 py-3 text-slate-300">Time the equipment is scheduled and available</td>
                <td className="px-4 py-3 text-slate-400">Unplanned downtime outside the schedule</td>
                <td className="px-4 py-3 text-[var(--neon-cyan)]">OEE and throughput</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
          A 6-person line running an 8-hour shift logs 48 direct labor hours. If the same shift also carries 6 paid
          hours of changeover, waiting on material, and breaks, total paid hours are 54. The same 4,800 good units
          therefore read as 100 units per direct labor hour but only 88.9 units per paid hour — a 11% gap that comes
          entirely from the denominator you picked.
        </p>
      </div>

      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-5">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Productivity per Employee: A Worked Example
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
          Productivity per employee answers a different question from line productivity: how much output each person
          on the payroll carries, regardless of how the hours were split.
        </p>
        <div className="neon-border rounded-xl p-5 text-center">
          <code className="font-display text-base md:text-lg text-[var(--neon-cyan)]">
            Productivity per employee = Total good units ÷ Total employees on the line
          </code>
        </div>
        <ul className="space-y-2 text-xs md:text-sm text-[var(--text-secondary)] font-body">
          <li>A line produces 4,800 good units in a shift with 6 operators on the floor.</li>
          <li>Productivity per employee = 4,800 ÷ 6 = <strong className="text-white">800 units per employee</strong>.</li>
          <li>Cross-check with hours: 800 units ÷ 8 hours = 100 units per direct labor hour, the same number the line rate reports.</li>
          <li>Add a seventh operator without adding output and productivity per employee falls to 686 units — the metric flags the overstaffing immediately.</li>
        </ul>
        <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
          Track both numbers. Units per labor hour tells you how hard the line runs; units per employee tells you
          whether the headcount is justified. For company-level revenue per FTE, use the{" "}
          <Link href="/calculator/revenue-per-employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            Revenue Per Employee Calculator
          </Link>
          , or review the core formula in{" "}
          <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            how to calculate productivity
          </Link>
          .
        </p>
      </div>

      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-5">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Factory Takt Time, Shift Pacing &amp; Line Balancing
        </h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
          Beyond hourly output and Overall Equipment Effectiveness (OEE), production supervisors balance assembly
          stations around customer demand using <strong className="text-white">takt time</strong>—the maximum cycle
          time allowed per finished unit to hit a shift quota without overtime.
        </p>
        <div className="neon-border rounded-xl p-5 text-center">
          <code className="font-display text-base md:text-lg text-[var(--neon-cyan)]">
            Takt Time = Net Available Shift Time ÷ Customer Demand Units
          </code>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm text-[var(--text-secondary)] font-body">
          <div className="p-4 rounded-xl bg-[var(--bg-elevated)]/60 border border-white/10 space-y-1.5">
            <div className="font-display font-bold text-white">Worked Shift Takt Example</div>
            <p className="leading-relaxed">
              An 8-hour shift with 30 minutes of scheduled safety huddles and planned breaks leaves{" "}
              <strong className="text-white">450 net available minutes</strong> (27,000 seconds). If the plant needs{" "}
              <strong className="text-white">225 units</strong> per shift, takt time is{" "}
              <code className="text-[var(--neon-cyan)]">27,000 ÷ 225 = 120 seconds/unit</code> (30 units/hour).
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-elevated)]/60 border border-white/10 space-y-1.5">
            <div className="font-display font-bold text-white">Cycle Time vs. Bottleneck Diagnosis</div>
            <p className="leading-relaxed">
              If Station A runs at 95 seconds and Station B (curing) runs at 138 seconds against a 120-second takt
              time, Station B caps line output at 26 units/hour and forces shift overtime—even when machine speed
              looks acceptable in isolation.
            </p>
          </div>
        </div>
      </div>

      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-4">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Related Industrial Calculators</h2>
        <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
          The same output ÷ input logic drives the rest of the industrial suite. Pick the calculator that matches the
          asset you are measuring.
        </p>
        <ul className="space-y-2 text-xs md:text-sm text-[var(--text-secondary)] font-body">
          <li>
            <Link href="/calculator/machine" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              Machine Productivity Calculator
            </Link>{" "}
            — OEE availability × performance × quality, cycle time versus takt time, and downtime cost.
          </li>
          <li>
            <Link href="/calculator/welding" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              Welding Productivity Calculator
            </Link>{" "}
            — deposition rate, arc-on operating factor, and fabrication cost per foot.
          </li>
          <li>
            <Link href="/calculator/construction" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              Construction Productivity Calculator
            </Link>{" "}
            — man-hours per unit, crew daily velocity, and earned-value cost performance.
          </li>
          <li>
            <Link href="/calculator/logistics" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              UPH Calculator (Units Per Hour)
            </Link>{" "}
            — warehouse pick rate, container unloading speed, and fulfillment labor cost per order.
          </li>
          <li>
            <Link href="/calculator/labor" className="text-[var(--neon-cyan)] hover:underline font-semibold">
              Labor Productivity Calculator
            </Link>{" "}
            — the general output per labor hour formula with blended payroll rates.
          </li>
        </ul>
      </div>

      <ProductivityClusterLinks
        currentSlug="manufacturing"
        heading="Explore Related Productivity &amp; Operations Tools"
        intro="Connect factory line productivity to cycle time audits, warehouse dispatch velocity, facility upkeep standards, and core formulas:"
        variant="neon"
        links={[
          {
            href: "/guides/how-to-calculate-productivity",
            anchor: "Productivity Formula: How to Calculate Output ÷ Input",
            note: "Complete step-by-step guide covering single-factor labor and multifactor TFP equations.",
          },
          {
            href: "/calculator/time-efficiency",
            anchor: "Time Efficiency Calculator (Standard vs. Actual Cycle)",
            note: "Audit setup cycle speedups, bottleneck minutes saved, and shift calendar utilization.",
          },
          {
            href: "/calculator/productivity-percentage",
            anchor: "Productivity Percentage Calculator (Shift Quota %)",
            note: "Measure actual plant units against shift quota or billable shift time after meal breaks.",
          },
          {
            href: "/calculator/cleaning-services",
            anchor: "Cleaning Services Productivity Calculator (ISSA 612 Cleaning Times)",
            note: "Benchmark plant facility maintenance crews using square feet per hour and ISSA 612 standards.",
          },
          {
            href: "/calculator/logistics",
            anchor: "Logistics UPH Calculator (Pick, Pack &amp; Container Speed)",
            note: "Track downstream warehouse units per hour after finished goods leave the factory floor.",
          },
          {
            href: "/calculator/billing-units",
            anchor: "8 Minute Rule Billing Units Calculator",
            note: "Convert timed service minutes into standardized 15-minute billing increments.",
          },
        ]}
      />

      {/* Frequently Asked Questions (1:1 synced with manufacturingFaqs JSON-LD) */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-8">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          Frequently Asked Questions About Manufacturing Productivity
        </h2>

        <div className="space-y-4">
          {manufacturingFaqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl bg-[var(--bg-elevated)] border border-white/10 p-5"
            >
              <summary className="font-display text-base md:text-lg font-bold text-[var(--neon-cyan)] cursor-pointer list-none flex justify-between items-center gap-3">
                <span>{faq.question}</span>
                <span className="text-xs font-mono text-[var(--text-muted)] group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
