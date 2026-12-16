# lib/
> L2 | 父级: ../CLAUDE.md

成员清单
analytics.ts: 转化可观测性统一埋点层，封装 PVUV 目标事件 (tool_use / calc_complete / aff_click) 与 Clarity 声明
calculatorRegistry.tsx: 兼容出口层，重新导出 calculatorMeta 元数据与 calculatorSeoLoaders 服务端懒加载入口
calculatorMeta.ts: 39 个垂直行业套件的纯元数据注册表（badge / H1 / meta / keywords），零 React 组件依赖
calculatorMetaExtra.ts: 新增套件元数据扩展模块（military-pay-2027 / hours-tracker），由 calculatorMeta 合并，零 React 依赖
militaryPay2027.ts: 2026 DFAS 基准表 + 2027 涨幅换算 + 军衔薪酬与税费粗估 + CSV 导出的纯函数层（BL-068）
hoursTracker.ts: 工时日志纯函数层：时钟解析、跨午夜班次、休息夹紧、汇总、CSV 与摘要文本（BL-110）
calculatorSeoLoaders.ts: 服务端 SEO 内容按 slug 动态 import() 映射，输出 loadIndustrySuiteSeoContent(slug)，零客户端体积
industrySchemas.ts: JSON-LD 结构化数据生成引擎，输出 WebApplication、BreadcrumbList 与 FAQPage，77行
schemas/meta.ts: 垂直行业 metadata 与 SEO 标题描述微模块，211行
schemas/faqs/: 垂直行业 FAQPage 结构化问答微模块目录（含 timeEfficiency.ts、totalFactorProductivity.ts、snfProductivity.ts、productivityPercentage.ts、timeCardWithLunch.ts、overtimePay.ts、ptoAccrual.ts）

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
