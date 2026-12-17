/**
 * [INPUT]: Next/Link；由调用方传入 heading、intro、links 与可选样式主题 variant
 * [OUTPUT]: 导出 ProductivityClusterLinks（服务端跨页词群互链组件）与 ClusterLinkItem 类型
 * [POS]: src/components 的轻量 SSR 互链模块，消除 8~30 名曝光页词群孤岛且避免重复锚文本堆砌
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md
 */
import Link from "next/link";

export interface ClusterLinkItem {
    href: string;
    anchor: string;
    note: string;
}

interface ProductivityClusterLinksProps {
    currentSlug: string;
    heading: string;
    intro: string;
    links: ClusterLinkItem[];
    variant?: "neon" | "glass" | "slate" | "card";
}

const WRAPPER_CLASS: Record<NonNullable<ProductivityClusterLinksProps["variant"]>, string> = {
    neon: "card-neon rounded-2xl p-8 md:p-12 space-y-4",
    glass: "glass-card rounded-2xl p-6 md:p-8 space-y-4",
    slate: "bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4",
    card: "rounded-xl border border-border/60 bg-card/40 p-6 space-y-4",
};

const ITEM_CLASS: Record<NonNullable<ProductivityClusterLinksProps["variant"]>, string> = {
    neon: "block p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--neon-cyan)] transition",
    glass: "block p-4 rounded-xl bg-slate-900/70 border border-white/10 hover:border-[var(--neon-cyan)] transition",
    slate: "block p-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-[var(--neon-cyan)] transition",
    card: "block p-4 rounded-xl bg-card/60 border border-border/50 hover:border-[var(--neon-cyan)] transition",
};

export default function ProductivityClusterLinks({
    currentSlug,
    heading,
    intro,
    links,
    variant = "neon",
}: ProductivityClusterLinksProps) {
    const filtered = links.filter((item) => item.href !== `/calculator/${currentSlug}`);
    if (filtered.length === 0) return null;

    return (
        <section aria-label={heading} className={WRAPPER_CLASS[variant]}>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white">{heading}</h2>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] font-body leading-relaxed">{intro}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 not-prose">
                {filtered.map((item) => (
                    <Link key={item.href} href={item.href} className={ITEM_CLASS[variant]}>
                        <div className="text-sm font-semibold text-[var(--neon-cyan)]">{item.anchor}</div>
                        <div className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{item.note}</div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
