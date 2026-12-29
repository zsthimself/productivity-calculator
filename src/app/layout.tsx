import type { Metadata } from "next";
import { Orbitron, Barlow } from "next/font/google";
import AnalyticsBootstrap from "@/components/AnalyticsBootstrap";
import { SITE_BASE_URL, SITE_BRAND_NAME, buildSiteSchemas } from "@/lib/brand";
import "./globals.css";

const orbitron = Orbitron({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const barlow = Barlow({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const BASE_URL = SITE_BASE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Productivity Calculator 2026: Free Tool for 20+ Industries",
    template: `%s | ${SITE_BRAND_NAME}`,
  },
  description:
    "Calculate your productivity instantly with our free online calculator. Measure output vs input efficiency for construction, sales, writing, and 20+ industries.",
  keywords: [
    "productivity calculator",
    "efficiency calculator",
    "output input calculator",
    "work productivity",
    "labor productivity",
  ],
  authors: [{ name: SITE_BRAND_NAME, url: BASE_URL }],
  creator: SITE_BRAND_NAME,
  publisher: SITE_BRAND_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: SITE_BRAND_NAME,
    title: "Productivity Calculator 2026: Free Tool for 20+ Industries",
    description:
      "Calculate your productivity instantly. Measure output vs input efficiency for construction, sales, writing, and 20+ industries.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${SITE_BRAND_NAME} - Free Online Productivity & Payroll Calculators`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Productivity Calculator 2026: Free Tool for 20+ Industries",
    description:
      "Calculate your productivity instantly. Measure output vs input efficiency for any industry.",
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: BASE_URL,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

// WebSite + Organization Schema for SEO & GEO brand disambiguation
const siteSchemas = buildSiteSchemas(BASE_URL);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5918682936014293"
          crossOrigin="anonymous"
        />
        <script
          defer
          src="https://st-analytics.win/f.js"
          data-site="FTQtoiYB"
          data-api="https://in.st-analytics.win"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchemas) }}
        />
      </head>
      <body className={`${orbitron.variable} ${barlow.variable} antialiased`}>
        {children}
        <AnalyticsBootstrap />
      </body>
    </html>
  );
}
