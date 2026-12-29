/**
 * [INPUT]: 依赖 @/lib/brand 的 SITE_BRAND_NAME（纯静态 SSR 直答定义、标准公式与行业基准示例表）
 * [OUTPUT]: 导出 LogisticsUphAnswerCard —— /calculator/logistics 首屏 GEO 易摘录直答卡（SSR 直出，0 客户端 JS）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，强化一句话定义 + 标准公式 + 语义 HTML 行业基准示例表（BL-319 + GEO Wave 1A）
 * [PROTOCOL]: 变更时更新此头部，并确保基准区间与 LogisticsProductivitySeoContent.tsx 及 src/lib/schemas/faqs/logistics.ts 保持一致
 */

import { SITE_BRAND_NAME } from "@/lib/brand";

const BENCHMARK_TIERS = [
  {
    tier: "E-commerce fulfillment",
    range: "120 – 160 UPH",
    shiftExample: "960 – 1,280 units",
    note: "Small-parcel piece picking & cart batching",
  },
  {
    tier: "Wholesale pallet",
    range: "70 – 95 UPH",
    shiftExample: "560 – 760 units",
    note: "3PL bulk case picks & forklift transit",
  },
  {
    tier: "Cold-chain",
    range: "60 – 85 UPH",
    shiftExample: "480 – 680 units",
    note: "Temperature-monitored & serialized packout",
  },
  {
    tier: "Retail cross-docking",
    range: "180 – 250 UPH",
    shiftExample: "1,440 – 2,000 units",
    note: "High-speed sortation & direct outbound transfer",
  },
];

export default function LogisticsUphAnswerCard() {
  return (
    <section
      aria-label="Direct answer: UPH formula and warehouse benchmark tiers"
      className="max-w-4xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8 space-y-5"
    >
      <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)]">
        Direct Answer · Warehouse UPH Formula · {SITE_BRAND_NAME}
      </div>

      {/* One-sentence direct definition for AI & search snippet extraction */}
      <p className="text-sm md:text-base text-white font-body leading-relaxed">
        <strong>Warehouse Units Per Hour (UPH)</strong> measures how many items a picker or fulfillment team picks,
        packs, or moves per direct labor hour—enter total units and direct shift hours in this free, no-signup{" "}
        {SITE_BRAND_NAME} tool to get your UPH, pick rate, and labor cost per order instantly.
      </p>

      {/* Standard calculation formulas + worked example */}
      <div className="rounded-xl border border-amber-500/30 bg-slate-950/75 p-4 space-y-2">
        <h2 className="font-display text-lg md:text-2xl font-bold text-white">
          UPH = Total Units ÷ Total Labor Hours
        </h2>
        <p className="font-mono text-xs md:text-sm text-amber-400">
          Worked Example: 960 units picked ÷ 8 direct labor hours = 120 UPH
        </p>
        <p className="text-xs text-[var(--text-secondary)] font-body">
          To convert UPH into unit economics, use{" "}
          <code className="font-mono text-emerald-400">
            Labor Cost per Order = (Loaded Hourly Wage × Units per Order) ÷ UPH
          </code>
          . Exclude unpaid breaks and non-picking meetings from direct labor hours.
        </p>
      </div>

      {/* Semantic HTML industry benchmark example table */}
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-950/70">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-white font-semibold">
              <th className="p-3">Warehouse Operation Tier</th>
              <th className="p-3">Standard UPH Benchmark</th>
              <th className="p-3">8-Hour Shift Example</th>
              <th className="p-3">Typical Workflow</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {BENCHMARK_TIERS.map((item) => (
              <tr key={item.tier}>
                <td className="p-3 font-semibold text-white">{item.tier}</td>
                <td className="p-3 font-mono font-bold text-amber-400 whitespace-nowrap">{item.range}</td>
                <td className="p-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">{item.shiftExample}</td>
                <td className="p-3 text-[var(--text-muted)]">{item.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
