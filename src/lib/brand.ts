/**
 * [INPUT]: 无外部依赖（纯站级品牌真源常量与 Schema 构造纯函数）
 * [OUTPUT]: 导出 SITE_BRAND_NAME、SITE_BRAND_ALTERNATE_NAMES、SITE_BASE_URL、SITE_SUPPORT_EMAIL、SITE_INDEPENDENCE_STATEMENT、buildOrganizationRef 与 buildSiteSchemas
 * [POS]: src/lib/brand.ts 全站品牌消歧单一真源（解决与 productivitycalculator.co 撞名问题），供 layout.tsx、Header、Footer、About、页面 Schema 与离线回归单测共用
 * [PROTOCOL]: 变更全站品牌名、域名、独立声明或 WebSite/Organization JSON-LD 结构时同步更新本文件与 scripts/guard-geo-wave1-tests.mjs
 */

export const SITE_BRAND_NAME = "ProductivityCalculator.work";

export const SITE_BRAND_ALTERNATE_NAMES = [
  "Productivity Calculator",
  "productivitycalculator.work",
] as const;

export const SITE_BASE_URL = "https://productivitycalculator.work";
export const SITE_SUPPORT_EMAIL = "support@productivitycalculator.work";

export const SITE_INDEPENDENCE_STATEMENT =
  "ProductivityCalculator.work is an independent tool suite and is not affiliated with productivitycalculator.co.";

export function buildOrganizationRef(baseUrl: string = SITE_BASE_URL) {
  return {
    "@type": "Organization",
    "@id": `${baseUrl}/#organization`,
    name: SITE_BRAND_NAME,
    url: baseUrl,
  };
}

export function buildSiteSchemas(baseUrl: string = SITE_BASE_URL) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      name: SITE_BRAND_NAME,
      alternateName: [...SITE_BRAND_ALTERNATE_NAMES],
      url: baseUrl,
      description:
        "ProductivityCalculator.work is a free online suite of industry productivity, payroll, and efficiency calculators with no signup required.",
      publisher: {
        "@id": `${baseUrl}/#organization`,
      },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${baseUrl}/calculator/{search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: SITE_BRAND_NAME,
      alternateName: [...SITE_BRAND_ALTERNATE_NAMES],
      url: baseUrl,
      logo: `${baseUrl}/og-image.png`,
      description: `${SITE_INDEPENDENCE_STATEMENT} Free client-side productivity, payroll, and efficiency calculators with transparent formulas and no account required.`,
      contactPoint: {
        "@type": "ContactPoint",
        email: SITE_SUPPORT_EMAIL,
        contactType: "customer support",
      },
    },
  ];
}
