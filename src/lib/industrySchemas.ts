/**
 * [INPUT]: 依赖 @/types/industry 的 IndustryData, 依赖 ./schemas/meta 与 ./schemas/faqs
 * [OUTPUT]: 导出 generateIndustrySchema 函数，构建 WebApplication/SoftwareApplication、BreadcrumbList、FAQPage 与按需 HowTo 结构化数据
 * [POS]: src/lib/industrySchemas.ts 专注于结构化数据构建入口，通过微模块解耦保持单文件精炼
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { IndustryData } from "@/types/industry";
import { getIndustryMeta } from "./schemas/meta";
import { getIndustryFaqs } from "./schemas/faqs";

export function generateIndustrySchema(
    industry: IndustryData,
    baseUrl: string = "https://productivitycalculator.work"
) {
    const pageUrl = `${baseUrl}/calculator/${industry.slug}`;
    const meta = getIndustryMeta(industry.slug, industry.title, industry.description);
    const faqs = getIndustryFaqs(industry.slug);

    const appSchemaType = industry.slug === "pto-payout" ? "SoftwareApplication" : "WebApplication";

    const schemas: Record<string, unknown>[] = [
        {
            "@context": "https://schema.org",
            "@type": appSchemaType,
            name: meta.name,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web Browser",
            url: pageUrl,
            offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
            },
            description: meta.description,
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: baseUrl,
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    name: "Calculators",
                    item: `${baseUrl}/#industries`,
                },
                {
                    "@type": "ListItem",
                    position: 3,
                    name: meta.name,
                    item: pageUrl,
                },
            ],
        },
    ];

    if (faqs.length > 0) {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: faq.answer,
                },
            })),
        });
    }

    if (industry.slug === "commercial-cleaning-pricing") {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: "How to Calculate a Commercial Cleaning Bid Per Square Foot",
            description:
                "Estimate a commercial janitorial contract in three steps: measure cleanable square footage, verify burdened crew hours, and audit production against ISSA 612.",
            step: [
                {
                    "@type": "HowToStep",
                    position: 1,
                    name: "Set building type, square footage, and frequency",
                    text: "Select your facility type, rate basis, regional cost tier, cleanable square footage, and visits per week to generate a base monthly contract price and per-visit estimate.",
                },
                {
                    "@type": "HowToStep",
                    position: 2,
                    name: "Rebuild the bid with burdened crew labor cost",
                    text: "Enter cleaners per visit, hours per cleaner, hourly wage, payroll burden percentage, supplies, overhead, and target profit margin to confirm the quote covers real payroll.",
                },
                {
                    "@type": "HowToStep",
                    position: 3,
                    name: "Audit production rate against ISSA 612",
                    text: "Divide facility square footage by total crew labor hours to verify your janitorial bid lands within the 2,500 to 4,500 sq ft per labor hour office benchmark.",
                },
            ],
        });
    }

    if (industry.slug === "pto-payout") {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: "How to Calculate Unused PTO Payout in 3 Steps",
            description:
                "Estimate gross and after-tax unused PTO cash-out in three steps: set hourly wage or annual salary divided by 2,080, enter unused accrued PTO hours or days, and adjust optional withholding rates.",
            step: [
                {
                    "@type": "HowToStep",
                    position: 1,
                    name: "Select hourly wage or annual salary",
                    text: "Enter your direct hourly pay rate or switch to annual salary mode to divide annual base salary by 2,080 standard annual work hours.",
                },
                {
                    "@type": "HowToStep",
                    position: 2,
                    name: "Enter unused accrued PTO hours or days",
                    text: "Input your remaining earned PTO balance in hours from your pay stub or in workdays multiplied by hours per day to compute Gross PTO Payout.",
                },
                {
                    "@type": "HowToStep",
                    position: 3,
                    name: "Adjust optional federal, state, and FICA tax rates",
                    text: "Review or customize the default 22% federal supplemental rate, state income tax percentage, and 7.65% FICA withholding to see Estimated Net Payout.",
                },
            ],
        });
    }

    return schemas;
}
