/**
 * [INPUT]: 无外部依赖（纯静态直答公式与三档基准区间）
 * [OUTPUT]: 导出 LogisticsUphAnswerCard —— /calculator/logistics 首屏直答公式卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 uph calculator / warehouse productivity calculator / pick rate calculator（BL-319）
 * [PROTOCOL]: 变更时更新此头部，并确保基准区间与 LogisticsProductivitySeoContent.tsx 保持一致
 */

const BENCHMARK_TIERS = [
  {
    tier: "E-commerce fulfillment",
    range: "120 – 160 UPH",
    note: "Small-parcel piece picking & cart batching",
  },
  {
    tier: "Wholesale pallet",
    range: "70 – 95 UPH",
    note: "3PL bulk case picks & forklift transit",
  },
  {
    tier: "Cold-chain",
    range: "60 – 85 UPH",
    note: "Temperature-monitored & serialized packout",
  },
];

export default function LogisticsUphAnswerCard() {
  return (
    <section
      aria-label="Direct answer: UPH formula and warehouse benchmark tiers"
      className="max-w-4xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8 space-y-4"
    >
      <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)]">
        Direct Answer · Warehouse UPH Formula
      </div>
      <h2 className="font-display text-xl md:text-2xl font-bold text-white">
        UPH = Total Units ÷ Total Labor Hours
      </h2>
      <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
        Units per hour (UPH) divides total units picked, packed, or moved by total direct labor hours worked during the shift. Compare your result below against standard warehouse benchmark tiers:
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        {BENCHMARK_TIERS.map((item) => (
          <div
            key={item.tier}
            className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5 space-y-1"
          >
            <div className="font-semibold text-white">{item.tier}</div>
            <div className="font-mono text-sm font-bold text-amber-400">{item.range}</div>
            <div className="text-[var(--text-muted)]">{item.note}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
