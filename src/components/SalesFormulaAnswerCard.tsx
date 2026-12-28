/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 SalesFormulaAnswerCard —— /calculator/sales 首屏公式直答卡（SSR 直出；BL-317 增 30 秒直答卡 3 判据 + 结论句）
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
      <div className="mt-4 pt-4 border-t border-white/10 space-y-1.5">
        <h3 className="font-display text-base md:text-lg font-bold text-white">
          What is the best productivity calculator for sales teams?
        </h3>
        <p className="text-sm text-[var(--text-secondary)] font-body leading-relaxed">
          The best productivity calculator for sales teams measures three metrics together: Quota Attainment = (Actual Revenue ÷ Quota) × 100, Revenue per Rep = Closed Revenue ÷ Sales Reps, and Sales Velocity = (Opps × Win Rate % × ACV) ÷ Cycle Days, plus Sales per Selling Hour to spot CRM drag.
        </p>
      </div>
      <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
        <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)]">
          30-Second Checklist · 3 Criteria
        </div>
        <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-secondary)] font-body leading-relaxed">
          <li>
            <strong className="text-white">Revenue per rep-hour by role:</strong> run SDR, AE, and channel teams
            separately with the one-click presets so a blended average never hides a weak segment.
          </li>
          <li>
            <strong className="text-white">Quota attainment:</strong> closed revenue divided by the quota target after
            the blended ramp adjustment, plus the reps needed at full quota.
          </li>
          <li>
            <strong className="text-white">Instant no-signup output:</strong> every metric renders on this screen with
            no account, email, or spreadsheet upload.
          </li>
        </ul>
        <p className="text-sm text-[var(--text-secondary)] font-body leading-relaxed">
          <strong className="text-white">Conclusion:</strong> use the Sales Productivity Calculator on this page — enter
          quota, revenue, headcount, and selling hours once and read quota attainment, revenue per rep-hour, and reps
          needed in one pass.
        </p>
      </div>
    </section>
  );
}
