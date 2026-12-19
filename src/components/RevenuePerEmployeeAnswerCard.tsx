/**
 * [INPUT]: 无外部依赖（纯静态公式与示例配置）
 * [OUTPUT]: 导出 RevenuePerEmployeeAnswerCard —— /calculator/revenue-per-employee 首屏公式直答卡（SSR 直出）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，零客户端 JS 体积
 * [PROTOCOL]: 变更时更新此头部，并同步检查 page.tsx 调用条件
 */

export default function RevenuePerEmployeeAnswerCard() {
    return (
        <section
            aria-label="Direct answer: revenue per employee formula"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Revenue &amp; Profit per FTE
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How do you calculate revenue per employee?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                <strong className="text-white">
                    Revenue per Employee = Total Annual Revenue ÷ Total Full-Time Equivalent (FTE) Headcount.
                </strong>{" "}
                For example, a company generating $6,000,000 in annual revenue with 20 full-time staff and 4
                half-time staff (2.0 FTE, or 22.0 total FTE) delivers{" "}
                <code className="text-[var(--neon-cyan)]">$6,000,000 ÷ 22 = $272,727 per employee</code>.
            </p>
        </section>
    );
}
