/**
 * [INPUT]: 无外部依赖（纯静态遣散费公式首屏直答文案）
 * [OUTPUT]: 导出 SeverancePayAnswerCard —— /calculator/severance-pay 首屏直答卡（SSR 直出，零客户端 JS）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，供 SEO 与 AI 爬虫直接提取遣散费核心公式
 * [PROTOCOL]: 变更时更新此头部，并同步检查 src/app/calculator/[slug]/page.tsx 调用条件
 */

export default function SeverancePayAnswerCard() {
    return (
        <section
            aria-label="Direct answer: how to calculate severance pay"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · US Severance Package Formula (Free, No Signup)
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How do you calculate severance pay and net take-home?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                Multiply your <strong className="text-white">weekly pay</strong> (annual salary ÷ 52, or hourly wage ×
                weekly hours) by <strong className="text-white">years of service × weeks per year</strong> (typically 1
                to 2 weeks per year worked), then add any eligible{" "}
                <strong className="text-white">unused PTO payout</strong>. Lump-sum severance is generally withheld as
                supplemental wages at <strong className="text-white">22% federal</strong> (37% above $1M), plus FICA
                (7.65%) and state tax.
            </p>
        </section>
    );
}
