/**
 * [INPUT]: calculatorMeta.ts（纯元数据）与 calculatorSeoLoaders.ts（服务端 SEO 内容动态 import）
 * [OUTPUT]: 重新导出 IndustrySuiteMeta / getIndustrySuiteMeta / INDUSTRY_SUITE_META / loadIndustrySuiteSeoContent
 * [POS]: src/lib/calculatorRegistry.tsx 兼容出口层：保持历史 import 路径可用，客户端组件交由 IndustrySuiteCalculatorClient 按 slug 懒加载
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export type { IndustrySuiteMeta } from "@/lib/calculatorMeta";
export { getIndustrySuiteMeta, INDUSTRY_SUITE_META } from "@/lib/calculatorMeta";
export { loadIndustrySuiteSeoContent } from "@/lib/calculatorSeoLoaders";
