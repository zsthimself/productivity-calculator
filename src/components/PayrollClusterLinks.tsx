/**
 * [INPUT]: next/link；current（当前页面 slug）
 * @OUTPUT: PayrollClusterLinks —— Payroll & Labor Cost Cluster 干净互链矩阵：列出同簇其余 4 页 + take-home-pay / exempt-vs-non-exempt
 * @POS: src/components 的服务端内链组件，被 time-card-with-lunch / overtime-pay / pto-accrual / cost-of-an-employee / shift-differential 五页 SEO 内容复用（BL-155 挂卡前准备）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import Link from "next/link";

interface PayrollClusterLinksProps {
    /** 当前页 slug：组件会跳过自身，只输出其余簇成员与顺链页面。 */
    current: string;
}

const CLUSTER_LINKS: { slug: string; label: string }[] = [
    { slug: "time-card-with-lunch", label: "Time Card Calculator with Lunch" },
    { slug: "biweekly-time-card", label: "Biweekly Time Card Calculator" },
    { slug: "biweekly-payroll", label: "Biweekly Payroll Calculator" },
    { slug: "overtime-pay", label: "Overtime Pay Calculator" },
    { slug: "pto-accrual", label: "PTO Accrual Calculator" },
    { slug: "pto-payout", label: "PTO Payout Calculator" },
    { slug: "bonus-tax", label: "Bonus Tax Calculator" },
    { slug: "mileage-reimbursement", label: "Mileage Reimbursement Calculator" },
    { slug: "severance-pay", label: "Severance Pay Calculator" },
    { slug: "cost-of-an-employee", label: "Cost of an Employee Calculator" },
    { slug: "shift-differential", label: "Shift Differential Calculator" },
];

const ADJACENT_LINKS: { slug: string; label: string }[] = [
    { slug: "take-home-pay", label: "Take Home Pay Calculator" },
    { slug: "exempt-vs-non-exempt", label: "Exempt vs Non-Exempt Calculator" },
];

export default function PayrollClusterLinks({ current }: PayrollClusterLinksProps) {
    const peers = CLUSTER_LINKS.filter((item) => item.slug !== current);

    return (
        <div className="card-neon rounded-2xl p-6 md:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Payroll &amp; Labor Cost Cluster</h2>
            <p className="text-sm text-[var(--text-secondary)]">
                Every tool in this cluster runs on the same paycheck model — hours from the time card, premium pay from
                the overtime and shift differential rules, leave from PTO accrual, and the fully loaded employer cost on
                top.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                {peers.map((item) => (
                    <li key={item.slug}>
                        <Link
                            href={`/calculator/${item.slug}`}
                            className="text-[var(--neon-cyan)] hover:underline font-semibold"
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
                {ADJACENT_LINKS.map((item) => (
                    <li key={item.slug}>
                        <Link
                            href={`/calculator/${item.slug}`}
                            className="text-[var(--neon-cyan)] hover:underline font-semibold"
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
