/**
 * [INPUT]: 无外部依赖（纯静态双周发薪公式直答文案）
 * [OUTPUT]: 导出 BiweeklyPayrollAnswerCard —— /calculator/biweekly-payroll 首屏直答卡（SSR 直出，<=60 词）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，零客户端 JS 体积
 * [PROTOCOL]: 变更时更新此头部，并同步检查 page.tsx 调用条件
 */

export default function BiweeklyPayrollAnswerCard() {
    return (
        <section
            aria-label="Direct answer: how biweekly payroll is calculated"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · 2026 Biweekly Paycheck Formula
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How is biweekly payroll calculated?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                For salaried employees, divide annual pay by <strong className="text-white">26 biweekly periods</strong>{" "}
                (or 27 in a leap-alignment year). For hourly staff, compute each week&apos;s regular and FLSA overtime
                pay separately, then subtract pre-tax deductions, 2026 federal tax, FICA (7.65%), and state tax.
            </p>
        </section>
    );
}
