/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 GraphicDesignRateAnswerCard —— /calculator/graphic-design 首屏直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 real hourly rate 曝光词
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

const RATE_ROWS = [
    { metric: "Effective hourly rate", formula: "Project fee ÷ total hours (billable + revision)" },
    { metric: "Revision drag", formula: "Revision hours ÷ total project hours" },
    { metric: "Billable utilization", formula: "Billable hours ÷ total hours worked" },
];

export default function GraphicDesignRateAnswerCard() {
    return (
        <section
            aria-label="Direct answer: graphic design effective hourly rate"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Real Designer Hourly Rate
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                What is a designer&apos;s real hourly rate?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                <strong className="text-white">
                    Effective hourly rate = project fee ÷ total hours, including revision time.
                </strong>{" "}
                A $3,000 project that takes 30 billable hours plus 10 revision hours is 40 hours, so the real rate is
                $75/hour — not the $100/hour the quote implied.
            </p>
            <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
                    <caption className="sr-only">Graphic design rate and utilization formulas</caption>
                    <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
                            <th className="py-2 px-3">Metric</th>
                            <th className="py-2 px-3">Formula</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
                        {RATE_ROWS.map((row) => (
                            <tr key={row.metric}>
                                <td className="py-2 px-3 text-white">{row.metric}</td>
                                <td className="py-2 px-3 text-[var(--neon-cyan)]">{row.formula}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
