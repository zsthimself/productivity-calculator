/**
 * @INPUT: 运行时环境快照 AdSenseGateInput（nodeEnv / hostname / pathname / robotsMetaContents / webdriver / visibilityState / hasExistingScript）
 * @OUTPUT: 导出 AdSense 常量（ADSENSE_CLIENT_ID / ADSENSE_SCRIPT_SRC / ADSENSE_LOADER_ATTR / ADSENSE_ALLOWED_HOSTS）与纯门禁判定函数（isAllowedAdSenseHost / hasNoindexRobotsMeta / isExcludedAdSensePath / evaluateAdSenseGate / shouldLoadAdSense）
 * @POS: src/lib/adsenseGate.ts — 04 号站 AdSense 客户端 3 门禁纯函数层，零 React/DOM 依赖，供 AdSenseLoader 与离线单测共用
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 src/lib/CLAUDE.md 与 scripts/guard-adsense-gate-tests.mjs。
 */

/* ==================== AdSense Constants ==================== */

export const ADSENSE_CLIENT_ID = "ca-pub-5918682936014293";

export const ADSENSE_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;

export const ADSENSE_LOADER_ATTR = "data-adsense-loader";

export const ADSENSE_ALLOWED_HOSTS: readonly string[] = [
  "productivitycalculator.work",
  "www.productivitycalculator.work",
];

export const ADSENSE_EXCLUDED_PATHS: readonly string[] = [
  "/privacy",
  "/terms",
  "/404",
  "/_not-found",
  "/500",
];

/* ==================== Types ==================== */

export interface AdSenseGateInput {
  nodeEnv: string | undefined;
  hostname: string;
  pathname: string;
  robotsMetaContents: readonly string[];
  webdriver: boolean;
  visibilityState: string;
  hasExistingScript: boolean;
}

export type AdSenseGateReason =
  | "allowed"
  | "non-production"
  | "disallowed-host"
  | "noindex-robots"
  | "excluded-path"
  | "webdriver"
  | "prerender"
  | "already-loaded";

export interface AdSenseGateDecision {
  allow: boolean;
  reason: AdSenseGateReason;
}

/* ==================== Pure Gate Predicates ==================== */

export function isAllowedAdSenseHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  if (!normalized) return false;
  return ADSENSE_ALLOWED_HOSTS.includes(normalized);
}

export function hasNoindexRobotsMeta(
  robotsMetaContents: readonly string[],
): boolean {
  return robotsMetaContents.some((content) => /\bnoindex\b/i.test(content));
}

export function isExcludedAdSensePath(pathname: string): boolean {
  const trimmed = pathname.trim().toLowerCase();
  if (!trimmed) return false;
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const normalized = withLeadingSlash.replace(/\/+$/, "") || "/";
  return ADSENSE_EXCLUDED_PATHS.some(
    (prefix) =>
      normalized === prefix ||
      normalized.startsWith(`${prefix}/`) ||
      normalized === `${prefix}.html`,
  );
}

/* ==================== 3-Gate Evaluator ==================== */

export function evaluateAdSenseGate(
  input: AdSenseGateInput,
): AdSenseGateDecision {
  // Gate 1: 构建期生产环境检查
  if (input.nodeEnv !== "production") {
    return { allow: false, reason: "non-production" };
  }

  // Gate 2: 运行期正式域名白名单（阻断 localhost / 127.0.0.1 / *.pages.dev / 镜像域）
  if (!isAllowedAdSenseHost(input.hostname)) {
    return { allow: false, reason: "disallowed-host" };
  }

  // Gate 3a: 跳过任意含 noindex 的 robots meta 页面（覆盖 /es /de /ja /zh 与 404）
  if (hasNoindexRobotsMeta(input.robotsMetaContents)) {
    return { allow: false, reason: "noindex-robots" };
  }

  // Gate 3b: 跳过错误页与协议非内容页（/privacy /terms /404 /_not-found /500）
  if (isExcludedAdSensePath(input.pathname)) {
    return { allow: false, reason: "excluded-path" };
  }

  // Gate 3c: 跳过自动化无头浏览器（navigator.webdriver === true）
  if (input.webdriver === true) {
    return { allow: false, reason: "webdriver" };
  }

  // Gate 3d: 跳过预渲染阶段（document.visibilityState === "prerender"）
  if (input.visibilityState === "prerender") {
    return { allow: false, reason: "prerender" };
  }

  // 防重复注入：DOM 已存在 AdSense 加载器或 adsbygoogle.js 脚本时不重复 append
  if (input.hasExistingScript) {
    return { allow: false, reason: "already-loaded" };
  }

  return { allow: true, reason: "allowed" };
}

export function shouldLoadAdSense(input: AdSenseGateInput): boolean {
  return evaluateAdSenseGate(input).allow;
}
