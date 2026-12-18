/**
 * [INPUT]: industries.json (静态数据), locale (可选), compact (首页轻量网格开关)
 * [OUTPUT]: IndustryList React 组件 - 展示行业卡片网格，提供内链（compact 模式输出 .industry-chip 轻量锚点，压降首页 SSR HTML 与内联 RSC payload）
 * [POS]: 内链组件 - 用于页面底部，提升 SEO 和用户导航；首页用 compact 变体并挂 id="industries" 锚点
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import Link from "next/link";
import industries from "@/data/industries.json";
import { IndustryData } from "@/types/industry";
import { Card, CardContent } from "@/components/ui/card";
import { Locale, DEFAULT_LOCALE, getLocalePath } from "@/lib/i18n";
import { getTranslations, getIndustryTranslation } from "@/lib/translations";

interface IndustryListProps {
    locale?: Locale;
    /** 首页使用：锚文本改用短行业名，压降 "productivity calculator" 主词密度 */
    compact?: boolean;
}

const EN_ANCHOR_OVERRIDES: Record<string, string> = {
    "physical-therapy": "PT Productivity Calculator",
    retail: "Retail SPLH Calculator",
    logistics: "Logistics UPH Calculator",
    agriculture: "Agriculture Productivity Calculator",
    education: "Education Productivity Calculator",
    "graphic-design": "Graphic Design Productivity Calculator",
    "software-development": "Developer Productivity Calculator",
};

export default function IndustryList({ locale = DEFAULT_LOCALE, compact = false }: IndustryListProps) {
    const industryData = industries as IndustryData[];
    const t = getTranslations(locale);
    const langPath = getLocalePath(locale);
    const heading = compact ? "Explore Productivity Calculators by Industry" : t.nav.exploreIndustries;

    return (
        <div id="industries" className="w-full max-w-5xl mx-auto mt-16">
            {/* Section Header */}
            <div className="text-center mb-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient tracking-wide">
                    {heading}
                </h2>
                <p className="text-muted-foreground mt-3">
                    {locale === "zh"
                        ? "选择您的领域，获取定制的生产力体验"
                        : locale === "es"
                            ? "Elige tu campo para una experiencia de productividad personalizada"
                            : locale === "de"
                                ? "Wählen Sie Ihr Feld für ein maßgeschneidertes Produktivitätserlebnis"
                                : locale === "ja"
                                    ? "あなたの分野を選んで、カスタマイズされた生産性体験を"
                                    : "Choose your field for a tailored productivity experience"}
                </p>
                {/* Decorative line */}
                <div className="mt-6 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-primary to-transparent"></div>
            </div>

            {/* Industry Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {industryData
                    .filter((ind) => ind.slug !== "general" && ind.slug !== "therapy")
                    .map((industry, index) => {
                        const industryT = getIndustryTranslation(locale, industry.slug);
                        if (compact) {
                            return (
                                <Link
                                    key={industry.slug}
                                    href={`${langPath}/calculator/${industry.slug}`}
                                    className="industry-chip"
                                >
                                    <span className="industry-chip-icon" aria-hidden="true">{industry.icon}</span>
                                    <span className="industry-chip-label">{industry.name}</span>
                                </Link>
                            );
                        }
                        const anchorText =
                            locale === "en"
                                ? EN_ANCHOR_OVERRIDES[industry.slug] || industryT?.title || industry.title
                                : industryT?.name || industry.name;
                        return (
                            <Link
                                key={industry.slug}
                                href={`${langPath}/calculator/${industry.slug}`}
                                className="block group"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <Card className="h-full bg-card/50 border-border/30 hover:border-primary/50 hover:bg-card/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10">
                                    <CardContent className="pt-5 pb-4 text-center">
                                        <span className="text-3xl md:text-4xl block mb-2 group-hover:scale-110 transition-transform duration-300 drop-shadow-lg">
                                            {industry.icon}
                                        </span>
                                        <span className="text-xs sm:text-sm leading-snug block font-medium text-muted-foreground group-hover:text-primary transition-colors">
                                            {anchorText}
                                        </span>
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
            </div>
        </div>
    );
}
