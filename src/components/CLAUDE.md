# components/
> L2 | 父级: ../../CLAUDE.md

成员清单
AnalyticsBootstrap.tsx: 客户端空闲挂载器，异步加载 Microsoft Clarity (zsuzhl5vjf) 与 aff_click 代理监听
Calculator.tsx: 通用行业生产力计算器，支持动态输入、结果展示与 BL-052 转化埋点
CalculatorTelemetryBoundary.tsx: 46 个行业套件计算器的统一遥测包装边界 (tool_use / calc_complete)
PhysicalTherapyCalculator.tsx: 物理治疗师专属三模式引擎，绩效比/下班倒推/8分钟换算，788行
PhysicalTherapySeoContent.tsx: 物理治疗深度语义指南与图表，SVG架构图/PT实体首段/Medicare对照表/FAQ，348行
ManufacturingCalculator.tsx: 制造业生产力计算器，产能估算/OEE分析/班次模拟，470行
ManufacturingSeoContent.tsx: 制造业权威深度语义指南，SVG架构图/OEE公式/行业基准，330行
LaborProductivityCalculator.tsx: 劳动力生产力计算器，产出工时比/人工成本收入比/负荷率（去FTE干扰），723行
LaborProductivitySeoContent.tsx: 劳动力深度权威指南，SVG矢量图/units per labor hour/cost per unit/PAA FAQ，344行
EmployeeProductivityCalculator.tsx: 员工人效计算器，人均营收/人均利润/薪酬ROI乘数，460行
EmployeeSeoContent.tsx: 员工人效深度指南与标杆矩阵，SVG图表/财务公式/行业基准，310行
VideoProductionCalculator.tsx: 影视制作周期与成本计算器，成片分钟成本/剪辑周期/拍摄比，460行
VideoProductionSeoContent.tsx: 影视工业化生产力深度指南，SVG架构图/制作基准/PAA FAQ，310行
CallCenterProductivityCalculator.tsx: 呼叫中心人效计算器，占用率/CPH/AHT/Shrinkage排班，470行
CallCenterProductivitySeoContent.tsx: 呼叫中心深度权威指南，SVG图表/Erlang与WFM公式/FAQ，330行
LogisticsProductivityCalculator.tsx: 仓储物流生产力计算器，UPH分拣率/循环周期/单件履约成本，465行
LogisticsProductivitySeoContent.tsx: 仓储物流权威深度语义指南，SVG图表/UPH公式/拣货打包基准表/UPH到单均人工成本/FAQ（BL-094）
CleaningServicesProductivityCalculator.tsx: 商业清洁保洁生产力计算器，ISSA 612工时/团队流速/保洁合同报价，475行
CleaningServicesProductivitySeoContent.tsx: 商业清洁保洁权威深度语义指南，SVG架构图/ISSA基准表/成本案例/FAQ（BL-131：H2 补全主词 + H1 sq ft per hour）
HealthcareProductivityCalculator.tsx: 医疗卫生与临床运营生产力计算器，wRVU医生考核/住院护士HPPD/门诊负荷，465行
HealthcareProductivitySeoContent.tsx: 医疗卫生权威深度语义指南，SVG架构图/MGMA基准表/住院排班案例/FAQ，295行
WeldingProductivityCalculator.tsx: 焊接与构件制造生产力计算器，AWS熔敷率/电弧持续率/焊缝用量/单英尺成本，730行
WeldingProductivitySeoContent.tsx: 焊接权威深度语义指南，SVG架构图/AWS基准表/钢结构案例/FAQ，345行
TechnicianProductivityCalculator.tsx: 技师与外勤工程生产力计算器，汽修定额工时/外勤Wrench-Time/工单毛利，664行
TechnicianProductivitySeoContent.tsx: 技师权威深度语义指南，SVG架构图/NADA基准表/6车位汽修厂案例/FAQ，345行
MachineProductivityCalculator.tsx: 机器设备生产力计算器，OEE综合设备效率/节拍周期/设备利用率与停机损失，655行
MachineProductivitySeoContent.tsx: 机器设备权威深度语义指南，SVG架构图/TPM基准表/CNC车间案例/FAQ，378行
ConstructionProductivityCalculator.tsx: 建筑施工劳务工效计算器，单方工时率/班组日流速/成本CPI模型，475行
ConstructionProductivitySeoContent.tsx: 建筑施工权威深度语义指南，SVG架构图/CII与RSMeans基准表/混凝土案例/FAQ，360行
SalesProductivityCalculator.tsx: 销售人效与管道流速计算器，配额达成率/销售流速V公式/每小时产值模型，717行
SalesProductivitySeoContent.tsx: 销售权威深度语义指南，SVG架构图/BridgeGroup基准表/SaaS案例/FAQ，326行
DataEntryProductivityCalculator.tsx: 数据录入效率与BPO成本计算器，KPH净精准度/WPM流速/千条记录成本，782行
DataEntryProductivitySeoContent.tsx: 数据录入权威深度语义指南，SVG架构图/BPO行业基准表/医疗账单案例/FAQ，283行
MarketingProductivityCalculator.tsx: 市场营销人效与获客计算器，MROI/LTV:CAC/管道流速V/工时产值，708行
MarketingProductivitySeoContent.tsx: 市场营销权威深度语义指南，SVG架构图/SaaS基准表/MarTech案例/FAQ，282行
RetailProductivityCalculator.tsx: 零售门店人效与空间密度计算器，SPLH/SPSF/GMROI/损耗率模型，759行
RetailProductivitySeoContent.tsx: 零售门店权威深度语义指南，SVG架构图/NRF基准表/芝加哥旗舰店案例/FAQ，284行
AgricultureProductivityCalculator.tsx: 农业耕作单产与农机EFC计算器，生物产量/ASABE D497农机效率/保本边际模型，737行
AgricultureProductivitySeoContent.tsx: 农业耕作权威深度语义指南，SVG架构图/USDA与ASABE基准表/爱荷华农场案例/FAQ，325行
RestaurantProductivityCalculator.tsx: 餐饮门店工效计算器，Cornell RevPASH/翻台率/人工成本与后厨出餐模型，490行
RestaurantProductivitySeoContent.tsx: 餐饮门店权威深度语义指南，SVG架构图/NRA与Cornell基准表/芝加哥餐馆案例/FAQ，340行
SoftwareDevelopmentProductivityCalculator.tsx: 产研人效计算器，DORA交付流速/Sprint故事点/人均ARR产出模型，485行
SoftwareDevelopmentSeoContent.tsx: 产研人效权威深度语义指南，SVG架构图/DORA与SPACE基准表/奥斯汀SaaS案例/FAQ，340行
RealEstateProductivityCalculator.tsx: 房地产经纪人效计算器，GCI佣金分账/带看成交率/时薪回报模型，485行
RealEstateProductivitySeoContent.tsx: 房地产经纪权威深度语义指南，SVG架构图/NAR基准表/凤凰城经纪人案例/FAQ，335行
EducationProductivityCalculator.tsx: 教育教学工效计算器，NCES生师比/生均支出/学费学时ROI模型，485行
EducationProductivitySeoContent.tsx: 教育教学权威深度语义指南，SVG架构图/NCES基准表/俄亥俄学区案例/FAQ，340行
CustomerSupportProductivityCalculator.tsx: 客服人效计算器，工单流速TPH/FCR首次解决率/单工单成本模型，485行
CustomerSupportProductivitySeoContent.tsx: 客服人效权威深度语义指南，SVG架构图/HDI与Zendesk基准表/盐湖城SaaS案例/FAQ，340行
GraphicDesignProductivityCalculator.tsx: 设计工坊工效计算器，工单交付周期/改稿损耗率/设计师小时产值与利用率模型，520行
GraphicDesignProductivitySeoContent.tsx: 设计工坊权威深度语义指南，SVG架构图/AIGA与DMI基准表/波特兰工作室案例/FAQ，345行
WritingProductivityCalculator.tsx: 内容创作人效计算器，纯写作WPH流速/非写作损耗比/千字费率时薪折算模型，520行
WritingProductivitySeoContent.tsx: 内容创作权威深度语义指南，SVG架构图/EFA与ASJA基准表/奥斯汀特约撰稿人案例/FAQ，340行
GeneralProductivityCalculator.tsx: 全行业通用生产力计算器，单要素工时产出/柯布道格拉斯TFP/复合要素边际模型，520行
GeneralProductivitySeoContent.tsx: 全行业通用权威深度语义指南，SVG架构图/BLS与OECD宏观基准表/密尔沃基重工业案例/FAQ，340行
BillingUnitsCalculator.tsx: CMS 8分钟计费单元三模式计算器，分钟转单元/多CPT余数拆分配额/单元转工时折算
BillingUnitsSeoContent.tsx: 8分钟规则计费单元深度指南，8 Minute Rule Billing Units Chart H2/CMS vs AMA对照/1-10U查找表/Excel公式与13条FAQ（BL-131）
TimeEfficiencyCalculator.tsx: 时间效率与工时利用率三模式计算器，标准实际耗时比/班次有效利用率/团队年化省时收益
TimeEfficiencySeoContent.tsx: 时间效率深度语义指南，SVG架构图/Excel公式表/行业基准表与FAQ
TotalFactorProductivityCalculator.tsx: 全要素(TFP)与多要素(MFP)三模式计算器，Cobb-Douglas/KLEMS指数/Solow增长核算
TotalFactorProductivitySeoContent.tsx: 全要素与多要素生产力深度指南，SVG架构图/OECD收入权重表与Excel公式
SnfProductivityCalculator.tsx: 专业护理机构(SNF)三模式计算器，班次效率/目标下班倒推/CMS PDPM 25%上限核验
SnfProductivitySeoContent.tsx: SNF康复生产力深度指南，PT/PTA/OT/COTA/SLP行业基准表与PDPM 25%说明
ProductivityPercentageCalculator.tsx: 生产力百分比三模式计算器，班次午休扣减%/目标下班倒推/实际产出与定额占比
ProductivityPercentageSeoContent.tsx: 生产力百分比深度语义指南，800x400公式SVG/午休扣减示例/6行业基准表/Excel公式与FAQ
ProductivityLunchBreakCalculator.tsx: 含午休扣减生产力三模式计算器，打卡起止与30/45/60m午休扣减%/目标下班倒推/五日周汇总
ProductivityLunchBreakSeoContent.tsx: 含午休扣减生产力深度语义指南，800x400公式SVG/午休矩阵表/DOL 29 CFR § 785.19参照与Excel公式
TimeCardWithLunchCalculator.tsx: 时间卡与午休扣减双模式计算器，7日打卡表/未付午休扣减/加班拆分/周薪与复制摘要
TimeCardWithLunchSeoContent.tsx: 时间卡与午休扣减深度语义指南，time card with lunch 首段与 H2/800x400公式SVG/十进制小时表/各州用餐休息概览/Excel公式/details可见FAQ（BL-094/BL-131）
OvertimePayCalculator.tsx: 加班费三模式计算器，加班拆解/1.5x与2x速查矩阵/固定薪资非豁免隐含时薪
OvertimePaySeoContent.tsx: 加班费与time and a half深度语义指南，800x400公式SVG/时薪对照表/FLSA与加州日加班对照与FAQ
PtoAccrualCalculator.tsx: PTO三模式计算器，按薪资周期累积与余额/按工时比率累积/未休假折现
PtoAccrualSeoContent.tsx: PTO累积深度语义指南，800x400公式SVG/累积速率对照表/BLS任期基准/Excel公式与FAQ
CostOfAnEmployeeCalculator.tsx: 员工全成本双模式计算器，雇主负担成本拆解/W-2与1099对比
CostOfAnEmployeeSeoContent.tsx: 员工全成本深度语义指南，800x400公式SVG/成本科目拆解表/行业负担倍数基准/Excel公式与FAQ
ShiftDifferentialCalculator.tsx: 班次津贴三模式计算器，百分比津贴/固定金额津贴/混合班次与FLSA加权加班
ShiftDifferentialSeoContent.tsx: 班次津贴深度语义指南，800x400公式SVG/百分比与固定金额对比/FLSA加权常规费率与FAQ
HolidayPayCalculator.tsx: 假日薪酬三模式计算器，假日工作薪酬/带薪假日价值/含假日工时的FLSA周薪
HolidayPaySeoContent.tsx: 假日薪酬深度语义指南，800x400公式SVG/假日与加班区分/11个联邦假日表/Excel公式与FAQ
NoTaxOnOvertimeCalculator.tsx: 加班税前扣除双标签计算器，工资单与年度节税/Schedule 1-A上限与MAGI递减表
NoTaxOnOvertimeSeoContent.tsx: 加班税前扣除深度语义指南，800x400公式SVG/0.5x合格溢价/申报身份上限表与FAQ
NoTaxOnTipsCalculator.tsx: 小费税前扣除双标签计算器，小费扣除与工资单节税/小费最低工资与tip credit核验
NoTaxOnTipsSeoContent.tsx: 小费税前扣除深度语义指南，800x400公式SVG/$25,000上限与递减表/各州小费工资参照与FAQ
CommercialCleaningPricingCalculator.tsx: 商业保洁报价三模式计算器，按平方英尺月合同报价/班组工时与负担人工投标/ISSA 612投标审计
CommercialCleaningPricingSeoContent.tsx: 商业保洁报价深度语义指南，800x400公式SVG/各建筑类型每平方英尺基准表/Per-Sq-Ft与工时选型/两个实例与FAQ
HouseCleaningPriceCalculator.tsx: 居家保洁报价三模式计算器，常规与深度保洁/搬家退租保洁/Airbnb短租翻台费
HouseCleaningPriceSeoContent.tsx: 居家保洁报价深度语义指南，800x400公式SVG/面积房型基准表/频率折扣与Add-On定价表/两个实例与FAQ
PressureWashingPricingCalculator.tsx: 高压清洗报价计算器，四类表面单价速查/面积×污渍×楼层×地区乘数/最低上门费与附加项
PressureWashingPricingSeoContent.tsx: 高压清洗报价深度语义指南，800x400公式SVG/四类表面每平方英尺单价表/最低上门费与楼层加价/FAQ
PaidSickLeaveCalculator.tsx: 带薪病假法定累积计算器，州/雇主规模/工时/结转/已用，含CSV导出与打印摘要
PaidSickLeaveSeoContent.tsx: 带薪病假深度语义指南，800x400公式SVG/逐州累积比率与上限对照表/地方条例/结转与等待期与FAQ
MilitaryPay2027Calculator.tsx: 2027军衔薪酬套件，口径条+首屏完整基准表+2026vs2027对照+BAH/BAS税后估算+CSV（BL-068/BL-113）
MilitaryPay2027SeoContent.tsx: 2027军衔薪酬深度指南，读表四步/军种区块/BAH与BAS/4-5词长尾小节/退休内链与6条可见FAQ（BL-068/BL-113/BL-131）
HoursTrackerCalculator.tsx: 工时日志套件，动态行+localStorage+跨午夜与休息夹紧+HH:MM与十进制双显+CSV与复制摘要（BL-110/BL-113）
HoursTrackerSeoContent.tsx: 工时日志深度指南，边界处理/HH:MM换算表/字段说明/导出与隐私/6条可见FAQ（BL-110/BL-113）
Footer.tsx: 全局合规页脚，包含描述性Popular Tools导流与法律链接
Header.tsx: 顶部导航栏，品牌标识与快速跳转
HistoryPanel.tsx: 本地存储计算历史记录浮窗
IndustryList.tsx: 36行业计算器描述性搜索词锚文本内链矩阵网格
LanguageSwitcher.tsx: 国际化语言切换器下拉框
NumericInput.tsx: 受控数字输入原子组件（聚焦态保留草稿/清空/小数中间态，失焦态按 min/max 夹紧，外部 Preset 同步）
ui/: Radix UI 原生基础组件库 (button, card, input, label, toggle)

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
