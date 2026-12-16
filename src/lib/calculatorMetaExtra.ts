/**
 * @INPUT: 纯静态 slug 元数据（badge / H1 前后缀 / meta / keywords），无 React 依赖
 * @OUTPUT: 导出 MILITARY_PAY_2027_META 与 HOURS_TRACKER_META，供 calculatorMeta 合并进 INDUSTRY_SUITE_META
 * @POS: src/lib 的纯数据层扩展模块；把新增套件元数据从 calculatorMeta 主表拆出，避免主表继续膨胀
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新所属文件夹的 CLAUDE.md。
 */

import type { IndustrySuiteMeta } from "./calculatorMeta";

export const MILITARY_PAY_2027_META: IndustrySuiteMeta = {
    badgeText: "Military Pay & 2027 Raise Suite",
    titlePrefix: "Military Pay Chart 2027",
    titleSuffix: "Raise Calculator & Pay Table",
    subtitle:
        "Project 2027 monthly basic pay for every grade and longevity step from the 2026 DFAS baseline, then add BAH and BAS for a gross and after-tax estimate.",
    metaTitle: "Military Pay Chart 2027: Raise Calculator & Pay Table",
    metaDescription:
        "Military pay chart 2027 projected from the 2026 DFAS table. Switch the raise assumption, compare 2026 vs 2027 by grade and years of service, and export the full chart as CSV.",
    keywords: [
        "military pay chart 2027",
        "2027 military pay raise",
        "military pay chart",
        "military pay calculator",
        "2027 military pay table",
        "military basic pay chart",
        "military pay raise calculator",
    ],
};

export const HOURS_TRACKER_META: IndustrySuiteMeta = {
    badgeText: "Timesheet & Work Hours Suite",
    titlePrefix: "Hours Tracker",
    titleSuffix: "Log Daily Work Hours & Export Timesheet",
    subtitle:
        "Log each day in seconds, handle overnight shifts and unpaid breaks automatically, and export a clean timesheet with total and billable hours.",
    metaTitle: "Hours Tracker – Log Daily Work Hours & Export Timesheet",
    metaDescription:
        "Free hours tracker: log daily work hours with start, end and break minutes, see total and billable hours in HH:MM and decimal, and export a CSV timesheet.",
    keywords: [
        "hours tracker",
        "work hours tracker",
        "daily hours log",
        "timesheet export",
        "work hours log template",
        "billable hours tracker",
        "hours worked tracker",
    ],
};
