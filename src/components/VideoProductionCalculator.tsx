/**
 * [INPUT]: React (useState, useMemo), lucide-react, NumericInput, src/lib/videoProduction
 * [OUTPUT]: 导出 VideoProductionCalculator 组件（自 833 行瘦身至 <= 600 行、0 裸 input type=number、剧本页数速算预设、五项明细预算表、CSV/打印导出）
 * [POS]: src/components 的视频制作专属交互式计算器，承接 /calculator/video-production 路由
 * [PROTOCOL]: 变更时更新此头部，并同步更新 scripts/guard-bl341-tests.mjs
 */

"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  DollarSign,
  Download,
  Film,
  Printer,
  Scissors,
  Sliders,
  Sparkles,
} from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import {
  VIDEO_PRODUCTION_CSV_FILENAME,
  VIDEO_PROJECT_PRESETS,
  VIDEO_SCRIPT_PRESETS,
  buildVideoProductionCsv,
  computeVideoBudget,
  computeVideoEfficiency,
  computeVideoSchedule,
  scriptPagesToMinutes,
  type VideoProductionPreset,
} from "@/lib/videoProduction";

export default function VideoProductionCalculator() {
  const [activeTab, setActiveTab] = useState<"budget" | "efficiency" | "schedule">("budget");
  const [activePresetKey, setActivePresetKey] = useState<string>("brand_film_5p");
  const [copied, setCopied] = useState<boolean>(false);

  const [scriptPages, setScriptPages] = useState<number>(5);
  const [finishedMinutes, setFinishedMinutes] = useState<number>(5);
  const [rawHours, setRawHours] = useState<number>(10);
  const [editHours, setEditHours] = useState<number>(32);
  const [shootDays, setShootDays] = useState<number>(2);

  const [preProductionCost, setPreProductionCost] = useState<number>(2200);
  const [crewDayRate, setCrewDayRate] = useState<number>(1400);
  const [crewCount, setCrewCount] = useState<number>(3);
  const [gearRentalCost, setGearRentalCost] = useState<number>(2000);
  const [postEditingCost, setPostEditingCost] = useState<number>(3800);
  const [contingencyPct, setContingencyPct] = useState<number>(12);

  const [totalPostHours, setTotalPostHours] = useState<number>(32);
  const [editorCount, setEditorCount] = useState<number>(1);
  const [hoursPerDay, setHoursPerDay] = useState<number>(8);
  const [revisionRounds, setRevisionRounds] = useState<number>(2);

  const applyPreset = (preset: VideoProductionPreset) => {
    setActivePresetKey(preset.key);
    setScriptPages(preset.scriptPages);
    setFinishedMinutes(preset.finishedMinutes);
    setRawHours(preset.rawHours);
    setEditHours(preset.editHours);
    setShootDays(preset.shootDays);
    setPreProductionCost(preset.preProductionCost);
    setCrewDayRate(preset.crewDayRate);
    setCrewCount(preset.crewCount);
    setGearRentalCost(preset.gearRentalCost);
    setPostEditingCost(preset.postEditingCost);
    setContingencyPct(preset.contingencyPct);
    setTotalPostHours(preset.totalPostHours);
    setEditorCount(preset.editorCount);
    setHoursPerDay(preset.hoursPerDay);
    setRevisionRounds(preset.revisionRounds);
  };

  const handleScriptPagesChange = (pages: number) => {
    setActivePresetKey("");
    setScriptPages(pages);
    setFinishedMinutes(scriptPagesToMinutes(pages));
  };

  const efficiencyMetrics = useMemo(
    () => computeVideoEfficiency({ finishedMinutes, rawHours, editHours, shootDays }),
    [finishedMinutes, rawHours, editHours, shootDays]
  );

  const budgetMetrics = useMemo(
    () =>
      computeVideoBudget({
        scriptPages,
        targetMins: finishedMinutes,
        shootDays,
        preProductionCost,
        crewDayRate,
        crewCount,
        gearRentalCost,
        postEditingCost,
        contingencyPct,
      }),
    [scriptPages, finishedMinutes, shootDays, preProductionCost, crewDayRate, crewCount, gearRentalCost, postEditingCost, contingencyPct]
  );

  const scheduleMetrics = useMemo(
    () => computeVideoSchedule({ totalPostHours, editorCount, hoursPerDay, revisionRounds }),
    [totalPostHours, editorCount, hoursPerDay, revisionRounds]
  );

  const handleDownloadCsv = () => {
    if (typeof window === "undefined") return;
    const csv = buildVideoProductionCsv({
      budgetInput: {
        scriptPages,
        targetMins: finishedMinutes,
        shootDays,
        preProductionCost,
        crewDayRate,
        crewCount,
        gearRentalCost,
        postEditingCost,
        contingencyPct,
      },
      efficiency: efficiencyMetrics,
      budget: budgetMetrics,
      schedule: scheduleMetrics,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = VIDEO_PRODUCTION_CSV_FILENAME;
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

  const handleCopyReport = () => {
    const itemLines = budgetMetrics.lineItems.map(
      (item) => `- ${item.label}: $${item.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${item.sharePct.toFixed(1)}%)`
    );
    const report = [
      "VIDEO PRODUCTION COST & BUDGET ESTIMATE",
      `Script Length: ${scriptPages} page(s) (~${finishedMinutes} finished min)`,
      ...itemLines,
      `Total Budget: $${budgetMetrics.totalCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      `Cost Per Finished Minute: $${budgetMetrics.costPerFinishedMin.toLocaleString("en-US")}/min`,
      `Shooting Ratio: ${efficiencyMetrics.shootingRatio.toFixed(1)}:1`,
      `Delivery Forecast: ${scheduleMetrics.calendarDays} calendar days (${scheduleMetrics.formattedDate})`,
    ].join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(report).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-8 bg-card/60 backdrop-blur-md rounded-2xl border border-border/60 shadow-xl overflow-hidden">
      {/* Header & Script-to-Runtime Presets */}
      <div className="p-6 md:p-8 border-b border-border/40 bg-gradient-to-r from-cyan-500/10 via-background to-blue-500/10 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-3">
              <Film className="w-3.5 h-3.5" />
              <span>Script-to-Budget Production Suite</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground font-display">
              Video Production Cost &amp; Script Estimator
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Rule of thumb: 1 script page &asymp; 1 finished minute. Adjust crew day rates, gear, post, and contingency below.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-vp-export-csv="true"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-mono font-bold text-xs hover:opacity-90 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              data-vp-print="true"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-background border border-border text-foreground font-mono text-xs hover:border-cyan-500 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Print Budget</span>
            </button>
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-background border border-border text-foreground font-mono text-xs hover:border-cyan-500 transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
              <span>{copied ? "Copied!" : "Copy Brief"}</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-border/40">
          <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            Script Pages &rarr; Runtime Quick Presets (1 page &asymp; 1 min)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {VIDEO_SCRIPT_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                data-vp-preset={p.key}
                onClick={() => applyPreset(p)}
                className={`text-left p-3 rounded-lg border transition-all text-xs cursor-pointer ${
                  activePresetKey === p.key
                    ? "bg-cyan-500/15 border-cyan-500 text-foreground"
                    : "bg-background/50 hover:bg-background/90 border-border/50 text-foreground"
                }`}
              >
                <div className="font-semibold text-cyan-300">{p.name}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">{p.desc}</div>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-mono uppercase text-muted-foreground">More formats:</span>
            {VIDEO_PROJECT_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => applyPreset(p)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition cursor-pointer ${
                  activePresetKey === p.key
                    ? "border-cyan-500 text-cyan-300 bg-cyan-500/10"
                    : "border-border/50 text-muted-foreground hover:text-foreground bg-background/40"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex border-b border-border/40 bg-muted/30 px-6 gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("budget")}
          className={`py-3.5 px-4 font-medium text-sm border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "budget" ? "border-cyan-500 text-cyan-400" : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>1. Itemized Budget &amp; Script</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("efficiency")}
          className={`py-3.5 px-4 font-medium text-sm border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "efficiency" ? "border-cyan-500 text-cyan-400" : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Scissors className="w-4 h-4" />
          <span>2. Output &amp; Editing Pace</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("schedule")}
          className={`py-3.5 px-4 font-medium text-sm border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "schedule" ? "border-cyan-500 text-cyan-400" : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>3. Turnaround &amp; Crew Schedule</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="p-6 md:p-8">
        {activeTab === "budget" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Script Pages (&asymp; min)
                </label>
                <NumericInput
                  min={0}
                  value={scriptPages}
                  onValueChange={handleScriptPagesChange}
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Pre-Production ($)
                </label>
                <NumericInput
                  min={0}
                  value={preProductionCost}
                  onValueChange={setPreProductionCost}
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Crew Day Rate ($/person)
                </label>
                <NumericInput
                  min={0}
                  value={crewDayRate}
                  onValueChange={setCrewDayRate}
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Crew Headcount &times; Days
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <NumericInput
                    min={0}
                    aria-label="Crew count"
                    value={crewCount}
                    onValueChange={setCrewCount}
                    className="w-full px-2.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                  />
                  <NumericInput
                    min={0}
                    aria-label="Shoot days"
                    value={shootDays}
                    onValueChange={setShootDays}
                    className="w-full px-2.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Gear Rental ($)
                </label>
                <NumericInput
                  min={0}
                  value={gearRentalCost}
                  onValueChange={setGearRentalCost}
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Post &amp; Editing ($)
                </label>
                <NumericInput
                  min={0}
                  value={postEditingCost}
                  onValueChange={setPostEditingCost}
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Contingency (10–15%)
                </label>
                <div className="flex items-center gap-1.5">
                  <NumericInput
                    min={0}
                    max={50}
                    aria-label="Contingency percentage"
                    value={contingencyPct}
                    onValueChange={setContingencyPct}
                    className="w-20 px-2.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                  />
                  {[10, 12, 15].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setContingencyPct(pct)}
                      className={`px-2 py-1.5 rounded text-[11px] font-mono border cursor-pointer ${
                        contingencyPct === pct ? "border-cyan-500 text-cyan-300 bg-cyan-500/15" : "border-border text-muted-foreground"
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Finished Runtime (min)
                </label>
                <NumericInput
                  min={0}
                  value={finishedMinutes}
                  onValueChange={setFinishedMinutes}
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-background/70 border border-cyan-500/40">
                <div className="text-xs text-muted-foreground">Total Budget</div>
                <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
                  ${budgetMetrics.totalCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </div>
                <div className="text-[11px] text-muted-foreground">Incl. {budgetMetrics.contingencyPct}% contingency</div>
              </div>
              <div className="p-4 rounded-xl bg-background/70 border border-border/60">
                <div className="text-xs text-muted-foreground">Cost / Finished Min</div>
                <div className="text-2xl font-bold font-mono text-foreground mt-1">
                  ${budgetMetrics.costPerFinishedMin.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </div>
                <div className="text-[11px] text-muted-foreground">${budgetMetrics.costPerSecond.toFixed(2)} / second</div>
              </div>
              <div className="p-4 rounded-xl bg-background/70 border border-border/60">
                <div className="text-xs text-muted-foreground">Subtotal (Ex-Reserve)</div>
                <div className="text-2xl font-bold font-mono text-foreground mt-1">
                  ${budgetMetrics.subtotal.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </div>
                <div className="text-[11px] text-muted-foreground">Contingency: ${budgetMetrics.contingencyAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
              </div>
              <div className="p-4 rounded-xl bg-background/70 border border-border/60">
                <div className="text-xs text-muted-foreground">Budget Tier</div>
                <div className={`text-sm font-bold mt-2 leading-snug ${budgetMetrics.tierColor}`}>
                  {budgetMetrics.tierLabel}
                </div>
              </div>
            </div>

            {/* Itemized Budget Breakdown Table */}
            <div className="overflow-x-auto rounded-xl border border-border/60 bg-background/50" data-vp-budget-table="true">
              <table className="w-full text-left text-xs md:text-sm border-collapse">
                <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[11px] border-b border-border/60">
                  <tr>
                    <th className="p-3">Line Item</th>
                    <th className="p-3">Basis / Scope</th>
                    <th className="p-3 text-right">Amount (USD)</th>
                    <th className="p-3 text-right">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {budgetMetrics.lineItems.map((row) => (
                    <tr key={row.key} className="hover:bg-muted/20">
                      <td className="p-3 font-sans font-semibold text-foreground">{row.label}</td>
                      <td className="p-3 font-sans text-muted-foreground text-xs">{row.basis}</td>
                      <td className="p-3 text-right text-foreground">
                        ${row.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-right text-cyan-400">{row.sharePct.toFixed(1)}%</td>
                    </tr>
                  ))}
                  <tr className="bg-cyan-500/10 font-bold text-foreground">
                    <td className="p-3 font-sans">Total Project Budget</td>
                    <td className="p-3 font-sans text-xs font-normal text-muted-foreground">
                      {scriptPages} script page(s) &asymp; {finishedMinutes} min delivered
                    </td>
                    <td className="p-3 text-right text-cyan-300">
                      ${budgetMetrics.totalCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-3 text-right text-cyan-300">100.0%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "efficiency" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>Footage &amp; Labor Parameters</span>
              </h3>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Finished Video Duration (min)</label>
                <NumericInput min={0} value={finishedMinutes} onValueChange={setFinishedMinutes} className="w-full px-3.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Raw Footage Shot (hours)</label>
                <NumericInput min={0} value={rawHours} onValueChange={setRawHours} className="w-full px-3.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Editing &amp; Post Hours</label>
                <NumericInput min={0} value={editHours} onValueChange={setEditHours} className="w-full px-3.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Shooting Days on Set</label>
                <NumericInput min={0} value={shootDays} onValueChange={setShootDays} className="w-full px-3.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm" />
              </div>
            </div>

            <div className="bg-background/60 rounded-xl p-5 border border-border/50 flex flex-col justify-between space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-muted/40 border border-border/40">
                  <div className="text-xs text-muted-foreground">Shooting Ratio</div>
                  <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">{efficiencyMetrics.shootingRatio.toFixed(0)}:1</div>
                </div>
                <div className="p-3.5 rounded-lg bg-muted/40 border border-border/40">
                  <div className="text-xs text-muted-foreground">Editing Pace</div>
                  <div className="text-2xl font-bold font-mono text-foreground mt-1">{efficiencyMetrics.editHoursPerFinishedMin.toFixed(1)}h</div>
                </div>
              </div>
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex justify-between py-1.5 border-b border-border/40">
                  <span>Total Production Labor:</span>
                  <span className="font-mono font-semibold text-foreground">{efficiencyMetrics.totalLaborHours} hours</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-border/40">
                  <span>Edit-to-Raw Ratio:</span>
                  <span className="font-mono font-semibold text-foreground">{efficiencyMetrics.editToRawRatio.toFixed(1)}x</span>
                </div>
              </div>
              <div className={`p-3 rounded-lg border text-xs font-medium flex items-center gap-2 ${efficiencyMetrics.badgeColor}`}>
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Classification: {efficiencyMetrics.efficiencyRating}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === "schedule" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                <span>Post-Production Timeline</span>
              </h3>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Total Post-Production Hours</label>
                <NumericInput min={0} value={totalPostHours} onValueChange={setTotalPostHours} className="w-full px-3.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Dedicated Video Editors</label>
                <NumericInput min={1} max={10} value={editorCount} onValueChange={setEditorCount} className="w-full px-3.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Daily Hours per Editor</label>
                <NumericInput min={1} max={16} value={hoursPerDay} onValueChange={setHoursPerDay} className="w-full px-3.5 py-2 rounded-lg bg-background border border-border text-foreground font-mono text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Client Revision Rounds</label>
                <select
                  value={revisionRounds}
                  onChange={(e) => setRevisionRounds(Number(e.target.value) || 1)}
                  className="w-full px-3.5 py-2 rounded-lg bg-background border border-border text-foreground text-sm"
                >
                  <option value={1}>1 Round (Rough Cut + Final)</option>
                  <option value={2}>2 Rounds (Standard Agency)</option>
                  <option value={3}>3 Rounds (Stakeholder Committee)</option>
                  <option value={4}>4 Rounds (Intensive Review)</option>
                </select>
              </div>
            </div>

            <div className="bg-background/60 rounded-xl p-5 border border-border/50 flex flex-col justify-between space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-muted/40 border border-border/40">
                  <div className="text-xs text-muted-foreground">Calendar Days</div>
                  <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">{scheduleMetrics.calendarDays} Days</div>
                </div>
                <div className="p-3.5 rounded-lg bg-muted/40 border border-border/40">
                  <div className="text-xs text-muted-foreground">Target Delivery</div>
                  <div className="text-lg font-bold font-mono text-foreground mt-1">{scheduleMetrics.formattedDate}</div>
                </div>
              </div>
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex justify-between py-1.5 border-b border-border/40">
                  <span>Net Editor Workdays:</span>
                  <span className="font-mono font-semibold text-foreground">{scheduleMetrics.netWorkingDays} days</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-border/40">
                  <span>Total Business Days:</span>
                  <span className="font-mono font-semibold text-foreground">{scheduleMetrics.businessDays} business days</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-border/40">
                  <span>Team Daily Bandwidth:</span>
                  <span className="font-mono font-semibold text-foreground">{editorCount * hoursPerDay} labor hrs/day</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs flex items-center gap-2">
                <Clock className="w-4 h-4 shrink-0" />
                <span>Plan 2 business days per revision cycle to protect delivery dates.</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
