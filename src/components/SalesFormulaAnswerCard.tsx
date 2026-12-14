/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 SalesFormulaAnswerCard —— /calculator/sales 首屏公式直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 sales productivity formula 高意图查询
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export default function SalesFormulaAnswerCard() {
  return (
    <section
      aria-label="Direct answer: sales productivity formula"
      className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
    >
      <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
        Direct Answer · Sales Productivity Formula
      </div>
      <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
        Sales Productivity Formula
      </h2>
      <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
        <strong className="text-white">
          Sales Productivity = Closed Revenue ÷ Sales Reps
        </strong>{" "}
        (revenue per rep), or{" "}
        <strong className="text-white">Closed Revenue ÷ Selling Hours</strong>{" "}
        for revenue per selling hour. Enter quota, headcount, and selling hours
        below to see attainment, revenue per rep, and pipeline velocity in one
        pass. Use revenue per rep for capacity planning and sales per hour to
        expose CRM drag.
      </p>
    </section>
  );
}
