/**
 * [INPUT]: 依赖 react；依赖 lucide-react 图标
 * [OUTPUT]: 导出 CleaningServicesProductivitySeoContent 组件
 * [POS]: src/components 的商业清洁保洁与 ISSA 612 深度权威 SEO 内容与基准矩阵，承接 /calculator/cleaning-services 路由（BL-131：首 H2 补全 cleaning services productivity calculator 主词）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  Clock,
  TrendingUp,
  HelpCircle,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  DollarSign,
  Building,
  Users,
} from "lucide-react";

export default function CleaningServicesProductivitySeoContent() {
  return (
    <article className="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed">
      {/* 1. Visual Architecture Diagram */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <span>Cleaning Services Productivity Calculator Architecture &amp; ISSA 612 Formulas</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          This <strong>cleaning services productivity calculator</strong> turns facility square footage into defensible labor hours, crew production rates, and profitable janitorial bids. Facility directors, janitorial contractors, and building operations managers use a <strong>cleaning services productivity calculator</strong> to forecast daily cleaning labor hours and measure crew output per square foot before a contract is signed. In modern facilities management, cleaning productivity is governed by standardized time-and-motion studies published under the ISSA 612 Cleaning Times standard, balancing facility floor density, restroom fixture counts, and specialized surface care protocols.
        </p>

        <div className="rounded-xl overflow-hidden border border-border/60 bg-card/40 p-2 my-6 shadow-lg">
          <img
            src="/images/cleaning-productivity-formula.svg"
            alt="Cleaning services productivity calculator formula, ISSA 612 production rate, crew square footage velocity, and janitorial contract bid pricing diagram"
            width="800"
            height="400"
            className="w-full h-auto rounded-lg"
            loading="lazy"
          />
        </div>
      </section>

      {/* 1b. What Cleaning Services Productivity Means */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-500" />
          <span>What Cleaning Services Productivity Means</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Cleaning services productivity is the amount of cleanable area a crew delivers per unit of paid labor time. It is expressed two ways, and a <strong>cleaning services productivity calculator</strong> converts between them instantly:
        </p>
        <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
          <li>
            <strong>Sq Ft per Hour</strong> = Cleanable Square Footage ÷ (Labor Hours × Cleaners). Higher is better; this is the velocity number ISSA 612 benchmarks publish.
          </li>
          <li>
            <strong>Labor Hours per 1,000 Sq Ft</strong> = (Labor Hours × Cleaners) ÷ Cleanable Square Footage × 1,000. Lower is better; this is the staffing number most janitorial bids are built on.
          </li>
        </ul>
        <p className="text-sm text-muted-foreground">
          The two are reciprocals: a crew running 4,000 sq ft per hour needs 0.25 labor hours per 1,000 sq ft. Every rate in the ISSA 612 production table below is a Sq Ft per Hour baseline, so enter the matching facility category to convert it into labor hours per 1,000 sq ft and then into a monthly bid.
        </p>
      </section>

      {/* 2. Mathematical Breakdown */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Sliders className="w-5 h-5 text-emerald-500" />
          <span>The Core Mathematics: 3 Critical Commercial Cleaning Formulas</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Professional custodial contractors and certified building service contractors (BSCAI) rely on three foundational mathematical equations to compute accurate operational labor and price commercial bids competitively:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-1">
              ISSA 612 Time Model
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Cleaning Time Formula
            </div>
            <code className="text-xs font-mono bg-background/80 px-2 py-1 rounded block mb-2 text-foreground">
              T = ∑ (Area_i / Rate_i) + Overheads
            </code>
            <p className="text-xs text-muted-foreground">
              Total cleaning time (T) equals the sum of square footage across each room type divided by its certified ISSA production rate, plus trash haul and equipment setup allowances.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-1">
              Crew Velocity Formula
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Square Feet per Hour Rate
            </div>
            <code className="text-xs font-mono bg-background/80 px-2 py-1 rounded block mb-2 text-foreground">
              Rate = Area / (Hours × Cleaners)
            </code>
            <p className="text-xs text-muted-foreground">
              Measures realized team velocity. Dividing gross cleanable square footage by total billed man-hours confirms whether on-site crews meet or exceed industry productivity baselines.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-1">
              Contract Bidding Formula
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Janitorial Bid Pricing
            </div>
            <code className="text-xs font-mono bg-background/80 px-2 py-1 rounded block mb-2 text-foreground">
              Bid = (Labor + Chem + Equip) × (1 + Margin)
            </code>
            <p className="text-xs text-muted-foreground">
              Calculates monthly recurring service fees by combining fully loaded custodial wages, chemical dilution costs, equipment depreciation, and operating profit margins.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Industry Benchmark Matrix Table */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Building className="w-5 h-5 text-emerald-500" />
          <span>ISSA 612 Commercial Cleaning Production Rate Benchmarks</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          The table below illustrates authoritative production rates across different commercial facility typologies based on the official <strong>ISSA 612 Cleaning Times</strong> compendium. Commercial janitorial estimators use these square footage thresholds to quote service agreements without underbidding labor hours:
        </p>

        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/30">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-muted/50 border-b border-border/60 text-muted-foreground">
              <tr>
                <th className="p-3 font-semibold">Facility Category</th>
                <th className="p-3 font-semibold">Standard ISSA Rate (Sq Ft/Hr)</th>
                <th className="p-3 font-semibold">Typical Density &amp; Obstacles</th>
                <th className="p-3 font-semibold">Recommended Equipment Protocol</th>
                <th className="p-3 font-semibold">Target Bid ($/Sq Ft/Mo)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-mono text-xs">
              <tr className="hover:bg-muted/20">
                <td className="p-3 font-sans font-medium text-foreground">Class A Commercial Office</td>
                <td className="p-3 text-emerald-500 font-bold">3,500 - 4,800</td>
                <td className="p-3 font-sans text-muted-foreground">Medium cubicle partitions, executive suites, carpeted zones</td>
                <td className="p-3 font-sans text-muted-foreground">Ergonomic backpack vacuums &amp; microfiber damp mops</td>
                <td className="p-3 text-foreground">$0.11 - $0.16</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="p-3 font-sans font-medium text-foreground">Healthcare &amp; Medical Clinic</td>
                <td className="p-3 text-emerald-500 font-bold">1,200 - 1,800</td>
                <td className="p-3 font-sans text-muted-foreground">High touch surfaces, bio-containment, terminal exam sanitization</td>
                <td className="p-3 font-sans text-muted-foreground">Hospital-grade EPA disinfectants, electrostatic sprayers</td>
                <td className="p-3 text-foreground">$0.20 - $0.32</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="p-3 font-sans font-medium text-foreground">K-12 &amp; University Campus</td>
                <td className="p-3 text-emerald-500 font-bold">2,800 - 3,600</td>
                <td className="p-3 font-sans text-muted-foreground">High-traffic classrooms, open corridors, athletic lockers</td>
                <td className="p-3 font-sans text-muted-foreground">Walk-behind auto-scrubbers, wide-area commercial vacuums</td>
                <td className="p-3 text-foreground">$0.09 - $0.14</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="p-3 font-sans font-medium text-foreground">Commercial Restroom Complexes</td>
                <td className="p-3 text-emerald-500 font-bold">800 - 1,200</td>
                <td className="p-3 font-sans text-muted-foreground">Stalls, urinals, mirrors, touch-point chemical dwell times</td>
                <td className="p-3 font-sans text-muted-foreground">Touchless restroom cleaning machines, enzyme deodorizers</td>
                <td className="p-3 text-foreground">$0.25 - $0.45</td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="p-3 font-sans font-medium text-foreground">Industrial &amp; Logistics Warehouse</td>
                <td className="p-3 text-emerald-500 font-bold">8,000 - 12,000</td>
                <td className="p-3 font-sans text-muted-foreground">Concrete staging floors, loading docks, breakroom areas</td>
                <td className="p-3 font-sans text-muted-foreground">Ride-on floor sweepers &amp; automated floor scrubber-dryers</td>
                <td className="p-3 text-foreground">$0.05 - $0.09</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Real-World Case Study */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-500" />
          <span>Case Study: Estimating a 25,000 Sq Ft Corporate Office Bid</span>
        </h2>
        <div className="p-6 rounded-xl bg-card/40 border border-border/60 space-y-4">
          <p className="text-sm text-foreground">
            A commercial janitorial firm bids on a <strong>25,000 square foot</strong> Class A financial services headquarters requiring 5 service nights per week (21.6 service events monthly).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-2 p-3 bg-muted/30 rounded-lg">
              <div className="font-semibold text-emerald-500 font-sans">1. Labor Time Calculation</div>
              <div>• Cleanable Area: 25,000 sq ft</div>
              <div>• Effective ISSA Rate: 3,500 sq ft/hour</div>
              <div>• Base Cleaning Hours: 25,000 / 3,500 = 7.14 hrs</div>
              <div>• Restroom &amp; Trash Overhead: +0.86 hrs</div>
              <div>• Total Daily Labor: <strong>8.0 Man-Hours / Night</strong></div>
            </div>
            <div className="space-y-2 p-3 bg-muted/30 rounded-lg">
              <div className="font-semibold text-emerald-500 font-sans">2. Monthly Financial Proposal</div>
              <div>• Monthly Billable Hours: 8.0 hrs × 21.6 = 172.8 hrs</div>
              <div>• Fully Loaded Janitor Wage: $20.00 / hr ($3,456)</div>
              <div>• Consumables &amp; Supplies: $280 / month</div>
              <div>• 22% Overhead &amp; 18% Net Profit Margin</div>
              <div>• Recommended Monthly Contract: <strong>$5,250 / Month</strong> ($0.21/sq ft/mo)</div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            <strong>Key Takeaway:</strong> By applying the <strong>cleaning services productivity calculator</strong>, the contractor guarantees operational staffing of two 4-hour evening cleaners, securing healthy gross margins while fully satisfying building sanitation SLA requirements.
          </p>
        </div>
      </section>

      {/* 5. 5 Proven Strategies */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <span>5 Proven Strategies to Boost Commercial Cleaning Crew Productivity</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-xs font-bold">1</span>
              <span>Backpack Vacuum Ergonomics</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              Transition from traditional upright vacuums (2,800 sq ft/hr) to high-filtration commercial backpack vacuums (up to 7,400 sq ft/hr). This single transition yields a 160% increase in carpet cleaning velocity while reducing lumbar muscle strain among custodial technicians.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-xs font-bold">2</span>
              <span>Color-Coded Microfiber Systems</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              Eliminate cross-contamination and dwell time confusion by instituting standard four-color microfiber protocols: Red for high-risk restroom toilets and urinals, Yellow for sinks and counters, Blue for general office dusting, and Green for cafeterias and food prep surfaces.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-xs font-bold">3</span>
              <span>Team Cleaning vs. Zone Cleaning</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              Implement specialist Team Cleaning workflows where custodial workers specialize in dedicated roles (Light Duty Specialist, Vacuum Specialist, Restroom Specialist, and Utility Specialist) rather than individual zone custodians. Team cleaning routinely reduces building turnover time by 25% to 35%.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-xs font-bold">4</span>
              <span>Precision Chemical Dilution Dispensers</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              Replace manual chemical pour-and-mix practices with wall-mounted closed dilution dispensers. This ensures exact PPM concentration for EPA-registered sanitizers, prevents chemical streak residue that necessitates re-cleaning, and cuts chemical supply waste by over 40%.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2 md:col-span-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-xs font-bold">5</span>
              <span>Smart IoT Dispensers &amp; Traffic-Based Cleaning</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              Install connected paper towel, soap dispensers, and PIR foot-traffic sensors. Instead of static hourly checks on empty executive restrooms, automated alerts dispatch custodial staff exclusively to restrooms exceeding traffic thresholds, reclaiming 15% to 20% of wasted supervisory labor.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Authoritative FAQ Section */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-emerald-500" />
          <span>Commercial Cleaning Time &amp; Janitorial Productivity FAQs</span>
        </h2>
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              How do you calculate commercial cleaning time?
            </h3>
            <p className="text-xs text-muted-foreground">
              To calculate commercial cleaning time, determine the cleanable square footage of each room type and divide by its standard production rate (such as ISSA 612 benchmarks). Add non-cleaning allowances for trash haulage, equipment retrieval, and chemical refills (typically 10% to 15% of gross time). Finally, divide total hours by your crew size to determine required shift duration.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              What is the ISSA 612 cleaning standard?
            </h3>
            <p className="text-xs text-muted-foreground">
              The ISSA 612 Cleaning Times is the globally recognized custodial industry compendium published by ISSA (The Worldwide Cleaning Industry Association). It compiles thousands of verified time-and-motion studies detailing exactly how many minutes and seconds it takes to perform specific cleaning tasks (e.g., damp mopping, backpack vacuuming, porcelain sanitizing) across various facility settings.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              How many square feet can one commercial cleaner clean per hour?
            </h3>
            <p className="text-xs text-muted-foreground">
              On average, a commercial cleaner can maintain between 2,500 and 4,500 square feet per hour in a standard office building using modern backpack vacuums and microfiber tools. In complex medical or cleanroom environments, this drops to 1,000 to 1,500 sq ft/hour due to sterilization protocols. In open warehouse facilities with ride-on equipment, rates can exceed 10,000 to 20,000 sq ft/hour.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              How do janitorial contractors calculate bidding prices per square foot?
            </h3>
            <p className="text-xs text-muted-foreground">
              Janitorial contractors calculate commercial bid prices by multiplying estimated monthly labor hours by fully loaded custodial wages (including payroll taxes, workers comp, and benefits). They then add 3% to 7% for cleaning chemicals and trash liners, 2% to 4% for equipment depreciation, plus general overhead (15% to 25%) and profit margin (10% to 20%). Dividing total monthly fee by square footage gives the monthly rate per square foot ($0.08 to $0.25/sq ft).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              What is the difference between team cleaning and zone cleaning?
            </h3>
            <p className="text-xs text-muted-foreground">
              In zone cleaning, an individual cleaner is responsible for all cleaning tasks (emptying trash, dusting, vacuuming, restrooms) within an assigned physical zone or floor. In team cleaning, specialists rotate through the entire facility performing dedicated functions (e.g., one vacuum specialist followed by one restroom specialist). Team cleaning typically yields 20% to 30% higher productivity and lower equipment duplication costs.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              What factors cause commercial cleaning productivity to decrease?
            </h3>
            <p className="text-xs text-muted-foreground">
              Commercial cleaning velocity drops significantly due to high furniture clutter and cable congestion, inadequate electrical outlet spacing requiring frequent cord repositioning, heavy restroom fixture densities, obsolete upright vacuum cleaners, manual mop-bucket water changes, and lack of clear standardized cleaning route mapping.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              How do ISSA 612 cleaning times convert into labor hours?
            </h3>
            <p className="text-xs text-muted-foreground">
              Divide the cleanable square footage of each area by the ISSA 612 production rate for the task to get task hours, then add the task hours together. Add 10% to 15% for non-cleaning allowances such as trash haulage, equipment setup, and chemical preparation, and divide the total by crew size to get the shift length. A 20,000 sq ft office cleaned at 3,500 sq ft per hour is about 5.7 task hours, roughly 6.5 hours after allowances.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              How long does it take to clean a restroom under ISSA 612?
            </h3>
            <p className="text-xs text-muted-foreground">
              Restroom cleaning is fixture-driven rather than square-footage-driven. Plan on roughly 1 to 2 minutes per fixture for sanitizing, plus 150 to 250 square feet per hour for floors, mirrors, and consumables. A six-fixture restroom typically takes 15 to 25 minutes per service, which is why restroom density is one of the biggest drivers of janitorial labor hours.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              How do you build a cleaning schedule from ISSA 612 task times?
            </h3>
            <p className="text-xs text-muted-foreground">
              List every task per area with its frequency — daily, weekly, or monthly — then multiply each task time by the number of occurrences in the period and total the result. Divide the period hours by the shift length to get the crew size, and keep the 10% to 15% non-cleaning allowance as a separate line so it is visible when a contract changes scope.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display">
          Productivity Formula Reference
        </h2>
        <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
          Square feet per cleaner hour is one expression of the universal output ÷ input method, and this cleaning services productivity calculator reports it alongside labor hours per 1,000 sq ft. Read{" "}
          <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            How to Calculate Productivity: Formula &amp; Examples Guide
          </Link>{" "}
          for the general equation and worked examples.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display">
          Related Cleaning Pricing Calculators
        </h2>
        <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
          Once the labor hours are known, turn them into a number the client will sign. Use the{" "}
          <Link href="/calculator/commercial-cleaning-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            commercial cleaning pricing calculator
          </Link>{" "}
          for office, clinic, and warehouse contracts, and the{" "}
          <Link href="/calculator/house-cleaning-price" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            House Cleaning Price Calculator for Move-Out &amp; Airbnb
          </Link>{" "}
          for residential jobs and short-term rental turnovers. When the scope adds concrete or siding washing, pair it with an{" "}
          <Link href="/calculator/pressure-washing-pricing" className="text-[var(--neon-cyan)] hover:underline font-semibold">
            exterior pressure washing estimate
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
