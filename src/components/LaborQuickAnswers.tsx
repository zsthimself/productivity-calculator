/**
 * [INPUT]: 无外部依赖（纯静态精简问答摘要）
 * [OUTPUT]: 导出 LaborQuickAnswers —— /calculator/labor 计算器结果区下方的 4 条精简问答摘要（SSR 直出）
 * [POS]: src/components 的服务端摘要组件，位于计算器之后、SEO 正文之前，承接公式、单位换算、班组对比与合理区间四类即时疑问
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

const QUICK_ANSWERS: { q: string; a: string }[] = [
  {
    q: "What is the labor productivity formula?",
    a: "Labor Productivity = Total Output ÷ Total Labor Hours. 480 units across 40 labor hours is 12 units per labor hour.",
  },
  {
    q: "How do I convert units, revenue, and hours?",
    a: "Keep the denominator in hours. Convert minutes to hours (90 min = 1.5 h), then swap output units for revenue dollars to move from units per labor hour to revenue per labor hour.",
  },
  {
    q: "How do I compare two crews fairly?",
    a: "Use the same period boundary and the same output definition. Crew A: 240 units ÷ 16 h = 15.0 units/h. Crew B: 300 units ÷ 24 h = 12.5 units/h. Crew A is 20% faster even though Crew B produced more units.",
  },
  {
    q: "What is a reasonable labor productivity range?",
    a: "Manufacturing and assembly typically run 18 to 35 units per labor hour, while service teams track a 2.5x to 4.0x revenue-to-labor ratio and 75% to 85% direct utilization.",
  },
];

export default function LaborQuickAnswers() {
  return (
    <section
      aria-label="Quick answers about labor productivity"
      className="max-w-4xl mx-auto mt-10 rounded-2xl border border-white/10 bg-[var(--bg-elevated)]/60 p-6 md:p-8 space-y-4"
    >
      <h2 className="font-display text-xl md:text-2xl font-bold text-white">
        Quick Answers: Labor Productivity
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUICK_ANSWERS.map((item) => (
          <div
            key={item.q}
            className="p-4 rounded-xl bg-black/20 border border-white/10 space-y-1.5"
          >
            <h3 className="font-display text-sm md:text-base font-bold text-[var(--neon-cyan)]">
              {item.q}
            </h3>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
