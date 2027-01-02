/**
 * [INPUT]: Next/Image, Next/Link, billingUnitsFaqs from @/lib/schemas/faqs/billingUnits
 * [OUTPUT]: BillingUnitsSeoContent component for /calculator/billing-units
 * [POS]: 医疗与物理治疗计费单位精简指南（BL-155 压词数 + 主词收敛到 billing units calculator / minute rule billing units）：公式、8 Minute Rule Billing Units Chart、CMS vs AMA 对照、Excel 公式与 13 条 FAQ（与 FAQPage 1:1）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import Image from "next/image";
import Link from "next/link";
import { billingUnitsFaqs } from "@/lib/schemas/faqs/billingUnits";

const EIGHT_MIN_CHART = [
  { units: 1, range: "8 – 22 min", hours: "0.25 hrs", note: "8-minute floor" },
  { units: 2, range: "23 – 37 min", hours: "0.50 hrs", note: "Half-hour session" },
  { units: 3, range: "38 – 52 min", hours: "0.75 hrs", note: "45-minute follow-up" },
  { units: 4, range: "53 – 67 min", hours: "1.00 hr", note: "55 and 60 minutes" },
  { units: 5, range: "68 – 82 min", hours: "1.25 hrs", note: "Dual-modality visit" },
  { units: 6, range: "83 – 97 min", hours: "1.50 hrs", note: "90-minute visit" },
  { units: 7, range: "98 – 112 min", hours: "1.75 hrs", note: "Multi-disciplinary" },
  { units: 8, range: "113 – 127 min", hours: "2.00 hrs", note: "Two-hour block" },
  { units: 9, range: "128 – 142 min", hours: "2.25 hrs", note: "Extended block" },
  { units: 10, range: "143 – 157 min", hours: "2.50 hrs", note: "Upper threshold" },
];

const AMA_ROWS = [
  {
    dimension: "Scope",
    cms: "Pools all timed CPT minutes to set the visit ceiling.",
    ama: "Evaluates each CPT code separately.",
  },
  {
    dimension: "Remainders",
    cms: "Two 5-minute codes combine into 1 unit.",
    ama: "Codes under 8 minutes are unbillable.",
  },
  {
    dimension: "55-min mixed",
    cms: "20m + 18m + 17m = 55m → 4 units",
    ama: "20m (1U) + 18m (1U) + 17m (1U) = 3 units",
  },
];

export default function BillingUnitsSeoContent() {
  return (
    <section className="mt-20 max-w-4xl mx-auto space-y-12 text-left">
      {/* Visual Formula Architecture */}
      <div className="card-neon rounded-2xl p-6 md:p-10">
        <div className="text-center mb-6">
          <span className="text-xs uppercase font-mono tracking-widest text-[var(--neon-cyan)] block mb-2">
            Visual Reference &amp; Medicare Thresholds
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            How the 8 Minute Rule Billing Units Calculator Converts Minutes to Units
          </h2>
          <p className="text-sm md:text-base text-[var(--text-secondary)] font-body max-w-2xl mx-auto mt-2">
            This billing units calculator turns direct timed minutes into compliant 15-minute CPT increments under the
            minute rule billing units standard.
          </p>
        </div>

        <div className="my-4 flex justify-center">
          <Image
            src="/images/billing-units-formula.svg"
            alt="8 minute rule billing units calculator formula architecture showing Medicare 8-minute rule brackets and multi-CPT allocation"
            width={800}
            height={400}
            className="rounded-xl border border-white/10 w-full max-w-2xl h-auto shadow-2xl"
            loading="lazy"
          />
        </div>
      </div>

      {/* Section 1: Core formula + quick answers */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-gradient">
          Medicare 8-Minute Rule Formula in a Billing Units Calculator
        </h2>

        <div className="space-y-4 text-[var(--text-secondary)] font-body text-sm md:text-base leading-relaxed">
          <p>
            <strong className="text-white">How many units is 55 minutes?</strong> 4 billing units. A billing units
            calculator pools every direct timed minute: at least 8 minutes bill 1 unit, then each 15-minute midpoint
            adds one more. Intervals of 1 to 7 minutes bill 0 units.
          </p>

          <div className="neon-border rounded-xl p-6 text-center my-6 bg-[var(--bg-elevated)]/70">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--text-muted)] mb-2">
              Universal CMS Minutes-to-Units Equation
            </div>
            <code className="font-display text-base md:text-xl text-[var(--neon-cyan)] block">
              Billable Units = FLOOR((Total Direct Timed Minutes + 7) ÷ 15) &nbsp;[when Minutes ≥ 8]
            </code>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <h3 className="font-bold text-white text-base mb-1">How Many Units Is 55 Minutes?</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)]">
                <strong>55 minutes equals 4 billing units.</strong> The 4-unit window spans 53 to 67 minutes.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <h3 className="font-bold text-white text-base mb-1">How Many Units Is 60 Minutes?</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)]">
                <strong>60 minutes also equals 4 billing units.</strong> The fifth unit unlocks at 68 minutes.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Full Minutes-to-Units Reference Table (1 to 10 Units) */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <div className="border-b border-[var(--border)] pb-4">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            8 Minute Rule Billing Units Chart (1 to 10 Units)
          </h2>
          <p className="text-sm text-[var(--text-secondary)] font-body mt-2">
            Verified against the CMS Medicare Benefit Policy Manual (Pub. 100-02, Chapter 15).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm font-body border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] font-display uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Billable Units</th>
                <th className="py-3 px-4">CMS Minute Range</th>
                <th className="py-3 px-4">Units to Hours</th>
                <th className="py-3 px-4">Clinical Billing Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/50 font-mono text-[var(--text-secondary)]">
              {EIGHT_MIN_CHART.map((row) => (
                <tr key={row.units} className="hover:bg-white/5">
                  <td className="py-3 px-4 font-bold text-white">
                    {row.units} {row.units === 1 ? "Unit" : "Units"}
                  </td>
                  <td className="py-3 px-4 text-[var(--neon-cyan)]">{row.range}</td>
                  <td className="py-3 px-4 text-[var(--neon-pink)]">{row.hours}</td>
                  <td className="py-3 px-4 font-body text-xs">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: CMS 8-Minute Rule vs AMA Rule */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <div className="border-b border-[var(--border)] pb-4">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            Minute Rule Billing Units vs. AMA Substantial Portion Rule
          </h2>
          <p className="text-sm text-[var(--text-secondary)] font-body mt-2">
            Check which rule applies before you submit a mixed-code claim.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm font-body border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] font-display uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Comparison Dimension</th>
                <th className="py-3 px-4 text-[var(--neon-cyan)]">Medicare (CMS 8-Minute Rule)</th>
                <th className="py-3 px-4 text-[var(--neon-pink)]">AMA / Commercial SPM Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
              {AMA_ROWS.map((row) => (
                <tr key={row.dimension}>
                  <td className="py-3 px-4 font-semibold text-white">{row.dimension}</td>
                  <td className="py-3 px-4">{row.cms}</td>
                  <td className="py-3 px-4">{row.ama}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Split mixed codes with the{" "}
          <Link href="/calculator/8-minute-rule" className="text-[var(--neon-cyan)] underline hover:text-white">
            8 Minute Rule Calculator
          </Link>
          , track units per shift in the{" "}
          <Link href="/calculator/snf-productivity" className="text-[var(--neon-cyan)] underline hover:text-white">
            SNF productivity calculator
          </Link>
          , or convert units to productivity % with the{" "}
          <Link href="/calculator/physical-therapy" className="text-[var(--neon-cyan)] underline hover:text-white">
            PT Productivity Suite
          </Link>{" "}
          (also see the{" "}
          <Link href="/calculator/physical-therapy" className="text-[var(--neon-cyan)] underline hover:text-white">
            therapy productivity calculator (PT/OT/SLP)
          </Link>
          ). For the core output ÷ input equation behind timed clinical work, read{" "}
          <Link href="/guides/how-to-calculate-productivity" className="text-[var(--neon-cyan)] underline hover:text-white">
            how to calculate productivity (formula &amp; worked examples)
          </Link>
          .
        </p>
      </div>

      {/* Section 4: Excel & Spreadsheet Formulas */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <div className="border-b border-[var(--border)] pb-4">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            Billing Units Calculator Excel &amp; Google Sheets Formulas
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
            <span className="text-xs font-mono text-[var(--neon-cyan)] uppercase font-bold">
              Minutes to Medicare Units
            </span>
            <code className="block p-3 rounded-lg bg-black/40 border border-white/10 font-mono text-xs md:text-sm text-emerald-300 select-all">
              =IF(A2&lt;8, 0, INT((A2+7)/15))
            </code>
            <p className="text-xs text-[var(--text-secondary)]">
              Total timed minutes in <code className="text-white">A2</code>: 7 returns 0, 8 returns 1, 55 returns 4.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
            <span className="text-xs font-mono text-[var(--neon-pink)] uppercase font-bold">
              Billing Units to Decimal Hours
            </span>
            <code className="block p-3 rounded-lg bg-black/40 border border-white/10 font-mono text-xs md:text-sm text-emerald-300 select-all">
              =ROUND(B2 * 0.25, 2)
            </code>
            <p className="text-xs text-[var(--text-secondary)]">
              Multiplies calculated units in <code className="text-white">B2</code> by 0.25 hours per unit.
            </p>
          </div>
        </div>
      </div>

      {/* Section 5: Frequently Asked Questions */}
      <div className="card-neon rounded-2xl p-8 md:p-12 space-y-6">
        <div className="border-b border-[var(--border)] pb-4">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
            Frequently Asked Questions About This Billing Units Calculator
          </h2>
        </div>

        <div className="space-y-4 text-sm font-body">
          {billingUnitsFaqs.map((faq) => (
            <div
              key={faq.question}
              className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]"
            >
              <h3 className="font-bold text-white mb-2 text-base">{faq.question}</h3>
              <p className="text-[var(--text-secondary)] leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
