/**
 * [INPUT]: 无外部依赖（纯静态 FLSA 双周工时直答文案）
 * [OUTPUT]: 导出 BiweeklyTimeCardAnswerCard —— /calculator/biweekly-time-card 首屏直答卡（SSR 直出，<=60 词）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，零客户端 JS 体积
 * [PROTOCOL]: 变更时更新此头部，并同步检查 page.tsx 调用条件
 */

export default function BiweeklyTimeCardAnswerCard() {
    return (
        <section
            aria-label="Direct answer: biweekly time card overtime rule"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · FLSA Biweekly Overtime Rule
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How does a biweekly time card calculate overtime?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                Under the federal FLSA, each 7-day workweek is calculated separately at{" "}
                <strong className="text-white">40 hours</strong> — you cannot average 80 hours across two weeks.
                If you work 45 hours in Week 1 and 35 hours in Week 2 (80 total), pay equals{" "}
                <code className="text-[var(--neon-cyan)]">75 regular hrs + 5 overtime hrs</code>.
            </p>
        </section>
    );
}
