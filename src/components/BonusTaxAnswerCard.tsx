/**
 * [INPUT]: 无外部依赖（纯静态 IRS Pub. 15 奖金税直答文案）
 * [OUTPUT]: 导出 BonusTaxAnswerCard —— /calculator/bonus-tax 首屏直答卡（SSR 直出，零客户端 JS）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，供 SEO 与 AI 爬虫直接提取 IRS 22%/37% 补充税口径
 * [PROTOCOL]: 变更时更新此头部，并同步检查 src/app/calculator/[slug]/page.tsx 调用条件
 */

export default function BonusTaxAnswerCard() {
    return (
        <section
            aria-label="Direct answer: how bonuses are taxed under IRS rules"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · 2026 IRS Pub. 15 Supplemental Wage Formula (Free, No Signup)
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How much tax is withheld from a bonus in 2026?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                Under <strong className="text-white">IRS Publication 15 (Percentage Method)</strong>, employers withhold
                a flat <strong className="text-white">22% federal tax</strong> on bonuses up to{" "}
                <strong className="text-white">$1 million</strong> YTD (and a mandatory{" "}
                <strong className="text-white">37%</strong> on amounts over $1 million), plus{" "}
                <strong className="text-white">FICA</strong> (6.2% Social Security up to the 2026 cap of $184,500, 1.45%
                Medicare, and 0.9% Additional Medicare over $200,000) and state income tax. Alternatively, the{" "}
                <strong className="text-white">Aggregate Method</strong> combines the bonus with your regular paycheck
                and withholds using regular W-4 tax brackets.
            </p>
        </section>
    );
}
