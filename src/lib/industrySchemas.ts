/**
 * [INPUT]: 依赖 @/types/industry 的 IndustryData, 依赖 ./schemas/meta 与 ./schemas/faqs
 * [OUTPUT]: 导出 generateIndustrySchema 函数，构建 WebApplication/SoftwareApplication、BreadcrumbList、FAQPage 与按需 HowTo 结构化数据
 * [POS]: src/lib/industrySchemas.ts 专注于结构化数据构建入口，通过微模块解耦保持单文件精炼
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { IndustryData } from "@/types/industry";
import { buildOrganizationRef, SITE_BASE_URL } from "./brand";
import { getIndustryMeta } from "./schemas/meta";
import { getIndustryFaqs } from "./schemas/faqs";

export function generateIndustrySchema(
    industry: IndustryData,
    baseUrl: string = SITE_BASE_URL
) {
    const pageUrl = `${baseUrl}/calculator/${industry.slug}`;
    const meta = getIndustryMeta(industry.slug, industry.title, industry.description);
    const faqs = getIndustryFaqs(industry.slug);

    const SOFTWARE_APP_SLUGS = new Set([
        "pto-payout",
        "bonus-tax",
        "mileage-reimbursement",
        "severance-pay",
    ]);
    const appSchemaType = SOFTWARE_APP_SLUGS.has(industry.slug) ? "SoftwareApplication" : "WebApplication";

    const schemas: Record<string, unknown>[] = [
        {
            "@context": "https://schema.org",
            "@type": appSchemaType,
            name: meta.name,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web Browser",
            url: pageUrl,
            publisher: buildOrganizationRef(baseUrl),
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

    if (industry.slug === "bonus-tax") {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: "How to Calculate Bonus Tax Withholding in 3 Steps",
            description:
                "Estimate 2026 bonus tax withholding by comparing the IRS 22% percentage method (37% above $1M) against aggregate paycheck withholding, plus FICA, 401(k), and state tax.",
            step: [
                {
                    "@type": "HowToStep",
                    position: 1,
                    name: "Enter gross bonus and year-to-date wages",
                    text: "Enter your bonus amount, prior YTD supplemental wages to track the $1 million 37% tier, and YTD regular wages to apply the 2026 $184,500 Social Security cap.",
                },
                {
                    "@type": "HowToStep",
                    position: 2,
                    name: "Set traditional 401(k) deferral and state tax rate",
                    text: "Enter your pre-tax 401(k) percentage (which reduces federal and state taxable bonus but not FICA) and your state supplemental or marginal tax rate.",
                },
                {
                    "@type": "HowToStep",
                    position: 3,
                    name: "Compare percentage method vs aggregate withholding",
                    text: "Inspect side-by-side net bonus take-home for the flat 22%/37% percentage method and combined-check aggregate method, then export the breakdown to CSV.",
                },
            ],
        });
    }

    if (industry.slug === "mileage-reimbursement") {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: "How to Calculate Mileage Reimbursement Using IRS Rates in 3 Steps",
            description:
                "Calculate tax-free mileage reimbursement with official 2025, 2026 split-year, and 2027 IRS standard mileage rates or a custom employer rate.",
            step: [
                {
                    "@type": "HowToStep",
                    position: 1,
                    name: "Select IRS tax period and trip purpose",
                    text: "Pick 2026 H2 (76 cents), 2027 (76.5 cents), 2026 H1 (72.5 cents), 2025 (70 cents), or Custom rate, and select Business, Medical/Military Moving, or Charity.",
                },
                {
                    "@type": "HowToStep",
                    position: 2,
                    name: "Enter miles, round-trip toggle, trips, and tolls",
                    text: "Enter one-way miles, toggle Round Trip to double distance automatically, set trip count, and add reimbursable business tolls and parking.",
                },
                {
                    "@type": "HowToStep",
                    position: 3,
                    name: "Verify tax-free safe harbor and export CSV",
                    text: "Confirm your total claim against the IRS tax-free Accountable Plan safe harbor and export a clean CSV mileage summary.",
                },
            ],
        });
    }

    if (industry.slug === "severance-pay") {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: "How to Calculate Severance Pay and After-Tax Package in 3 Steps",
            description:
                "Estimate gross severance pay, combined separation package with unused PTO cash-out, and net take-home after 22% federal supplemental tax, state tax, and FICA.",
            step: [
                {
                    "@type": "HowToStep",
                    position: 1,
                    name: "Set annual salary or hourly pay rate",
                    text: "Choose Annual Salary (divided by 52 weeks) or Hourly Rate times weekly hours to establish your weekly base pay.",
                },
                {
                    "@type": "HowToStep",
                    position: 2,
                    name: "Enter years of service, weeks per year, and PTO add-on",
                    text: "Multiply years of service by 1 week, 2 weeks, or custom weeks per year, apply any policy cap, and add optional unused PTO payout.",
                },
                {
                    "@type": "HowToStep",
                    position: 3,
                    name: "Review 22% supplemental tax and net runway",
                    text: "Adjust federal supplemental (22% default), state tax, and FICA rates to inspect estimated net take-home cash and months of runway.",
                },
            ],
        });
    }

    return schemas;
}
