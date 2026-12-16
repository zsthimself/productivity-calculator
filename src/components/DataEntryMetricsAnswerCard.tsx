/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 DataEntryMetricsAnswerCard —— /calculator/data-entry 首屏直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 KPH / WPM / error rate 曝光词
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

const METRIC_ROWS = [
    { metric: "Gross KPH", formula: "Total keystrokes ÷ hours worked", example: "48,000 keystrokes in 4 h = 12,000 KPH" },
    { metric: "WPM equivalent", formula: "Gross KPH ÷ 300", example: "12,000 KPH = 40 WPM" },
    { metric: "Error rate", formula: "Errors ÷ total keystrokes", example: "120 ÷ 48,000 = 0.25%" },
];

export default function DataEntryMetricsAnswerCard() {
    return (
        <section
            aria-label="Direct answer: data entry KPH, WPM and error rate"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Data Entry Speed &amp; Accuracy
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How is data entry productivity measured?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                <strong className="text-white">Keystrokes per hour (KPH) = total keystrokes ÷ hours worked</strong>,
                and one standardized word equals five keystrokes, so KPH ÷ 300 gives words per minute. Speed alone is
                misleading, so accuracy is reported alongside it as errors ÷ total keystrokes.
            </p>
            <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
                    <caption className="sr-only">Data entry KPH, WPM and error rate formulas</caption>
                    <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
                            <th className="py-2 px-3">Metric</th>
                            <th className="py-2 px-3">Formula</th>
                            <th className="py-2 px-3">Worked example</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
                        {METRIC_ROWS.map((row) => (
                            <tr key={row.metric}>
                                <td className="py-2 px-3 text-white">{row.metric}</td>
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
