/**
 * @INPUT: src/lib/adsenseGate.ts 的三门禁纯判定函数与常量、next/navigation 的 usePathname
 * @OUTPUT: AdSenseLoader 客户端轻量加载组件（按构建期/域名白名单/页面与自动化三门禁按需注入 adsbygoogle.js，并重导出纯门禁函数）
 * @POS: src/components/AdSenseLoader.tsx — 根布局挂载点，替代 layout.tsx 无条件静态 AdSense 脚本，零 DOM 渲染
 *
 * @SYNC: 一旦本文件逻辑发生变更，必须更新上述注释，并同步更新 src/components/_META.md。
 */
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  ADSENSE_LOADER_ATTR,
  ADSENSE_SCRIPT_SRC,
  evaluateAdSenseGate,
  hasNoindexRobotsMeta,
  isAllowedAdSenseHost,
  isExcludedAdSensePath,
  shouldLoadAdSense,
} from "@/lib/adsenseGate";

export {
  evaluateAdSenseGate,
  hasNoindexRobotsMeta,
  isAllowedAdSenseHost,
  isExcludedAdSensePath,
  shouldLoadAdSense,
};

function readRobotsMetaContents(doc: Document): string[] {
  return Array.from(doc.querySelectorAll("meta[name]"))
    .filter((el) => el.getAttribute("name")?.trim().toLowerCase() === "robots")
    .map((el) => el.getAttribute("content") ?? "");
}

function hasExistingAdSenseScript(doc: Document): boolean {
  return Boolean(
    doc.querySelector(
      `script[${ADSENSE_LOADER_ATTR}], script[src*="adsbygoogle.js"]`,
    ),
  );
}

export default function AdSenseLoader() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    const decision = evaluateAdSenseGate({
      nodeEnv: process.env.NODE_ENV,
      hostname: window.location.hostname,
      pathname: pathname || window.location.pathname,
      robotsMetaContents: readRobotsMetaContents(document),
      webdriver: Boolean(navigator.webdriver),
      visibilityState: String(document.visibilityState),
      hasExistingScript: hasExistingAdSenseScript(document),
    });

    if (!decision.allow) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = ADSENSE_SCRIPT_SRC;
    script.crossOrigin = "anonymous";
    script.setAttribute(ADSENSE_LOADER_ATTR, "1");
    document.head.appendChild(script);
  }, [pathname]);

  return null;
}
