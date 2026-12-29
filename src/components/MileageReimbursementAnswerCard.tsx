/**
 * [INPUT]: 无外部依赖（纯静态 IRS 2025/2026/2027 标准里程费率首屏直答文案）
 * [OUTPUT]: 导出 MileageReimbursementAnswerCard —— /calculator/mileage-reimbursement 首屏直答卡（SSR 直出，零客户端 JS）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，直出官方 IRS 标准里程费率与计算公式
 * [PROTOCOL]: 变更时更新此头部，并同步检查 src/app/calculator/[slug]/page.tsx 调用条件
 */

export default function MileageReimbursementAnswerCard() {
    return (
        <section
            aria-label="Direct answer: IRS standard mileage reimbursement rates"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Official IRS Standard Mileage Rates (Free, No Signup)
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How do you calculate mileage reimbursement using IRS rates?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                Multiply <strong className="text-white">total business miles</strong> by the active{" "}
                <strong className="text-white">IRS standard mileage rate</strong> and add reimbursable tolls and
                parking. Official business rates are <strong className="text-white">70¢/mi</strong> for 2025 (Notice
                2025-5), <strong className="text-white">72.5¢/mi</strong> for Jan–Jun 2026 (Notice 2026-10),{" "}
                <strong className="text-white">76¢/mi</strong> for Jul–Dec 2026 (Announcement 2026-11), and{" "}
                <strong className="text-white">76.5¢/mi</strong> effective Jan 1, 2027 (Notice 2027-2). Under an
                Accountable Plan, reimbursements up to the IRS business rate are{" "}
                <strong className="text-white">tax-free</strong>.
            </p>
        </section>
    );
}
