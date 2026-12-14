/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 LaborFormulaAnswerCard —— /calculator/labor 首屏公式直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 how to calculate labor productivity / team productivity
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export default function LaborFormulaAnswerCard() {
  return (
    <section
      aria-label="Direct answer: how to calculate labor productivity"
      className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
    >
      <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
        Direct Answer · Labor Productivity Formula
      </div>
      <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
        Labor Productivity Formula
      </h2>
      <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
        <strong className="text-white">
          Labor Productivity = Total Output ÷ Total Labor Hours
        </strong>
        . A crew of 6 working an 8-hour shift logs 48 labor hours; producing
        1,440 units that shift yields 30 units per labor hour. Swap units for
        revenue to get the revenue-to-labor ratio, or divide payroll by output
        for labor cost per unit. Enter your output, hours, and payroll above to
        benchmark one shift, one week, or one month against the same period
        boundary.
      </p>
    </section>
  );
}
