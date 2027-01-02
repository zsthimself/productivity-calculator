/**
 * @INPUT: Next/Link 与 src/lib/physicalTherapy 的 PT_DISCIPLINE_BENCHMARKS
 * @OUTPUT: 导出 PtDisciplineTable 组件 —— PT / OT / PTA / COTA / SLP 跨科室生产力目标对照表（overflow-x-auto 防手机溢出）
 * @POS: src/components 的轻量静态表格组件，由 PhysicalTherapyCalculator 引用以保持主交互文件远低于 800 行
 *
 * @SYNC: 变更表格列或跨科室目标值时同步更新 src/lib/physicalTherapy.ts 与 scripts/guard-bl346-tests.mjs
 */

import Link from "next/link";
import { PT_DISCIPLINE_BENCHMARKS } from "@/lib/physicalTherapy";

export function PtDisciplineTable() {
  return (
    <div className="p-5 md:p-6 rounded-2xl bg-[var(--bg-surface)]/80 border border-[var(--border)] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base md:text-lg font-bold text-white">
          PT / OT / SLP Cross-Discipline Productivity Target Comparison
        </h2>
        <Link
          href="/calculator/productivity-with-lunch-break"
          className="text-xs font-mono text-[var(--neon-cyan)] hover:underline"
        >
          With Lunch Break? Recalculate →
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table
          data-pt-discipline-table="true"
          className="w-full text-left text-xs md:text-sm font-body border-collapse"
        >
          <caption className="sr-only">PT, OT, PTA, COTA, and SLP productivity target comparison</caption>
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--text-muted)] font-display uppercase tracking-wider text-[11px] whitespace-nowrap">
              <th className="py-2.5 px-3">Discipline</th>
              <th className="py-2.5 px-3">Outpatient</th>
              <th className="py-2.5 px-3">SNF (PDPM)</th>
              <th className="py-2.5 px-3">Acute Hospital</th>
              <th className="py-2.5 px-3">Clinical Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/50 text-[var(--text-secondary)]">
            {PT_DISCIPLINE_BENCHMARKS.map((row) => (
              <tr key={row.discipline} className="hover:bg-white/5">
                <td className="py-2.5 px-3 font-semibold text-white whitespace-nowrap">{row.discipline}</td>
                <td className="py-2.5 px-3 font-mono text-[var(--neon-cyan)] whitespace-nowrap">{row.outpatient}</td>
                <td className="py-2.5 px-3 font-mono text-emerald-300 whitespace-nowrap">{row.snf}</td>
                <td className="py-2.5 px-3 font-mono text-amber-300 whitespace-nowrap">{row.acute}</td>
                <td className="py-2.5 px-3 text-xs">{row.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PtDisciplineTable;
