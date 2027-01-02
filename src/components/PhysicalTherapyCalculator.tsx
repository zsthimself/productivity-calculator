/**
 * @INPUT: React hooks, Next/Link, UI primitives (Card, Button, Input, Label), NumericInput, Lucide icons, src/lib/physicalTherapy
 * @OUTPUT: PhysicalTherapyCalculator - 专为全美 PT/OT/SLP 打造的临床绩效与打卡下班倒推计算器（零裸 number input，含 3 门诊预设、Copy Result、Export CSV、Print/PDF、午休重算直链与 PT/OT/SLP 对照表）
 * @POS: 垂直行业定制核心组件 - 承接 /calculator/physical-therapy 路由，计算逻辑与导出已抽离至 src/lib/physicalTherapy.ts
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 components/_META.md 与 scripts/guard-bl346-tests.mjs。
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumericInput } from "@/components/NumericInput";
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Info,
  Layers,
  Printer,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  MEDICARE_UNITS,
  PT_CSV_FILENAME,
  PT_SETTING_PRESETS,
  PT_TARGET_PRESETS,
  buildPtCsv,
  buildPtSummaryText,
  computeMedicareUnitSum,
  computePtClockOut,
  computePtProductivity,
  type PtActiveTab,
  type PtSettingPreset,
} from "@/lib/physicalTherapy";
import { copyTextWithFallback, downloadCsvFile, printCurrentPage } from "@/lib/clientExport";
import PtDisciplineTable from "@/components/PtDisciplineTable";

export default function PhysicalTherapyCalculator() {
  const [activeTab, setActiveTab] = useState<PtActiveTab>("calculator");
  const [activePresetKey, setActivePresetKey] = useState<string>("snf_85_480");

  // Tab 1: Productivity % inputs (all numeric fields use <NumericInput />)
  const [treatmentMinutes, setTreatmentMinutes] = useState<number>(408);
  const [shiftHours, setShiftHours] = useState<number>(8.5);
  const [lunchMinutes, setLunchMinutes] = useState<number>(30);
  const [targetPercent, setTargetPercent] = useState<number>(85);

  // Tab 2: Clock-out planner inputs
  const [clockInTime, setClockInTime] = useState<string>("08:00");
  const [completedTxMinutes, setCompletedTxMinutes] = useState<number>(408);
  const [clockoutLunch, setClockoutLunch] = useState<number>(30);
  const [clockoutTarget, setClockoutTarget] = useState<number>(85);

  // Tab 3: Medicare 8-minute rule unit counters
  const [unitCounts, setUnitCounts] = useState<Record<number, number>>({ 1: 0, 2: 0, 3: 0, 4: 6 });
  const [copied, setCopied] = useState(false);

  // 延迟一个宏任务恢复偏好设置，避免首屏水合级联重渲染
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedTarget = Number(localStorage.getItem("pt_target_percent"));
        if (Number.isFinite(savedTarget) && savedTarget > 0 && savedTarget <= 100) {
          setTargetPercent(savedTarget);
          setClockoutTarget(savedTarget);
        }
        const savedLunch = Number(localStorage.getItem("pt_lunch_minutes"));
        if (Number.isFinite(savedLunch) && savedLunch >= 0 && savedLunch <= 180) {
          setLunchMinutes(savedLunch);
          setClockoutLunch(savedLunch);
        }
        const savedShift = Number(localStorage.getItem("pt_shift_hours"));
        if (Number.isFinite(savedShift) && savedShift >= 1 && savedShift <= 24) {
          setShiftHours(savedShift);
        }
      } catch {
        // LocalStorage 不可用时安全忽略
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const savePreferences = (target: number, lunch: number, shift: number) => {
    try {
      localStorage.setItem("pt_target_percent", String(target));
      localStorage.setItem("pt_lunch_minutes", String(lunch));
      localStorage.setItem("pt_shift_hours", String(shift));
    } catch {
      // ignore storage errors
    }
  };

  const productivityInput = useMemo(
    () => ({ treatmentMinutes, shiftHours, lunchMinutes, targetPercent }),
    [treatmentMinutes, shiftHours, lunchMinutes, targetPercent]
  );

  const productivityStats = useMemo(() => computePtProductivity(productivityInput), [productivityInput]);

  const clockoutStats = useMemo(
    () =>
      computePtClockOut({
        clockInTime,
        completedTxMinutes,
        lunchMinutes: clockoutLunch,
        targetPercent: clockoutTarget,
      }),
    [clockInTime, completedTxMinutes, clockoutLunch, clockoutTarget]
  );

  const medicareSum = useMemo(() => computeMedicareUnitSum(unitCounts), [unitCounts]);

  const applySettingPreset = (preset: PtSettingPreset) => {
    setActivePresetKey(preset.key);
    setTreatmentMinutes(preset.treatmentMinutes);
    setShiftHours(preset.shiftHours);
    setLunchMinutes(preset.lunchMinutes);
    setTargetPercent(preset.targetPercent);
    setClockInTime(preset.clockInTime);
    setCompletedTxMinutes(preset.treatmentMinutes);
    setClockoutLunch(preset.lunchMinutes);
    setClockoutTarget(preset.targetPercent);
    savePreferences(preset.targetPercent, preset.lunchMinutes, preset.shiftHours);
  };

  const applyMedicareToTx = () => {
    setActivePresetKey("");
    setTreatmentMinutes(medicareSum.totalMinutes);
    setCompletedTxMinutes(medicareSum.totalMinutes);
    setActiveTab("calculator");
  };

  const copySummary = async () => {
    await copyTextWithFallback(buildPtSummaryText(productivityInput, productivityStats));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const exportCsv = () => {
    const dateLabel = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    downloadCsvFile(buildPtCsv(productivityInput, productivityStats, clockoutStats, dateLabel), PT_CSV_FILENAME);
  };

  const printSheet = () => printCurrentPage();

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Mode Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] max-w-xl mx-auto shadow-lg">
        <button
          type="button"
          onClick={() => setActiveTab("calculator")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-display text-xs md:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "calculator"
              ? "bg-[var(--neon-cyan)] text-black shadow-[0_0_15px_rgba(0,255,242,0.4)]"
              : "text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-elevated)]"
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Productivity %</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("clockout")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-display text-xs md:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "clockout"
              ? "bg-[var(--neon-pink)] text-white shadow-[0_0_15px_rgba(255,0,229,0.4)]"
              : "text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-elevated)]"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Clock-Out Planner</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("medicare")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-display text-xs md:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "medicare"
              ? "bg-[var(--neon-purple)] text-white shadow-[0_0_15px_rgba(157,0,255,0.4)]"
              : "text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-elevated)]"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>8-Minute Rule</span>
        </button>
      </div>

      {/* 3 Real Rehab Clinic Presets */}
      <div className="p-4 rounded-2xl bg-[var(--bg-surface)]/80 border border-[var(--border)] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
            Clinic Setting Presets
          </span>
          <Link
            href="/calculator/productivity-with-lunch-break"
            data-pt-lunch-link="true"
            className="text-xs font-mono font-semibold text-[var(--neon-cyan)] hover:underline inline-flex items-center gap-1"
          >
            <span>With Lunch Break? Recalculate</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PT_SETTING_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              data-pt-preset={preset.key}
              onClick={() => applySettingPreset(preset)}
              className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                activePresetKey === preset.key
                  ? "bg-[var(--neon-cyan)]/15 border-[var(--neon-cyan)] text-white"
                  : "bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:text-white hover:border-[var(--neon-cyan)]/50"
              }`}
            >
              <div className="font-display text-xs font-bold text-white">{preset.label}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{preset.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: PRODUCTIVITY PERCENTAGE CALCULATOR */}
      {activeTab === "calculator" && (
        <Card className="card-neon border-[var(--neon-cyan)]/30 rounded-2xl overflow-hidden backdrop-blur-xl">
          <CardHeader className="border-b border-[var(--border)] pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="font-display text-xl md:text-2xl text-white flex items-center gap-2">
                  <Calculator className="w-6 h-6 text-[var(--neon-cyan)]" />
                  Daily Therapy Productivity Calculator (PT / OT / SLP)
                </CardTitle>
                <CardDescription className="text-[var(--text-secondary)] font-body mt-1">
                  Standard CMS/Medicare billing quota calculator with unpaid lunch deduction.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  data-pt-copy="true"
                  onClick={copySummary}
                  className="neon-border text-xs gap-1.5 cursor-pointer hover:bg-[var(--neon-cyan)]/10"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied!" : "Copy Result"}</span>
                </Button>
                <button
                  type="button"
                  data-pt-export-csv="true"
                  onClick={exportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--neon-cyan)] text-black text-xs font-mono font-bold hover:opacity-90 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  data-pt-print="true"
                  onClick={printSheet}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--neon-cyan)] text-xs font-mono text-white transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                  <span>Print / Free PDF</span>
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 md:p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Treatment Minutes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-white flex items-center gap-1.5">
                    <span>Direct Treatment (Tx Minutes)</span>
                    <span className="text-[var(--neon-cyan)] font-mono text-xs">*Billable</span>
                  </Label>
                  <span className="text-xs text-[var(--text-muted)]">Direct Patient Care</span>
                </div>
                <NumericInput
                  min={0}
                  max={1440}
                  value={treatmentMinutes}
                  onValueChange={(val) => {
                    setActivePresetKey("");
                    setTreatmentMinutes(val);
                  }}
                  placeholder="e.g. 408"
                  aria-label="Direct treatment minutes"
                  className="w-full h-10 px-3 rounded-md border font-mono text-lg bg-[var(--bg-elevated)] border-[var(--border)] text-white focus:border-[var(--neon-cyan)] focus:outline-none"
                />
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <span className="text-xs text-[var(--text-muted)]">Quick add:</span>
                  {[15, 30, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setActivePresetKey("");
                        setTreatmentMinutes((prev) => prev + mins);
                      }}
                      className="px-2.5 py-1 text-xs font-mono rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-white hover:border-[var(--neon-cyan)] border border-transparent transition-all cursor-pointer"
                    >
                      +{mins}m
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setActivePresetKey("");
                      setTreatmentMinutes(0);
                    }}
                    className="ml-auto text-xs text-[var(--text-muted)] hover:text-rose-400 cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Clear
                  </button>
                </div>
              </div>

              {/* Shift Hours */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-white">Scheduled Shift Length</Label>
                  <span className="text-xs text-[var(--text-muted)]">Total On-Clock Time</span>
                </div>
                <div className="relative">
                  <NumericInput
                    min={0}
                    max={24}
                    value={shiftHours}
                    onValueChange={(val) => {
                      setActivePresetKey("");
                      setShiftHours(val);
                      savePreferences(targetPercent, lunchMinutes, val);
                    }}
                    placeholder="e.g. 8.5"
                    aria-label="Scheduled shift length hours"
                    className="w-full h-10 px-3 pr-16 rounded-md border font-mono text-lg bg-[var(--bg-elevated)] border-[var(--border)] text-white focus:border-[var(--neon-cyan)] focus:outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono text-[var(--text-muted)]">Hours</span>
                </div>
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {[7.5, 8.0, 8.5, 10.0].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => {
                        setActivePresetKey("");
                        setShiftHours(h);
                        savePreferences(targetPercent, lunchMinutes, h);
                      }}
                      className={`px-2.5 py-1 text-xs font-mono rounded-md transition-all cursor-pointer ${
                        shiftHours === h
                          ? "bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/40"
                          : "bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-white"
                      }`}
                    >
                      {h}h
                    </button>
                  ))}
                </div>
              </div>

              {/* Unpaid Lunch Break */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-white">Unpaid Lunch Break</Label>
                  <span className="text-xs text-[var(--text-muted)]">Deducted from Shift</span>
                </div>
                <div className="relative">
                  <NumericInput
                    min={0}
                    max={180}
                    value={lunchMinutes}
                    onValueChange={(val) => {
                      setActivePresetKey("");
                      setLunchMinutes(val);
                      savePreferences(targetPercent, val, shiftHours);
                    }}
                    placeholder="e.g. 30"
                    aria-label="Unpaid lunch break minutes"
                    className="w-full h-10 px-3 pr-16 rounded-md border font-mono text-lg bg-[var(--bg-elevated)] border-[var(--border)] text-white focus:border-[var(--neon-cyan)] focus:outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono text-[var(--text-muted)]">Minutes</span>
                </div>
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {[0, 30, 45, 60].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setActivePresetKey("");
                        setLunchMinutes(m);
                        savePreferences(targetPercent, m, shiftHours);
                      }}
                      className={`px-2.5 py-1 text-xs font-mono rounded-md transition-all cursor-pointer ${
                        lunchMinutes === m
                          ? "bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/40"
                          : "bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-white"
                      }`}
                    >
                      {m === 0 ? "No Lunch" : `${m}m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Productivity Goal */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-white">Productivity Target</Label>
                  <span className="text-xs text-[var(--neon-cyan)] font-mono">{targetPercent}%</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PT_TARGET_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => {
                        setActivePresetKey("");
                        setTargetPercent(p.value);
                        savePreferences(p.value, lunchMinutes, shiftHours);
                      }}
                      className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                        targetPercent === p.value
                          ? "bg-[var(--neon-cyan)]/15 border-[var(--neon-cyan)] text-white shadow-[0_0_12px_rgba(0,255,242,0.2)]"
                          : "bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display font-bold text-sm">{p.label}</span>
                        <span className="text-[10px] uppercase font-mono text-[var(--text-muted)]">{p.setting}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Results Dashboard */}
            <div className="p-6 md:p-8 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] relative overflow-hidden">
              <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-[var(--neon-cyan)] via-[var(--neon-purple)] to-[var(--neon-pink)] w-full"></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="text-center md:text-left space-y-2">
                  <span className="text-xs uppercase font-display tracking-widest text-[var(--text-muted)]">
                    Calculated Productivity
                  </span>
                  <div className="flex items-baseline justify-center md:justify-start gap-2">
                    <span
                      className={`font-display text-5xl md:text-6xl font-black tracking-tight ${
                        productivityStats.isMet ? "text-[var(--neon-cyan)]" : "text-rose-400"
                      }`}
                    >
                      {productivityStats.productivity}%
                    </span>
                    <span className="text-sm font-mono text-[var(--text-muted)]">/ {productivityStats.targetPercent}%</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold mt-2">
                    {productivityStats.isMet ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Target Met (+{productivityStats.minuteVariance} mins buffer)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-rose-400 bg-rose-950/60 border border-rose-800/60 px-3 py-1 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Under Target by {Math.abs(productivityStats.minuteVariance)} mins
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 font-body text-xs md:text-sm border-t md:border-t-0 md:border-l border-[var(--border)] pt-4 md:pt-0 md:pl-6 md:col-span-2">
                  <div className="flex justify-between items-center text-[var(--text-secondary)]">
                    <span>Paid Shift Work Time (Shift − Lunch):</span>
                    <span className="font-mono text-white font-semibold">
                      {Math.floor(productivityStats.paidMinutes / 60)}h {Math.round(productivityStats.paidMinutes % 60)}m ({productivityStats.paidMinutes}m)
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[var(--text-secondary)]">
                    <span>Direct Billable Care Minutes:</span>
                    <span className="font-mono text-[var(--neon-cyan)] font-semibold">
                      {productivityStats.txMinutes} mins ({(productivityStats.txMinutes / 60).toFixed(1)} hrs)
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[var(--text-secondary)]">
                    <span>Non-Billable &amp; Documentation Time:</span>
                    <span className="font-mono text-white">
                      {productivityStats.docAndNonBillableMins} mins ({(productivityStats.docAndNonBillableMins / 60).toFixed(1)} hrs)
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[var(--text-secondary)] pt-2 border-t border-[var(--border)]/50">
                    <span>Required Tx Minutes to Hit {productivityStats.targetPercent}%:</span>
                    <span className="font-mono font-bold text-[var(--neon-pink)]">
                      {productivityStats.targetMinutesNeeded} mins
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 2: REVERSE CLOCK-OUT PLANNER */}
      {activeTab === "clockout" && (
        <Card className="card-neon border-[var(--neon-pink)]/30 rounded-2xl overflow-hidden backdrop-blur-xl">
          <CardHeader className="border-b border-[var(--border)] pb-5">
            <CardTitle className="font-display text-xl md:text-2xl text-white flex items-center gap-2">
              <Clock className="w-6 h-6 text-[var(--neon-pink)]" />
              Physical Therapy Clock-Out Time Planner
            </CardTitle>
            <CardDescription className="text-[var(--text-secondary)] font-body mt-1">
              Reverse calculator: Know the exact minute you can clock out today based on your treated minutes.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 md:p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label className="text-sm font-medium text-white flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[var(--neon-pink)]" />
                  Clock-In Time
                </Label>
                <Input
                  type="time"
                  value={clockInTime}
                  onChange={(e) => setClockInTime(e.target.value)}
                  className="font-mono text-lg bg-[var(--bg-elevated)] border-[var(--border)] text-white focus:border-[var(--neon-pink)]"
                />
                <p className="text-xs text-[var(--text-muted)]">Your official badge swipe time this morning</p>
              </div>
              <div className="space-y-3">
                <Label className="text-sm font-medium text-white">Billable Minutes Treated So Far</Label>
                <NumericInput
                  min={0}
                  max={1440}
                  value={completedTxMinutes}
                  onValueChange={setCompletedTxMinutes}
                  placeholder="e.g. 408"
                  aria-label="Billable minutes treated so far"
                  className="w-full h-10 px-3 rounded-md border font-mono text-lg bg-[var(--bg-elevated)] border-[var(--border)] text-white focus:border-[var(--neon-pink)] focus:outline-none"
                />
                <p className="text-xs text-[var(--text-muted)]">Total treatment units converted to minutes</p>
              </div>
              <div className="space-y-3">
                <Label className="text-sm font-medium text-white">Unpaid Lunch Break Duration</Label>
                <div className="relative">
                  <NumericInput
                    min={0}
                    max={120}
                    value={clockoutLunch}
                    onValueChange={setClockoutLunch}
                    aria-label="Clock-out unpaid lunch break minutes"
                    className="w-full h-10 px-3 pr-16 rounded-md border font-mono text-lg bg-[var(--bg-elevated)] border-[var(--border)] text-white focus:border-[var(--neon-pink)] focus:outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono text-[var(--text-muted)]">Mins</span>
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-sm font-medium text-white">Target Productivity Percentage</Label>
                <div className="grid grid-cols-4 gap-2">
                  {[75, 80, 85, 90].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setClockoutTarget(t)}
                      className={`py-2 rounded-lg font-mono text-sm font-semibold transition-all cursor-pointer ${
                        clockoutTarget === t
                          ? "bg-[var(--neon-pink)] text-white shadow-[0_0_10px_rgba(255,0,229,0.3)]"
                          : "bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-white"
                      }`}
                    >
                      {t}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-[var(--bg-elevated)] to-[var(--bg-surface)] border border-[var(--neon-pink)]/40 text-center md:text-left">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <span className="text-xs uppercase font-display tracking-widest text-[var(--neon-pink)] font-semibold flex items-center justify-center md:justify-start gap-1.5 mb-2">
                    <Sparkles className="w-4 h-4" /> Recommended Safe Clock-Out Time
                  </span>
                  <div className="font-display text-5xl md:text-6xl font-black text-white tracking-tight text-gradient">
                    {clockoutStats.formattedClockOut}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] font-body mt-2">
                    Clocking out at this time yields{" "}
                    <span className="text-[var(--neon-pink)] font-semibold">{clockoutStats.targetPercent}%</span>{" "}
                    productivity based on {clockoutStats.completedTx} treatment minutes.
                  </p>
                </div>
                <div className="w-full md:w-auto p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs font-mono text-[var(--text-secondary)] min-w-[220px]">
                  <div className="flex justify-between">
                    <span>Required Paid Time:</span>
                    <span className="text-white font-semibold">
                      {Math.floor(clockoutStats.requiredPaidMinutes / 60)}h {clockoutStats.requiredPaidMinutes % 60}m
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Unpaid Lunch:</span>
                    <span className="text-white font-semibold">{clockoutStats.lunchMinutes} mins</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-[var(--neon-pink)] font-bold">
                    <span>Total Shift Span:</span>
                    <span>
                      {Math.floor(clockoutStats.totalOnSiteMinutes / 60)}h {clockoutStats.totalOnSiteMinutes % 60}m
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: MEDICARE 8-MINUTE RULE CONVERTER */}
      {activeTab === "medicare" && (
        <Card className="card-neon border-[var(--neon-purple)]/30 rounded-2xl overflow-hidden backdrop-blur-xl">
          <CardHeader className="border-b border-[var(--border)] pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="font-display text-xl md:text-2xl text-white flex items-center gap-2">
                  <Layers className="w-6 h-6 text-[var(--neon-purple)]" />
                  Medicare 8-Minute Rule Quick Reference &amp; Converter
                </CardTitle>
                <CardDescription className="text-[var(--text-secondary)] font-body mt-1">
                  CMS Part B timed billing code threshold converter for PT, OT, and SLP therapy sessions.
                </CardDescription>
              </div>
              {medicareSum.totalMinutes > 0 && (
                <Button
                  onClick={applyMedicareToTx}
                  className="bg-[var(--neon-purple)] text-white hover:bg-[var(--neon-purple)]/80 text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <span>Apply {medicareSum.totalMinutes}m to Calculator</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8 space-y-6">
            <div className="p-4 rounded-xl bg-[var(--neon-purple)]/10 border border-[var(--neon-purple)]/20 text-xs md:text-sm text-[var(--text-secondary)] font-body flex items-start gap-3">
              <Info className="w-5 h-5 text-[var(--neon-purple)] shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">How CMS 8-Minute Rule Works:</strong> To bill 1 unit of a timed code
                (97110 Therapeutic Exercise, 97140 Manual Therapy), treat the patient for at least 8 minutes. Additional
                units follow ~15-minute increments.
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm font-body border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--text-muted)] font-display uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Billable Units</th>
                    <th className="py-3 px-4">Direct Treatment Range</th>
                    <th className="py-3 px-4">Standard Midpoint</th>
                    <th className="py-3 px-4 text-center">Patient Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/50 font-mono">
                  {MEDICARE_UNITS.map((item) => (
                    <tr key={item.units} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-bold text-white">
                        {item.units} {item.units === 1 ? "Unit" : "Units"}
                      </td>
                      <td className="py-3 px-4 text-[var(--neon-cyan)]">
                        {item.min} – {item.max} minutes
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{item.midpoint} mins</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setUnitCounts((prev) => ({ ...prev, [item.units]: Math.max(0, (prev[item.units] || 0) - 1) }))
                            }
                            className="w-7 h-7 rounded bg-[var(--bg-elevated)] border border-[var(--border)] text-white hover:border-[var(--neon-purple)] flex items-center justify-center text-sm cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-white font-bold">{unitCounts[item.units] || 0}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setUnitCounts((prev) => ({ ...prev, [item.units]: (prev[item.units] || 0) + 1 }))
                            }
                            className="w-7 h-7 rounded bg-[var(--bg-elevated)] border border-[var(--border)] text-white hover:border-[var(--neon-purple)] flex items-center justify-center text-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <span className="text-xs uppercase font-display text-[var(--text-muted)]">Calculated Daily Total</span>
                <div className="font-display text-2xl font-bold text-white mt-0.5">
                  <span className="text-[var(--neon-purple)]">{medicareSum.totalUnits} Units</span> ≈{" "}
                  <span>{medicareSum.totalMinutes} Treatment Minutes</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setUnitCounts({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 })}
                  className="text-xs border-[var(--border)] text-[var(--text-muted)] hover:text-white cursor-pointer"
                >
                  Reset
                </Button>
                <Button
                  onClick={applyMedicareToTx}
                  className="bg-[var(--neon-purple)] text-white hover:bg-[var(--neon-purple)]/80 text-xs font-semibold cursor-pointer"
                >
                  Apply to Main Calculator
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* PT / OT / SLP Cross-Discipline Productivity Target Comparison Table */}
      <PtDisciplineTable />

      {/* 0-CLS High-eCPM AdSense Reserved Placement Banner (fixed height per breakpoint, zero <ins>) */}
      <div
        data-ad-placeholder="pt-reserved"
        className="w-full my-6 p-4 rounded-xl border border-dashed border-white/10 bg-black/20 flex flex-col items-center justify-center h-[180px] sm:h-[250px] text-center"
      >
        <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)] mb-1">
          Advertisement
        </span>
        <span className="text-xs text-[var(--text-secondary)] font-body">
          Specialized EMR &amp; Clinical Practice Management Tools for Therapists
        </span>
      </div>
    </div>
  );
}
