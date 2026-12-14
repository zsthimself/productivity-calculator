/**
 * @INPUT: slug 字符串与子计算器组件树，依赖 src/lib/analytics.ts 的 trackToolUse 与 trackCalcComplete
 * @OUTPUT: CalculatorTelemetryBoundary — 统一捕获 46 个垂直计算器套件的 tool_use 与 calc_complete 事件
 * @POS: src/components/CalculatorTelemetryBoundary.tsx — IndustrySuiteCalculatorClient 的轻量遥测包装边界，避免逐一修改 46 个套件文件
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 src/components/_META.md。
 */
"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { trackCalcComplete, trackToolUse } from "@/lib/analytics";

interface CalculatorTelemetryBoundaryProps {
  slug: string;
  children: React.ReactNode;
}

const IGNORED_TAGS = new Set([
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "OPTION",
  "LABEL",
  "BUTTON",
  "SCRIPT",
  "STYLE",
]);

function extractOutputDigest(root: HTMLElement | null): string | null {
  if (!root) return null;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      let el = node.parentElement;
      while (el && el !== root) {
        if (IGNORED_TAGS.has(el.tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        el = el.parentElement;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const chunks: string[] = [];
  let current: Node | null = walker.nextNode();
  while (current) {
    const text = current.nodeValue?.trim();
    if (text) chunks.push(text);
    current = walker.nextNode();
  }

  const joined = chunks.join(" ").replace(/\s+/g, " ").trim();
  if (!joined || !/\d/.test(joined)) return null;
  if (/\b(?:NaN|Infinity)\b/.test(joined)) return null;
  return joined.slice(0, 240);
}

export default function CalculatorTelemetryBoundary({
  slug,
  children,
}: CalculatorTelemetryBoundaryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasTrackedUseRef = useRef(false);
  const hasTrackedCalcRef = useRef(false);
  const debounceTimerRef = useRef<number | null>(null);
  const pendingTriggerRef = useRef<string | null>(null);
  const lastDigestRef = useRef<string>("");

  const clearPendingTimer = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const flushCalcComplete = useCallback(
    (trigger: string, forceIfFirst = false) => {
      clearPendingTimer();
      pendingTriggerRef.current = null;

      const digest = extractOutputDigest(containerRef.current);
      if (!digest) return;

      const changed = digest !== lastDigestRef.current;
      if (!changed && !(forceIfFirst && !hasTrackedCalcRef.current)) {
        return;
      }

      lastDigestRef.current = digest;
      hasTrackedCalcRef.current = true;
      trackCalcComplete(slug, {
        source: "suite",
        trigger,
      });
    },
    [clearPendingTimer, slug]
  );

  useEffect(() => {
    hasTrackedUseRef.current = false;
    hasTrackedCalcRef.current = false;
    lastDigestRef.current = "";
    pendingTriggerRef.current = null;

    const handlePageHide = () => {
      if (pendingTriggerRef.current) {
        flushCalcComplete(pendingTriggerRef.current, true);
      }
    };

    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      clearPendingTimer();
    };
  }, [clearPendingTimer, flushCalcComplete, slug]);

  const markUseOnce = (field: string) => {
    if (hasTrackedUseRef.current) return;
    hasTrackedUseRef.current = true;
    trackToolUse(slug, {
      source: "suite",
      field: field.slice(0, 48),
    });
  };

  const scheduleCalcCheck = (trigger: string, delayMs: number, force = false) => {
    clearPendingTimer();
    pendingTriggerRef.current = trigger;
    debounceTimerRef.current = window.setTimeout(() => {
      flushCalcComplete(trigger, force);
    }, delayMs);
  };

  const handleFieldInteraction = (
    event: React.FormEvent<HTMLDivElement>,
    triggerName: string
  ) => {
    const target = event.target;
    if (
      !(
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement
      )
    ) {
      return;
    }

    const fieldId =
      target.id || target.name || target.getAttribute("aria-label") || target.tagName.toLowerCase();
    markUseOnce(fieldId);
    scheduleCalcCheck(triggerName, 1200, true);
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("a")) return;

    const button = target.closest("button");
    if (!button || !containerRef.current?.contains(button)) return;

    const label = (button.textContent || "").trim();
    markUseOnce("button");

    if (/copy|share|export|csv|calculate|compute|print/i.test(label)) {
      scheduleCalcCheck("action", 150, true);
    } else {
      scheduleCalcCheck("mode_or_preset", 1200, true);
    }
  };

  return (
    <div
      ref={containerRef}
      data-calculator-slug={slug}
      onInputCapture={(e) => handleFieldInteraction(e, "input")}
      onChangeCapture={(e) => handleFieldInteraction(e, "change")}
      onClickCapture={handleClickCapture}
    >
      {children}
    </div>
  );
}
