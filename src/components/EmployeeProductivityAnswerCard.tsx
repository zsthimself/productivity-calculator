/**
 * [INPUT]: 无外部依赖（纯静态公式与示例配置）
 * [OUTPUT]: 导出 EmployeeProductivityAnswerCard —— /calculator/employee 首屏直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，零客户端 JS 体积，承接 Employee Productivity Calculator 唯一主词
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md
 */

const EMPLOYEE_FORMULA_ROWS: { metric: string; formula: string; example: string }[] = [
  {
    metric: "Revenue per Employee (FTE)",
    formula: "Total Gross Revenue ÷ Total FTE",
    example: "$6,400,000 ÷ 22 FTE = $290,909",
  },
  {
    metric: "Profit per Employee",
    formula: "Net Operating Profit ÷ Total FTE",
    example: "$960,000 ÷ 22 FTE = $43,636",
  },
  {
    metric: "Employee ROI Multiplier",
    formula: "Value Generated ÷ Loaded Compensation",
    example: "$380,000 ÷ $108,000 = 3.52x",
  },
];

export default function EmployeeProductivityAnswerCard() {
  return (
    <section
      aria-label="Direct answer: how to calculate employee productivity"
      className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
    >
      <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
        Direct Answer · Employee Productivity Formula
      </div>
      <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
        How do you calculate employee productivity?
      </h2>
      <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
        <strong className="text-white">
          Employee Productivity = Total Gross Revenue ÷ Total Full-Time Equivalent (FTE) Headcount.
        </strong>{" "}
        For example, a company generating $6,400,000 in annual revenue with 20 full-time employees and 4 half-time
        contractors (22.0 total FTE) records{" "}
        <code className="text-[var(--neon-cyan)]">$6,400,000 ÷ 22 = $290,909 per employee</code>. Pair this with
        profit per employee and loaded compensation ROI below to evaluate true workforce leverage.
      </p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
          <caption className="sr-only">Core employee productivity formulas and worked examples</caption>
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
              <th className="py-2 px-3">Metric</th>
              <th className="py-2 px-3">Formula</th>
              <th className="py-2 px-3">Worked Example</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
            {EMPLOYEE_FORMULA_ROWS.map((row) => (
              <tr key={row.metric}>
                <td className="py-2 px-3 text-white font-sans font-semibold">{row.metric}</td>
                <td className="py-2 px-3 text-[var(--neon-cyan)]">{row.formula}</td>
                <td className="py-2 px-3">{row.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
