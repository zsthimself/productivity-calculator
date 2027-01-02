# /src/components - 可复用组件库

存放所有可复用的 React 组件。

## 文件清单

| 文件/目录 | 地位/作用 |
|-----------|----------|
| `AdSenseLoader.tsx` | 客户端轻量 AdSense 3 门禁加载器：仅生产环境 + 正式域名白名单 + 跳过 noindex/404/协议页/webdriver/prerender 且防重复注入 `adsbygoogle.js` |
| `AnalyticsBootstrap.tsx` | 客户端空闲挂载器：异步加载 Microsoft Clarity (`zsuzhl5vjf`) 与声明式 `aff_click` 代理监听 |
| `Calculator.tsx` | 核心计算器组件，使用 shadcn/ui Card/Button/Input/Label + `src/lib/calculatorExport.ts`（含 `tool_use`/`calc_complete` 埋点、Export CSV 与 Print Results） |
| `CalculatorTelemetryBoundary.tsx` | 行业套件计算器统一遥测包装边界，捕获 46 套计算器 `tool_use`/`calc_complete` |
| `PhysicalTherapyCalculator.tsx` | PT/OT/SLP 临床绩效与倒推打卡计算器（BL-346 全迁 `NumericInput` + 抽离 `src/lib/physicalTherapy.ts` / `clientExport.ts` / `PtDisciplineTable.tsx`，含 3 门诊预设、Copy Result、Export CSV、Print/PDF 与午休重算直链） |
| `PtDisciplineTable.tsx` | PT / OT / PTA / COTA / SLP 跨科室生产力目标对照表组件（`overflow-x-auto` 防手机溢出） |
| `DataEntryProductivityCalculator.tsx` | 数据录入效率计算器（BL-346 全迁 `NumericInput` + 抽离 `src/lib/dataEntry.ts`，含首屏 WPM↔KPH 实时互算与准确率折算、3 真实岗位预设、Export CSV 班次考核单与一键打印） |
| `BillingUnitsCalculator.tsx` | 医疗与物理治疗 8 分钟计费单元计算器（分钟转单元、多 CPT 余数分拆、单元转工时折算） |
| `BillingUnitsAnswerCard.tsx` | /calculator/billing-units 首屏直答卡：55 分钟 = 4 个计费单位 + 8 Minute Rule Billing Units 取整表（SSR 直出，BL-135） |
| `BillingUnitsSeoContent.tsx` | 8 分钟规则计费单元深度指南：8 Minute Rule Billing Units Chart H2、CMS vs AMA 规则表、Excel 公式与 13 条 FAQ（与 FAQPage 1:1，BL-131） |
| `TimeCardWithLunchCalculator.tsx` | 周时间卡与单班次工时计算器，含未付午休扣减、加班拆分与周薪（BL-044 Wave 1） |
| `TimeCardWithLunchSeoContent.tsx` | 时间卡与午休扣减深度指南：time card with lunch 首段 + H2、十进制小时表、各州用餐休息概览、Excel 公式与 details 可见 FAQ（BL-044 / BL-094 / BL-131） |
| `LogisticsProductivitySeoContent.tsx` | 仓储物流权威深度语义指南：SVG 公式图、UPH 拣货/打包基准表、UPH 到单均人工成本 H2、BL-324 补词与 9 条 details 可见 FAQ（前 3 条 SSR 展开，与 FAQPage 1:1，BL-319 + GEO Wave 1A） |
| `LogisticsUphAnswerCard.tsx` | /calculator/logistics 首屏 GEO 直答卡：一句话定义 + 标准公式与 960÷8=120 算例 + 4 档语义 HTML 行业基准示例表（SSR 直出，BL-319 + GEO Wave 1A） |
| `OvertimePayCalculator.tsx` | 加班费三模式计算器：加班拆解 / 1.5x 与 2x 速查表 / 固定薪资非豁免（BL-044 Wave 1） |
| `OvertimePaySeoContent.tsx` | 加班费与 time and a half 深度指南，时薪对照表、FLSA 与加州日加班对照与 FAQ |
| `OvertimePayGeoNote.tsx` | /calculator/overtime-pay 首屏 Hero 副标题下方 SSR GEO 事实说明（free + no signup，零客户端 JS，BL-293） |
| `PtoAccrualCalculator.tsx` | PTO 三模式计算器：按薪资周期累积与余额 / 按工时累积 / 未休假折现（BL-044 Wave 1） |
| `PtoAccrualSeoContent.tsx` | PTO 累积深度指南，累积速率对照表、BLS 任期基准、Excel 公式与 FAQ |
| `PtoPayoutAnswerCard.tsx` | /calculator/pto-payout 首屏直答卡（SSR 直出，零客户端 JS） |
| `PtoPayoutCalculator.tsx` | PTO 休假折现计算器：时薪/年薪(÷2,080)双模式、小时/天数、可选联邦补充税(22%)+州税+FICA 估算、预设/分享/CSV 导出 |
| `PtoPayoutSeoContent.tsx` | PTO 折现深度指南，合规声明、800x400 公式 SVG、3 步 HowTo、美国州级差异提示、速查表、7 条 1:1 FAQ 与集群互链 |
| `BonusTaxAnswerCard.tsx` | /calculator/bonus-tax 首屏直答卡（SSR 直出，零客户端 JS） |
| `BonusTaxCalculator.tsx` | 奖金税计算器：IRS Pub. 15 22%/37% 超 $1M vs Aggregate 对比、2026 FICA 封顶 $184,500、附加医保 0.9%、401(k)、州税、分享与 CSV |
| `BonusTaxSeoContent.tsx` | 奖金税深度指南：合规声明、800x400 公式 SVG、3 步 HowTo、速查表、7 条 1:1 FAQ 与集群互链 |
| `MileageReimbursementAnswerCard.tsx` | /calculator/mileage-reimbursement 首屏直答卡（SSR 直出，零客户端 JS） |
| `MileageReimbursementCalculator.tsx` | 里程报销计算器：2025/2026 H1/2026 H2/2027 官方 IRS 费率切换、商/医/慈场景、往返开关、自定义费率与免税安全港、分享与 CSV |
| `MileageReimbursementSeoContent.tsx` | 里程报销深度指南：合规声明、800x400 公式 SVG、3 步 HowTo、官方 IRS 费率史表、7 条 1:1 FAQ 与集群互链 |
| `SeverancePayAnswerCard.tsx` | /calculator/severance-pay 首屏直答卡（SSR 直出，零客户端 JS） |
| `SeverancePayCalculator.tsx` | 遣散费计算器：年薪/时薪双模、工龄 × 周数(1/2/自定义)、封顶、未休 PTO 联动、22%/37% 补充税+州税+FICA、分享与 CSV |
| `SeverancePaySeoContent.tsx` | 遣散费深度指南：合规声明、800x400 公式 SVG、3 步 HowTo、职级基准表、7 条 1:1 FAQ 与集群互链 |
| `CostOfAnEmployeeCalculator.tsx` | 员工全成本双模式计算器：雇主负担成本拆解 / W-2 与 1099 对比（BL-047 Wave 2） |
| `CostOfAnEmployeeSeoContent.tsx` | 员工全成本深度指南，800x400 公式 SVG、成本科目拆解表、行业负担倍数基准、Excel 公式与 FAQ |
| `ShiftDifferentialCalculator.tsx` | 班次津贴三模式计算器：百分比津贴 / 固定金额津贴 / 混合班次与 FLSA 加权加班（BL-047 Wave 2） |
| `ShiftDifferentialSeoContent.tsx` | 班次津贴深度指南，800x400 公式 SVG、百分比与固定金额对比、FLSA 加权常规费率与 FAQ |
| `PayrollClusterLinks.tsx` | Payroll & Labor Cost Cluster 干净互链组件：五页（time-card-with-lunch / overtime-pay / pto-accrual / cost-of-an-employee / shift-differential）互链其余四页并顺链 take-home-pay / exempt-vs-non-exempt（BL-155） |
| `HolidayPayCalculator.tsx` | 假日薪酬三模式计算器：假日工作薪酬 / 带薪假日价值 / 含假日工时的 FLSA 周薪（BL-047 Wave 2） |
| `HolidayPaySeoContent.tsx` | 假日薪酬深度指南，800x400 公式 SVG、假日与加班区分、11 个联邦假日表、Excel 公式与 FAQ |
| `NoTaxOnOvertimeCalculator.tsx` | 加班税前扣除双标签计算器：工资单与年度节税 / Schedule 1-A 上限与 MAGI 递减表（BL-058） |
| `NoTaxOnOvertimeSeoContent.tsx` | 加班税前扣除深度指南，800x400 公式 SVG、0.5x 合格溢价、申报身份上限表、两个实例与 FAQ（BL-058） |
| `NoTaxOnTipsCalculator.tsx` | 小费税前扣除双标签计算器：小费扣除与工资单节税 / 小费最低工资与 tip credit 核验（BL-058） |
| `NoTaxOnTipsSeoContent.tsx` | 小费税前扣除深度指南，800x400 公式 SVG、$25,000 上限与递减表、各州小费工资参照表与 FAQ（BL-058） |
| `CommercialCleaningPricingCalculator.tsx` | 商业保洁报价三模式计算器：按平方英尺月合同报价 / 班组工时与负担人工投标 / ISSA 612 投标审计（BL-059 Batch 1） |
| `CommercialCleaningPricingSeoContent.tsx` | 商业保洁报价深度指南，800x400 公式 SVG、各建筑类型每平方英尺基准表、Per-Sq-Ft 与工时定价选型、两个实例与 FAQ（BL-059 Batch 1） |
| `HouseCleaningPriceCalculator.tsx` | 居家保洁报价三模式计算器：常规与深度保洁 / 搬家退租保洁 / Airbnb 短租翻台费（BL-059 Batch 1） |
| `HouseCleaningPriceSeoContent.tsx` | 居家保洁报价深度指南，800x400 公式 SVG、面积与房型基准表、频率折扣与 Add-On 定价表、两个实例与 FAQ（BL-059 Batch 1） |
| `PressureWashingPricingCalculator.tsx` | 高压清洗报价计算器：四类表面单价速查 / 面积 × 污渍 × 楼层 × 地区乘数 / 最低上门费与附加项（BL-092 Batch 1） |
| `PressureWashingPricingSeoContent.tsx` | 高压清洗报价深度指南，800x400 公式 SVG、四类表面每平方英尺单价表、最低上门费与两层楼加价、地区均价与 FAQ（BL-092 Batch 1） |
| `PaidSickLeaveCalculator.tsx` | 带薪病假法定累积计算器：州 / 雇主规模 / 工时 / 结转 / 已用，含 CSV 导出与打印摘要（BL-092 Batch 1） |
| `PaidSickLeaveSeoContent.tsx` | 带薪病假深度指南，800x400 公式 SVG、逐州累积比率与上限对照表、地方条例补充、结转与等待期与 FAQ（BL-092 Batch 1） |
| `MilitaryPay2027Calculator.tsx` | 2027 军衔薪酬套件：顶部口径条、涨幅切换器、首屏完整基准表、2026 vs 2027 对照表、BAH/BAS 与税后估算、CSV 导出（BL-068 / BL-113） |
| `MilitaryPay2027SeoContent.tsx` | 2027 军衔薪酬深度指南，读表四步、军种区块、BAH/BAS 说明、4/5 词长尾小节、退休与内链、6 条可见 FAQ（BL-068 / BL-113 / BL-131） |
| `HoursTrackerCalculator.tsx` | 工时日志套件：动态增删行、localStorage 持久化、跨午夜与休息夹紧、HH:MM 与十进制双显、CSV 与复制摘要（BL-110 / BL-113） |
| `HoursTrackerSeoContent.tsx` | 工时日志深度指南，跨午夜与边界说明、HH:MM 换算表、字段说明、导出与隐私、6 条可见 FAQ（BL-110 / BL-113） |
| `LotteryTaxCalculator.tsx` | 彩票税套件：金额预设 + 50 州选择 + 申报身份 + 一次性/年金切换 + 24% 预扣警示条 + 双栏对比 + 梯度表 + 可搜索州表 + 两张 CSV + 分享链接（BL-069 / BL-113） |
| `LotteryTaxSeoContent.tsx` | 彩票税深度指南：24% 预扣 ≠ 最终税负、lottery tax calculator 公式 SVG、年金数学（#annuity-math）、口径缺口、8 条可见 FAQ（BL-069 / BL-113 / BL-131） |
| `DimensionalWeightCalculator.tsx` | 体积重套件：多包裹批量列表、in/cm 与 lb/kg 切换、承运商除数与自定义除数、计费重结果、常用箱型表与 CSV 导出（BL-110 / BL-113） |
| `DimensionalWeightSeoContent.tsx` | 体积重深度指南：dimensional weight calculator 公式 SVG、除数表、单位陷阱、降本手段、7 条可见 FAQ（BL-110 / BL-113 / BL-131） |
| `TakeHomePayCalculator.tsx` | 实得工资套件：年薪/时薪切换 + 申报身份 + 州选择 + 401(k)/HSA 税前扣除 + 发薪频率 + 年/月/双周/周实得四卡 + 联邦/FICA/州税拆解 + 可搜索排序的 50 州+DC 对比表 + CSV 与分享链接（BL-093 / BL-131 去连字符） |
| `TakeHomePaySeoContent.tsx` | 实得工资深度指南：take home pay calculator 首段 + H2 + 公式 SVG、2026 联邦税与 FICA 口径、50 州差异（#state-differences）、401(k)/HSA 差异、3 条兄弟页内链与 8 条可见 FAQ（BL-093 / BL-131） |
| `ExemptStatusCalculator.tsx` | FLSA 豁免判定套件：计薪方式 + 薪资 + 州门槛 + 实际工时 + 六大类别职责核对清单 + 三行判定卡 + 三关通过灯 + 门槛对比条 + 州门槛速查表 + CSV 与分享链接（BL-054） |
| `ExemptStatusSeoContent.tsx` | FLSA 豁免深度指南：exempt vs non-exempt calculator 公式 SVG、三步测试、州高门槛（#state-thresholds）、职责测试、误分类成本、3 条兄弟页内链与 8 条可见 FAQ（BL-054 / BL-131） |
| `PercentToGoalCalculator.tsx` | 目标达成进度套件：目标 / 已完成 / 周期天数 / 已过天数输入 + 达成率 / 剩余缺口 / 期末预测 / 追平节奏四卡 + 进度对照条 + 多目标批量进度表 + CSV 与分享链接（BL-077） |
| `PercentToGoalSeoContent.tsx` | 目标达成进度深度指南：达成率与期望进度公式、期末预测外推、追平加速数学、多目标追踪、3 条兄弟页内链与 8 条可见 FAQ（BL-077） |
| `BillableHoursCalculator.tsx` | 可计费工时套件：总工时 / 可计费工时 / 开票工时 / 费率 / 计费增量输入 + 利用率 / 变现率 / 有效时薪 / 年化营收四卡 + 6 分钟 vs 15 分钟取整对比表 + CSV 与分享链接（BL-077） |
| `BillableHoursSeoContent.tsx` | 可计费工时深度指南：利用率与变现率口径、有效时薪、6 分钟 / 15 分钟增量取整、46 周 vs 52 周年化、3 条兄弟页内链与 8 条可见 FAQ（BL-077） |
| `ContractorVsEmployeeCalculator.tsx` | 1099 vs W-2 成本套件：W-2 薪资 / 医保 / 401(k) / PTO / 设备 / SUTA 与 1099 时薪输入 + 真总雇佣成本 / 真实时薪 / 1099 年成本 / 盈亏平衡时薪四卡 + 成本拆解表 + CSV 与分享链接（BL-059） |
| `ContractorVsEmployeeSeoContent.tsx` | 1099 vs W-2 成本深度指南：2026 雇主 FICA 7.65% 与 $176,100 社保上限、FUTA/SUTA、盈亏平衡 1.25x–1.40x 倍数、口径缺口、3 条兄弟页内链与 8 条可见 FAQ（BL-059） |
| `EmployeeBurdenRateCalculator.tsx` | 员工负担率套件：直接年薪 + 工资税 / 工伤险 / 医保 / 福利 / 带薪假 / 培训工具输入 + Burden Rate / Fully Loaded 成本 / Multiplier / Fully Loaded 时薪四卡 + 成本拆解表 + 行业基准对比表 + CSV 与分享链接（BL-059） |
| `EmployeeBurdenRateSeoContent.tsx` | 员工负担率深度指南：负担率与乘数公式、间接成本明细、行业基准对比、投标用法、3 条兄弟页内链与 8 条可见 FAQ（BL-059） |
| `EmployeeUtilizationCalculator.tsx` | 团队产能利用率套件：团队人数 / 每周工时 / 带薪休假 / 可计费工时 / 内部工时 / 目标利用率 / 计费时薪输入 + 利用率 / 总生产利用率 / 工时缺口 / 未利用产能四卡 + 机会成本拆解表 + 行业基准表 + CSV 与分享链接（BL-077） |
| `EmployeeUtilizationSeoContent.tsx` | 团队产能利用率深度指南：可用工时与目标带公式、Billable vs Total Productive 口径、未利用产能美元机会成本、行业基准表、3 条兄弟页内链与 8 条可见 FAQ（BL-077） |
| `WorkEfficiencyCalculator.tsx` | 工作工时效率套件：标准定额工时 / 实际投入工时 / 返工 / 停机 / 小时人力成本 / 月批次数输入 + 总效率 / 一次通过净效率 / 浪费工时 / 隐性成本四卡 + 成本拆解 + 可增删多批次对比表 + CSV 与分享链接（BL-077） |
| `WorkEfficiencySeoContent.tsx` | 工作工时效率深度指南：总效率公式、返工与停机夹紧口径、一次通过净效率、隐性人力成本、多批次对比、3 条兄弟页内链与 8 条可见 FAQ（BL-077） |
| `LawnMowingCostCalculator.tsx` | 割草报价套件：sq ft ↔ acres 双向切换 + 草高 / 坡度 / 障碍物 + 修边 / 吹扫 / 装袋 + 频次 + 成本与毛利输入 + 报价区间 / 作业时长 / 单次成本 / 净利率四卡 + 成本拆解表 + 季节合同折扣表 + CSV 与分享链接（BL-059） |
| `LawnMowingCostSeoContent.tsx` | 割草报价深度指南：每平方英尺 / 英亩基础数学、难度系数表、附加项与频次折扣、承包商成本拆解、3 条兄弟页内链与 8 条可见 FAQ（BL-059） |
| `HandymanPricingCalculator.tsx` | 维修工报价套件：目标时薪 / 最低起步费 / 工时 / 帮工 / 材料与加价 / 里程 / 运营摊销输入 + 一口价报价 / 单小时有效净利 / 有效计费时薪 / 毛利率四卡 + 报价拆解表 + 10 类工种参考工时表 + CSV 与分享链接（BL-059） |
| `HandymanPricingSeoContent.tsx` | 维修工报价深度指南：handyman pricing calculator 首段 + 2 个 H2、一口价公式、最低起步费保底、材料加价 / 里程 / 运营摊销、10 类工种参考表、3 条兄弟页内链与 8 条可见 FAQ（BL-059 / BL-131） |
| `WritingFormulaAnswerCard.tsx` | /calculator/writing 首屏公式直答卡（SSR 直出） |
| `DataEntryMetricsAnswerCard.tsx` | /calculator/data-entry 首屏 KPH / WPM / error rate 三行表直答卡（SSR 直出） |
| `GraphicDesignRateAnswerCard.tsx` | /calculator/graphic-design 首屏实际时薪公式直答卡（SSR 直出） |
| `CleaningIssaAnswerCard.tsx` | /calculator/cleaning-services 首屏 ISSA 612 直答卡 + 每任务耗时参考表（SSR 直出） |
| `TimeEfficiencyAnswerCard.tsx` | /calculator/time-efficiency 首屏直答卡 + 标准/实际工时三公式表（SSR 直出，BL-135 Phase 2） |
| `TimeEfficiencySeoContent.tsx` | `/calculator/time-efficiency` 深度语义内容：公式体系、Excel 模板、行业标杆表、多场景算例、概念定义句（Item 129）、词群互链与 1:1 FAQ |
| `ProductivityLunchBreakSeoContent.tsx` | `/calculator/productivity-with-lunch-break` 深度语义内容：午休规则、30/45/60 分钟矩阵、45 分钟班次折算小表（Item 129）、对比表与 1:1 FAQ |
| `ProductivityPercentageAnswerCard.tsx` | /calculator/productivity-percentage 首屏直答卡 + 午休/配额/反推三公式表（SSR 直出，BL-135 Phase 2） |
| `EmployeeProductivityAnswerCard.tsx` | /calculator/employee 首屏直答卡 + Revenue/FTE、Profit/FTE、ROI Multiplier 三公式表（SSR 直出，BL-212） |
| `ProductivityClusterLinks.tsx` | 跨页词群互链 SSR 组件，按业务页定制锚文本并过滤自链（BL-135 Phase 2） |
| `IndustryCalculatorCrossLinks.tsx` | 页面底部「按行业选计算器」统一互链模块，供 graphic-design 等页面复用 |
| `Footer.tsx` | 全局页脚组件，满足 AdSense 审核合规链接、隐私声明与热门行业计算器导流 |
| `Header.tsx` | 顶部导航栏，包含 Logo 与多语言切换器 |
| `HistoryPanel.tsx` | 计算历史记录抽屉面板 |
| `IndustryList.tsx` | 行业列表组件，使用 shadcn/ui Card |
| `IndustrySuiteCalculatorClient.tsx` | 客户端懒加载边界：按 slug 用 next/dynamic 只加载本行业计算器 chunk 并挂载遥测包装 |
| `LanguageSwitcher.tsx` | 多语言切换下拉组件 |
| `NumericInput.tsx` | 受控数字输入原子组件：聚焦态保留草稿（允许清空/`"0."`/前缀小数字），失焦态执行 `min`/`max` 夹紧，非聚焦态同步外部 Preset |
| `ui/` | shadcn/ui 基础组件库目录（Button, Card, Input, Label, Toggle 等） |
