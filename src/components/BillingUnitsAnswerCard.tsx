/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 BillingUnitsAnswerCard —— /calculator/billing-units 首屏直答卡（SSR 直出：55 分钟 = 4 个计费单位 + 8 Minute Rule 取整表）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 "8 minute rule billing units" 与 "how many units is 55 minutes" 曝光词
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

const ROUNDING_ROWS: { units: number; minutes: string; rule: string }[] = [
  { units: 1, minutes: "8 – 22 min", rule: "At least 8 timed minutes are required to bill 1 unit" },
  { units: 2, minutes: "23 – 37 min", rule: "8 leftover minutes above 15 unlock a second unit" },
  { units: 3, minutes: "38 – 52 min", rule: "8 leftover minutes above 30 unlock a third unit" },
  { units: 4, minutes: "53 – 67 min", rule: "55 minutes lands here: 55 minutes = 4 billing units" },
  { units: 5, minutes: "68 – 82 min", rule: "8 leftover minutes above 60 unlock a fifth unit" },
  { units: 6, minutes: "83 – 97 min", rule: "90-minute sessions bill 6 units" },
  { units: 7, minutes: "98 – 112 min", rule: "8 leftover minutes above 90 unlock a seventh unit" },
  { units: 8, minutes: "113 – 127 min", rule: "Two-hour timed blocks bill 8 units" },
];

export default function BillingUnitsAnswerCard() {
  return (
    <section
      aria-label="Direct answer: 8 minute rule billing units — how many units is 55 minutes"
      className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
    >
      <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
        Direct Answer · 8 Minute Rule Billing Units
      </div>
      <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
        How many units is 55 minutes?
      </h2>
      <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
        <strong className="text-white">55 minutes = 4 billing units</strong> under the Medicare
        8-Minute Rule. The 4-unit bracket runs from 53 to 67 timed minutes, so 55 minutes bills 4
        units. Round any total with <code className="text-[var(--neon-cyan)]">Units = FLOOR((minutes + 7) ÷ 15)</code>{" "}
        once the visit reaches 8 timed minutes — the rounding table below shows every bracket.
      </p>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
          <caption className="pb-2 text-left text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            8 Minute Rule Billing Units rounding table
          </caption>
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
              <th className="py-2 px-3">Billing Units</th>
              <th className="py-2 px-3">Total Timed Minutes</th>
              <th className="py-2 px-3">Rounding Rule</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
            {ROUNDING_ROWS.map((row) =>
              row.units === 4 ? (
                <tr
                  key={row.units}
                  className="bg-[var(--neon-cyan)]/15 font-bold text-white"
                  data-highlight="55-minutes-4-units"
                >
                  <td className="py-2 px-3 text-[var(--neon-cyan)]">4 units</td>
                  <td className="py-2 px-3">53 – 67 min (55 minutes)</td>
                  <td className="py-2 px-3 font-body text-xs">{row.rule}</td>
                </tr>
              ) : (
                <tr key={row.units}>
                  <td className="py-2 px-3">
                    {row.units} {row.units === 1 ? "unit" : "units"}
                  </td>
                  <td className="py-2 px-3">{row.minutes}</td>
                  <td className="py-2 px-3 font-body text-xs">{row.rule}</td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
