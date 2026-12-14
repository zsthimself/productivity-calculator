/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 BillingUnitsAnswerCard —— /calculator/billing-units 首屏直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 "how many units is 55 minutes" 曝光词
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

const MINUTES_TO_UNITS: { minutes: number; units: number }[] = [
  { minutes: 8, units: 1 },
  { minutes: 15, units: 1 },
  { minutes: 22, units: 1 },
  { minutes: 23, units: 2 },
  { minutes: 30, units: 2 },
  { minutes: 37, units: 2 },
  { minutes: 38, units: 3 },
  { minutes: 45, units: 3 },
  { minutes: 52, units: 3 },
  { minutes: 53, units: 4 },
  { minutes: 55, units: 4 },
  { minutes: 60, units: 4 },
  { minutes: 67, units: 4 },
];

export default function BillingUnitsAnswerCard() {
  return (
    <section
      aria-label="Direct answer: how many units is 55 minutes"
      className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
    >
      <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
        Direct Answer · Medicare 8-Minute Rule
      </div>
      <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
        How many units is 55 minutes?
      </h2>
      <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
        <strong className="text-white">55 minutes = 4 billing units</strong> under the Medicare
        8-Minute Rule. Timed therapy minutes convert in 15-minute brackets: 8–22 min = 1 unit,
        23–37 min = 2 units, 38–52 min = 3 units, and 53–67 min = 4 units. Use the chart below to
        convert any total.
      </p>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
          <caption className="sr-only">Minutes to billing units conversion chart</caption>
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
              <th className="py-2 px-3">Minutes</th>
              <th className="py-2 px-3">Billing Units</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
            {MINUTES_TO_UNITS.map((row) =>
              row.minutes === 55 ? (
                <tr
                  key={row.minutes}
                  className="bg-[var(--neon-cyan)]/15 font-bold text-white"
                  data-highlight="55-minutes-4-units"
                >
                  <td className="py-2 px-3 text-[var(--neon-cyan)]">55 minutes</td>
                  <td className="py-2 px-3">4 units</td>
                </tr>
              ) : (
                <tr key={row.minutes}>
                  <td className="py-2 px-3">{row.minutes} minutes</td>
                  <td className="py-2 px-3">
                    {row.units} {row.units === 1 ? "unit" : "units"}
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
