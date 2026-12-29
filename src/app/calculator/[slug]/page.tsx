/**
 * [INPUT]: industries.json (静态配置), URL slug 参数, getIndustrySuiteMeta / loadIndustrySuiteComponents, generateIndustrySchema, OvertimePayGeoNote
 * [OUTPUT]: IndustryCalculatorPage - 动态生成行业专属页面，支持所有专业垂直套件
 * [POS]: pSEO 模板与垂直突围页 - 承接 slug 对应 26+ 行业页面，按 slug 懒加载套件组件以拆分 JS chunk；/calculator/overtime-pay 首屏 Hero 副标题下方 SSR GEO 事实句（BL-293）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Calculator from "@/components/Calculator";
import IndustryList from "@/components/IndustryList";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import industries from "@/data/industries.json";
import { IndustryData } from "@/types/industry";
import { generateIndustrySchema } from "@/lib/industrySchemas";
import { getIndustrySuiteMeta } from "@/lib/calculatorMeta";
import { SITE_BASE_URL, SITE_BRAND_NAME } from "@/lib/brand";
import { loadIndustrySuiteSeoContent } from "@/lib/calculatorSeoLoaders";
import IndustrySuiteCalculatorClient from "@/components/IndustrySuiteCalculatorClient";
import BillingUnitsAnswerCard from "@/components/BillingUnitsAnswerCard";
import SalesFormulaAnswerCard from "@/components/SalesFormulaAnswerCard";
import LaborFormulaAnswerCard from "@/components/LaborFormulaAnswerCard";
import LaborQuickAnswers from "@/components/LaborQuickAnswers";
import WritingFormulaAnswerCard from "@/components/WritingFormulaAnswerCard";
import DataEntryMetricsAnswerCard from "@/components/DataEntryMetricsAnswerCard";
import GraphicDesignRateAnswerCard from "@/components/GraphicDesignRateAnswerCard";
import CleaningIssaAnswerCard from "@/components/CleaningIssaAnswerCard";
import TimeEfficiencyAnswerCard from "@/components/TimeEfficiencyAnswerCard";
import ProductivityPercentageAnswerCard from "@/components/ProductivityPercentageAnswerCard";
import RevenuePerEmployeeAnswerCard from "@/components/RevenuePerEmployeeAnswerCard";
import EmployeeProductivityAnswerCard from "@/components/EmployeeProductivityAnswerCard";
import BiweeklyTimeCardAnswerCard from "@/components/BiweeklyTimeCardAnswerCard";
import BiweeklyPayrollAnswerCard from "@/components/BiweeklyPayrollAnswerCard";
import PtoPayoutAnswerCard from "@/components/PtoPayoutAnswerCard";
import BonusTaxAnswerCard from "@/components/BonusTaxAnswerCard";
import MileageReimbursementAnswerCard from "@/components/MileageReimbursementAnswerCard";
import SeverancePayAnswerCard from "@/components/SeverancePayAnswerCard";
import PhysicalTherapyAnswerCard from "@/components/PhysicalTherapyAnswerCard";
import LogisticsUphAnswerCard from "@/components/LogisticsUphAnswerCard";
import OvertimePayGeoNote from "@/components/OvertimePayGeoNote";

const industryData = industries as IndustryData[];
const BASE_URL = SITE_BASE_URL;

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
    return industryData.map((industry) => ({
        slug: industry.slug,
    }));
}

function buildMeta(
    title: string,
    description: string,
    keywords: string[],
    pageUrl: string,
    slug: string
): Metadata {
    return {
        title: {
            absolute: title,
        },
        description,
        keywords,
        alternates: {
            canonical: pageUrl,
            languages: {
                "x-default": pageUrl,
                en: pageUrl,
                "zh-CN": `${BASE_URL}/zh/calculator/${slug}`,
                es: `${BASE_URL}/es/calculator/${slug}`,
                de: `${BASE_URL}/de/calculator/${slug}`,
                ja: `${BASE_URL}/ja/calculator/${slug}`,
            },
        },
        openGraph: {
            title,
            description,
            url: pageUrl,
            type: "website",
            siteName: SITE_BRAND_NAME,
            images: [
                {
                    url: `${BASE_URL}/og-image.png`,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [`${BASE_URL}/og-image.png`],
        },
    };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const industry = industryData.find((i) => i.slug === slug);

    if (!industry) {
        return {
            title: "Calculator Not Found",
        };
    }

    const pageUrl = `${BASE_URL}/calculator/${slug}`;

    // 04号站 GSC 权重合流：/calculator/therapy 301 统一汇聚至 /calculator/physical-therapy
    if (slug === "therapy") {
        return {
            title: {
                absolute: "Physical Therapy Productivity Calculator | PT & OT",
            },
            description:
                "Free physical therapy productivity calculator for PT, OT, and therapists. Calculate clinical productivity percentage, treatment minutes, lunch break, and target hours.",
            alternates: {
                canonical: `${BASE_URL}/calculator/physical-therapy`,
            },
            robots: {
                index: false,
                follow: true,
            },
        };
    }

    const suite = getIndustrySuiteMeta(slug);
    if (suite) {
        return buildMeta(
            suite.metaTitle,
            suite.metaDescription,
            suite.keywords,
            pageUrl,
            slug
        );
    }

    return buildMeta(
        `${industry.title} 2026 | Free Online Tool`,
        industry.description,
        [
            industry.title.toLowerCase(),
            `${industry.name.toLowerCase()} productivity`,
            `${industry.name.toLowerCase()} efficiency`,
            "productivity calculator",
            "efficiency calculator",
            industry.name.toLowerCase(),
        ],
        pageUrl,
        slug
    );
}

export default async function IndustryCalculatorPage({ params }: PageProps) {
    const { slug } = await params;
    const industry = industryData.find((i) => i.slug === slug);

    if (!industry) {
        notFound();
    }

    // 04号站 GSC 权重合流：/calculator/therapy 静态重定向页
    if (slug === "therapy") {
        return (
            <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
                <div className="card-neon max-w-lg p-8 rounded-2xl border border-[var(--neon-cyan)]/40 space-y-4">
                    <span className="text-3xl block">🔄</span>
                    <h1 className="font-display text-2xl font-bold text-gradient">
                        Redirecting to Physical Therapy Suite...
                    </h1>
                    <p className="text-sm text-[var(--text-secondary)] font-body">
                        The therapy productivity calculator has been upgraded and merged into our specialized Clinical Physical Therapy Suite.
                    </p>
                    <div className="pt-2">
                        <Link
                            href="/calculator/physical-therapy"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--neon-cyan)] text-black font-display font-semibold text-sm hover:shadow-[0_0_15px_rgba(0,255,242,0.4)] transition-all"
                        >
                            Open Physical Therapy Calculator →
                        </Link>
                    </div>
                </div>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `if (typeof window !== 'undefined') { window.location.replace('/calculator/physical-therapy'); }`,
                    }}
                />
            </main>
        );
    }

    const suite = getIndustrySuiteMeta(slug);
    const SuiteSeoContent = suite ? await loadIndustrySuiteSeoContent(slug) : null;

    return (
        <main className="min-h-screen bg-gradient-radial bg-grid relative overflow-hidden">
            {/* Header */}
            <Header />

            {/* Schema.org structured data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(generateIndustrySchema(industry, BASE_URL)) }}
            />

            <div className="relative z-10 pt-8 pb-12 md:pt-12 md:pb-20 px-4">
                <div className="max-w-5xl mx-auto">
                    {/* Breadcrumb */}
                    <nav className="mb-4 text-center">
                        <Link
                            href="/"
                            className="text-[var(--text-muted)] hover:text-[var(--neon-cyan)] transition-colors font-body text-sm"
                        >
                            ← Back to Home
                        </Link>
                    </nav>

                    {/* Header */}
                    <div className="text-center mb-6 md:mb-8">
                        {/* Industry Badge */}
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full neon-border mb-3">
                            <span className="text-2xl">{industry.icon}</span>
                            <span className="font-display text-xs tracking-widest text-[var(--neon-cyan)] uppercase">
                                {suite ? suite.badgeText : industry.name}
                            </span>
                        </div>

                        {/* Main Title */}
                        <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-3 tracking-tight">
                            <span className="text-gradient neon-text-subtle">
                                {suite ? suite.titlePrefix : industry.name}
                            </span>{" "}
                            <span className="text-white">
                                {suite?.titleSuffix ?? "Productivity Calculator"}
                            </span>
                        </h1>

                        {/* Subtitle */}
                        <p className="text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto font-body leading-relaxed">
                            {suite ? suite.subtitle : industry.description}
                        </p>

                        {/* BL-293 GEO: SSR first-screen free / no signup fact (must stay in static HTML) */}
                        {slug === "overtime-pay" ? <OvertimePayGeoNote /> : null}

                        {/* Decorative line */}
                        <div className="mt-4 mx-auto flex items-center justify-center gap-4">
                            <div className="w-16 h-px bg-gradient-to-r from-transparent to-[var(--neon-pink)]"></div>
                            <div className="w-2 h-2 rounded-full bg-[var(--neon-pink)]"></div>
                            <div className="w-16 h-px bg-gradient-to-l from-transparent to-[var(--neon-pink)]"></div>
                        </div>
                    </div>

                    {/* 首屏直答卡：仅 /calculator/billing-units，紧贴 H1 下方、计算器之前 */}
                    {slug === "billing-units" ? <BillingUnitsAnswerCard /> : null}
                    {slug === "sales" ? <SalesFormulaAnswerCard /> : null}
                    {slug === "labor" ? <LaborFormulaAnswerCard /> : null}
                    {slug === "writing" ? <WritingFormulaAnswerCard /> : null}
                    {slug === "data-entry" ? <DataEntryMetricsAnswerCard /> : null}
                    {slug === "graphic-design" ? <GraphicDesignRateAnswerCard /> : null}
                    {slug === "cleaning-services" ? <CleaningIssaAnswerCard /> : null}
                    {slug === "time-efficiency" ? <TimeEfficiencyAnswerCard /> : null}
                    {slug === "productivity-percentage" ? <ProductivityPercentageAnswerCard /> : null}
                    {slug === "employee" ? <EmployeeProductivityAnswerCard /> : null}
                    {slug === "revenue-per-employee" ? <RevenuePerEmployeeAnswerCard /> : null}
                    {slug === "biweekly-time-card" ? <BiweeklyTimeCardAnswerCard /> : null}
                    {slug === "biweekly-payroll" ? <BiweeklyPayrollAnswerCard /> : null}
                    {slug === "pto-payout" ? <PtoPayoutAnswerCard /> : null}
                    {slug === "bonus-tax" ? <BonusTaxAnswerCard /> : null}
                    {slug === "mileage-reimbursement" ? <MileageReimbursementAnswerCard /> : null}
                    {slug === "severance-pay" ? <SeverancePayAnswerCard /> : null}
                    {slug === "physical-therapy" ? <PhysicalTherapyAnswerCard /> : null}
                    {slug === "logistics" ? <LogisticsUphAnswerCard /> : null}

                    {/* Calculator Component */}
                    {suite ? <IndustrySuiteCalculatorClient slug={slug} /> : <Calculator industry={industry} />}

                    {/* 计算器结果区下方精简问答摘要：仅 /calculator/labor */}
                    {slug === "labor" ? <LaborQuickAnswers /> : null}

                    {/* SEO Content Section */}
                    {SuiteSeoContent ? (
                        <SuiteSeoContent />
                    ) : (
                        <section className="mt-24 max-w-3xl mx-auto">
                            <div className="card-neon rounded-2xl p-8 md:p-12">
                                <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient mb-8">
                                    How to Calculate {industry.name} Productivity
                                </h2>

                                <div className="space-y-6 text-[var(--text-secondary)] font-body leading-relaxed">
                                    <p>
                                        The formula for calculating productivity in {industry.name.toLowerCase()} is straightforward:
                                    </p>

                                    <div className="neon-border rounded-xl p-6 text-center my-8">
                                        <code className="font-display text-lg md:text-xl text-[var(--neon-cyan)]">
                                            {industry.resultLabel} = {industry.inputs.find((i) => i.key === "output")?.label} ÷ {industry.inputs.find((i) => i.key === "input")?.label}
                                        </code>
                                    </div>

                                    <p>
                                        This gives you a productivity rate measured in <span className="text-[var(--neon-pink)] font-semibold">{industry.resultUnit}</span>,
                                        which helps you understand how efficiently resources are being converted into output.
                                    </p>

                                    <h3 className="font-display text-xl font-semibold text-white mt-10 mb-4">
                                        Why Track {industry.name} Productivity?
                                    </h3>
                                    <ul className="space-y-3">
                                        <li className="flex items-start gap-3"><span className="text-[var(--neon-cyan)]">⚡</span><span>Identify bottlenecks and inefficiencies in your {industry.name.toLowerCase()} workflow</span></li>
                                        <li className="flex items-start gap-3"><span className="text-[var(--neon-pink)]">⚡</span><span>Set realistic goals and benchmarks for your team</span></li>
                                        <li className="flex items-start gap-3"><span className="text-[var(--neon-cyan)]">⚡</span><span>Make data-driven decisions about resource allocation</span></li>
                                    </ul>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* More Calculators */}
                    <div className="mt-24">
                        <IndustryList />
                    </div>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </main>
    );
}
