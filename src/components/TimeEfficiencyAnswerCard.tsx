/**
 * [INPUT]: 无外部依赖（纯静态公式与例题配置）
 * [OUTPUT]: 导出 TimeEfficiencyAnswerCard —— /calculator/time-efficiency 首屏直答卡（SSR 直出），含 Time Efficiency Formula & Worked Examples 公式对照、>100% 解读与算例
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，零客户端 JS 体积
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md
 */

const TIME_EFFICIENCY_ROWS: { metric: string; formula: string; example: string }[] = [
    {
        metric: "Task Cycle Efficiency %",
        formula: "(Standard Time ÷ Actual Time) × 100",
        example: "60 min std ÷ 48 min actual = 125.0%",
    },
    {
        metric: "Shift Time Utilization %",
        formula: "(Productive Hours ÷ Paid Shift Hours) × 100",
        example: "6.8 hrs ÷ 8.0 hrs = 85.0%",
    },
    {
        metric: "Cycle Speedup %",
        formula: "((Old Cycle − New Cycle) ÷ Old Cycle) × 100",
        example: "(28m − 19m) ÷ 28m = 32.1% faster",
    },
];

export default function TimeEfficiencyAnswerCard() {
    return (
        <section
            aria-label="Direct answer: how to calculate time efficiency percentage"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Time Efficiency Formula
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                Time Efficiency Formula &amp; Worked Examples
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                <strong className="text-white">Time Efficiency = Standard ÷ Actual × 100%</strong> — or, in full,{" "}
                <code className="text-[var(--neon-cyan)]">(Standard Time ÷ Actual Time) × 100</code>. If a task with a
                60-minute standard finishes in 48 actual minutes, time efficiency is{" "}
                <code className="text-[var(--neon-cyan)]">60 ÷ 48 × 100 = 125.0%</code>.
            </p>
            <div className="mt-4 rounded-xl border border-[var(--neon-cyan)]/30 bg-[var(--bg-surface)]/60 p-4 space-y-1.5 text-xs md:text-sm font-body text-[var(--text-secondary)]">
                <p>
                    <strong className="text-white">How to read a score above 100%:</strong> finishing a 60-minute
                    standard task in 48 minutes is 125% time efficiency — the task beat its standard, so a score over
                    100% is a speed gain, not an error.
                </p>
                <p>
                    <strong className="text-white">How to read a score below 100%:</strong> a 45-minute standard task
                    that takes 54 minutes is <code className="text-[var(--neon-cyan)]">45 ÷ 54 × 100 = 83.3%</code>,
                    an overrun of 9 minutes per cycle.
                </p>
                <p>
                    For a full paid workday rather than a single task, divide productive hours by scheduled paid shift
                    hours; shift utilization caps at 100%.
                </p>
            </div>
            <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
                    <caption className="sr-only">Time efficiency formula and worked examples reference table</caption>
                    <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
                            <th className="py-2 px-3">Metric</th>
                            <th className="py-2 px-3">Formula</th>
                            <th className="py-2 px-3">Worked Example</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
                        {TIME_EFFICIENCY_ROWS.map((row) => (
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
