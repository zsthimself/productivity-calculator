/**
 * @INPUT: locale (可选当前语言)
 * @OUTPUT: Footer 全局页脚组件 - 提供关于、联系、隐私协议与行业导航闭环
 * @POS: 布局组件 - 满足 Google AdSense / GDPR 审核硬性指标与全站死链防御
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 components/_META.md。
 */
import Link from "next/link";
import { Locale, DEFAULT_LOCALE, getLocalePath } from "@/lib/i18n";
import { LIVE_CALCULATOR_COUNT } from "@/lib/calculatorMeta";
import { SITE_BRAND_NAME } from "@/lib/brand";
import { ShieldCheck } from "lucide-react";

interface FooterProps {
  locale?: Locale;
}

export default function Footer({ locale = DEFAULT_LOCALE }: FooterProps) {
  const basePath = getLocalePath(locale);

  return (
    <footer className="mt-28 border-t border-[var(--border)]/40 bg-[var(--bg-surface)]/80 backdrop-blur-md pt-16 pb-12 text-[var(--text-secondary)] font-body text-sm relative z-20">
      <div className="max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand & Mission */}
          <div className="md:col-span-2 space-y-4">
            <Link
              href={basePath || "/"}
              className="font-display text-lg font-bold text-gradient inline-flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <span>⚡ {SITE_BRAND_NAME}</span>
            </Link>
            <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed max-w-sm">
              {SITE_BRAND_NAME} provides free, instantaneous, and privacy-first productivity estimation tools for professionals across {LIVE_CALCULATOR_COUNT} specialized calculators. Built to calculate output, shift quotas, payroll math, and reverse clock-out times without intrusive paywalls.
            </p>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-1">
              <ShieldCheck className="w-4 h-4 text-[var(--neon-cyan)]" />
              <span>100% Client-Side Calculations. Zero Data Stored.</span>
            </div>
          </div>

          {/* Quick Calculators */}
          <div className="space-y-3">
            <div className="font-display text-xs uppercase tracking-widest text-white font-semibold">
              Popular Tools
            </div>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href={`${basePath}/calculator/physical-therapy`}
                  className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1"
                >
                  <span>PT Productivity Calculator</span>
                  <span className="text-[10px] text-[var(--neon-pink)] font-mono font-bold">HOT</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/labor`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Labor Productivity Calculator</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/employee`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Employee Productivity Calculator</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/retail`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Retail SPLH Calculator</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/logistics`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Logistics UPH Calculator</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/billing-units`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Billing Units Calculator</span>
                  <span className="text-[10px] text-[var(--neon-cyan)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/time-efficiency`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Time Efficiency Calculator</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/total-factor-productivity`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Total Factor Productivity Calculator</span>
                  <span className="text-[10px] text-purple-300 font-mono font-bold">TFP</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/snf-productivity`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>SNF Productivity Calculator</span>
                  <span className="text-[10px] text-teal-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/productivity-percentage`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Productivity Percentage Calculator</span>
                  <span className="text-[10px] text-amber-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/productivity-with-lunch-break`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Lunch Break Productivity Calculator</span>
                  <span className="text-[10px] text-cyan-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/net-primary-productivity`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Net Primary Productivity Calculator</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/8-minute-rule`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>8 Minute Rule Calculator</span>
                  <span className="text-[10px] text-cyan-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/time-card-with-lunch`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Time Card Calculator with Lunch</span>
                  <span className="text-[10px] text-cyan-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/overtime-pay`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Overtime Pay &amp; Time and a Half Calculator</span>
                  <span className="text-[10px] text-[var(--neon-pink)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/pto-accrual`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>PTO Accrual Calculator</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/pto-payout`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>PTO Payout Calculator</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/bonus-tax`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Bonus Tax Calculator</span>
                  <span className="text-[10px] text-[var(--neon-cyan)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/mileage-reimbursement`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Mileage Reimbursement Calculator</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/severance-pay`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Severance Pay Calculator</span>
                  <span className="text-[10px] text-amber-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/cost-of-an-employee`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Cost of an Employee Calculator</span>
                  <span className="text-[10px] text-[var(--neon-cyan)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/shift-differential`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Shift Differential Pay Calculator</span>
                  <span className="text-[10px] text-[var(--neon-pink)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/holiday-pay`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Holiday Pay &amp; Premium Rate Calculator</span>
                  <span className="text-[10px] text-purple-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/no-tax-on-overtime`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>No Tax on Overtime Calculator</span>
                  <span className="text-[10px] text-[var(--neon-cyan)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/no-tax-on-tips`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>No Tax on Tips Calculator</span>
                  <span className="text-[10px] text-[var(--neon-pink)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/commercial-cleaning-pricing`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Commercial Cleaning Pricing Calculator</span>
                  <span className="text-[10px] text-[var(--neon-cyan)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/house-cleaning-price`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>House Cleaning Price Calculator</span>
                  <span className="text-[10px] text-[var(--neon-pink)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/pressure-washing-pricing`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Pressure Washing Pricing Calculator</span>
                  <span className="text-[10px] text-[var(--neon-cyan)] font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/paid-sick-leave`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Paid Sick Leave Calculator</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/military-pay-2027`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Military Pay Chart 2027</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/hours-tracker`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Hours Tracker</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href="/guides/how-to-calculate-productivity" className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Productivity Formula Guide</span>
                  <span className="text-[10px] text-emerald-300 font-mono font-bold">GUIDE</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/productivity-index`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Productivity Index Calculator</span>
                  <span className="text-[10px] text-emerald-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/rehab-productivity`} className="hover:text-[var(--neon-cyan)] transition-colors inline-flex items-center gap-1">
                  <span>Rehab Productivity Calculator</span>
                  <span className="text-[10px] text-emerald-300 font-mono font-bold">NEW</span>
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/agriculture`} className="hover:text-[var(--neon-cyan)] transition-colors">
                  Agriculture Productivity Calculator
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/construction`} className="hover:text-[var(--neon-cyan)] transition-colors">
                  Construction Productivity Calculator
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/sales`} className="hover:text-[var(--neon-cyan)] transition-colors">
                  Sales Productivity Calculator
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/software-development`} className="hover:text-[var(--neon-cyan)] transition-colors">
                  Developer Productivity Calculator
                </Link>
              </li>
              <li>
                <Link href={`${basePath}/calculator/customer-support`} className="hover:text-[var(--neon-cyan)] transition-colors">
                  Customer Support Productivity Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Legal */}
          <div className="space-y-3">
            <div className="font-display text-xs uppercase tracking-widest text-white font-semibold">
              Trust & Legal
            </div>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-[var(--neon-cyan)] transition-colors">
                  About Us & Methodology
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--neon-cyan)] transition-colors">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--neon-cyan)] transition-colors">
                  Privacy Policy (GDPR / CCPA)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--neon-cyan)] transition-colors">
                  Terms of Service & Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer & Copyright */}
        <div className="border-t border-[var(--border)]/30 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <p className="text-center md:text-left">
            © {new Date().getFullYear()} {SITE_BRAND_NAME}. All rights reserved. Disclaimer: Calculations are estimates provided for planning purposes only and do not constitute formal legal, clinical, or financial advice.
          </p>
          <div className="flex items-center gap-1 text-[var(--text-muted)] shrink-0">
            <span>Built for human efficiency</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
