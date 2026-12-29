# lib/
> L2 | 父级: ../CLAUDE.md

成员清单
adsenseGate.ts: AdSense 客户端 3 门禁纯判定层（生产环境 / 正式域名白名单 / noindex+404+协议页+webdriver+prerender+防重复），零 React/DOM 依赖
analytics.ts: 转化可观测性统一埋点层，封装 PVUV 目标事件 (tool_use / calc_complete / aff_click) 与 Clarity 声明
brand.ts: 全站品牌消歧单一真源（ProductivityCalculator.work + 独立声明 + WebSite/Organization JSON-LD 构造纯函数），零外部依赖
numericInput.ts: 受控数字输入纯状态机辅助模块（草稿校验、空值兜底、失焦夹紧），零 React 依赖
calculatorRegistry.tsx: 兼容出口层，重新导出 calculatorMeta 元数据与 calculatorSeoLoaders 服务端懒加载入口
calculatorMeta.ts: 62 套垂直行业套件纯元数据注册表的汇总出口（IndustrySuiteMeta 接口 + 合并 calculatorMetaCore / calculatorMetaExtended / calculatorMetaExtra + getIndustrySuiteMeta），零 React 组件依赖
calculatorMetaCore.ts: 26 套核心行业套件元数据子模块（physical-therapy → general），由 calculatorMeta 合并，零 React 依赖
calculatorMetaExtended.ts: 22 套计费 / 工时 / 薪资与报价类套件元数据子模块（billing-units → paid-sick-leave），由 calculatorMeta 合并，零 React 依赖
calculatorMetaExtra.ts: 新增套件元数据扩展模块（military-pay-2027 / hours-tracker），由 calculatorMeta 合并，零 React 依赖
lotteryTax.ts: 彩票税纯函数层：50 州 + DC 税率表、24% 预扣 vs 实际联邦税、一次性 vs 30 年递增年金（总额守恒）、金额梯度表与两张 CSV（BL-069 / BL-113）
dimensionalWeight.ts: 体积重纯函数层：in/cm 与 lb/kg 换算、承运商除数预设与取整规则、DIM 体积重、计费重、多包裹汇总与 CSV（BL-110 / BL-113）
takeHomePay.ts: 实得工资纯函数层：2026 联邦累进税表与标准扣除、FICA（社保 6.2% 封顶 $176,100 + 医保 1.45% + 附加 0.9%）、51 个州级所得税模型、年/月/双周/周实得、50 州+DC 对比表与 CSV（BL-093）
exemptStatus.ts: FLSA 豁免判定纯函数层：薪资基准 / 薪资门槛（$684/周 + HCE $107,432 + CA/NY/WA/CO/AK/ME 州门槛）/ 六大类别职责测试、门槛差额、误分类加班敞口与 CSV（BL-054）
percentToGoal.ts: 目标达成进度纯函数层：达成率 / 剩余缺口 / 期望进度 / 当前日均 / 期末预测达成率 / 追平节奏与加速、多目标批量表与 CSV（BL-077）
billableHours.ts: 可计费工时纯函数层：利用率 / 变现率 / 有效时薪 / 6 分钟与 15 分钟向上取整边界 / 增量对比 / 年化营收与 CSV（BL-077）
contractorVsEmployee.ts: 1099 vs W-2 成本纯函数层：2026 雇主 FICA 7.65%（$176,100 社保上限）/ FUTA / SUTA / 医保 / 401(k) / PTO / 设备、盈亏平衡时薪与倍数、CSV（BL-059）
employeeBurdenRate.ts: 员工负担率纯函数层：工资税 / 工伤险 / 医保 / 福利 / 带薪假 / 培训工具、Burden Rate %、Fully Loaded 成本、Multiplier、Fully Loaded 时薪、行业基准与 CSV（BL-059）
employeeUtilization.ts: 团队产能利用率纯函数层：团队人数 / 每周工时 / 带薪休假扣除 / 可计费与内部工时 / 目标利用率 / 平均计费时薪 → Billable Utilization %、Total Productive Utilization %、目标工时缺口、未利用产能月/年美元机会成本、5 行业基准表与 CSV（BL-077）
workEfficiency.ts: 工作工时效率纯函数层：标准定额工时 vs 实际投入工时、返工与停机夹紧、Gross Efficiency %、Net First-Pass Efficiency %、浪费工时与隐性人力成本、有效标准小时成本、多批次对比与 CSV（BL-077）
lawnMowingCost.ts: 割草报价纯函数层：sq ft ↔ acres 双向换算（43,560）、草高 / 坡度 / 障碍物难度系数、修边 / 吹扫 / 装袋附加项、频次折扣与季节合同折扣表、作业时长与成本拆解、报价区间与 CSV（BL-059）
handymanPricing.ts: 维修工报价纯函数层：目标时薪 / 最低起步费保底 / 帮工 / 材料加价 / 里程 / 运营摊销 → Flat Rate 一口价、单小时有效净利、毛利率、10 类工种参考工时表与 CSV（BL-059）
militaryPay2027.ts: 2026 DFAS 基准表 + 2027 涨幅换算 + 军衔薪酬与税费粗估 + CSV 导出的纯函数层（BL-068）
hoursTracker.ts: 工时日志纯函数层：时钟解析、跨午夜班次、休息夹紧、汇总、CSV 与摘要文本（BL-110）
calculatorSeoLoaders.ts: 服务端 SEO 内容按 slug 动态 import() 映射，输出 loadIndustrySuiteSeoContent(slug)，零客户端体积
industrySchemas.ts: JSON-LD 结构化数据生成引擎，输出 WebApplication、BreadcrumbList 与 FAQPage，77行
schemas/meta.ts: 垂直行业 metadata 与 SEO 标题描述微模块，211行
schemas/faqs/: 垂直行业 FAQPage 结构化问答微模块目录（含 timeEfficiency.ts、totalFactorProductivity.ts、snfProductivity.ts、productivityPercentage.ts、timeCardWithLunch.ts、overtimePay.ts、ptoAccrual.ts）

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
