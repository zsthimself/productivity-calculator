/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 WritingFormulaAnswerCard —— /calculator/writing 首屏直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 writing productivity 曝光词
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

const FORMULA_ROWS = [
    { label: "Words per hour (WPH)", formula: "Total words ÷ Hours worked" },
    { label: "Effective hourly rate", formula: "Total pay ÷ Hours worked" },
    { label: "Per-word rate to hourly", formula: "Words per hour × Rate per word" },
    { label: "Editing overhead", formula: "Editing hours ÷ Drafting hours" },
];

export default function WritingFormulaAnswerCard() {
    return (
        <section
            aria-label="Direct answer: writing productivity formula"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Writing Productivity Formulas
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How do you calculate writing productivity?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                <strong className="text-white">Words per hour = total words written ÷ hours worked.</strong> A writer
                who drafts 1,200 words in a 4-hour session produces 300 words per hour. To turn that into money,
                multiply words per hour by your per-word rate, or divide total pay by hours worked for the effective
                hourly rate.
            </p>
            <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
                    <caption className="sr-only">Writing productivity formulas</caption>
                    <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
                            <th className="py-2 px-3">Metric</th>
                            <th className="py-2 px-3">Formula</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
                        {FORMULA_ROWS.map((row) => (
                            <tr key={row.label}>
                                <td className="py-2 px-3 text-white">{row.label}</td>
                                <td className="py-2 px-3 text-[var(--neon-cyan)]">{row.formula}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
