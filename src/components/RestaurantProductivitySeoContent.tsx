/**
 * [INPUT]: react；lucide-react 图标；restaurantFaqs from @/lib/schemas/faqs/restaurant
 * [OUTPUT]: 导出 RestaurantProductivitySeoContent 组件（默认导出）—— /calculator/restaurant 精简版 RevPASH、RevPAR 对照与 10 条可见 FAQ（直接 map restaurantFaqs，与 FAQPage JSON-LD 1:1）
 * [POS]: src/components 的餐饮门店 RevPASH / 人工成本 SEO 内容（BL-155 压词数至 <=1,800 词）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import React from "react";
import Link from "next/link";
import { UtensilsCrossed, TrendingUp, BarChart3, DollarSign, HelpCircle } from "lucide-react";
import { restaurantFaqs } from "@/lib/schemas/faqs/restaurant";

const BENCHMARKS = [
  { tier: "Fast-Casual QSR", revpash: "$24 – $45 / seat-hr", turns: "4.5 – 7.5 / day", labor: "25% – 29%", prime: "< 54%" },
  { tier: "Casual Full Service", revpash: "$16 – $28 / seat-hr", turns: "2.2 – 3.8 / day", labor: "30% – 34%", prime: "< 58.5%" },
  { tier: "Fine Dining", revpash: "$12 – $22 / seat-hr", turns: "1.2 – 1.8 / day", labor: "33% – 38%", prime: "< 62%" },
];

const REVPAR_ROWS = [
  { dimension: "Definition", revpash: "Revenue per available seat hour", revpar: "Revenue per available room night" },
  { dimension: "Core formula", revpash: "Total Revenue ÷ (Seats × Hours)", revpar: "Room Revenue ÷ Available Rooms" },
  { dimension: "Best fit", revpash: "Restaurants, bars, cafés, venues", revpar: "Hotels, resorts, extended-stay" },
  { dimension: "Decision use", revpash: "Menu pricing, turn times, staffing by service window", revpar: "Room pricing, length of stay, channel mix" },
];

export default function RestaurantProductivitySeoContent() {
  return (
    <article className="w-full max-w-4xl mx-auto my-12 space-y-12 text-foreground/90 leading-relaxed font-body">
      {/* 1. Intro + formula diagram */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <UtensilsCrossed className="w-5 h-5 text-orange-400" />
          <span>Restaurant Productivity Calculator: RevPASH, Turns and Prime Cost</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          This <strong>restaurant productivity calculator</strong> turns dining seats, service hours, labor hours and
          food costs into Revenue Per Available Seat Hour (RevPASH), table turnover velocity, prime cost ratio and
          kitchen ticket throughput, using Cornell hospitality and National Restaurant Association (NRA) benchmarks.
        </p>
        <div className="rounded-xl overflow-hidden border border-border/60 bg-card/40 p-2 my-6 shadow-lg">
          <img
            src="/images/restaurant-productivity-formula.svg"
            alt="Restaurant productivity calculator formula diagram illustrating RevPASH, dining room seating turnover, labor prime cost, and kitchen ticket velocity"
            width="800"
            height="400"
            className="w-full h-auto rounded-lg"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      {/* 2. Three core formulas */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-orange-400" />
          <span>Restaurant Productivity Formula: RevPASH, Prime Cost and Ticket Speed</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-sm font-bold text-foreground mb-2">Dining Room: RevPASH &amp; Turns</div>
            <div className="p-2 rounded bg-muted/60 font-mono text-[11px] text-foreground">
              RevPASH = Total Revenue ÷ Available Seat-Hours<br />
              Seat Turns = Total Covers ÷ Dining Seats
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Available Seat-Hours = seats × service hours; measures space yield per minute.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-sm font-bold text-foreground mb-2">Labor &amp; Prime Cost</div>
            <div className="p-2 rounded bg-muted/60 font-mono text-[11px] text-foreground">
              Labor Cost % = Payroll &amp; Taxes ÷ Sales × 100<br />
              Prime Cost % = (Labor + Food COGS) ÷ Sales
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Profitable restaurants hold prime cost under 55% to 60% of sales.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-card/50 border border-border/50">
            <div className="text-sm font-bold text-foreground mb-2">Kitchen Velocity</div>
            <div className="p-2 rounded bg-muted/60 font-mono text-[11px] text-foreground">
              Ticket Speed = Entrees Plated ÷ Cook Hours<br />
              Plate Waste % = Spoilage $ ÷ Food Buy $
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Tracks line-cook output per hour and catches prep loss before it hits margin.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Benchmark matrix */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-orange-400" />
          <span>Cornell &amp; NRA Restaurant Benchmark Matrix</span>
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/30">
          <table className="w-full text-left text-xs text-foreground/80">
            <thead className="bg-muted/50 text-foreground font-semibold border-b border-border/60">
              <tr>
                <th className="p-3">Concept Tier</th>
                <th className="p-3">RevPASH Target</th>
                <th className="p-3">Daily Turns</th>
                <th className="p-3">Labor Cost %</th>
                <th className="p-3">Prime Cost Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-mono">
              {BENCHMARKS.map((row) => (
                <tr key={row.tier} className="hover:bg-muted/20">
                  <td className="p-3 font-medium text-foreground font-body">{row.tier}</td>
                  <td className="p-3 text-orange-400 font-bold">{row.revpash}</td>
                  <td className="p-3">{row.turns}</td>
                  <td className="p-3">{row.labor}</td>
                  <td className="p-3 text-emerald-400">{row.prime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. How to calculate RevPASH */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-orange-400" />
          <span>How to Calculate RevPASH</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">
            RevPASH = Total Revenue ÷ (Available Seats × Operating Hours)
          </strong>
          . A 60-seat bistro open 5 hours has 300 seat hours; $6,300 of Friday revenue gives $21.00 per seat hour.
          Close two hours earlier on a slow Tuesday with $2,700 and RevPASH drops to $15.00. To estimate federal tip
          deductions for front-of-house staff, open our{" "}
          <Link href="/calculator/no-tax-on-tips" className="text-orange-400 hover:underline font-semibold">
            server &amp; bartender tip tax calculator
          </Link>
          .
        </p>
      </section>

      {/* 5. RevPASH vs RevPAR */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-orange-400" />
          <span>RevPASH vs. RevPAR</span>
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card/30">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-muted/50 text-foreground font-semibold border-b border-border/60">
              <tr>
                <th className="p-3">Dimension</th>
                <th className="p-3">RevPASH</th>
                <th className="p-3">RevPAR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {REVPAR_ROWS.map((row) => (
                <tr key={row.dimension} className="hover:bg-muted/20">
                  <td className="p-3 font-medium text-foreground">{row.dimension}</td>
                  <td className="p-3">{row.revpash}</td>
                  <td className="p-3">{row.revpar}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Visible FAQ — rendered straight from restaurantFaqs so it matches FAQPage JSON-LD 1:1 */}
      <section className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-orange-400" />
          <span>Frequently Asked Questions: Restaurant Productivity, RevPASH &amp; Labor Costs</span>
        </h2>
        <div className="space-y-3">
          {restaurantFaqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-border/60 bg-card/30 p-4 transition-all [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer items-center justify-between font-medium text-foreground text-sm">
                <span>{faq.question}</span>
                <span className="transition group-open:rotate-180">▾</span>
              </summary>
              <p className="mt-3 text-xs text-muted-foreground leading-normal">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 7. Authoritative outbound references */}
      <section className="p-5 rounded-xl border border-border/50 bg-muted/20 space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Authoritative Restaurant &amp; Hospitality References
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
          <li>
            <a href="https://restaurant.org/research-and-data" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline">
              National Restaurant Association ›
            </a>
          </li>
          <li>
            <a href="https://sha.cornell.edu/faculty-research/centers-institutes/chr/" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline">
              Cornell Center for Hospitality Research ›
            </a>
          </li>
          <li>
            <a href="https://www.bls.gov/oes/current/naics4_722500.htm" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline">
              BLS Food Services &amp; Drinking Places ›
            </a>
          </li>
        </ul>
      </section>
    </article>
  );
}
