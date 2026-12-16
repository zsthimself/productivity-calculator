/**
 * [INPUT]: 依赖 react；依赖 lucide-react 图标
 * [OUTPUT]: 导出 WeldingProductivitySeoContent 组件
 * [POS]: src/components 的工业焊接与金属构件制造深度权威 SEO 内容与基准矩阵，承接 /calculator/welding 路由
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import React from "react";
import { weldingFaqs } from "@/lib/schemas/faqs/welding";
import {
  Flame,
  Gauge,
  Sliders,
  DollarSign,
  CheckCircle2,
  HelpCircle,
  Wrench,
  Cpu,
} from "lucide-react";

export default function WeldingProductivitySeoContent() {
  return (
    <article className="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed">
      {/* 1. Visual Architecture Diagram */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Flame className="w-5 h-5 text-amber-500" />
          <span>Welding Productivity Calculator Architecture &amp; AWS Deposition Formulas</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Using this industrial <strong>welding productivity calculator</strong>, structural steel fabricators, pipe shop superintendents, manufacturing plant managers, and welding engineers can accurately quantify filler metal deposition rate, arc-on operating factor, joint volume consumption, and true fabrication cost per linear foot. In modern metal fabrication facilities governed by American Welding Society (AWS) and ASME standards, total welding productivity is dominated by labor efficiency rather than consumable wire prices—making operating factor and deposition velocity the two primary levers for production profitability.
        </p>

        <div className="rounded-xl overflow-hidden border border-border/60 bg-card/40 p-2 my-6 shadow-lg">
          <img
            src="/images/welding-productivity-formula.svg"
            alt="Welding productivity calculator formula, AWS deposition rate model, arc-on operating factor, and fabrication cost per foot diagram"
            width="800"
            height="400"
            className="w-full h-auto rounded-lg"
            loading="lazy"
          />
        </div>
      </section>

      {/* 2. Mathematical Breakdown */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Sliders className="w-5 h-5 text-amber-500" />
          <span>The Core Mathematics: 3 Critical Industrial Welding Productivity Formulas</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Welding process engineers and metal fabrication estimators rely on three foundational mathematical formulas to evaluate welder productivity per day, joint filling velocity, and unit fabrication costs:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1">
              AWS Deposition Model
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Effective Deposition Rate
            </div>
            <code className="text-xs font-mono bg-background/80 px-2 py-1 rounded block mb-2 text-foreground">
              DepRate = Gross × Eff × ArcFactor
            </code>
            <p className="text-xs text-muted-foreground">
              Calculates net deposited weld metal per scheduled shift hour, multiplying the raw arc deposition rate by process deposition efficiency (85%–93%) and the shop arc-on operating factor (20%–50%).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1">
              Joint Volume Model
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Filler Metal Weight Required
            </div>
            <code className="text-xs font-mono bg-background/80 px-2 py-1 rounded block mb-2 text-foreground">
              Weight = (Area × Length × ρ) ÷ Eff
            </code>
            <p className="text-xs text-muted-foreground">
              Computes total gross electrode or wire purchases needed to fill a specified joint profile (fillet or groove), factoring in steel density (0.2833 lbs/in³) and root reinforcement.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1">
              Shop Economic Model
            </div>
            <div className="text-sm font-semibold text-foreground mb-2">
              Welding Cost Per Linear Foot
            </div>
            <code className="text-xs font-mono bg-background/80 px-2 py-1 rounded block mb-2 text-foreground">
              Cost/Ft = (Labor + Wire + Gas) ÷ Ft
            </code>
            <p className="text-xs text-muted-foreground">
              Derives complete linear fabrication cost across direct welder labor, fully burdened overhead, consumable wire, and shielding gas expenditure per completed foot of structural weld.
            </p>
          </div>
        </div>
      </section>

      {/* 3. AWS Process Benchmark Matrix */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Gauge className="w-5 h-5 text-amber-500" />
          <span>Industrial Benchmarks: Deposition &amp; Operating Factors Across 5 Welding Processes</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          The table below illustrates standard industrial benchmarks published by the American Welding Society (AWS) and major consumable manufacturers (Lincoln Electric, ESAB, Miller Electric). Notice how semi-automatic and continuous wire processes significantly outperform manual stick welding in both deposition velocity and welder operating factor:
        </p>

        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/30">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/60 text-muted-foreground font-mono uppercase tracking-wider text-[11px] border-b border-border/50">
              <tr>
                <th className="py-3 px-4">Welding Process</th>
                <th className="py-3 px-3">Deposition Efficiency</th>
                <th className="py-3 px-3">Typical Deposition Rate</th>
                <th className="py-3 px-3">Shop Operating Factor</th>
                <th className="py-3 px-4">Primary Application &amp; Cost Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-mono">
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">
                  GMAW / MIG (Solid Wire ER70S-6)
                </td>
                <td className="py-3 px-3 text-cyan-400">92% – 95%</td>
                <td className="py-3 px-3">6.0 – 9.0 lbs/hr</td>
                <td className="py-3 px-3 text-emerald-400">35% – 45%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Sheet metal, light structural, robotic cells; minimal slag cleanup.
                </td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">
                  FCAW (Gas-Shielded Flux-Cored)
                </td>
                <td className="py-3 px-3 text-cyan-400">82% – 88%</td>
                <td className="py-3 px-3 font-bold text-amber-400">8.0 – 14.0 lbs/hr</td>
                <td className="py-3 px-3 text-emerald-400">40% – 50%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Heavy structural steel, shipbuilding, bridge fabrication; highest deposition in position.
                </td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">
                  SMAW (Stick Electrode E7018)
                </td>
                <td className="py-3 px-3 text-amber-400">60% – 68%</td>
                <td className="py-3 px-3">3.0 – 5.5 lbs/hr</td>
                <td className="py-3 px-3 text-rose-400">18% – 25%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Field erection, pipe tie-ins, maintenance; high stub and slag cleanup labor loss.
                </td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">
                  SAW (Submerged Arc Welding)
                </td>
                <td className="py-3 px-3 text-cyan-400">98% – 99%</td>
                <td className="py-3 px-3 font-bold text-emerald-400">15.0 – 35.0 lbs/hr</td>
                <td className="py-3 px-3 text-emerald-400">55% – 70%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Pressure vessels, wind towers, heavy plate girder seams; mechanized high-capacity.
                </td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">
                  GTAW / TIG (Gas Tungsten Arc)
                </td>
                <td className="py-3 px-3 text-cyan-400">95% – 98%</td>
                <td className="py-3 px-3 text-rose-400">1.5 – 3.0 lbs/hr</td>
                <td className="py-3 px-3 text-rose-400">15% – 25%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Sanitary stainless tubing, aerospace, critical root passes; precision focus.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Industrial Fabrication Case Study */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-amber-500" />
          <span>Case Study: Upgrading a Structural Steel Shop from Stick to Flux-Cored</span>
        </h2>
        <div className="p-6 rounded-2xl bg-card/60 border border-border/60 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-sm text-foreground">Shop Scenario &amp; Baseline Conditions:</h3>
              <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                <li>Project: 300 linear feet of 5/16-inch structural fillet welds on steel columns.</li>
                <li>Baseline Process: SMAW (Stick E7018, 5/32&quot; electrode).</li>
                <li>Operating Factor: 22% (frequent stub discard, electrode reloading, chip chipping).</li>
                <li>Deposition Rate: 4.5 lbs/hr (Gross arc time); Deposition Efficiency: 65%.</li>
                <li>Burdened Shop Labor Rate: $65.00/hour.</li>
                <li>Baseline Output: Total fabrication cost: $1,260 ($4.20 per linear foot); 18.2 shop labor hours.</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-sm text-foreground">Lean Process Intervention (FCAW Upgrade):</h3>
              <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                <li>Upgraded to Gas-Shielded Flux-Cored (E71T-1M, 0.045&quot; wire on 33-lb spools).</li>
                <li>Operating Factor improved from 22% to 45% (continuous wire feed, minimal stops).</li>
                <li>Deposition Rate increased to 10.5 lbs/hr; Deposition Efficiency: 85%.</li>
                <li>Total Fabrication Cost dropped to $645 ($2.15 per linear foot).</li>
                <li>Total Labor Hours required dropped from 18.2 hours to 6.2 hours.</li>
                <li><strong>Net Savings:</strong> $615 saved and 12.0 labor hours freed up in a single shift!</li>
              </ul>
            </div>
          </div>
          <p className="text-xs text-muted-foreground pt-2 border-t border-border/40">
            <strong>Key Engineering Takeaway:</strong> In manual welding operations, direct labor accounts for 80% to 85% of total weld cost. Even though flux-cored wire carries a slightly higher initial purchase price per pound than stick electrodes, the reduction in labor hours yields a 48% reduction in cost per linear foot.
          </p>
        </div>
      </section>

      {/* 5. 5 Lean Welding Operations Strategies */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Wrench className="w-5 h-5 text-amber-500" />
          <span>5 Operational Strategies to Maximize Daily Welder Productivity</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-sm text-foreground">1. Transition to Continuous Wire Processes</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Replace stick electrode welding with gas-shielded FCAW or metal-cored wire whenever work is performed under roof. Continuous feeding increases arc-on operating factor from under 25% to over 45%, doubling daily deposited metal without worker fatigue.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-sm text-foreground">2. Position Welds in Flat &amp; Horizontal Orientations</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Utilize welding positioners, turntables, and turning rolls to eliminate vertical-up and overhead welding. Welding in the 1F and 1G flat positions permits higher amperage, thicker wire diameters, and 50% to 100% higher deposition rates.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-sm text-foreground">3. Standardize on Bulk Wire Drums</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Switch high-throughput bays from 33-lb or 44-lb spools to 500-lb or 900-lb bulk payoff drums. Eliminating spool changeover downtime recovers 30 to 45 minutes of productive arc time per welder each week.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-sm text-foreground">4. Prevent Over-Welding &amp; Joint Over-Filling</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Enforce fillet gauge verification. Increasing a fillet weld leg size from 1/4&quot; to 5/16&quot; requires 56% more deposited weld metal and 56% more arc time, without providing any engineered structural benefit under AWS D1.1 specifications.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card/40 border border-border/50 space-y-2 md:col-span-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-sm text-foreground">5. Deploy Arc-On Time Monitoring Systems</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Equip modern digital power sources with cloud-connected arc-time telemetry. Real-time feedback identifies bottlenecks in material handling, fit-up delays, and grinding excess, allowing shop foremen to systematically elevate shop operating factors from 28% to 42%.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Deposition Rate & Operating Factor */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <Flame className="w-5 h-5 text-amber-500" />
          <span>Welding Deposition Rate Formula: Deposition Rate (lb/hr) × Operating Factor</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          A welding productivity calculator answers one question first: how much weld metal actually lands in the joint
          per scheduled hour? The deposition efficiency formula is{" "}
          <strong>Effective Deposition Rate (lb/hr) = Deposition Rate (lb/hr) × Operating Factor</strong>. The raw
          deposition rate measures filler metal melted during continuous arc-on time; the operating factor (arc-on
          percentage) shrinks that number to what a real shift delivers after tacking, positioning, slag chipping, nozzle
          cleaning and fit-up. Multiply the result by scheduled hours and you have the weld metal a welder can deposit in
          a day.
        </p>
        <p className="text-sm text-muted-foreground">
          Process deposition efficiency sits on top of the raw rate — roughly 60% to 68% for stick electrodes, 82% to
          88% for flux-cored wire, 92% to 95% for MIG, 95% to 98% for TIG and 98% to 99% for submerged arc. That is why
          two welders with the same raw wire feed speed can post very different daily output: the operating factor and
          deposition efficiency do most of the work.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/30">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/60 text-muted-foreground font-mono uppercase tracking-wider text-[11px] border-b border-border/50">
              <tr>
                <th className="py-3 px-4">Process</th>
                <th className="py-3 px-3">Typical Operating Factor</th>
                <th className="py-3 px-3">Deposition Efficiency</th>
                <th className="py-3 px-4">Effect on Effective Deposition Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-mono">
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">SMAW (Stick / E7018)</td>
                <td className="py-3 px-3 text-rose-400">18% – 25%</td>
                <td className="py-3 px-3">60% – 68%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Electrode changes and slag chipping cap arc-on time.
                </td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">GMAW / MIG (Solid Wire)</td>
                <td className="py-3 px-3 text-emerald-400">35% – 45%</td>
                <td className="py-3 px-3">92% – 95%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Continuous wire feed and minimal cleanup lift arc time.
                </td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">GTAW / TIG (Gas Tungsten Arc)</td>
                <td className="py-3 px-3 text-rose-400">15% – 25%</td>
                <td className="py-3 px-3">95% – 98%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Precision work with manual filler and frequent repositioning.
                </td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">FCAW (Flux-Cored)</td>
                <td className="py-3 px-3 text-emerald-400">40% – 50%</td>
                <td className="py-3 px-3">82% – 88%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Highest shop arc time for structural steel in position.
                </td>
              </tr>
              <tr className="hover:bg-muted/20">
                <td className="py-3 px-4 font-sans font-semibold text-foreground">SAW (Submerged Arc)</td>
                <td className="py-3 px-3 text-emerald-400">55% – 70%</td>
                <td className="py-3 px-3">98% – 99%</td>
                <td className="py-3 px-4 font-sans text-muted-foreground">
                  Mechanized travel with almost no spatter or cleanup.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground">
          Plug the operating factor and deposition efficiency into the <strong>welding productivity calculator</strong>{" "}
          above to see how a switch from stick (22% operating factor) to flux-cored (45%) changes daily deposited pounds,
          labor hours and cost per linear foot — the same comparison the case study walks through.
        </p>
      </section>

      {/* 7. FAQ Section */}
      <section className="space-y-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-500" />
          <span>Frequently Asked Questions About Welding Productivity</span>
        </h2>
        <div className="space-y-3">
          {weldingFaqs.map((faq) => (
            <details key={faq.question} className="rounded-xl bg-card/50 border border-border/50 p-4">
              <summary className="font-semibold text-sm text-foreground cursor-pointer list-none">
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
