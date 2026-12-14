/**
 * @INPUT: window.pvuv (st-analytics.win/f.js) 与 window.clarity 全局探针队列
 * @OUTPUT: 导出 trackPvuvEvent, trackToolUse, trackCalcComplete, trackAffClick
 * @POS: src/lib/analytics.ts — 04号站转化可观测性统一埋点层 (BL-052 / BL-008 / GFW-03)
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 src/lib/CLAUDE.md。
 */

export type PvuvFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
export type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };

declare global {
  interface Window {
    pvuv?: PvuvFn;
    clarity?: ClarityFn;
  }
}

export type ProductivityGoalEvent = "tool_use" | "calc_complete" | "aff_click";

export type AnalyticsPropValue = string | number | boolean;
export type AnalyticsProps = Record<string, AnalyticsPropValue>;

export interface AffiliateClickPayload {
  slug: string;
  partner: string;
  slot?: string;
  url?: string;
}

function sanitizeProps(props?: Record<string, unknown>): AnalyticsProps | undefined {
  if (!props) return undefined;
  const cleaned: AnalyticsProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      cleaned[key] = value;
    }
  }
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

function extractTargetHost(rawUrl?: string): string | undefined {
  if (!rawUrl || typeof window === "undefined") return undefined;
  try {
    return new URL(rawUrl, window.location.origin).hostname.slice(0, 80);
  } catch {
    return undefined;
  }
}

/**
 * 向 st-analytics.win (PVUV) 发送自定义目标事件；若 defer 脚本尚未就绪则写入 window.pvuv.q 等待回放。
 * 严禁传入用户输入的数字、隐私内容或个人身份信息 (PII)。
 */
export function trackPvuvEvent(
  name: ProductivityGoalEvent,
  props?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;
  try {
    const cleanProps = sanitizeProps(props);
    const current = window.pvuv;
    if (typeof current === "function") {
      if (cleanProps) {
        current("event", name, cleanProps);
      } else {
        current("event", name);
      }
      return;
    }

    const args: unknown[] = cleanProps ? ["event", name, cleanProps] : ["event", name];
    if (current && Array.isArray((current as { q?: unknown[][] }).q)) {
      (current as { q: unknown[][] }).q.push(args);
      return;
    }

    const stub: PvuvFn = ((...callArgs: unknown[]) => {
      stub.q = stub.q || [];
      stub.q.push(callArgs);
    }) as PvuvFn;
    stub.q = [args];
    window.pvuv = stub;
  } catch {
    // Analytics must never interrupt calculator interaction.
  }
}

export function trackToolUse(
  slug: string,
  meta?: Record<string, unknown>
): void {
  trackPvuvEvent("tool_use", {
    slug: slug.slice(0, 64),
    ...meta,
  });
}

export function trackCalcComplete(
  slug: string,
  meta?: Record<string, unknown>
): void {
  trackPvuvEvent("calc_complete", {
    slug: slug.slice(0, 64),
    ...meta,
  });
}

export function trackAffClick(payload: AffiliateClickPayload): void {
  trackPvuvEvent("aff_click", {
    slug: payload.slug.slice(0, 64),
    partner: payload.partner.slice(0, 64),
    slot: (payload.slot || "inline").slice(0, 48),
    ...(payload.url ? { target_host: extractTargetHost(payload.url) } : {}),
  });
}
