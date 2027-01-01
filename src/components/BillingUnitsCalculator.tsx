/**
 * [INPUT]: React (useState, useMemo), Next/Link, Lucide icons, NumericInput, src/lib/billingUnits
 * [OUTPUT]: 导出 BillingUnitsCalculator 交互组件与默认导出（支持 Medicare 8-Minute Rule vs AMA SPM 切换、3 个门诊预设、CSV/打印导出）
 * [POS]: src/components 的 8 分钟规则计费单元转换、多 CPT 拆分与时薪折算引擎，承接 /calculator/billing-units
 * [PROTOCOL]: 变更时更新此头部，并同步更新 scripts/guard-bl341-tests.mjs
 */
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  Download,
  Layers,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import {
  BILLING_SESSION_PRESETS,
  BILLING_UNITS_CSV_FILENAME,
  DEFAULT_CPTS,
  MINUTE_PRESETS,
  buildBillingUnitsCsv,
  computeMultiCptUnits,
  computeReverseBillingUnits,
  computeSingleBillingUnits,
  type BillingMode,
  type BillingSessionPreset,
  type CptEntry,
  type PayerRule,
} from "@/lib/billingUnits";

export default function BillingUnitsCalculator() {
  const [mode, setMode] = useState<BillingMode>("multi_cpt");
  const [payerRule, setPayerRule] = useState<PayerRule>("cms");
  const [minutes, setMinutes] = useState<number>(55);
  const [ratePerUnit, setRatePerUnit] = useState<number>(28.5);
  const [cpts, setCpts] = useState<CptEntry[]>(DEFAULT_CPTS);
  const [untimedEval, setUntimedEval] = useState<boolean>(false);
  const [targetUnits, setTargetUnits] = useState<number>(4);
  const [activePresetKey, setActivePresetKey] = useState<string>("mixed_pt_55m");
  const [copied, setCopied] = useState<boolean>(false);

  const singleMetrics = useMemo(
    () => computeSingleBillingUnits(minutes, ratePerUnit, payerRule),
    [minutes, ratePerUnit, payerRule]
  );

  const multiCptResult = useMemo(
    () => computeMultiCptUnits(cpts, untimedEval, ratePerUnit),
    [cpts, untimedEval, ratePerUnit]
  );

  const reverseMetrics = useMemo(
    () => computeReverseBillingUnits(targetUnits, ratePerUnit),
    [targetUnits, ratePerUnit]
  );

  const handleApplyPreset = (preset: BillingSessionPreset) => {
    setActivePresetKey(preset.key);
    setMinutes(preset.singleMinutes);
    setCpts(preset.cpts.map((item) => ({ ...item })));
    setUntimedEval(preset.untimedEval);
    setMode("multi_cpt");
  };

  const handleUpdateCpt = (id: number, field: "code" | "label" | "minutes", val: string | number) => {
    setActivePresetKey("");
    setCpts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === "minutes") {
          return { ...item, minutes: typeof val === "number" ? val : 0 };
        }
        return { ...item, [field]: String(val) };
      })
    );
  };

  const handleAddCpt = () => {
    setActivePresetKey("");
    const nextId = cpts.length > 0 ? Math.max(...cpts.map((c) => c.id)) + 1 : 1;
    setCpts((prev) => [
      ...prev,
      { id: nextId, code: "97112", label: "Neuromuscular Re-Ed", minutes: 10 },
    ]);
  };

  const handleRemoveCpt = (id: number) => {
    if (cpts.length <= 1) return;
    setActivePresetKey("");
    setCpts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleDownloadCsv = () => {
    if (typeof window === "undefined") return;
    const csv = buildBillingUnitsCsv({
      mode,
      payerRule,
      ratePerUnit,
      single: singleMetrics,
      multi: multiCptResult,
      reverse: reverseMetrics,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = BILLING_UNITS_CSV_FILENAME;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  };

  const handleCopySummary = async () => {
    const ruleLabel = payerRule === "cms" ? "Medicare CMS 8-Minute Rule" : "AMA Substantial Portion Rule";
    let summary = "";
    if (mode === "minutes_to_units") {
      summary = [
        `Billing Units Summary (${ruleLabel})`,
        `Direct Timed Treatment: ${singleMetrics.mins} mins`,
        `Billable Units: ${singleMetrics.activeUnits} units (${singleMetrics.bracket.min}-${singleMetrics.bracket.max} min bracket)`,
        `Billing Hours Equivalent: ${singleMetrics.billingHours.toFixed(2)} hrs`,
        `Estimated Claim Value (@ $${singleMetrics.rate.toFixed(2)}/unit): $${singleMetrics.revenue.toFixed(2)}`,
      ].join("\n");
    } else if (mode === "multi_cpt") {
      const lines = multiCptResult.rows.map(
        (r) => `- CPT ${r.code} (${r.label}): ${r.minutes}m -> Medicare ${r.cmsAllocatedUnits}U | AMA ${r.amaSeparateUnits}U`
      );
      if (untimedEval) lines.push("- Untimed Eval (97161-97167): 1 flat unit");
      summary = [
        `Multi-CPT Billing Audit Summary (Primary: ${ruleLabel})`,
        `Total Direct Timed Time: ${multiCptResult.totalTimedMinutes} mins`,
        ...lines,
        `Total Allowed: Medicare ${multiCptResult.cmsGrandTotal}U | AMA ${multiCptResult.amaGrandTotal}U (Diff: ${multiCptResult.ruleDifference >= 0 ? "+" : ""}${multiCptResult.ruleDifference}U)`,
      ].join("\n");
    } else {
      summary = [
        `Units-to-Minutes Conversion (${ruleLabel})`,
        `Target Units: ${reverseMetrics.units} units`,
        `Medicare 8-Min Required Range: ${reverseMetrics.minMins}-${reverseMetrics.maxMins} mins (Midpoint: ${reverseMetrics.midpoint} mins)`,
        `Decimal Hours: ${reverseMetrics.hoursDecimal.toFixed(2)} hrs`,
      ].join("\n");
    }
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const activeMultiTotal = payerRule === "cms" ? multiCptResult.cmsGrandTotal : multiCptResult.amaGrandTotal;
  const activeMultiRevenue = payerRule === "cms" ? multiCptResult.cmsRevenue : multiCptResult.amaRevenue;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
        {/* Global Rule Switcher & Outpatient Presets */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Payer Rule Comparison Switch
            </div>
            <div className="inline-flex rounded-lg p-1 bg-black/40 border border-[var(--border)] gap-1">
              <button
                type="button"
                data-bu-rule="cms"
                aria-pressed={payerRule === "cms"}
                onClick={() => setPayerRule("cms")}
                className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
                  payerRule === "cms"
                    ? "bg-[var(--neon-cyan)] text-black"
                    : "text-[var(--text-secondary)] hover:text-white"
                }`}
              >
                Medicare 8-Min (CMS)
              </button>
              <button
                type="button"
                data-bu-rule="ama"
                aria-pressed={payerRule === "ama"}
                onClick={() => setPayerRule("ama")}
                className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
                  payerRule === "ama"
                    ? "bg-[var(--neon-pink)] text-black"
                    : "text-[var(--text-secondary)] hover:text-white"
                }`}
              >
                AMA Rule (SPM)
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Outpatient Clinic Presets
            </div>
            <div className="flex flex-wrap gap-2">
              {BILLING_SESSION_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  data-bu-preset={preset.key}
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                    activePresetKey === preset.key
                      ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                      : "border-[var(--border)] bg-black/30 text-[var(--text-secondary)] hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
          <button
            type="button"
            onClick={() => setMode("multi_cpt")}
            className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-lg text-xs md:text-sm font-display font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              mode === "multi_cpt"
                ? "bg-[var(--neon-cyan)] text-black shadow-[0_0_18px_rgba(0,255,242,0.3)]"
                : "text-[var(--text-secondary)] hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Multi-CPT Splitter</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("minutes_to_units")}
            className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-lg text-xs md:text-sm font-display font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              mode === "minutes_to_units"
                ? "bg-[var(--neon-cyan)] text-black shadow-[0_0_18px_rgba(0,255,242,0.3)]"
                : "text-[var(--text-secondary)] hover:text-white"
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Minutes → Units</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("units_to_hours")}
            className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-lg text-xs md:text-sm font-display font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              mode === "units_to_hours"
                ? "bg-[var(--neon-cyan)] text-black shadow-[0_0_18px_rgba(0,255,242,0.3)]"
                : "text-[var(--text-secondary)] hover:text-white"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Units → Minutes &amp; Hours</span>
          </button>
        </div>

        {/* MODE: MULTI-CPT SPLITTER */}
        {mode === "multi_cpt" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Mixed CPT Timed Code Unit Allocator (Medicare vs. AMA)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Medicare pools all timed CPT minutes first; AMA Substantial Portion Rule evaluates each code independently (&ge; 8 min).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddCpt}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/40 hover:bg-[var(--neon-cyan)]/25 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add CPT
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset(BILLING_SESSION_PRESETS[1])}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono border border-[var(--border)] text-[var(--text-secondary)] hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {multiCptResult.rows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-12 gap-2 items-center p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]"
                >
                  <div className="col-span-3 sm:col-span-2">
                    <input
                      type="text"
                      value={row.code}
                      aria-label="CPT Code"
                      onChange={(e) => handleUpdateCpt(row.id, "code", e.target.value)}
                      className="w-full px-2.5 py-2 rounded-lg bg-black/30 border border-[var(--border)] text-white font-mono text-xs font-bold"
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-4">
                    <input
                      type="text"
                      value={row.label}
                      aria-label="Service Name"
                      onChange={(e) => handleUpdateCpt(row.id, "label", e.target.value)}
                      className="w-full px-2.5 py-2 rounded-lg bg-black/30 border border-[var(--border)] text-[var(--text-secondary)] text-xs"
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2 relative">
                    <NumericInput
                      min={0}
                      max={240}
                      value={row.minutes}
                      aria-label="Minutes"
                      onValueChange={(val) => handleUpdateCpt(row.id, "minutes", val)}
                      className="w-full px-2.5 py-2 pr-8 rounded-lg bg-black/30 border border-[var(--border)] text-white font-mono text-xs font-bold"
                    />
                    <span className="absolute right-2.5 top-2.5 text-[10px] font-mono text-[var(--text-muted)]">
                      m
                    </span>
                  </div>
                  <div className="col-span-10 sm:col-span-3 flex items-center justify-between sm:justify-end gap-2 text-xs font-mono">
                    <span
                      className={`px-2 py-1 rounded font-bold ${
                        payerRule === "cms"
                          ? "bg-[var(--neon-cyan)]/25 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/60"
                          : "bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)]"
                      }`}
                    >
                      CMS: {row.cmsAllocatedUnits}U
                    </span>
                    <span
                      className={`px-2 py-1 rounded font-bold ${
                        payerRule === "ama"
                          ? "bg-[var(--neon-pink)]/25 text-[var(--neon-pink)] border border-[var(--neon-pink)]/60"
                          : "bg-[var(--neon-pink)]/10 text-[var(--neon-pink)]"
                      }`}
                    >
                      AMA: {row.amaSeparateUnits}U
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveCpt(row.id)}
                      aria-label="Remove CPT code"
                      className="p-1.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <label className="md:col-span-2 flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] cursor-pointer text-xs font-mono text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={untimedEval}
                  onChange={(e) => setUntimedEval(e.target.checked)}
                  className="accent-[var(--neon-cyan)] w-4 h-4"
                />
                <span>Include 1 Untimed Evaluation / Re-Eval Code (97161–97167 = +1 flat unit, excluded from timed pool)</span>
              </label>
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                  <span>Rate Per Unit ($)</span>
                </label>
                <NumericInput
                  min={0}
                  value={ratePerUnit}
                  aria-label="Rate per unit USD"
                  onValueChange={setRatePerUnit}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] focus:border-[var(--neon-cyan)] focus:outline-none text-white font-mono text-sm font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase">Pooled Timed Mins</div>
                <div className="font-mono text-3xl font-extrabold text-white mt-1">
                  {multiCptResult.totalTimedMinutes}m
                </div>
              </div>
              <div
                className={`p-4 rounded-xl bg-[var(--bg-elevated)] border ${
                  payerRule === "cms" ? "border-[var(--neon-cyan)]" : "border-[var(--neon-cyan)]/35"
                }`}
              >
                <div className="text-[11px] font-mono text-[var(--neon-cyan)] uppercase">Medicare CMS Total</div>
                <div className="font-mono text-3xl font-extrabold text-[var(--neon-cyan)] mt-1">
                  {multiCptResult.cmsGrandTotal}U
                </div>
                <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                  ${multiCptResult.cmsRevenue.toFixed(2)} est.
                </div>
              </div>
              <div
                className={`p-4 rounded-xl bg-[var(--bg-elevated)] border ${
                  payerRule === "ama" ? "border-[var(--neon-pink)]" : "border-[var(--neon-pink)]/35"
                }`}
              >
                <div className="text-[11px] font-mono text-[var(--neon-pink)] uppercase">AMA SPM Total</div>
                <div className="font-mono text-3xl font-extrabold text-[var(--neon-pink)] mt-1">
                  {multiCptResult.amaGrandTotal}U
                </div>
                <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                  ${multiCptResult.amaRevenue.toFixed(2)} est.
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase">Active Rule Diff</div>
                <div className="font-mono text-3xl font-extrabold text-white mt-1">
                  {multiCptResult.ruleDifference >= 0 ? "+" : ""}
                  {multiCptResult.ruleDifference}U
                </div>
                <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                  Active: {activeMultiTotal}U (${activeMultiRevenue.toFixed(2)})
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODE: MINUTES -> UNITS */}
        {mode === "minutes_to_units" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
                <span>QUICK MINUTE PRESETS</span>
                <span>CMS 8-MINUTE THRESHOLD</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {MINUTE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMinutes(preset)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                      singleMetrics.mins === preset
                        ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                        : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-white"
                    }`}
                  >
                    {preset} min
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                  Direct Timed Minutes
                </label>
                <NumericInput
                  min={0}
                  max={600}
                  value={minutes}
                  onValueChange={setMinutes}
                  className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] focus:border-[var(--neon-cyan)] focus:outline-none text-white font-mono text-lg font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                  <span>Rate Per Unit (Optional)</span>
                </label>
                <NumericInput
                  min={0}
                  value={ratePerUnit}
                  onValueChange={setRatePerUnit}
                  className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] focus:border-[var(--neon-cyan)] focus:outline-none text-white font-mono text-base font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2 p-6 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--neon-cyan)]/40 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--neon-cyan)]">
                    Total Billable Units
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)]">
                    {singleMetrics.bracket.min}–{singleMetrics.bracket.max}m Bracket
                  </span>
                </div>
                <div className="my-2 flex items-baseline gap-3">
                  <span className="font-mono text-5xl font-black text-white">{singleMetrics.activeUnits}</span>
                  <span className="text-sm font-mono text-[var(--neon-cyan)]">
                    {singleMetrics.activeUnits === 1 ? "BILLABLE UNIT" : "BILLABLE UNITS"}
                  </span>
                </div>
                <div className="text-xs font-mono text-[var(--text-secondary)]">
                  {singleMetrics.activeUnits === 0 ? (
                    <span className="text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Below 8-min minimum. Need {singleMetrics.minsToNext} more min for 1 unit.
                    </span>
                  ) : (
                    <span className="text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      +{singleMetrics.minsToNext} more min reaches {singleMetrics.activeUnits + 1} units ({singleMetrics.nextThreshold}m).
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col justify-between">
                <span className="text-xs font-mono text-[var(--text-muted)] uppercase">Billing Hours Eq.</span>
                <div className="font-mono text-3xl font-extrabold text-white my-2">
                  {singleMetrics.billingHours.toFixed(2)}
                  <span className="text-sm text-[var(--text-muted)] ml-1">hrs</span>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-secondary)]">15-min standard unit = 0.25h</span>
              </div>

              <div className="p-5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col justify-between">
                <span className="text-xs font-mono text-[var(--text-muted)] uppercase">Est. Claim Value</span>
                <div className="font-mono text-3xl font-extrabold text-[var(--neon-pink)] my-2">
                  ${singleMetrics.revenue.toFixed(2)}
                </div>
                <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                  {payerRule === "cms" ? "CMS pooled timed total" : "AMA per-code threshold"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* MODE: UNITS -> MINUTES & HOURS */}
        {mode === "units_to_hours" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                  Target Billable Units (1–96)
                </label>
                <NumericInput
                  min={0}
                  max={96}
                  value={targetUnits}
                  onValueChange={setTargetUnits}
                  className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] focus:border-[var(--neon-cyan)] focus:outline-none text-white font-mono text-lg font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                  Rate Per Unit ($)
                </label>
                <NumericInput
                  min={0}
                  value={ratePerUnit}
                  onValueChange={setRatePerUnit}
                  className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] focus:border-[var(--neon-cyan)] focus:outline-none text-white font-mono text-lg font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--neon-cyan)]/40">
                <div className="text-[11px] font-mono text-[var(--neon-cyan)] uppercase">Required CMS Minute Window</div>
                <div className="font-mono text-3xl font-extrabold text-white mt-1">
                  {reverseMetrics.minMins}–{reverseMetrics.maxMins}m
                </div>
                <div className="text-xs font-mono text-[var(--text-secondary)] mt-1">
                  15m Midpoint: {reverseMetrics.midpoint} mins
                </div>
              </div>
              <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase">Units to Hours Equivalent</div>
                <div className="font-mono text-3xl font-extrabold text-white mt-1">
                  {reverseMetrics.hoursDecimal.toFixed(2)} hrs
                </div>
                <div className="text-xs font-mono text-[var(--text-secondary)] mt-1">
                  Standard 4 units = 1.00 hour
                </div>
              </div>
              <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase">Estimated Value</div>
                <div className="font-mono text-3xl font-extrabold text-[var(--neon-pink)] mt-1">
                  ${reverseMetrics.revenue.toFixed(2)}
                </div>
                <div className="text-xs font-mono text-[var(--text-secondary)] mt-1">
                  @ ${ratePerUnit.toFixed(2)}/unit
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Outpatient Audit Notice */}
        <p className="text-[11px] font-mono text-[var(--text-muted)]">
          Outpatient audit note: Medicare CMS pools timed CPT minutes first; AMA SPM checks each code independently (&ge;8 min). Informational estimate only — not legal, billing, or compliance advice.
        </p>

        {/* Bottom Action Bar */}
        <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/calculator/physical-therapy"
            className="text-xs font-mono text-[var(--neon-cyan)] hover:underline inline-flex items-center gap-1.5"
          >
            <span>Open Full-Shift PT Productivity &amp; Clock-Out Suite</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-bu-export-csv="true"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--neon-cyan)] text-black text-xs font-mono font-bold hover:opacity-90 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              data-bu-print="true"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--neon-cyan)] text-xs font-mono text-white transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
              <span>Print Billing Sheet</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--neon-cyan)] text-xs font-mono text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
