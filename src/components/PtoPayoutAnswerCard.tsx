/**
 * [INPUT]: 无外部依赖（纯静态 PTO 折现公式首屏直答文案）
 * [OUTPUT]: 导出 PtoPayoutAnswerCard —— /calculator/pto-payout 首屏直答卡（SSR 直出，零客户端 JS）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，供 SEO 与 AI 爬虫直接提取核心公式
 * [PROTOCOL]: 变更时更新此头部，并同步检查 src/app/calculator/[slug]/page.tsx 调用条件
 */

export default function PtoPayoutAnswerCard() {
    return (
        <section
            aria-label="Direct answer: how to calculate PTO payout"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Free US PTO Cash-Out Formula (No Signup)
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How do you calculate unused PTO payout?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                Multiply your <strong className="text-white">effective hourly rate</strong> by your{" "}
                <strong className="text-white">unused accrued PTO hours</strong> to get{" "}
                <strong className="text-white">Gross PTO Payout</strong> (for salaried staff, divide annual salary by{" "}
                <strong className="text-white">2,080 hours</strong> first). Subtract optional federal supplemental
                withholding (commonly 22%), state income tax, and FICA (7.65%) to estimate your{" "}
                <strong className="text-white">Net Payout</strong>.
            </p>
        </section>
    );
}
