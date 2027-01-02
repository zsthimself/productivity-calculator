/**
 * @INPUT: React hooks, Lucide icons, NumericInput, src/lib/dataEntry
 * @OUTPUT: 导出 DataEntryProductivityCalculator 交互组件及默认导出（零裸 number input，含首屏 WPM↔KPH 实时互算 + 准确率折算、3 真实岗位预设、Export CSV 班次考核单与一键打印）
 * [POS]: src/components 的数据录入效率、KPH/WPM 转换与每千条记录成本计算引擎，承接 /calculator/data-entry 路由；纯计算与导出逻辑抽离至 src/lib/dataEntry.ts
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 components/_META.md 与 scripts/guard-bl346-tests.mjs。
 */
"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  Download,
  FileSpreadsheet,
  Keyboard,
  Printer,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { NumericInput } from "@/components/NumericInput";
import {
  DATA_ENTRY_CSV_FILENAME,
  DATA_ENTRY_ROLE_PRESETS,
  buildDataEntryCsv,
  buildDataEntryMarkdown,
  computeCostPerThousand,
  computeKphAccuracy,
  computeWpmKphConversion,
  computeWpmVelocity,
  type ConverterDirection,
  type DataEntryCalcMode,
  type DataEntryRolePreset,
} from "@/lib/dataEntry";
import { copyTextWithFallback, downloadCsvFile, printCurrentPage } from "@/lib/clientExport";

const TONE_CLASSES: Record<string, string> = {
  emerald: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
  cyan: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
  indigo: "bg-indigo-500/10 border-indigo-500/30 text-indigo-400",
  rose: "bg-rose-500/10 border-rose-500/30 text-rose-400",
  amber: "bg-amber-500/10 border-amber-500/30 text-amber-400",
};

export function DataEntryProductivityCalculator() {
  const [mode, setMode] = useState<DataEntryCalcMode>("kph_accuracy");
  const [activePresetKey, setActivePresetKey] = useState<string>("invoice_medical_12000");
  const [copied, setCopied] = useState(false);

  // First-screen live WPM <-> KPH converter + accuracy adjustment
  const [convDirection, setConvDirection] = useState<ConverterDirection>("kph_to_wpm");
  const [convInputValue, setConvInputValue] = useState<number>(12000);
  const [convAccuracyPct, setConvAccuracyPct] = useState<number>(99.5);

  // Mode 1: KPH & Net Accuracy
  const [grossKph, setGrossKph] = useState<number>(12000);
  const [hourlyErrors, setHourlyErrors] = useState<number>(10);
  const [penaltyMultiplier, setPenaltyMultiplier] = useState<number>(6);
  const [shiftHours, setShiftHours] = useState<number>(8);

  // Mode 2: WPM & Batch Velocity
  const [grossWpm, setGrossWpm] = useState<number>(40);
  const [keystrokesPerRecord, setKeystrokesPerRecord] = useState<number>(240);
  const [allocatedHours, setAllocatedHours] = useState<number>(8);
  const [shiftTargetRecords, setShiftTargetRecords] = useState<number>(380);

  // Mode 3: Cost Per 1,000 Records (all numeric inputs use <NumericInput />)
  const [hourlyWage, setHourlyWage] = useState<number>(24.0);
  const [recordsPerHour, setRecordsPerHour] = useState<number>(50);
  const [monthlyVolume, setMonthlyVolume] = useState<number>(18000);
  const [reworkOverheadPct, setReworkOverheadPct] = useState<number>(2.5);
  const [benchmarkOffshoreRate, setBenchmarkOffshoreRate] = useState<number>(210);

  const converter = useMemo(
    () =>
      computeWpmKphConversion({
        direction: convDirection,
        value: convInputValue,
        accuracyPct: convAccuracyPct,
      }),
    [convDirection, convInputValue, convAccuracyPct]
  );

  const mode1Stats = useMemo(
    () => computeKphAccuracy({ grossKph, hourlyErrors, penaltyMultiplier, shiftHours }),
    [grossKph, hourlyErrors, penaltyMultiplier, shiftHours]
  );

  const mode2Stats = useMemo(
    () => computeWpmVelocity({ grossWpm, keystrokesPerRecord, allocatedHours, shiftTargetRecords }),
    [grossWpm, keystrokesPerRecord, allocatedHours, shiftTargetRecords]
  );

  const mode3Stats = useMemo(
    () =>
      computeCostPerThousand({
        hourlyWage,
        recordsPerHour,
        monthlyVolume,
        reworkOverheadPct,
        benchmarkOffshoreRate,
      }),
    [hourlyWage, recordsPerHour, monthlyVolume, reworkOverheadPct, benchmarkOffshoreRate]
  );

  const switchDirection = (next: ConverterDirection) => {
    if (next === convDirection) return;
    setConvInputValue(next === "wpm_to_kph" ? converter.grossWpm : converter.grossKph);
    setConvDirection(next);
  };

  const applyPreset = (preset: DataEntryRolePreset) => {
    setActivePresetKey(preset.key);
    setGrossKph(preset.grossKph);
    setHourlyErrors(preset.hourlyErrors);
    setPenaltyMultiplier(preset.penaltyMultiplier);
    setShiftHours(preset.shiftHours);
    setGrossWpm(preset.wpm);
    setKeystrokesPerRecord(preset.keystrokesPerRecord);
    setAllocatedHours(preset.allocatedHours);
    setShiftTargetRecords(preset.shiftTargetRecords);
    setHourlyWage(preset.hourlyWage);
    setRecordsPerHour(preset.recordsPerHour);
    setMonthlyVolume(preset.monthlyVolume);
    setReworkOverheadPct(preset.reworkOverheadPct);
    setBenchmarkOffshoreRate(preset.benchmarkOffshoreRate);
    if (preset.key === "general_typing_60wpm") {
      setConvDirection("wpm_to_kph");
      setConvInputValue(preset.wpm);
    } else {
      setConvDirection("kph_to_wpm");
      setConvInputValue(preset.grossKph);
    }
    setConvAccuracyPct(preset.accuracyPct);
  };

  const copyReport = async () => {
    const report = buildDataEntryMarkdown({
      mode, converter, mode1: mode1Stats, mode2: mode2Stats, mode3: mode3Stats,
      shiftHours, grossWpm, keystrokesPerRecord, allocatedHours, shiftTargetRecords,
      hourlyWage, recordsPerHour, monthlyVolume, reworkOverheadPct, benchmarkOffshoreRate,
    });
    await copyTextWithFallback(report);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const exportCsv = () => {
    const csv = buildDataEntryCsv({
      mode, converter, mode1: mode1Stats, mode2: mode2Stats, mode3: mode3Stats,
      shiftHours, grossWpm, keystrokesPerRecord, allocatedHours, shiftTargetRecords,
      hourlyWage, recordsPerHour, monthlyVolume, reworkOverheadPct,
    });
    downloadCsvFile(csv, DATA_ENTRY_CSV_FILENAME);
  };

  const printScorecard = () => printCurrentPage();

  return (
    <div className="card-neon rounded-2xl p-6 md:p-8 mb-12 border border-cyan-500/20 bg-slate-950/80 backdrop-blur-xl shadow-2xl shadow-cyan-950/30 space-y-6">
      {/* Header & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Activity className="w-3.5 h-3.5" />
            BPO &amp; Back-Office Workstation Engine
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            Data Entry Productivity Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-de-export-csv="true"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--neon-cyan)] text-black text-xs font-mono font-bold hover:opacity-90 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            data-de-print="true"
            onClick={printScorecard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-white text-xs font-mono border border-slate-700 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-cyan-400" />
            <span>Print Scorecard</span>
          </button>
          <button
            type="button"
            onClick={copyReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 text-xs font-medium border border-slate-700/60 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copied ? "Copied!" : "Copy Audit"}</span>
          </button>
        </div>
      </div>

      {/* First-Screen Instant WPM <-> KPH Converter + Accuracy Adjustment */}
      <div
        data-de-converter="true"
        className="p-4 md:p-5 rounded-xl bg-slate-900/70 border border-cyan-500/30 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ArrowLeftRight className="w-4 h-4 text-cyan-400" />
            <span>Instant WPM ↔ KPH Converter (Accuracy-Adjusted)</span>
          </div>
          <div className="inline-flex rounded-lg p-1 bg-black/40 border border-slate-700 gap-1">
            <button
              type="button"
              data-de-conv-dir="wpm_to_kph"
              aria-pressed={convDirection === "wpm_to_kph"}
              onClick={() => switchDirection("wpm_to_kph")}
              className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition cursor-pointer ${
                convDirection === "wpm_to_kph" ? "bg-cyan-400 text-black" : "text-slate-300 hover:text-white"
              }`}
            >
              WPM → KPH
            </button>
            <button
              type="button"
              data-de-conv-dir="kph_to_wpm"
              aria-pressed={convDirection === "kph_to_wpm"}
              onClick={() => switchDirection("kph_to_wpm")}
              className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition cursor-pointer ${
                convDirection === "kph_to_wpm" ? "bg-cyan-400 text-black" : "text-slate-300 hover:text-white"
              }`}
            >
              KPH → WPM
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div className="space-y-1">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
              {convDirection === "wpm_to_kph" ? "Gross Typing Speed (WPM)" : "Gross Keystrokes/Hr (KPH)"}
            </label>
            <NumericInput
              min={0}
              max={convDirection === "wpm_to_kph" ? 300 : 90000}
              value={convInputValue}
              aria-label="Converter speed input"
              onValueChange={setConvInputValue}
              className="w-full h-10 px-3 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm font-bold focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
              Accuracy Rate (%)
            </label>
            <NumericInput
              min={0}
              max={100}
              value={convAccuracyPct}
              aria-label="Converter accuracy percentage"
              onValueChange={setConvAccuracyPct}
              className="w-full h-10 px-3 rounded-lg bg-slate-950 border border-slate-700 text-emerald-300 font-mono text-sm font-bold focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
            <div className="text-[10px] font-mono uppercase text-slate-400">Gross Equivalent</div>
            <div className="font-mono text-sm font-bold text-white mt-0.5">
              {converter.grossWpm.toFixed(1)} WPM · {Math.round(converter.grossKph).toLocaleString()} KPH
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/40">
            <div className="text-[10px] font-mono uppercase text-cyan-300">Net Effective ({converter.accuracyPct.toFixed(1)}%)</div>
            <div className="font-mono text-sm font-bold text-cyan-200 mt-0.5">
              {converter.netEffectiveWpm.toFixed(1)} WPM · {Math.round(converter.netEffectiveKph).toLocaleString()} KPH
            </div>
          </div>
        </div>
        <p className="text-[11px] font-mono text-slate-400">
          Standard formula: 1 WPM = 5 keystrokes/min × 60 = 300 KPH. Net Effective = Gross × (Accuracy % ÷ 100).
        </p>
      </div>

      {/* 3 Job-Test One-Click Presets */}
      <div>
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Real Job-Test Presets
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {DATA_ENTRY_ROLE_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              data-de-preset={preset.key}
              onClick={() => applyPreset(preset)}
              className={`px-3.5 py-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                activePresetKey === preset.key
                  ? "bg-cyan-500/15 border-cyan-400 text-white"
                  : "bg-slate-900/60 hover:bg-cyan-950/30 border-slate-800 hover:border-cyan-500/40 text-slate-200"
              }`}
            >
              <div className="font-semibold text-white">{preset.label}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">{preset.subtitle}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Mode Navigation Tabs */}
      <div className="flex border-b border-slate-800 overflow-x-auto">
        <button
          type="button"
          onClick={() => setMode("kph_accuracy")}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            mode === "kph_accuracy"
              ? "border-cyan-400 text-cyan-400 bg-cyan-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Keyboard className="w-4 h-4" />
          KPH &amp; Net Accuracy
        </button>
        <button
          type="button"
          onClick={() => setMode("wpm_velocity")}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            mode === "wpm_velocity"
              ? "border-cyan-400 text-cyan-400 bg-cyan-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          WPM &amp; Batch Velocity
        </button>
        <button
          type="button"
          onClick={() => setMode("cost_per_thousand")}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            mode === "cost_per_thousand"
              ? "border-cyan-400 text-cyan-400 bg-cyan-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Cost per 1,000 Records &amp; BPO
        </button>
      </div>

      {/* Mode 1: KPH & Net Accuracy */}
      {mode === "kph_accuracy" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Gross Keystrokes Per Hour (KPH)</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {grossKph.toLocaleString()} KPH
                </span>
              </div>
              <input
                type="range"
                min="4000"
                max="18000"
                step="250"
                value={grossKph}
                onChange={(e) => {
                  setActivePresetKey("");
                  setGrossKph(Number(e.target.value));
                }}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>Entry: 6,000</span>
                <span>Standard: 10,000</span>
                <span>Elite: 15,000+</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Keying Errors (per hour)</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {hourlyErrors} errors
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="150"
                step="1"
                value={hourlyErrors}
                onChange={(e) => {
                  setActivePresetKey("");
                  setHourlyErrors(Number(e.target.value));
                }}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Error Penalty Multiplier</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {penaltyMultiplier}x penalty
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="1"
                value={penaltyMultiplier}
                onChange={(e) => setPenaltyMultiplier(Number(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Shift Length (Hours)</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {shiftHours} hrs
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="12"
                step="0.5"
                value={shiftHours}
                onChange={(e) => setShiftHours(Number(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-900/60 rounded-xl p-6 border border-slate-800 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className={`p-3 rounded-lg border text-xs font-medium ${TONE_CLASSES[mode1Stats.tierTone]}`}>
                <span className="font-bold">Reference Tier:</span> {mode1Stats.tierLabel}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                    <Keyboard className="w-3.5 h-3.5 text-cyan-400" />
                    Net Billable KPH
                  </div>
                  <div className="text-2xl md:text-3xl font-bold font-mono text-cyan-300">
                    {Math.round(mode1Stats.netKph).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Deducted: -{mode1Stats.deduction.toLocaleString()} KPH
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Net Accuracy %
                  </div>
                  <div className="text-2xl md:text-3xl font-bold font-mono text-emerald-400">
                    {mode1Stats.netAccuracyPct.toFixed(2)}%
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Raw: {mode1Stats.rawAccuracyPct.toFixed(2)}%</div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Equivalent Typing Speed:</span>
                  <span className="font-mono text-slate-200 font-semibold">{mode1Stats.equivalentWpm.toFixed(1)} WPM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Shift Total Net Keystrokes ({shiftHours}h):</span>
                  <span className="font-mono text-slate-200 font-semibold">
                    {Math.round(mode1Stats.shiftTotalNetKeystrokes).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-3">
              Informational reference benchmarks only — not HR compliance or legal hiring standards.
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: WPM & Batch Velocity */}
      {mode === "wpm_velocity" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Gross Typing Speed (WPM)</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {grossWpm} WPM
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                step="1"
                value={grossWpm}
                onChange={(e) => setGrossWpm(Number(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Keystrokes per Record / Form</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {keystrokesPerRecord} keystrokes
                </span>
              </div>
              <input
                type="range"
                min="40"
                max="600"
                step="10"
                value={keystrokesPerRecord}
                onChange={(e) => setKeystrokesPerRecord(Number(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Allocated Processing Hours</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {allocatedHours} hrs
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="12"
                step="0.5"
                value={allocatedHours}
                onChange={(e) => setAllocatedHours(Number(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Shift Target Batch Quota</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {shiftTargetRecords} records
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="800"
                step="10"
                value={shiftTargetRecords}
                onChange={(e) => setShiftTargetRecords(Number(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-900/60 rounded-xl p-6 border border-slate-800 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className={`p-3 rounded-lg border text-xs font-medium ${TONE_CLASSES[mode2Stats.tierTone]}`}>
                <span className="font-bold">Throughput Status:</span> {mode2Stats.velocityTier}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />
                    Throughput Rate
                  </div>
                  <div className="text-2xl md:text-3xl font-bold font-mono text-cyan-300">
                    {mode2Stats.recPerHour.toFixed(1)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Records / hour</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    Cycle Time / Record
                  </div>
                  <div className="text-2xl md:text-3xl font-bold font-mono text-emerald-400">
                    {mode2Stats.secondsPerRecord.toFixed(1)}s
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">per completed form</div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Shift Total Capacity ({allocatedHours}h):</span>
                  <span className="font-mono text-slate-200 font-semibold">{Math.round(mode2Stats.shiftCapacity)} Records</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Quota Target Attainment:</span>
                  <span className="font-mono text-cyan-400 font-semibold">{mode2Stats.attainmentPct.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">100-Record Batch Time:</span>
                  <span className="font-mono text-slate-200 font-semibold">
                    {mode2Stats.minutesFor100Records.toFixed(1)} mins
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-3">
              Records/hr = (WPM × 300) ÷ Keystrokes Per Record.
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Cost Per 1,000 Records & BPO Economics */}
      {mode === "cost_per_thousand" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Hourly Loaded Wage ($)</label>
                <NumericInput
                  min={0}
                  max={250}
                  value={hourlyWage}
                  aria-label="Hourly loaded wage USD"
                  onValueChange={setHourlyWage}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Records Completed / Hour</label>
                <NumericInput
                  min={0}
                  max={500}
                  value={recordsPerHour}
                  aria-label="Records completed per hour"
                  onValueChange={setRecordsPerHour}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">Monthly Record Volume</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {monthlyVolume.toLocaleString()} records
                </span>
              </div>
              <input
                type="range"
                min="2000"
                max="100000"
                step="1000"
                value={monthlyVolume}
                onChange={(e) => setMonthlyVolume(Number(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-200">QA Error Rework Overhead (%)</label>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {reworkOverheadPct.toFixed(1)}% drag
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="0.2"
                value={reworkOverheadPct}
                onChange={(e) => setReworkOverheadPct(Number(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Offshore / BPO Benchmark Rate ($ per 1k Records)
              </label>
              <NumericInput
                min={0}
                max={2000}
                value={benchmarkOffshoreRate}
                aria-label="Offshore BPO benchmark rate USD per 1k records"
                onValueChange={setBenchmarkOffshoreRate}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-900/60 rounded-xl p-6 border border-slate-800 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className={`p-3 rounded-lg border text-xs font-medium ${TONE_CLASSES[mode3Stats.ecoTone]}`}>
                <span className="font-bold">Economic Assessment:</span> {mode3Stats.ecoRating}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
                    Unit Cost / 1k Records
                  </div>
                  <div className="text-2xl md:text-3xl font-bold font-mono text-cyan-300">
                    ${mode3Stats.totalCostPer1k.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Direct: ${mode3Stats.directCostPer1k.toFixed(2)}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    Cost Per Single Record
                  </div>
                  <div className="text-2xl md:text-3xl font-bold font-mono text-emerald-400">
                    ${mode3Stats.costPerRecordWithRework.toFixed(4)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">includes {reworkOverheadPct}% rework</div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Monthly In-House Spend:</span>
                  <span className="font-mono text-slate-200 font-semibold">
                    ${Math.round(mode3Stats.monthlyInHouseTotal).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">External BPO Benchmark:</span>
                  <span className="font-mono text-slate-200 font-semibold">
                    ${Math.round(mode3Stats.monthlyBenchmarkTotal).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Monthly Variance:</span>
                  <span className={`font-mono font-bold ${mode3Stats.monthlyVariance <= 0 ? "text-emerald-400" : "text-amber-400"}`}>
                    {mode3Stats.monthlyVariance <= 0 ? "-" : "+"}${Math.abs(Math.round(mode3Stats.monthlyVariance)).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-3">
              Fully Loaded Cost per 1k = (Hourly Wage ÷ Records per Hour × 1,000) × (1 + Rework Drag %).
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataEntryProductivityCalculator;
