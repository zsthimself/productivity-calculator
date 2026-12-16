/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 CleaningIssaAnswerCard —— /calculator/cleaning-services 首屏 ISSA 612 直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 ISSA 612 保洁人效曝光词
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

const TASK_ROWS = [
    { task: "Empty trash receptacles", rate: "30–40 sec per receptacle" },
    { task: "Damp mop hard floor", rate: "2,500–3,500 sq ft per hour" },
    { task: "Backpack vacuum carpet", rate: "3,500–4,500 sq ft per hour" },
    { task: "Dust horizontal surfaces", rate: "1,500–2,500 sq ft per hour" },
    { task: "Clean and sanitize restroom fixtures", rate: "1–2 min per fixture" },
    { task: "Restroom floor and consumables", rate: "150–250 sq ft per hour" },
];

export default function CleaningIssaAnswerCard() {
    return (
        <section
            aria-label="Direct answer: ISSA 612 cleaning production rates"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · ISSA 612 Production Rates
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How many square feet can one cleaner cover per hour?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                <strong className="text-white">
                    A commercial cleaner covers roughly 2,500–4,500 sq ft per hour in a standard office
                </strong>{" "}
                under ISSA 612 cleaning times. Medical and cleanroom work drops to 1,000–1,500 sq ft per hour, while
                open warehouse floors with ride-on equipment can exceed 10,000 sq ft per hour. Convert any task rate
                into labor hours with the calculator below.
            </p>
            <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
                    <caption className="sr-only">ISSA 612 reference time per cleaning task</caption>
                    <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
                            <th className="py-2 px-3">Task</th>
                            <th className="py-2 px-3">Reference time</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
                        {TASK_ROWS.map((row) => (
                            <tr key={row.task}>
                                <td className="py-2 px-3 text-white">{row.task}</td>
                                <td className="py-2 px-3 text-[var(--neon-cyan)]">{row.rate}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
