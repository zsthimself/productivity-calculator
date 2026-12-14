/**
 * @INPUT: src/lib/analytics.ts 的 trackAffClick 与 ClarityFn 类型
 * @OUTPUT: AnalyticsBootstrap 客户端空闲挂载器（Clarity zsuzhl5vjf + BL-008 aff_click 声明式代理监听）
 * @POS: src/components/AnalyticsBootstrap.tsx — 根布局挂载点，零 DOM 渲染、零首屏 LCP 阻塞
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 src/components/_META.md。
 */
"use client";

import { useEffect } from "react";
import { trackAffClick, type ClarityFn } from "@/lib/analytics";

const CLARITY_PROJECT_ID = "zsuzhl5vjf";

export default function AnalyticsBootstrap() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const isLocalHost = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
    let clarityLoaded = false;
    let idleTimerId: number | undefined;
    let idleCallbackId: number | undefined;

    const interactionEvents: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
    ];

    const cleanupTriggers = () => {
      if (idleTimerId !== undefined) {
        window.clearTimeout(idleTimerId);
        idleTimerId = undefined;
      }
      if (
        idleCallbackId !== undefined &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleCallbackId);
        idleCallbackId = undefined;
      }
      window.removeEventListener("load", scheduleIdleLoad);
      for (const evt of interactionEvents) {
        window.removeEventListener(evt, loadClarity);
      }
    };

    const loadClarity = () => {
      if (clarityLoaded || isLocalHost) return;
      clarityLoaded = true;
      cleanupTriggers();

      if (
        document.querySelector(
          `script[data-clarity-id="${CLARITY_PROJECT_ID}"]`
        )
      ) {
        return;
      }

      if (typeof window.clarity !== "function") {
        const stub: ClarityFn = ((...args: unknown[]) => {
          stub.q = stub.q || [];
          stub.q.push(args);
        }) as ClarityFn;
        stub.q = [];
        window.clarity = stub;
      }

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
      script.dataset.clarityId = CLARITY_PROJECT_ID;
      document.head.appendChild(script);
    };

    function scheduleIdleLoad() {
      if (clarityLoaded || isLocalHost) return;
      if (typeof window.requestIdleCallback === "function") {
        idleCallbackId = window.requestIdleCallback(loadClarity, {
          timeout: 3000,
        });
      } else {
        idleTimerId = window.setTimeout(loadClarity, 1500);
      }
    }

    if (!isLocalHost) {
      for (const evt of interactionEvents) {
        window.addEventListener(evt, loadClarity, {
          once: true,
          passive: true,
        });
      }
      if (document.readyState === "complete") {
        scheduleIdleLoad();
      } else {
        window.addEventListener("load", scheduleIdleLoad, { once: true });
      }
    }

    const handleAffiliateClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[data-aff-partner]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const partner = anchor.getAttribute("data-aff-partner")?.trim();
      if (!partner) return;

      trackAffClick({
        slug:
          anchor.getAttribute("data-aff-slug")?.trim() ||
          window.location.pathname,
        partner,
        slot: anchor.getAttribute("data-aff-slot")?.trim() || "inline",
        url: anchor.getAttribute("href") || undefined,
      });
    };

    document.addEventListener("click", handleAffiliateClick, { passive: true });

    return () => {
      cleanupTriggers();
      document.removeEventListener("click", handleAffiliateClick);
    };
  }, []);

  return null;
}
