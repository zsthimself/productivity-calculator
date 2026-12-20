/**
 * [INPUT]: 无外部依赖（纯静态直答数据）
 * [OUTPUT]: 导出 PhysicalTherapyAnswerCard —— /calculator/physical-therapy 首屏直答卡（SSR 直出，<=55 词，含 80–85% 基准与 8-Minute Rule 关系）
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，承接 physical therapy productivity 高曝光零点击查询（BL-189）
 * [PROTOCOL]: 变更时更新此头部，并确保与 src/lib/schemas/faqs/physicalTherapy.ts 保持一致
 */
import Link from "next/link";

export default function PhysicalTherapyAnswerCard() {
    return (
        <section
            aria-label="Direct answer: physical therapy productivity benchmark and 8-minute rule"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8 space-y-3"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)]">
                Direct Answer · PT Benchmark &amp; 8-Minute Rule
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white">
                What is the physical therapy productivity benchmark?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                Most outpatient and skilled nursing clinics target{" "}
                <strong className="text-white">80%–85% physical therapy productivity</strong>:{" "}
                <code className="text-[var(--neon-cyan)]">(Billable Minutes ÷ Paid Minutes) × 100</code>{" "}
                after subtracting unpaid lunch. Under the Medicare 8-Minute Rule, timed CPT codes earn 1 unit at
                8–22 minutes, 2 at 23–37, 3 at 38–52, and 4 at 53–67 minutes.
            </p>
            <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono">
                <Link href="/calculator/billing-units" className="text-[var(--neon-cyan)] hover:underline">
                    Billing Units Calculator →
                </Link>
                <Link href="/calculator/8-minute-rule" className="text-[var(--neon-cyan)] hover:underline">
                    8-Minute Rule Calculator →
                </Link>
                <Link href="/calculator/snf-productivity" className="text-[var(--neon-cyan)] hover:underline">
                    SNF Productivity Calculator →
                </Link>
            </div>
        </section>
    );
}
