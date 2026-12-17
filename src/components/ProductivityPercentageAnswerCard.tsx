/**
 * [INPUT]: 无外部依赖（纯静态公式与班次例题配置）
 * [OUTPUT]: 导出 ProductivityPercentageAnswerCard —— /calculator/productivity-percentage 首屏直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，零客户端 JS 体积
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md
 */

const PERCENTAGE_ROWS: { scenario: string; formula: string; example: string }[] = [
    {
        scenario: "Shift % (30m Unpaid Lunch)",
        formula: "Productive Mins ÷ (Gross Mins − Lunch)",
        example: "408 ÷ (510 − 30) = 85.0%",
    },
    {
        scenario: "Output vs. Target Quota %",
        formula: "(Actual Output ÷ Target Quota) × 100",
        example: "138 ÷ 120 units = 115.0%",
    },
    {
        scenario: "Target Clock-Out Solver",
        formula: "Start + (Billable ÷ Target %) + Lunch",
        example: "8:00 AM + 480m + 30m = 4:30 PM",
    },
];

export default function ProductivityPercentageAnswerCard() {
    return (
        <section
            aria-label="Direct answer: how to calculate productivity percentage"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Shift &amp; Quota Percentage
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How do you calculate productivity percentage with a lunch break?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                <strong className="text-white">
                    Productivity % = (Billable Minutes ÷ Net Paid Shift Minutes) × 100.
                </strong>{" "}
                Subtract any unpaid meal break before dividing: an 8:00 AM to 4:30 PM shift (510 minutes) minus a
                30-minute unpaid lunch equals 480 net paid minutes, so 408 billable minutes gives{" "}
                <code className="text-[var(--neon-cyan)]">408 ÷ 480 × 100 = 85.0%</code>.
            </p>
            <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
                    <caption className="sr-only">Productivity percentage formulas with lunch break and quota modes</caption>
                    <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
                            <th className="py-2 px-3">Mode</th>
                            <th className="py-2 px-3">Formula</th>
                            <th className="py-2 px-3">Worked Example</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
                        {PERCENTAGE_ROWS.map((row) => (
                            <tr key={row.scenario}>
                                <td className="py-2 px-3 text-white font-sans font-semibold">{row.scenario}</td>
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
