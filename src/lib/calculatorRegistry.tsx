/**
 * [INPUT]: calculatorMeta.ts（纯元数据）与 calculatorLoaders.ts（按 slug 动态 import）
 * [OUTPUT]: 重新导出 IndustrySuiteMeta / IndustrySuiteDefinition 类型与 getIndustrySuiteMeta / loadIndustrySuiteComponents
 * [POS]: src/lib/calculatorRegistry.tsx 兼容层：保持历史 import 路径可用，同时不再静态打包 36 个客户端计算器
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import type React from "react";
import type { IndustrySuiteMeta } from "@/lib/calculatorMeta";
import type { IndustrySuiteComponents } from "@/lib/calculatorLoaders";

export type { IndustrySuiteMeta } from "@/lib/calculatorMeta";
export { getIndustrySuiteMeta, INDUSTRY_SUITE_META } from "@/lib/calculatorMeta";
export { loadIndustrySuiteComponents } from "@/lib/calculatorLoaders";
export type { IndustrySuiteComponents } from "@/lib/calculatorLoaders";

/**
 * @deprecated 仅保留类型兼容：元数据与组件已解耦，新代码请分别使用
 * getIndustrySuiteMeta(slug) 与 await loadIndustrySuiteComponents(slug)。
 */
export type IndustrySuiteDefinition = IndustrySuiteMeta & {
    Calculator: React.ComponentType;
    SeoContent: React.ComponentType;
};

/**
 * @deprecated 兼容旧签名的异步取值：先取元数据，再按 slug 懒加载组件。
 */
export async function getIndustrySuite(
    slug: string
): Promise<(IndustrySuiteMeta & IndustrySuiteComponents) | undefined> {
    const { getIndustrySuiteMeta } = await import("@/lib/calculatorMeta");
    const { loadIndustrySuiteComponents } = await import("@/lib/calculatorLoaders");
    const meta = getIndustrySuiteMeta(slug);
    if (!meta) {
        return undefined;
    }
    const components = await loadIndustrySuiteComponents(slug);
    if (!components) {
        return undefined;
    }
    return { ...meta, ...components };
}
