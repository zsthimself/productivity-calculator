/**
 * [INPUT]: Next/Link, 无外部数据依赖（纯静态公式与班次例题配置）
 * [OUTPUT]: 导出 ProductivityPercentageAnswerCard —— /calculator/productivity-percentage 首屏直答卡（SSR 直出），首行直给 (Actual Output ÷ Target Output) × 100 并标明与 lunch-break / employee 两页分工
 * [POS]: src/components 的服务端直答组件，紧贴 H1 下方、计算器之前渲染，零客户端 JS 体积
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md
 */
import Link from "next/link";

const PERCENTAGE_ROWS: { scenario: string; formula: string; example: string }[] = [
    {
        scenario: "Output vs. Target Quota %",
        formula: "(Actual Output ÷ Target Output) × 100",
        example: "138 ÷ 120 units = 115.0%",
    },
    {
        scenario: "Shift % (30m Unpaid Lunch)",
        formula: "Productive Mins ÷ (Gross Mins − Lunch)",
        example: "408 ÷ (510 − 30) = 85.0%",
    },
    {
        scenario: "Target Clock-Out Solver",
        formula: "Start + (Billable ÷ Target %) + Lunch",
        example: "8:00 AM + 480m + 30m = 4:30 PM",
    },
];

export default function ProductivityPercentageAnswerCard() {
    return (
        <section
            aria-label="Direct answer: how to calculate productivity percentage"
            className="max-w-3xl mx-auto mb-8 rounded-2xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-elevated)]/80 p-6 md:p-8"
        >
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] mb-2">
                Direct Answer · Productivity % Formula
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white mb-3">
                How do you calculate productivity percentage?
            </h2>
            <p className="text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed">
                <strong className="text-white">
                    Productivity % = (Actual Output ÷ Target Output) × 100.
                </strong>{" "}
                Completing 138 units against a 120-unit target gives{" "}
                <code className="text-[var(--neon-cyan)]">(138 ÷ 120) × 100 = 115.0%</code>. For time-based roles,
                swap output for minutes:{" "}
                <code className="text-[var(--neon-cyan)]">Productivity % = (Billable Minutes ÷ Net Paid Shift Minutes) × 100</code>
                , so 408 billable minutes out of 480 net paid minutes is 85.0%.
            </p>
            <p className="mt-3 text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">
                This page focuses on the <strong className="text-white">percentage score</strong> and{" "}
                <strong className="text-white">2026 industry percentile benchmarks</strong>. If you need to subtract
                an unpaid lunch break and solve the clock-out time, route to the{" "}
                <Link href="/calculator/productivity-with-lunch-break" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                    productivity calculator with lunch break
                </Link>
                ; for per-employee output and revenue per FTE, use the{" "}
                <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                    employee productivity calculator
                </Link>
                .
            </p>
            <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm font-mono border-collapse">
                    <caption className="sr-only">Productivity percentage formulas for output quota and lunch-adjusted shifts</caption>
                    <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[11px]">
                            <th className="py-2 px-3">Mode</th>
                            <th className="py-2 px-3">Formula</th>
                            <th className="py-2 px-3">Worked Example</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
                        {PERCENTAGE_ROWS.map((row) => (
                            <tr key={row.scenario}>
                                <td className="py-2 px-3 text-white font-sans font-semibold">{row.scenario}</td>
                                <td className="py-2 px-3 text-[var(--neon-cyan)]">{row.formula}</td>
                                <td className="py-2 px-3">{row.example}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
