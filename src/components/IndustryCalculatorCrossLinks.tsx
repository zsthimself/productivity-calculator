/**
 * [INPUT]: Next/Link 与静态行业计算器清单（锚文本均为完整词组）
 * [OUTPUT]: 导出 IndustryCalculatorCrossLinks —— 页面底部的「按行业选计算器」统一互链模块（SSR 直出）
 * [POS]: src/components 的服务端互链组件，供 writing / data-entry / graphic-design 三页页底复用，零改各页 Title/H1
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";

const INDUSTRY_LINKS: { href: string; anchor: string; note: string }[] = [
    {
        href: "/calculator/writing",
        anchor: "Writing Productivity Calculator",
        note: "Words per hour, editing overhead, and effective per-word pay.",
    },
    {
        href: "/calculator/data-entry",
        anchor: "Data Entry Productivity Calculator",
        note: "Gross and net KPH, WPM conversion, and error-adjusted throughput.",
    },
    {
        href: "/calculator/graphic-design",
        anchor: "Graphic Design Productivity Calculator",
        note: "Real hourly rate after revision drag and studio utilization.",
    },
    {
        href: "/calculator/customer-support",
        anchor: "Customer Support Productivity Calculator",
        note: "Tickets per hour, first-contact resolution, and cost per case.",
    },
    {
        href: "/calculator/sales",
        anchor: "Sales Productivity Calculator",
        note: "Revenue per rep, pipeline velocity, and quota attainment.",
    },
    {
        href: "/calculator/labor",
        anchor: "Labor Productivity Calculator",
        note: "Output per labor hour and unit labor cost across teams.",
    },
];

export default function IndustryCalculatorCrossLinks({ currentSlug }: { currentSlug: string }) {
    const links = INDUSTRY_LINKS.filter((item) => item.href !== `/calculator/${currentSlug}`);
    return (
        <section className="space-y-3" aria-label="Choose a calculator by industry">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground font-display">
                Choose a Calculator by Industry
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                Every calculator on this site uses the same output ÷ input logic with industry-specific benchmarks.
                Pick the one that matches the work you are measuring.
            </p>
            <ul className="space-y-2 text-xs md:text-sm text-muted-foreground">
                {links.map((item) => (
                    <li key={item.href}>
                        <Link href={item.href} className="text-[var(--neon-cyan)] hover:underline font-semibold">
                            {item.anchor}
                        </Link>{" "}
                        — {item.note}
                    </li>
                ))}
            </ul>
        </section>
    );
}
