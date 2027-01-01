/**
 * [INPUT]: React (useState, useMemo), lucide-react, NumericInput, src/lib/cleaningServices
 * [OUTPUT]: 导出 CleaningServicesProductivityCalculator 组件（支持 sq ft/hr ↔ m²/hr 零漂移切换、3 个商用报价预设 + 4 个既有设施预设、CSV/打印导出）
 * [POS]: src/components 的商业保洁与物业人效专属计算器，承接 /calculator/cleaning-services 路由
 * [PROTOCOL]: 变更时更新此头部，并同步更新 scripts/guard-bl341-tests.mjs
 */

"use client";

import React, { useMemo, useState } from "react";
import { NumericInput } from "@/components/NumericInput";
import {
  Building,
  Check,
  Clock,
  Copy,
  DollarSign,
  Download,
  Printer,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  CLEANING_SERVICES_CSV_FILENAME,
  COMMERCIAL_BID_PRESETS,
  FACILITY_TYPE_PRESETS,
  areaUnitLabel,
  buildCleaningBidCsv,
  computeCleaningBid,
  computeCleaningCrew,
  computeCleaningDuration,
  displayAreaFromSqFt,
  rateUnitLabel,
  toCanonicalSqFt,
  type AreaUnit,
  type CleaningPresetConfig,
} from "@/lib/cleaningServices";

export function CleaningServicesProductivityCalculator() {
  const [activeTab, setActiveTab] = useState<"duration" | "crew" | "bidding">("duration");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("sqft");
  const [activePresetKey, setActivePresetKey] = useState<string>("office_10k_nightly");
  const [copied, setCopied] = useState(false);

  // 内部规范态统一以 sq ft / sq ft/hr 存储，切换公英制零浮点漂移
  const [facilitySqFt, setFacilitySqFt] = useState<number>(10000);
  const [productionRate, setProductionRate] = useState<number>(3000);
  const [cleaningsPerWeek, setCleaningsPerWeek] = useState<number>(5);
  const [hourlyLaborWage, setHourlyLaborWage] = useState<number>(20.0);

  const [cleanedSqFt, setCleanedSqFt] = useState<number>(10000);
  const [crewSize, setCrewSize] = useState<number>(2);
  const [shiftDurationHours, setShiftDurationHours] = useState<number>(2.0);
  const [facilityTargetRate, setFacilityTargetRate] = useState<number>(3000);

  const [contractSqFt, setContractSqFt] = useState<number>(10000);
  const [monthlyLabor, setMonthlyLabor] = useState<number>(1444);
  const [suppliesPct, setSuppliesPct] = useState<number>(8);
  const [targetProfitMargin, setTargetProfitMargin] = useState<number>(25);

  const uLabel = areaUnitLabel(areaUnit);
  const rLabel = rateUnitLabel(areaUnit);

  const applyPreset = (preset: CleaningPresetConfig) => {
    setActivePresetKey(preset.key);
    setFacilitySqFt(preset.facilitySqFt);
    setProductionRate(preset.productionRate);
    setCleaningsPerWeek(preset.cleaningsPerWeek);
    setHourlyLaborWage(preset.hourlyLaborWage);
    setCleanedSqFt(preset.cleanedSqFt);
    setCrewSize(preset.crewSize);
    setShiftDurationHours(preset.shiftDurationHours);
    setFacilityTargetRate(preset.facilityTargetRate);
    setContractSqFt(preset.contractSqFt);
    setMonthlyLabor(preset.monthlyLabor);
    setSuppliesPct(preset.suppliesPct);
    setTargetProfitMargin(preset.targetProfitMargin);
  };

  const m1 = useMemo(
    () =>
      computeCleaningDuration({
        facilitySqFt,
        productionRate,
        cleaningsPerWeek,
        hourlyLaborWage,
      }),
    [facilitySqFt, productionRate, cleaningsPerWeek, hourlyLaborWage]
  );

  const m2 = useMemo(
    () =>
      computeCleaningCrew({
        cleanedSqFt,
        crewSize,
        shiftDurationHours,
        facilityTargetRate,
      }),
    [cleanedSqFt, crewSize, shiftDurationHours, facilityTargetRate]
  );

  const m3 = useMemo(
    () =>
      computeCleaningBid({
        contractSqFt,
        monthlyLabor,
        suppliesPct,
        targetProfitMargin,
      }),
    [contractSqFt, monthlyLabor, suppliesPct, targetProfitMargin]
  );

  const handleDownloadCsv = () => {
    if (typeof window === "undefined") return;
    const csv = buildCleaningBidCsv({
      unit: areaUnit,
      durationInput: { facilitySqFt, productionRate, cleaningsPerWeek, hourlyLaborWage },
      crewInput: { cleanedSqFt, crewSize, shiftDurationHours, facilityTargetRate },
      bidInput: { contractSqFt, monthlyLabor, suppliesPct, targetProfitMargin },
      duration: m1,
      crew: m2,
      bid: m3,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = CLEANING_SERVICES_CSV_FILENAME;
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

  const copyScorecard = () => {
    const shownArea = displayAreaFromSqFt(facilitySqFt, areaUnit);
    const shownRate = displayAreaFromSqFt(productionRate, areaUnit);
    const shownActualRate = areaUnit === "sqm" ? m2.actualProductionRateSqM.toFixed(1) : m2.actualProductionRateSqFt.toFixed(0);
    const costPerArea = areaUnit === "sqm" ? m1.monthlyCostPerSqM : m1.monthlyCostPerSqFt;
    const bidPerArea = areaUnit === "sqm" ? m3.ratePerSqMMonthly : m3.ratePerSqFtMonthly;
    const report = `### Commercial Cleaning Time & Janitorial Productivity Report
- **Facility Area**: ${shownArea.toLocaleString()} ${uLabel} (${cleaningsPerWeek}x per week)
- **Mode 1 - Cleaning Time Estimator (ISSA 612)**:
  - Estimated Cleaning Time: ${m1.hoursPerClean.toFixed(2)} hours per clean
  - Recommended Crew Size: ${m1.cleanersFor4HrShift} cleaners (for 4.0 hr shift window)
  - Weekly Labor Hours: ${m1.weeklyHours.toFixed(1)} hrs/week
  - Monthly Direct Labor: $${m1.monthlyLaborCost.toFixed(2)} ($${costPerArea.toFixed(3)}/${uLabel}/mo)
  - Pace Rating: ${m1.paceRating.label} (${shownRate.toLocaleString()} ${rLabel})
- **Mode 2 - Crew Output & Velocity**:
  - Crew Output: ${shownActualRate} ${rLabel} (${m2.totalCrewHours.toFixed(1)} total crew hrs)
  - Target Variance: ${m2.variancePct >= 0 ? "+" : ""}${m2.variancePct.toFixed(1)}% (${m2.varianceRating.label})
- **Mode 3 - Janitorial Contract Bidding**:
  - Recommended Monthly Bid: $${m3.recommendedMonthlyBid.toFixed(2)} ($${bidPerArea.toFixed(3)}/${uLabel}/mo)
  - Annual Contract Value: $${m3.annualContractValue.toFixed(2)} (${targetProfitMargin}% margin, $${m3.monthlyProfitMarginDollars.toFixed(2)}/mo net)`;

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(report).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-8 p-6 md:p-8 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Commercial Janitorial &amp; ISSA 612 Tool</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Commercial Cleaning Time &amp; Bid Calculator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Switch between sq ft/hr and m²/hr, estimate crew hours, and export janitorial bid quotes.
          </p>
        </div>

        {/* Unit Switch + Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg p-1 bg-slate-950 border border-slate-800">
            <button
              type="button"
              data-cs-unit="sqft"
              aria-pressed={areaUnit === "sqft"}
              onClick={() => setAreaUnit("sqft")}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition cursor-pointer ${
                areaUnit === "sqft" ? "bg-teal-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              sq ft/hr
            </button>
            <button
              type="button"
              data-cs-unit="sqm"
              aria-pressed={areaUnit === "sqm"}
              onClick={() => setAreaUnit("sqm")}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition cursor-pointer ${
                areaUnit === "sqm" ? "bg-teal-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              m²/hr
            </button>
          </div>
        </div>
      </div>

      {/* Commercial Bid Presets (3 primary) + Facility Reference Presets */}
      <div className="pt-4 pb-6 border-b border-slate-800/80 space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2.5 text-xs font-semibold uppercase tracking-wider text-teal-400">
            <Building className="w-3.5 h-3.5" />
            <span>Quick Commercial Bid Presets</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {COMMERCIAL_BID_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                data-cs-preset={p.key}
                onClick={() => applyPreset(p)}
                className={`text-left p-3 rounded-lg border transition-all cursor-pointer ${
                  activePresetKey === p.key
                    ? "bg-teal-950/50 border-teal-500/70"
                    : "bg-slate-800/60 hover:bg-slate-800 border-slate-700/60"
                }`}
              >
                <div className="text-xs font-semibold text-white">{p.name}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono uppercase text-slate-500">More facilities:</span>
          {FACILITY_TYPE_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => applyPreset(p)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition cursor-pointer ${
                activePresetKey === p.key
                  ? "border-teal-500 text-teal-300 bg-teal-950/40"
                  : "border-slate-700 text-slate-400 hover:text-white bg-slate-950/60"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Navigation */}
      <div className="flex flex-wrap gap-2 my-6 p-1 bg-slate-950 rounded-xl border border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab("duration")}
          className={`flex-1 min-w-[160px] py-2.5 px-3 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "duration" ? "bg-teal-600 text-white shadow-lg" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>1. Cleaning Time (ISSA 612)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("crew")}
          className={`flex-1 min-w-[160px] py-2.5 px-3 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "crew" ? "bg-teal-600 text-white shadow-lg" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>2. Crew Output &amp; Velocity</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("bidding")}
          className={`flex-1 min-w-[160px] py-2.5 px-3 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "bidding" ? "bg-teal-600 text-white shadow-lg" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>3. Contract Bidding &amp; Margin</span>
        </button>
      </div>

      {/* Tab 1: Commercial Cleaning Time Estimator */}
      {activeTab === "duration" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Facility Cleanable Area ({uLabel})</span>
                <span className="font-mono text-teal-400">
                  {displayAreaFromSqFt(facilitySqFt, areaUnit).toLocaleString()} {uLabel}
                </span>
              </label>
              <NumericInput
                min={0}
                value={displayAreaFromSqFt(facilitySqFt, areaUnit)}
                onValueChange={(v) => setFacilitySqFt(toCanonicalSqFt(v, areaUnit))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
              <span className="text-[11px] text-slate-500">1 m² = 10.7639104 sq ft (exact conversion)</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Production Rate ({rLabel})</span>
                <span className="font-mono text-teal-400">
                  {displayAreaFromSqFt(productionRate, areaUnit).toLocaleString()} {rLabel}
                </span>
              </label>
              <NumericInput
                min={0}
                value={displayAreaFromSqFt(productionRate, areaUnit)}
                onValueChange={(v) => setProductionRate(toCanonicalSqFt(v, areaUnit))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
              <span className="text-[11px] text-slate-500">
                {areaUnit === "sqm" ? "ISSA standard: 232 – 325 m²/hr" : "ISSA standard: 2,500 – 3,500 sq ft/hr"}
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Cleaning Frequency (Days / Week)</span>
                <span className="font-mono text-teal-400">{cleaningsPerWeek} days/wk</span>
              </label>
              <NumericInput
                min={1}
                max={7}
                value={cleaningsPerWeek}
                onValueChange={setCleaningsPerWeek}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
              <span className="text-[11px] text-slate-500">Scheduled service days per week</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Fully Loaded Cleaner Wage ($/hr)</span>
                <span className="font-mono text-teal-400">${hourlyLaborWage.toFixed(2)}/hr</span>
              </label>
              <NumericInput
                min={0}
                value={hourlyLaborWage}
                onValueChange={setHourlyLaborWage}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
              <span className="text-[11px] text-slate-500">Base hourly rate + taxes &amp; insurance</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Time per Clean</div>
              <div className="text-2xl font-bold font-mono text-teal-400 mt-1">{m1.hoursPerClean.toFixed(2)}h</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{(m1.hoursPerClean * 60).toFixed(0)} total minutes</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Recommended Crew</div>
              <div className="text-2xl font-bold font-mono text-blue-400 mt-1">{m1.cleanersFor4HrShift} Cleaners</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Based on 4.0h evening shift</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Monthly Direct Labor</div>
              <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">${m1.monthlyLaborCost.toFixed(0)}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                ${(areaUnit === "sqm" ? m1.monthlyCostPerSqM : m1.monthlyCostPerSqFt).toFixed(3)}/{uLabel}/mo
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Cleaning Interval</div>
              <div className="text-2xl font-bold font-mono text-purple-400 mt-1">
                {(areaUnit === "sqm" ? m1.minutesPer100SqM : m1.minutesPer1kSqFt).toFixed(1)}m
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {areaUnit === "sqm" ? "Minutes per 100 m²" : "Minutes per 1,000 sq ft"}
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-xl border ${m1.paceRating.color} flex items-start gap-3`}>
            <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold">{m1.paceRating.label}</div>
              <div className="text-xs opacity-90 mt-0.5">{m1.paceRating.desc}</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Crew Output & Velocity */}
      {activeTab === "crew" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Total Cleaned Area ({uLabel})</span>
                <span className="font-mono text-teal-400">
                  {displayAreaFromSqFt(cleanedSqFt, areaUnit).toLocaleString()} {uLabel}
                </span>
              </label>
              <NumericInput
                min={0}
                value={displayAreaFromSqFt(cleanedSqFt, areaUnit)}
                onValueChange={(v) => setCleanedSqFt(toCanonicalSqFt(v, areaUnit))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Active Cleaners on Duty</span>
                <span className="font-mono text-teal-400">{crewSize} cleaners</span>
              </label>
              <NumericInput
                min={0}
                value={crewSize}
                onValueChange={setCrewSize}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Shift Working Hours</span>
                <span className="font-mono text-teal-400">{shiftDurationHours} hrs</span>
              </label>
              <NumericInput
                min={0}
                value={shiftDurationHours}
                onValueChange={setShiftDurationHours}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Target Rate Benchmark ({rLabel})</span>
                <span className="font-mono text-teal-400">
                  {displayAreaFromSqFt(facilityTargetRate, areaUnit).toLocaleString()} {rLabel}
                </span>
              </label>
              <NumericInput
                min={0}
                value={displayAreaFromSqFt(facilityTargetRate, areaUnit)}
                onValueChange={(v) => setFacilityTargetRate(toCanonicalSqFt(v, areaUnit))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Actual Velocity</div>
              <div className="text-2xl font-bold font-mono text-teal-400 mt-1">
                {areaUnit === "sqm" ? m2.actualProductionRateSqM.toFixed(1) : m2.actualProductionRateSqFt.toFixed(0)}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{rLabel}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Cumulative Crew Hours</div>
              <div className="text-2xl font-bold font-mono text-blue-400 mt-1">{m2.totalCrewHours.toFixed(1)}h</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{crewSize} cleaners × {shiftDurationHours}h</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Target Variance</div>
              <div className={`text-2xl font-bold font-mono mt-1 ${m2.variancePct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {m2.variancePct >= 0 ? "+" : ""}{m2.variancePct.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                vs {displayAreaFromSqFt(facilityTargetRate, areaUnit).toLocaleString()} {rLabel}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Pace Rating</div>
              <div className={`text-base font-bold mt-2 truncate ${m2.varianceRating.color}`}>{m2.varianceRating.label}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Crew velocity audit</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Contract Bidding & Margin */}
      {activeTab === "bidding" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Billable Area ({uLabel})</span>
                <span className="font-mono text-teal-400">
                  {displayAreaFromSqFt(contractSqFt, areaUnit).toLocaleString()} {uLabel}
                </span>
              </label>
              <NumericInput
                min={0}
                value={displayAreaFromSqFt(contractSqFt, areaUnit)}
                onValueChange={(v) => setContractSqFt(toCanonicalSqFt(v, areaUnit))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Monthly Direct Labor Cost ($)</span>
                <span className="font-mono text-teal-400">${monthlyLabor.toLocaleString()}</span>
              </label>
              <NumericInput
                min={0}
                value={monthlyLabor}
                onValueChange={setMonthlyLabor}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Supplies &amp; Chemicals Overhead (%)</span>
                <span className="font-mono text-teal-400">{suppliesPct}%</span>
              </label>
              <NumericInput
                min={0}
                max={50}
                value={suppliesPct}
                onValueChange={setSuppliesPct}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Target Operating Profit Margin (%)</span>
                <span className="font-mono text-teal-400">{targetProfitMargin}%</span>
              </label>
              <NumericInput
                min={0}
                max={80}
                value={targetProfitMargin}
                onValueChange={setTargetProfitMargin}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Monthly Bid Quote</div>
              <div className="text-2xl font-bold font-mono text-teal-400 mt-1">${m3.recommendedMonthlyBid.toFixed(0)}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                ${(areaUnit === "sqm" ? m3.ratePerSqMMonthly : m3.ratePerSqFtMonthly).toFixed(3)} / {uLabel} / mo
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Annual Contract Value</div>
              <div className="text-2xl font-bold font-mono text-blue-400 mt-1">${m3.annualContractValue.toFixed(0)}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">12-month billing value</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Monthly Gross Profit</div>
              <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">${m3.monthlyProfitMarginDollars.toFixed(0)}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{targetProfitMargin}% target margin</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-medium text-slate-400">Monthly Supplies Cost</div>
              <div className="text-2xl font-bold font-mono text-purple-400 mt-1">${m3.supplyCostMonthly.toFixed(0)}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{suppliesPct}% chemical consumable load</div>
            </div>
          </div>
        </div>
      )}

      {/* Export Bar */}
      <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] font-mono text-slate-400">
          Planning estimate only · Exact metric factor: 1 m² = 10.7639104 sq ft
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-cs-export-csv="true"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold bg-teal-600 hover:bg-teal-500 text-white transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            data-cs-print="true"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-teal-400" />
            <span>Print Estimate</span>
          </button>
          <button
            type="button"
            onClick={copyScorecard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? "Copied Report" : "Copy Report"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
