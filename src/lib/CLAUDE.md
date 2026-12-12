# lib/
> L2 | 父级: ../CLAUDE.md

成员清单
calculatorRegistry.tsx: 兼容层，重新导出 calculatorMeta 元数据与 calculatorLoaders 懒加载入口，44行
calculatorMeta.ts: 36 个垂直行业套件的纯元数据注册表（badge / H1 / meta / keywords），零 React 组件依赖
calculatorLoaders.ts: 按 slug 的动态 import() 映射，输出 loadIndustrySuiteComponents(slug)，把客户端计算器拆成独立 chunk
calculatorSeoLoaders.ts: 服务端 SEO 内容按 slug 动态 import() 映射，输出 loadIndustrySuiteSeoContent(slug)，零客户端体积
industrySchemas.ts: JSON-LD 结构化数据生成引擎，输出 WebApplication、BreadcrumbList 与 FAQPage，77行
schemas/meta.ts: 垂直行业 metadata 与 SEO 标题描述微模块，211行
schemas/faqs/: 垂直行业 FAQPage 结构化问答微模块目录（含 timeEfficiency.ts、totalFactorProductivity.ts、snfProductivity.ts、productivityPercentage.ts）

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
