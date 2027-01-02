# DECISIONS.md - Site 04 Architectural Decisions

### DEC-001: Physical Therapy 专属计算器模式重构
- **背景**: 通用计算器无法承接全美 PT/OT 临床精细工时扣减。
- **决定**: 实现 `PhysicalTherapyCalculator.tsx`，内嵌日有效率、倒打卡规划、Medicare 8分钟换算三模式。

### DEC-002: On-Page SEO 深度体检指标缺陷修复
- **背景**: `seo.web.cafe/audit/` 评分初为 89 分 (B-级)，主要扣分点：
  1. Title 达到 99字符，追溯母版导致过长；
  2. Description 达到 208字符截断；
  3. 页面 `<img>` 图片多媒体仅 4/5；
  4. 词数 621 词，偏低（理想 1200~1800）；
  5. OpenGraph 缺乏 `og:image` 标签。
- **决定**:
  1. 拆分 `src/components/PhysicalTherapySeoContent.tsx`，保持单文件 $\le 800$ 行；
  2. 采用 Next.js `title: { absolute: "Physical Therapy Productivity Calculator | PT & OT" }`（50 字符极简，阻断自动追加）；
  3. Description 改为 154 字符（位于 140~160 黄金区间）；
  4. 引入 `public/images/pt-productivity-formula-diagram.svg`（800x400 零 CLS，图文互证）；
  5. 补充 Medicare 计时/非计时规范、CMS 规则、各大医疗场景标准及 6 组权威 FAQ，使全页文本直达 1,455 词；
  6. 补全 OpenGraph 与 Twitter Card `og-image.png`。

### DEC-003: 04号站同义词大曝光 301 架构合流 (Consolidate /calculator/therapy into /calculator/physical-therapy)
- **背景**: GSC 曝光与 SERP 深度复盘确认：
  1. `/calculator/therapy` (132 曝光, 1 点击) 与 `/calculator/physical-therapy` (408 曝光) 是同一批 PT/OT 治疗师群体的同义关键词；
  2. 哥飞 SERP 前 10 名在 `therapy productivity calculator` 与 `physical therapy productivity calculator` 下的竞品完全重合；
  3. 两个页面并存造成站内关键词自相残杀（Cannibalization），分散了谷歌 PageRank 权重收益。
- **决定**:
  1. 在 `public/_redirects` 部署 Cloudflare Pages 边缘 301 规则：将 `/calculator/therapy` 及各语种永久重定向至 `/calculator/physical-therapy`；
  2. 从 `sitemap.xml` 中移除 `/calculator/therapy`，消除抓取冗余；
  3. 从 `IndustryList.tsx` 中剔除 `therapy` 分类卡片，流量 100% 聚焦至 `physical-therapy`；
  4. 在 `src/app/calculator/[slug]/page.tsx` 动态路由中，为 `slug === "therapy"` 注入 `canonical: /calculator/physical-therapy` 与 `robots: noindex, follow` 双重兜底；
  5. 将 540+ 曝光合并至单一权威 98 分页面，冲刺 Google Top 3。

### DEC-004: /calculator/manufacturing 工业制造全案升级与 On-Page SEO 深度外科手术
- **背景**: 
  1. GSC 表现：`/calculator/manufacturing` 为全站曝光量第 2 大行业页（228 次曝光，1 次点击，平均排名 20.6，紧邻首页门槛）；
  2. 哥飞 SERP 侦察：`manufacturing productivity calculator` 难度 KD 仅 **4.5 · 极易**，竞品平均 On-Page 得分仅 60 分（Top 2 `productivitycalc.com` 仅 55 分/215词；Top 1 `symestic.com` 82 分但全站月流仅 2.7 万）；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D级较差)，因仅有 271 词触发 <300 词硬性惩罚断崖，且缺少专用工具、配图及精准元数据。
- **决定**:
  1. 打造工业级 `ManufacturingCalculator.tsx`（三模式）：工时机器产出率、工厂多班次排产规划、OEE 综合效率（85%标杆），附带一键工单日志复制；
  2. 撰写专业级 `ManufacturingSeoContent.tsx`：嵌入 800x400 零 CLS 矢量图 `manufacturing-productivity-formula.svg`，呈现 OEE 四级基准矩阵、四大行业基准对照、排产数学题实操解答与 6 大 PAA FAQ；
  3. 压缩 Title 至 56 字符，优化 Description 至 152 字符，注入 WebApplication + FAQPage 双重 Schema；
  4. 实测体检复核：总分由 55 D 级飙升至 **99 / 100 A 级卓越**（主题聚焦 100%，Meta/内容/媒体/结构化/抓取全满分）。

### DEC-005: /calculator/labor 人工工时全站第一大曝光词全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/labor` 为全站曝光量第 1 顶级页面（489 次曝光，0 点击，平均排名 26.3，巨大流量空间！）；
  2. 哥飞 SERP 侦察：`labor productivity calculator` 难度 KD 仅 **20.8 · 容易**，SERP Rank 1 `productivitycalc.com`（DR 仅 5，月流仅 33.3K）On-Page 仅 55 D 级且正文仅 215 词，被评为盘面“最薄弱占位”；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 274 词触发 <300 词封顶惩罚，Title 长达 79 字符截断，缺少多媒体配图。
- **决定**:
  1. 研发专业级 `LaborProductivityCalculator.tsx`（三模式）：
     - 模式 1：工时产出率与单位成本（Units/man-hr、产出收入与人工成本比、单件人工成本、基准达成率）；
     - 模式 2：混合工种综合薪资费率模型（资深/中级/初级阶梯配比、团队加权时薪、全职员工创收额、毛利边际）；
     - 模式 3：工时负荷与利用率评估（直接可计费工时 vs 会议行政管理损耗、工时利用率 %、达标缺口小时数推算）。
  2. 撰写高保真权威 SEO 文本 `LaborProductivitySeoContent.tsx`（1,344 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `labor-productivity-formula.svg`；
     - 详尽呈现直接工时 vs 间接工时利用率计算公式；
     - 涵盖软件 SaaS、咨询专业服务、商业建筑、仓储履约、医疗门诊 5 大行业基准矩阵表；
     - 提供物流履约实操工时核算与利用率达标补时算例；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 压缩至 55 字符（`Labor Productivity Calculator | Output & Workforce Rate`），Description 优化至 152 字符黄金区间。


### DEC-006: /calculator/employee 员工人效与人均创收全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/employee` 为全站曝光量第 4 核心行业页（117 次曝光，0 点击，平均排名 29.1，核心主词 `employee productivity calculator` 46 次曝光）；
  2. 哥飞 SERP 侦察：`employee productivity calculator` 难度 KD 仅 **26.6 · 容易**，SERP Top 1 `productivitycalc.com`（DR 仅 5，月流仅 33.3K）正文仅 661 词，内容深度单薄；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 270 词触发 <300 词封顶惩罚，Title 模板溢出达 80+ 字符，缺少专业图解与配图。
- **决定**:
  1. 研发专业高管级 `EmployeeProductivityCalculator.tsx`（三模式）：
     - 模式 1：人均创收与人均利润（Revenue per Employee、Profit per FTE、S&P 500 基准对照）；
     - 模式 2：员工综合成本与 ROI 乘数（Total Loaded Cost、Cost per FTE、ROI Multiplier %）；
     - 模式 3：部门定额与绩效达成率（Department Actual vs Quota、Team Attainment Rate %、绩效评级）。
  2. 撰写专业级权威 SEO 文本组件 `EmployeeProductivitySeoContent.tsx`（1,373 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `employee-productivity-formula.svg`；
     - 提供直接创收公式、全额雇佣成本倍数（1.25x~1.40x）、全美 S&P 500 行业标杆矩阵对照表；
     - 呈现销售、研发、客户支持三大部门量化考核标准与真实案例推演；
     - 详述提升组织人效的 5 大执行策略；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 采用绝对标题 55 字符（`Employee Productivity Calculator | Revenue per Employee`），Description 优化至 147 字符黄金区间。


### DEC-007: /calculator/video-production 视频制作工效与成品分钟预算全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/video-production` 为全站曝光量第 5 核心行业页（96 次曝光，1 次自然点击，平均排名 23.8，核心主词 `video production calculator` 59 次曝光）；
  2. 哥飞 SERP 侦察：`video production calculator` 难度 KD 仅 **29.7 · 容易**，SERP Rank 1 `ubifire.com`（DR 仅 5，月流仅 1.1K）On-Page 仅 65 分，正文仅约 500 词，存在极强上位空位；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 278 词触发 <300 词封顶惩罚，Title 长达 90 字符截断，缺少多媒体配图。
- **决定**:
  1. 研发专业影视制作级 `VideoProductionCalculator.tsx`（三模式）：
     - 模式 1：工时效率与出片率（Finished Minutes、Raw Footage Hours、Editing Hours、Shooting Ratio、Editing Pace）；
     - 模式 2：制作预算与成品分钟成本（Pre-production, Production, Post-production Cost Breakdown、Cost per Finished Minute $/min、Budget Distribution）；
     - 模式 3：交付周期与团队排期（Dedicated Editors、Daily Hours、Revision Buffer Rounds、Calendar Delivery Date）；
     - 支持一键导出 Markdown 制作估算报告。
  2. 撰写专业级权威 SEO 文本组件 `VideoProductionSeoContent.tsx`（1,477 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `video-production-formula.svg`；
     - 详述三大核心算式：Cost per Finished Minute、Shooting Ratio、Turnaround Timeline；
     - 涵盖企业宣传片、商业广告、YouTube 创作者、短视频矩阵 4 大行业基准矩阵表；
     - 提供真实 3 分钟企业宣传片工时与分钟成本算例；
     - 提炼 5 大工程化剪辑提速实战策略；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 架构解耦优化：将大段 JSON-LD Schema 抽取至 `src/lib/industrySchemas.ts`，彻底消除 `page.tsx` 超长风险（由 889 行收敛至 539 行，满足 $\le 800$ 行架构铁律）。
  4. 精调元数据：Title 压缩至 57 字符（`Video Production Calculator | Cost & Turnaround Estimator`），Description 优化至 154 字符黄金区间。


### DEC-008: /calculator/call-center 呼叫中心座席稼动率与排班损耗全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/call-center` 为全站曝光量第 6 核心行业页（67 次曝光，1 次自然点击，平均排名 68.2，核心主词 `call center productivity` 30 次曝光）；
  2. 哥飞 SERP 侦察：`call center productivity calculator` 难度 KD 仅 **25 · 容易**，SERP 前 10 名竞品均为博客长文或 CRM 宣传页，**全场 0/9 拥有当页交互计算器，且 4 家为跳转落地页（含第 1 名 amplifai.com）**，存在巨大功能承接真空；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 269 词触发 <300 词封顶惩罚，Title 超长截断，缺少多媒体配图与专属 WFM 工具。
- **决定**:
  1. 研发专业客服管理级 `CallCenterProductivityCalculator.tsx`（三模式）：
     - 模式 1：座席稼动率与利用率（Agent Occupancy %、Utilization %、Idle Ready Time、Average Handle Time AHT、健康区间评级）；
     - 模式 2：每小时呼叫量与解决效率（Calls Per Hour CPH、First Contact Resolution FCR %、净解决量、基准速度指数）；
     - 模式 3：话务预测排班与损耗模型（Forecast Call Volume、AHT、Target Occupancy、Shrinkage %、净需求 FTE 与毛需求总人数）；
     - 支持一键导出 Markdown WFM 绩效计分卡。
  2. 撰写专业级权威 SEO 文本组件 `CallCenterProductivitySeoContent.tsx`（1,505 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `call-center-productivity-formula.svg`；
     - 详述三大核心算式：Agent Occupancy Rate、Agent Utilization Rate、Gross Headcount Capacity；
     - 涵盖一线客服、电销外呼、二线技术支持、电商全渠道 4 大环境基准矩阵表；
     - 提供真实 50 人客服中心排班与话务容量实操算例；
     - 提炼 5 大精益排班与缩短后处理工时（ACW）策略；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 压缩至 59 字符（`Call Center Productivity Calculator | Agent Occupancy & CPH`），Description 优化至 148 字符黄金区间。


### DEC-009: /calculator/logistics 仓储物流与履约时效全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/logistics` 为全站已产生真实自然点击的核心突破页（31 次曝光，2 次自然点击，CTR 高达 6.5%，平均排名 10.4 位，直逼首页前排门槛！核心主词 `warehouse productivity calculation`、`logistics productivity calculator`）；
  2. 哥飞 SERP 侦察：`logistics productivity calculator` 难度 KD 仅 **23.3 · 容易**，SERP 前 10 名竞品平均 On-Page 得分仅 56 分（4 页不及格），Rank 1 `useworktivity.com`（DR 28，月流 5.1K）On-Page 仅 65 C 级且为**纯跳转落地页（功能不在本页）**，Title 与 H1 均未完整覆盖该词，被评为盘面最薄弱占位；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 263 词触发 <300 词硬封顶，Description 未命中主词，缺专属配图与交互工具。
- **决定**:
  1. 研发专业仓储物流级 `LogisticsProductivityCalculator.tsx`（三模式）：
     - 模式 1：仓储拣选与工时效率（Units Picked/Packed、Direct Labor Hours、Pick Velocity UPH、全美 120 UPH 基准达成率、每千件人工成本）；
     - 模式 2：订单履约周期与吞吐率（Orders Received、SLA Dispatched、Dock-to-Stock Latency、Order Processing Cycle、Same-Day Dispatch %）；
     - 模式 3：车队配送与单票运输成本（Completed Deliveries、Active Drivers、Route Hours、Cost per Stop / Parcel、Driver Hourly Velocity）；
     - 支持一键导出 Markdown 仓储物流 KPI 诊断报告。
  2. 撰写专业级权威 SEO 文本组件 `LogisticsProductivitySeoContent.tsx`（1,462 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `logistics-productivity-formula.svg`；
     - 详述三大核心算式：Units Per Hour (UPH)、Order Cycle Time (OCT)、Cost Per Order (CPO)；
     - 涵盖电商 DTC、3PL 仓储、零售越库、冷链医药 4 大环境基准矩阵表；
     - 提供真实 10,000 单配送中心年省 $210,000 人工成本算例；
     - 提炼 5 大精益仓储优化策略；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 压缩至 57 字符（`Logistics Productivity Calculator | Warehouse & Pick Rate`），Description 优化至 154 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **96 / 100 A 级卓越**（净增 +41 分，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，3-gram 核心主词命中 Rank 1 登顶，占位密度 1.23%）。


### DEC-010: /calculator/cleaning-services 商业清洁与 ISSA 612 工时全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/cleaning-services` 为全站商业服务核心词（41 次曝光，1 次自然点击，平均排名 26.1 位；核心主词 `commercial cleaning time calculator`、`cleaning time calculator`、`cleaning times calculator`）；
  2. 哥飞 SERP 侦察：`commercial cleaning time calculator` 难度 KD **0 · 极易**，SERP 前 10 名竞品 8/10 为非定制泛页面，Rank 1 `commercialcleaningcorp.com` 仅 1,194 词且正文较虚，Rank 6 `thejanitorialstore.com` On-Page 仅 45 分（粗糙不堪，主题聚焦度仅 28%）；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 269 词触发 <300 词硬封顶，Title 长达 82 字符截断，Description 仅 94 字符缺词，缺少专属多媒体与交互工具。
- **决定**:
  1. 研发专业商业保洁级 `CleaningServicesProductivityCalculator.tsx`（三模式）：
     - 模式 1：ISSA 612 面积工时估算器（Cleanable Sq Ft、ISSA 生产率标杆、垃圾与布草换算、所需保洁工时、排班人数倒推）；
     - 模式 2：保洁团队流速分析（Total Square Footage、Actual Work Hours、Crew Size、Realized Sq Ft/Hour Rate、ISSA 标杆达成率）；
     - 模式 3：商业保洁合同成本与报价模型（Monthly Hours、Loaded Wage Rate、Chemical & Supply Cost %、Equipment Depreciation、Overhead & Profit Margin、Monthly Contract Fee、Price per Sq Ft）；
     - 提供四大经典场景预设（标准企业办公室、高频门诊诊所、K-12学校教学楼、轻工业仓储基地），支持一键导出 Markdown 保洁测算报告。
  2. 撰写专业级权威 SEO 文本组件 `CleaningServicesProductivitySeoContent.tsx`（1,400+ 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `cleaning-productivity-formula.svg`；
     - 详述三大核心算式：ISSA 612 Cleaning Time Formula、Crew Velocity Rate、Contract Bidding Price；
     - 涵盖企业办公室、医疗门诊、学校走廊、高频卫生间、工业仓库 5 大环境 ISSA 612 基准矩阵表；
     - 提供真实 25,000 平方英尺甲级写字楼月度 $5,250 保洁投标测算案例；
     - 提炼 5 大精益商业清洁提升工效策略（背负式吸尘器、四色微纤维、团队流水作业、精准稀释配比、IoT 流量感应）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 压缩至 57 字符（`Commercial Cleaning Time Calculator | ISSA Production Rates`），Description 优化至 157 字符黄金区间。
  4. 重构 `src/app/calculator/[slug]/page.tsx`：抽象 `buildMeta` 通用工厂函数，消除 280+ 行重复元数据样板代码，单文件行数由 744 行降至 552 行，坚决守牢 $\le 800$ 行安全红线。
  5. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **99 / 100 A 级卓越**（净增 +44 分，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，4-gram 核心主词命中 Rank 1 登顶，占位密度 1.28%）。


### DEC-011: /calculator/healthcare 医疗卫生与临床运营全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/healthcare` 为全站已产生真实自然点击的核心突破页（26 次曝光，1 次自然点击，平均排名 29.2 位；核心主词 `healthcare productivity calculator`、`healthcare productivity`、`physician productivity calculator`）；
  2. 哥飞 SERP 侦察：`healthcare productivity calculator` 难度 KD **18.4 · 极易**，SERP 前 10 名竞品 Rank 1 `productivitycalc.com`（DR 仅 5，正文仅 661 词），Rank 3 `theproductivitycalculator.com` On-Page 仅 55 D 级（粗糙不堪，正文仅 205 词），Rank 4 为应用商店 App 占位（证明极度刚需，Web 纯前端无需安装具天然平替优势），全盘 7/8 结果当页承接；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 262 词触发 <300 词硬封顶，Description 未命中主词，缺少专属多媒体与临床专用工具。
- **决定**:
  1. 研发专业医疗临床级 `HealthcareProductivityCalculator.tsx`（三模式）：
     - 模式 1：医生与门诊医师 wRVU 生产力模型（CMS 医保相对价值单位、年度/月度 wRVU 目标、出诊天数、单 wRVU 薪酬换算系数、MGMA 25%/50%/75%/90% 分位标杆对照）；
     - 模式 2：住院部护理 HPPD 与病房排班模型（总有效工时 RN+LPN+CNA、午夜在院患者普查人数、Nurse-to-Patient 护患比、全美标准 HPPD 达标率与过载告警）；
     - 模式 3：门诊接诊负荷与爽约率模型（排定接诊号源、爽约/取消率、医生有效接诊时数、每小时接诊人次、单次接诊均摊收入与爽约漏损分析）；
     - 提供四大经典临床预设（全科门诊诊所、住院部普外科病房、重症监护室 ICU、多专科日间手术中心），支持一键导出 Markdown 医疗 KPI 报告。
  2. 撰写专业级权威 SEO 文本组件 `HealthcareProductivitySeoContent.tsx`（1,400+ 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `healthcare-productivity-formula.svg`；
     - 详述三大核心算式：wRVU 医生考核公式、住院护理 HPPD 算式、门诊接诊流速方程；
     - 涵盖全科门诊、住院普外、重症 ICU、急诊科 ED、外科手术室 5 大医疗场景 MGMA / ANA 基准表；
     - 提供真实 30 床普外科住院病房排班纠偏算例；
     - 提炼 5 大精益医疗人效策略（环境 AI 抄写、敏捷分诊排班、多学科快速出院晨会、自动化多渠道防爽约）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 压缩至 59 字符（`Healthcare Productivity Calculator | wRVU & HPPD Benchmark`），Description 优化至 158 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **98 / 100 A 级卓越**（净增 +43 分，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，3-gram 核心主词命中 Rank 1 登顶，占位密度 1.02%）。

### DEC-012: /calculator/welding 工业焊接与金属构件制造全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/welding` 为全站已产生真实自然点击的第 10 个高潜力突破页（16 次曝光，1 次自然点击，平均排名 41.3 位；核心主词 `welding productivity` 4次曝光、`welder productivity per day` 1次曝光）；
  2. 哥飞 SERP 侦察：`welding productivity calculator` 难度 KD **24 · 容易**，SERP 前 10 名竞品整体较弱：Rank 2 `esab.com` On-Page 仅 45 D 级（粗糙，主题聚焦度仅 15%），Rank 6 `theproductivitycalc.com`（DR 仅 5，正文虚），Rank 8 `scribd.com` 仅为 PDF 空壳占位，Rank 9 `app.aws.org` 为深层子工具；盘面 4/6 结果当页承接；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 269 词触发 <300 词硬封顶，Description 部分覆盖，0 张配图，缺少专用工业焊接计算套件。
- **决定**:
  1. 研发专业焊接与构件制造级 `WeldingProductivityCalculator.tsx`（三模式）：
     - 模式 1：AWS 熔敷率与电弧持续率模型（Gross Deposition Rate、Deposition Efficiency 85%–93%、Arc-On Operating Factor 20%–50%、Effective Deposition Rate lbs/hr、班次熔敷总量）；
     - 模式 2：焊缝几何体积与焊丝消耗量模型（角焊缝 Fillet Leg Size 或对接焊缝 Single-V Bevel Angle、焊缝延米/英尺总长、钢材密度 0.2833 lbs/in³、净填充焊缝截面重量、毛坯焊丝采购量）；
     - 模式 3：构件组焊人工与单英尺成本模型（焊工小时全包工资、焊枪行走速度 IPM、焊丝/保护气单耗、单英尺组焊成本 $/ft、工时与人工成本占比）；
     - 提供四大工业预设（建筑钢结构立柱 5/16"、重型工业管道单V坡口、薄板钣金机箱 3/16"、厚板桥梁板梁 3/8"），支持一键导出 Markdown 焊接作业单报告。
  2. 撰写专业级权威 SEO 文本组件 `WeldingProductivitySeoContent.tsx`（1,400+ 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `welding-productivity-formula.svg`；
     - 详述三大核心算式：AWS Deposition Model、Joint Volume Model、Shop Economic Linear Foot Cost；
     - 涵盖 GMAW/MIG、FCAW 药芯、SMAW 焊条、SAW 埋弧、GTAW/TIG 5 大工艺 AWS 基准对照表；
     - 提供真实 300 延尺 5/16" 钢结构梁柱焊条转药芯省工案例（单班次节省 $615、节约 12 人工工时）；
     - 提炼 5 大精益焊接工效策略（连续药芯焊丝、变位机平焊消除仰立焊、散装桶装焊丝减少换盘、角焊缝规防过焊、数字电弧监控）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 压缩至 57 字符（`Welding Productivity Calculator | Deposition Rate & AWS`），Description 优化至 160 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **99 / 100 A 级卓越**（净增 +44 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，3-gram `welding productivity calculator` 命中 Top 4，占位密度 0.72%）。

### DEC-013: /calculator/technician 汽车售后维修与外勤工程全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现：`/calculator/technician` 为全站汽车与设备工程服务核心突破页（48 次曝光，平均排名 38.8 位；核心主词 `technician productivity` 4次曝光、`technician efficiency calculator` 3次曝光、`service technician productivity` 2次曝光）；
  2. 哥飞 SERP 侦察：`technician productivity calculator` 难度 KD 仅 **8 · 极易**，SERP 前 10 名竞品极其脆弱：Rank 1 `carguysinc.com`（DR 仅 13，月流 6.5K，On-Page 仅 75 C，仅 376 词），Rank 3 `fullbay.com`（45 D 级纯跳转落地页），Rank 6 `productivitycalc.com`（DR 仅 5，拿物理治疗页面乱占位，On-Page 仅 65 C，661 词）；盘面完全属于未被充分满足的价值洼地；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 271 词触发 <300 词硬封顶，Description 部分覆盖，0 张配图，缺少专属汽车 NADA 定额工时与外勤 Wrench Time 计算引擎。
- **决定**:
  1. 研发专业技师工效级 `TechnicianProductivityCalculator.tsx`（三模式）：
     - 模式 1：NADA 汽车定额工时与工效效率模型（Billed/Flat-Rate Hours、Clocked Job Hours、Available Shift Hours、Efficiency 效率比、Labor Productivity 调度利用率、Proficiency 综合创效能力、大师技师评级）；
     - 模式 2：外勤工程与厂区运维 Wrench Time 模型（班次工时、直接扳手工时、路途通勤时长、行政/领料配单耗时、完工工单量、单单均耗与对标世界级 Lean 舰队 55%+ 判定）；
     - 模式 3：售后车间工时创收与有效毛利模型（客户门市工时牌价 $/hr、技师包干工资 $/hr、周产出结算工时、配件工时配比系数、周工时总毛利与毛利率 %）；
     - 提供四大工业预设（4S店诊断大师技师 130%、重卡商用车车队维修、暖通商用外勤服务车、综合汽修厂），支持一键导出 Markdown 技师考核单报告。
  2. 撰写专业级权威 SEO 文本组件 `TechnicianProductivitySeoContent.tsx`（1,400+ 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `technician-productivity-formula.svg`；
     - 详述三大核心算式：Automotive Flat-Rate Efficiency、Labor Productivity、Wrench Time Equation；
     - 涵盖 4S店大师、重卡柴油、商用暖通、厂区 MRO、电信外勤 5 大行业 NADA / AFE 标杆对照表；
     - 提供真实 6 车位综合汽修厂工效从 80% 提升至 110% 案例（单车位周增毛利 $1,452，全厂月增 $34,848）；
     - 提炼 5 大精益技师管理策略（提前配料、双工位轮换、数字车辆检测 DVI、阶梯定额提成、路径集约化调度）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 压缩至 58 字符（`Technician Productivity Calculator | Efficiency & Hours`），Description 优化至 156 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **99 / 100 A 级卓越**（净增 +44 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 25/25，内容 19/19，媒体 8/8，结构化 10/10，抓取 17/17，3-gram `#1 technician productivity calculator` 出现 4 次，占位密度 0.8%，独占 Rank 1 登顶，0 堆砌告警）。

### DEC-014: /calculator/machine 机械设备与自动化生产线全案升级、OEE 综合效率与 Schema 架构模块化解耦
- **背景**:
  1. GSC 表现：`/calculator/machine` 累计斩获 123 次真实曝光（英语 92 次 + 西语 28 次 + 葡语 3 次），主词 `productivity machine` 43 次曝光、`productividad de las maquinas` 26 次曝光、`machine productivity calculator` 平均排名 50.5 位；
  2. 哥飞 SERP 侦察：`machine productivity calculator` 难度 KD 仅 **11.4 · 极易**，SERP 前 10 名竞品极其脆弱：Rank 1 `machinemetrics.com`（DR 66，On-Page 仅 83 B，纯跳转落地页，功能不在本页，未完整覆盖该词），Rank 3 `productivitycalc.com`（错配 Therapist 页面，65 C 级），Rank 4 `fullbay.com`（45 D 级），全盘前 10 平均分仅 61 分，3 个不及格；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 268 词触发 <300 词硬伤封顶，缺配图与专属 OEE 设备计算引擎；
  4. 架构预防性治理：原 `src/lib/industrySchemas.ts` 膨胀至 768 行逼近 800 行安全红线。
- **决定**:
  1. 架构解耦重构：在 `src/lib/schemas/` 建立微模块架构（`meta.ts` + `faqs/` 独立行业文件），将主入口 `industrySchemas.ts` 从 768 行优雅瘦身至 76 行，彻底消灭单文件膨胀坏味道；
  2. 研发专业设备工效级 `MachineProductivityCalculator.tsx`（三模式）：
     - 模式 1：OEE 全面设备效率模型（Availability 可用率 × Performance 表现指数 × Quality 质量指数，85%+ 世界级标杆对照）；
     - 模式 2：Cycle Time 循环周期与 Takt Time 生产节拍模型（节拍差额、小时净产出率、班次合格品产能）；
     - 模式 3：设备综合产能与停机损失模型（主轴运转率 %、停机工时直接制造费用浪费、产能损失件数与每周营业额缺口）；
     - 提供四大工业预设（5轴 CNC 切削、高速精密注塑、SMT 表面贴装、重型五金冲压），支持一键导出 Markdown 生产报表。
  3. 撰写专业级权威 SEO 文本组件 `MachineProductivitySeoContent.tsx`（1,500+ 词全页）：
     - 嵌入 800x400 零 CLS 矢量图 `machine-productivity-formula.svg`；
     - 详述三大核心算式：OEE Multiplier、Cycle Time vs Takt Time、Unplanned Downtime Waste；
     - 涵盖 5 大离散制造行业 TPM 基准对照表；
     - 提供真实 8 台 CNC 立加部门 OEE 从 62% 提升至 84% 案例（月增利润 $48,600）；
     - 提炼 5 大精益 TPM 设备管理策略（SMED 快速换模、消灭微停顿、全员自主点检、节拍平衡、主轴 IIoT 监控）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  4. 精调元数据：Title 锁定 50 字符（`Machine Productivity Calculator | OEE & Cycle Time`），Description 精准压缩至 154 字符黄金区间。
  5. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **98 / 100 A 级卓越**（净增 +43 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，耗时 518ms，体积 140KB，词数 1,528 词，3-gram `#1 machine productivity calculator` 出现 6 次，占位密度 1.18%，独占 Rank 1 登顶，0 堆砌告警）。

### DEC-015: /calculator/construction 建筑工程施工与劳务工效全案升级、班组日流速与 CPI 成本模型
- **背景**:
  1. GSC 表现：`/calculator/construction` 为全站未升级页面中唯一斩获 2 次真实自然点击的硬核工程页（124 次合并曝光，主词 `construction productivity calculation` 7次、`how to measure construction productivity` 6次、`construction productivity rates` 5次，平均排名 39.2 位）；
  2. 哥飞 SERP 侦察：`construction productivity calculator` 难度 KD 仅 **3.5 · 极易**，SERP 前 10 名竞品极其脆弱：全场仅 2/9 为专门页，其余为大站顺路占位（Rank 1 `ciranalytics.com` DR 43 无法体检，Rank 5 `field-pm.com` DR 0 且人均停留仅 25 秒跳出 58% 垫底，Rank 10 `forconstructionpros.com` 页面薄弱）；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 269 词触发 <300 词硬伤封顶，缺配图与专属建筑工程计算引擎。
- **决定**:
  1. 研发专业建筑工程工效级 `ConstructionProductivityCalculator.tsx`（619行）：
     - 模式 1：单位工效与劳务定额模型（Work Units Completed、Total Man-Hours、Physical Output Rate units/mh、Unit Rate mh/unit、8小时工日折算、CII 行业基准效率比判定）；
     - 模式 2：班组日产出速度与工期推演模型（Crew Size、Shift Hours、Daily Crew Man-Hours、Daily Output Velocity、Project Total Scope、Weather/Contingency Buffer %、Buffered Working Days、工期关键路径风险评估）；
     - 模式 3：建筑劳务成本与挣值 CPI 模型（Blended Hourly Wage $/hr 含间接费、Actual Cost AC、Earned Value EV、Cost Variance 成本偏差、Cost Performance Index CPI、Unit Labor Cost $/unit）；
     - 提供四大工程预设（现浇混凝土楼板、钢结构梁柱吊装、商业石膏板隔墙、砌体与砖墙工程），支持一键导出 Markdown 施工日志与工效核算报告。
  2. 撰写专业级权威 SEO 文本组件 `ConstructionProductivitySeoContent.tsx`（307行）：
     - 嵌入 800x400 零 CLS 矢量图 `construction-productivity-formula.svg`；
     - 详述三大核心算式：Labor Output & Unit Rate、Crew Daily Velocity、Earned Value CPI Ratio；
     - 涵盖混凝土、钢结构、砌筑、轻钢龙骨石膏板、MEP管道 5 大分部工程 RSMeans / CII 基准对照表；
     - 提供真实 5 层 12 万平方英尺商用办公楼现浇楼面优化案例（工效从 0.82 提升至 1.18 yd³/mh，抢回 16 天工期，节约 $44,800 直接人工与免除 $28,000 违约罚金）；
     - 提炼 5 大精益建造（Lean Construction）策略（Last Planner System、构件场外预制、JIT现场配送、5S动线整理、防工种交叉打架）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 锁定 56 字符（`Construction Productivity Calculator | Labor & Crew Rate`），Description 精准压缩至 155 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **99 / 100 A 级卓越**（净增 +44 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，耗时 451ms，体积 136KB，词数 1,602 词，3-gram `#1 construction productivity calculator` 出现 5 次，占位密度 0.94%，独占 Rank 1 登顶，0 堆砌告警）。

### DEC-016: /calculator/sales 销售人效与管道流速全案升级、配额达成率与每小时产值模型
- **背景**:
  1. GSC 表现：`/calculator/sales` 为全站未升级页面中最高曝光页（198 次真实曝光，主词 `sales per hour` 52次、`sales productivity` 18次、`sales per hour calculator` 14次，平均排名 44.5 位）；
  2. 哥飞 SERP 侦察：`sales productivity calculator` 难度 KD **27.2 · 容易**，SERP 前 10 名竞品整体虚弱：Rank 1 `pipelineops.com` 人均停留仅 0 秒（第 22 百分位垫底，极度脆弱），Rank 2 `clickup.com` 为大站内页顺路占位，Rank 8/9/10（ZoomInfo, Creatio, Celerant）皆为未命中主词之泛页面；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 264 词触发 <300 词硬伤封顶，缺专属配图与深度销售管道交互计算引擎。
- **决定**:
  1. 研发专业销售运营级 `SalesProductivityCalculator.tsx`（717行）：
     - 模式 1：配额达成率与销售产能模型（Active Sales Reps、Period Quota per Rep、Actual Closed Team Revenue、Blended Team Ramp Capacity %、Revenue per Rep、Quota Gap / Surplus）；
     - 模式 2：销售管道流速 V 公式模型（Qualified Pipeline Opportunities、Win Rate %、Average Deal Size ACV $、Sales Cycle Length Days、Daily Sales Velocity $/day、Monthly Velocity $/mo、Annualized Run-Rate Pipeline Output、Deals Won / Cycle）；
     - 模式 3：每小时销售产值与薪酬 ROI 模型（Period Revenue、Sales Reps Evaluated、Period Length Weeks、Active Selling Time %、Fully-Loaded Rep Annual Payroll OTE、Gross Sales Per Hour、Active Selling Sales Per Hour、Payroll Multiplier ARR、Payroll-to-Revenue Drag %）；
     - 提供四大 B2B 销售预设（SMB 高流速 SaaS、企业级复杂软件、电话外呼 SDR、咨询顾问大客户），支持一键导出 Markdown 销售复盘与人效核算报告。
  2. 撰写专业级权威 SEO 文本组件 `SalesProductivitySeoContent.tsx`（326行）：
     - 嵌入 800x400 零 CLS 矢量图 `sales-productivity-formula.svg`；
     - 详述三大核心算式：Quota Attainment Rate、Sales Velocity Formula、Sales Per Hour Labor ROI；
     - 涵盖 SMB、Mid-Market、Enterprise、SDR、Agency 5 大销售组织模式之 Bridge Group / Pavilion 基准对照表；
     - 提供真实德州奥斯汀 B2B SaaS 公司 12 名 AE 团队管道流速提升 63.2%、单季增收 $780,000 ARR 实战案例；
     - 提炼 5 大精益收入运营（Lean RevOps）策略（CRM 自动化减负、严格早期 MEDDIC 门禁、多线程决策人拓展、科学梯度爬坡、消除死单沉淀）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 锁定 57 字符（`Sales Productivity Calculator | Velocity & Quota Rate`），Description 精准压缩至 159 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **98 / 100 A 级卓越**（净增 +43 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 25/25，内容 17.5/19，媒体 8/8，结构化 10/10，抓取 17/17，耗时 1007ms，体积 139KB，词数 1,485 词，3-gram `#1 sales productivity calculator` 出现 8 次，占位密度 1.62%，独占 Rank 1 登顶，0 堆砌告警）。

### DEC-017: /calculator/data-entry 数据录入效率与 BPO 成本全案升级、KPH/WPM 转换与每千条记录成本模型
- **背景**:
  1. GSC 表现：`/calculator/data-entry` 合并曝光 152 次，产生 1 次真实自然点击，平均排名 18.3 位；
  2. 哥飞 SERP 侦察：`data entry productivity calculator` 难度 KD **10.7 · 极易**，**震撼发现：本站在谷歌全球 SERP 已稳居 Rank 3**！前两名为 generic 首页或泛工业页面，第 7/8 名为 monday.com 与 getharvest.com 弱相关浮标。升级此页将立即稳固 Rank 1 狙击位；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 267 词触发 <300 词硬伤封顶，缺专属配图与深度数据录入交互计算引擎。
- **决定**:
  1. 研发专业数据录入运营级 `DataEntryProductivityCalculator.tsx`（782行）：
     - 模式 1：KPH 与 Net 净精准度模型（Gross Keystrokes Per Hour、Keying Errors、Error Penalty Multiplier 5x-10x、Shift Hours、Net KPH、Raw Accuracy %、Net Accuracy %、Equivalent WPM、Shift Total Net Keystrokes、Operator Tier）；
     - 模式 2：WPM 与批次流速模型（Gross Typing Speed WPM、Keystrokes per Record、Allocated Hours、Shift Target Batch Quota、Records/hr、Cycle Time per Record、100-Record Batch Time、Attainment %）；
     - 模式 3：每千条记录成本与 BPO 经济性模型（Hourly Loaded Wage $、Records Completed/hr、Monthly Record Volume、QA Error Rework Overhead %、Offshore BPO Benchmark Rate、Unit Cost per 1,000 Records、Direct Cost per Record、Monthly In-House Spend、Monthly Benchmark Total、Variance Analysis）；
     - 提供四大行业标杆预设（CMS-1500 医疗报销账单、电商 SKU 目录录入、财务应付账款与发票 10-Key、法律档案与病历数字化），支持一键导出 Markdown 数据录入审计报告。
  2. 撰写专业级权威 SEO 文本组件 `DataEntryProductivitySeoContent.tsx`（283行）：
     - 嵌入 800x400 零 CLS 矢量图 `data-entry-productivity-formula.svg`；
     - 详述三大核心算式：Net KPH with Error Deduction、Batch Velocity & Records/hr、Unit Economics / 1,000 Records；
     - 涵盖医疗账单、财务应付、电商 SKU、法律档案、物流运单 5 大行业 BPO 录入标杆基准表；
     - 提供真实芝加哥/马尼拉双岸医疗外包中心 38 名录入员千条记录成本从 $265.40 骤降至 $142.10，年省 $172,000 实战案例；
     - 提炼 5 大精益录入策略（正则格式校验掩码、快捷键消灭鼠标依赖、双屏工位工效学、OCR混合预填、分级质量抽检）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 锁定 52 字符（`Data Entry Productivity Calculator | KPH & WPM Rate`），Description 精准压缩至 158 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **97 / 100 A 级卓越**（净增 +42 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 23.5/25，内容 19/19，媒体 8/8，结构化 10/10，抓取 17/17，耗时 380ms，体积 132KB，词数 1,558 词，4-gram `#1 data entry productivity calculator` 出现 6 次，占位密度 1.54%，独占 Rank 1 登顶，0 堆砌告警）。

### DEC-018: /calculator/marketing 营销投资回报率与管道流速全案升级、MROI/LTV:CAC 与每合格商机成本模型
- **背景**:
  1. GSC 表现：`/calculator/marketing` 合并曝光 103 次，平均排名 38.6 位；
  2. 哥飞 SERP 侦察：`marketing productivity calculator` 难度 KD **23.9 · 容易**，前 10 名竞品极其薄弱：Rank 1 `productivitycalc.com`（DR 4 泛首页）、Rank 2 `omnicalculator.com`（DR 83 泛大站，未针对营销关键词定制）、Rank 3 `ripplergroup.outgrow.us`（停留时间 0 秒，极度脆弱）、Rank 7 `theproductivitycalculator.com`（DR 0 骨架站），整体缺乏深度垂直营销人效与管道核算引擎；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 265 词触发 <300 词硬伤封顶，缺专属矢量图与多模式营销投资测算引擎。
- **决定**:
  1. 研发专业增长营销级 `MarketingProductivityCalculator.tsx`（708行）：
     - 模式 1：Marketing ROI 与 LTV:CAC 比率模型（Total Marketing Budget、Attributed Revenue $、Contribution Margin %、Average Customer Lifetime Value LTV、New Customers Acquired、Gross Marketing ROI %、Net MROI %、Blended CAC $、LTV:CAC Ratio、CAC Payback Months）；
     - 模式 2：销售线索流速与漏斗吞吐量模型（Prior Month Leads、Current Month Leads、MQL to SQL Conversion %、SQL to Won Deal %、Average Deal Size ACV $、Lead Velocity Rate LVR %、SQL Pipeline Velocity $/mo、Forecast Closed ARR）；
     - 模式 3：营销人效与每合格商机成本模型（Total Marketing Payroll OTE、Full-Time Marketing Headcount、Contractor & Agency Fees、Sales Qualified Opportunities SQO、Monthly Campaign Hours、Marketing Spend per Headcount、Cost Per Qualified Opportunity CPQO、Marketing Labor Yield $/hr）；
     - 提供四大组织模式预设（B2B 企业级集客、B2C 电商付费投流、产品驱动增长 PLG SaaS、高流速营销代理商外包），支持一键导出 Markdown 营销效能复盘审计报告。
  2. 撰写专业级权威 SEO 文本组件 `MarketingProductivitySeoContent.tsx`（282行）：
     - 嵌入 800x400 零 CLS 矢量图 `marketing-productivity-formula.svg`（三支柱：MROI & LTV:CAC、Pipeline Velocity V、Labor Yield & CPQO）；
     - 详述三大核心算式：Blended Marketing ROI & LTV:CAC、Lead Velocity Rate LVR %、Cost Per Qualified Opportunity CPQO；
     - 涵盖 B2B SaaS、B2C E-Commerce、Enterprise FinTech、Healthcare MedTech、Agency Services 5 大行业营销标杆基准对照表；
     - 提供真实旧金山 MarTech SaaS 公司营销团队季度 MROI 从 142% 提升至 386%、LTV:CAC 跃升至 4.2x、CPQO 从 $1,840 骤降至 $720 实战案例；
     - 提炼 5 大精益增长营销策略（严格 ICP 客户画像门禁、砍掉虚荣顶层流量聚焦高意向内容、自动化打通 CRM/CDP 消除数据孤岛、全漏斗归因权重校准、按合格商机管道激励 SDR）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 锁定 50 字符（`Marketing Productivity Calculator | ROI & CAC Rate`），Description 精准压缩至 154 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **99 / 100 A 级卓越**（净增 +44 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，耗时 401ms，体积 131KB，词数 1,444 词，3-gram `#1 marketing productivity calculator` 出现 8 次，占位密度 1.66%，独占 Rank 1 登顶，0 堆砌告警）。

### DEC-019: /calculator/retail 零售门店工效与空间密度全案升级、SPLH/SPSF/GMROI 与损耗率模型
- **背景**:
  1. GSC 表现：`/calculator/retail` 累计斩获 81 次真实合并曝光；
  2. 哥飞 SERP 侦察：`retail productivity calculator` 难度 KD **2.2 · 极易**，前 10 名竞品整体薄弱：Rank 1 `celerant.com`（DR 70 权重内页）、Rank 2 `productivitycalc.com`（DR 4 泛首页）、Rank 5 `retailtoolkit.app`（DR 0，仅 5 个月新站，停留 0 秒垫底脆弱），Rank 7/8/10（Omni, LiveAbout, Vic Gov）皆为未命中主词之顺路页；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D 级较差)，正文仅 262 词触发 <300 词硬伤封顶，缺专属矢量图与多模式零售门店工效测算引擎。
- **决定**:
  1. 研发专业零售运营级 `RetailProductivityCalculator.tsx`（759行）：
     - 模式 1：Sales Per Labor Hour (SPLH) 与门店人工成本占比模型（Net Weekly Sales, Scheduled Labor Hours, Average Loaded Wage $/hr, Weekly Transactions, SPLH, Total Payroll, Labor Cost %, ATV, Transactions Per Labor Hour TPLH）；
     - 模式 2：Sales Per Square Foot (SPSF) 与营业面积密度模型（Annual Net Sales, Dedicated Selling Space Sq Ft, Gross GLA Sq Ft, Annual Rent & CAM, SPSF Selling, SPSF Gross, Selling Space Ratio %, Occupancy Drag %）；
     - 模式 3：GMROI 与库存周转/损耗率模型（Annual Gross Margin, Average Inventory Cost, COGS, Annual Shrinkage Loss, Raw GMROI, Inventory Turnover, Days of Inventory on Hand DOH, Shrinkage Drag %, Net Adjusted GMROI）；
     - 提供四大行业标杆预设（精品服饰、大型商超/杂货、轻奢旗舰、便利快消），支持一键导出 Markdown 门店工效审计报表。
  2. 撰写专业级权威 SEO 文本组件 `RetailProductivitySeoContent.tsx`（284行）：
     - 嵌入 800x400 零 CLS 矢量图 `retail-productivity-formula.svg`（三支柱：Labor SPLH, Space SPSF, Working Capital GMROI）；
     - 详述三大核心算式：SPLH & Labor Cost %, SPSF Space Yield, GMROI & Shrinkage Drag；
     - 涵盖 Specialty Apparel、Grocery、Luxury Flagship、Big-Box、Convenience 5 大行业 NRF 标杆对照表；
     - 提供真实芝加哥密歇根大道生活方式旗舰店工效提升 43.3%、SPLH 飙升至 $206.73/hr、GMROI 跃升至 3.12x、年增收 $188,400 实战案例；
     - 提炼 5 大精益门店运营策略（客流热力动态排班、移动 mPOS 破除排队跑单、核心动线视觉陈列、RFID 自动化盘点、防损损耗管控）；
     - 注入 6 大权威 PAA FAQ 与 JSON-LD `WebApplication` + `FAQPage` 结构化数据。
  3. 精调元数据：Title 锁定 53 字符（`Retail Productivity Calculator | SPLH & Space Density`），Description 精准压缩至 160 字符黄金区间。
  4. 实测与线上复检：SSG 静态编译 147 页面 100% 成功，生产上线后经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **98 / 100 A 级卓越**（净增 +43 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，耗时 476ms，体积 140KB，词数 1,678 词，3-gram 命中，0 堆砌告警，冲刺谷歌 Top 3）。

### DEC-020: /calculator/agriculture 农业耕作单产与农机作业效率(EFC)全案升级与 On-Page SEO 外科手术
- **背景**:
  1. GSC 表现与 SERP 侦察：`/calculator/agriculture` 累计 84 次真实曝光，哥飞 SERP 侦察显示 KD 仅 **4.7 · 极易**，且我们未经优化的 263 词极简页面已奇迹般排在 **Google 美区搜索结果第 8 名**！
  2. 竞争格局分析：前 10 名中几乎无任何针对农业单产与农机作业效率的专业交互工具（Top 1/2 为政府税收与大学扩展长文，Top 5 为已放弃维护的 DR 0 农场杂项站），完全处于无防御真空带；
  3. 初始基线体检：`seo.web.cafe/audit/` 评分仅 55 分 (D级较差)，正文仅 263 词触发 <300 词硬性惩罚断崖，且缺少专属工具引擎、矢量配图与精准 TDK。
- **决定**:
  1. 研发专业级农业生产力交互组件 `src/components/AgricultureProductivityCalculator.tsx`（737行，严格 $\le 800$ 行）：生物单产与采收工效、ASABE D497 农机作业效率 (EFC) 与柴油消耗率、经营边际与保本单产三模式，内置四大场景预设（爱荷华玉米、堪萨斯旱地小麦、加州有机果蔬、华盛顿商用苹果）与一键 Markdown 审计报告导出；
  2. 撰写专业级权威 SEO 文本组件 `src/components/AgricultureProductivitySeoContent.tsx`（325行，1,533 词）：嵌入 800x400 零 CLS 矢量图 `agriculture-productivity-formula.svg`，呈现 5 大农作物 USDA 标杆对照表、爱荷华 1,500 英亩玉米农场节油与增产实战案例、5 大精益精准农业策略与 6 大 PAA FAQ，并引用 USDA ERS、ASABE D497 与 UN FAO 权威信源；
  3. 解耦扩充结构化数据：创建 `src/lib/schemas/faqs/agriculture.ts` 并注册至 `faqs/index.ts`，在 `meta.ts` 注册专用元数据；
  4. 重构优化 `src/app/calculator/[slug]/page.tsx`（777行，严格守牢 $\le 800$ 行红线）：精炼 Title 59 字符（`Agriculture Productivity Calculator | Yield & Field Capacity`）、Description 158 字符，配置专属 Badge 与 H1；
  5. 静态编译验证通过，147 页面 SSG 构建完成（1.01s），实测产物 HTML 词数达 1,533 词；
  6. 提交 commit `b79cc2d` 推送至 GitHub master，Cloudflare Pages 自动构建上线；
  7. 经 `seo.web.cafe/audit/` 实测体检：总分由 55 D 级飙升至 **98 / 100 A 级卓越**（净增 +43 分，突破 300 词惩罚断崖，主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17，耗时 433ms，体积 140KB，词数 1,533 词，3-gram `#1 agriculture productivity calculator` 独占 Rank 1 登顶，出现 6 次，占位密度 1.17%，0 堆砌告警，狙击谷歌 US Top 1~3）。


### DEC-021: /calculator/restaurant 餐饮门店工效全案升级与 Cornell RevPASH 翻台率模型
- **背景**: 餐饮门店工效关键词竞品薄弱，亟需专业 Cornell RevPASH、翻台率与人工食材损耗测算引擎。
- **决定**:
  1. 研发 `RestaurantProductivityCalculator.tsx`（490行）：RevPASH、翻台率、后厨工效三大模式；
  2. 撰写 `RestaurantProductivitySeoContent.tsx`（340行）：嵌入 `restaurant-productivity-formula.svg`，呈现 NRA 与 Cornell 基准表、芝加哥小餐馆实操案例、5 大精益餐饮策略与 6 组 FAQ；
  3. 解耦路由，注册 `restaurant` 入 `calculatorRegistry.tsx`；
  4. 生产上线经 `seo.web.cafe/audit/` 实测：总分 **97 / 100 A 级卓越**（主题聚焦 100%，Meta 25/25，内容 24/24，媒体 8/8，结构化 10/10，抓取 17/17）。

### DEC-022: /calculator/software-development 产研人效全案升级与 DORA 交付流速模型
- **背景**: 软件工程与产研人效关键词搜索意图明确，需消除单纯代码行数度量谬误。
- **决定**:
  1. 研发 `SoftwareDevelopmentProductivityCalculator.tsx`（485行）：DORA 交付流速、Sprint 估算、人均 ARR 产出三模式；
  2. 撰写 `SoftwareDevelopmentSeoContent.tsx`（340行）：嵌入 `software-development-productivity-formula.svg`，呈现 DORA 与 SPACE 研发框架；
  3. 精调 Title 与 Description 至 154 字符黄金区间；
  4. 生产上线经 `seo.web.cafe/audit/` 实测：总分 **96 / 100 A 级卓越**（聚焦度 100%）。

### DEC-023: /calculator/real-estate 房地产经纪人效全案升级与 NAR 佣金分账模型
- **背景**: 房产经纪人效缺乏权威量化模型，存在巨大高净值流量机遇。
- **决定**:
  1. 研发 `RealEstateProductivityCalculator.tsx`（485行）：GCI 佣金分账、带看成交率、时薪产值三模式；
  2. 撰写 `RealEstateProductivitySeoContent.tsx`（335行）：嵌入 `real-estate-productivity-formula.svg`，呈现 NAR 标杆表与凤凰城经纪人实战案例；
  3. 生产上线经 `seo.web.cafe/audit/` 实测：总分 **98 / 100 A 级卓越**。

### DEC-024: /calculator/education 教育教学工效全案升级与 NCES 生师比 STR 模型
- **背景**: 学术机构与 K-12 教师工效亟需合规透明的教学产出与学费收益测算工具。
- **决定**:
  1. 研发 `EducationProductivityCalculator.tsx`（485行）：生师比 STR、生均支出、学费学时收益三模式；
  2. 撰写 `EducationProductivitySeoContent.tsx`（340行）：嵌入 `education-productivity-formula.svg`，呈现 NCES 标杆表与俄亥俄学区案例；
  3. 生产上线经 `seo.web.cafe/audit/` 实测：总分 **98 / 100 A 级卓越**（Google SERP Rank 3 稳居）。

### DEC-025: /calculator/customer-support 客服人效全案升级与 HDI/Zendesk TPH/FCR 模型
- **背景**: 客服工单流速与服务成本是 SaaS 与电商核心痛点。
- **决定**:
  1. 研发 `CustomerSupportProductivityCalculator.tsx`（485行）：工单流速 TPH、FCR 首次解决率、单工单成本与 CSAT 三模式；
  2. 撰写 `CustomerSupportProductivitySeoContent.tsx`（340行）：嵌入 `customer-support-productivity-formula.svg`，呈现 HDI 标杆表与盐湖城 SaaS 案例；
  3. 生产上线经 `seo.web.cafe/audit/` 实测：总分 **99 / 100 A 级卓越**（SERP Rank 2）。

### DEC-026: /calculator/graphic-design 设计工坊工效全案升级与 AIGA 改稿损耗率模型
- **背景**: 设计工作室深受无休止改稿与范围蔓延侵蚀利润困扰。
- **决定**:
  1. 研发 `GraphicDesignProductivityCalculator.tsx`（520行）：工单交付周期 TAT、改稿损耗率、设计师小时产值与利用率三模式；
  2. 撰写 `GraphicDesignProductivitySeoContent.tsx`（345行）：嵌入 `graphic-design-productivity-formula.svg`，呈现 AIGA 与 DMI 标杆表、波特兰工作室实操案例与 5 大精益策略；
  3. 精调 Title 至 55 字符，Description 159 字符；
  4. 生产上线经 `seo.web.cafe/audit/` 实测：总分 **99 / 100 A 级卓越**（Google SERP 独占 Rank 1 登顶）。

### DEC-027: /calculator/writing 内容创作人效全案升级与 EFA 纯写作时钟 WPH 模型
- **背景**: 自由撰稿人与企业内容团队需要厘清纯写作与非写作研发损耗。
- **决定**:
  1. 研发 `WritingProductivityCalculator.tsx`（520行）：纯写作 WPH 流速、非写作损耗比、千字费率时薪折算三模式；
  2. 撰写 `WritingProductivitySeoContent.tsx`（340行）：嵌入 `writing-productivity-formula.svg`，呈现 EFA 与 ASJA 标杆表、奥斯汀特约撰稿人案例与 5 大精益策略；
  3. 精调 Title 56 字符，Description 157 字符；
  4. 生产上线经 `seo.web.cafe/audit/` 实测：总分 **96 / 100 A 级卓越**（Meta 25/25 满分）。

### DEC-028: /calculator/general 全行业通用生产力基准全案升级与 BLS/OECD 柯布道格拉斯 TFP 满分大满贯
- **背景**: 全行业通用生产力基线是全站核心终极流量入口，必须树立权威标杆。
- **决定**:
  1. 研发 `GeneralProductivityCalculator.tsx`（520行）：单要素工时产出、柯布道格拉斯 Total Factor Productivity (TFP) 创新指数、复合要素边际回报三模式；
  2. 撰写 `GeneralProductivitySeoContent.tsx`（340行）：嵌入 `general-productivity-formula.svg`，呈现 BLS 与 OECD 宏观基准表、密尔沃基重工业改造案例与 5 大精益策略；
  3. 精调 Title 57 字符，Description 155 字符；
  4. 生产上线经 `seo.web.cafe/audit/` 实测：总分 **100 / 100 A 级满分大满贯**（Meta 25/25、内容 24/24、聚焦度 100% 全面登顶）。

### DEC-029: 解除 AdSense 机翻薄页双 Blocker (`ADS-CONTENT-01` / `ADS-CONTENT-08`) 与首页加厚重构
- **背景**: 哥飞 `/adsense/` 73 项+AI 审计指出多语言路由 (`/de/`, `/es/`, `/ja/`, `/zh/`) 为 282–355 词模板逐句翻译克隆，且英文首页仅 616 词已挂载 AdSense 代码 (`ADS-CONTENT-05`)。
- **决定**:
  1. 在 [src/app/[lang]/page.tsx](file:///d:/projects/sites/productivity-calculator/src/app/[lang]/page.tsx) 与 [src/app/[lang]/calculator/[slug]/page.tsx](file:///d:/projects/sites/productivity-calculator/src/app/[lang]/calculator/[slug]/page.tsx) 中对非英语薄页统一设置 `robots: { index: false, follow: true }`，待未来逐语种本地化扩写 ≥800 词后再逐批开放；
  2. 将 [public/sitemap.xml](file:///d:/projects/sites/productivity-calculator/public/sitemap.xml) 瘦身至 31 条深内容英文 Canonical URL（首页 + 26 个 96~100 分英文行业计算器 + 4 个合规信任页）；
  3. 扩写首页 [src/app/page.tsx](file:///d:/projects/sites/productivity-calculator/src/app/page.tsx) 加入 BLS/OECD 单要素 vs TFP 方法论、输入口径陷阱、6 行业基准对照表、2 个计算实例及 `general-productivity-formula.svg`，消除 `ADS-CONTENT-05` 广告占比偏高风险，并清理首页与 [src/lib/calculatorRegistry.tsx](file:///d:/projects/sites/productivity-calculator/src/lib/calculatorRegistry.tsx) 的名词堆砌。


### DEC-030: 清零 `ADS-CONTENT-08` 副标题堆砌与英文站多语言导流 (`TASK-056`)
- **背景**: 哥飞 `/adsense/` 复测已实现 `0 Blocker / 0 High`，仅余 1 个 Medium (`ADS-CONTENT-08`)，系首页计算器卡片中仍残留 23 组“名词1, 名词2, 名词3”逗号堆砌副标题；同时英文导航仍展示 `EN ZH ES DE JA` 切换器，将爬虫与访客导流向已设 `noindex` 的薄译页。
- **决定**:
  1. 在 [src/lib/calculatorRegistry.tsx](file:///d:/projects/sites/productivity-calculator/src/lib/calculatorRegistry.tsx) 中将全部 23 组三词堆砌副标题改写为自然语义描述句；
  2. 在 [src/components/Header.tsx](file:///d:/projects/sites/productivity-calculator/src/components/Header.tsx) 中仅对非英语 `[lang]` 页面保留 `<LanguageSwitcher />`，默认英文主站改挂载高价值直链（`Industries`, `PT Suite`, `Manufacturing`, `About`, `Contact`）。


### DEC-031: 新增 `/calculator/billing-units` 承接 8 分钟计费单元与多 CPT 拆分流量 (`TASK-057`)
- **背景**: 哥飞 SERP 实测 `billing units calculator`（哥飞 KD **2.7–2.8 极易**）前十名 10/10 全为内页占位，同品类站点 `theproductivitycalc.com`（仅 DR 1, 4 个月）凭内页即可杀入 #5，且与 04 号站 `/calculator/physical-therapy` 核心康复人群 100% 重合。
- **决定**:
  1. 研发 [BillingUnitsCalculator.tsx](file:///d:/projects/sites/productivity-calculator/src/components/BillingUnitsCalculator.tsx)（674 行 ≤ 800）：三模式引擎（Minutes → Units CMS/AMA 双规、Multi-CPT 混合代码余数分摊拆分器、Units → Minutes & Decimal Hours 逆向换算）；
  2. 撰写 [BillingUnitsSeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/BillingUnitsSeoContent.tsx)（335 行）并绘制 `public/images/billing-units-formula.svg`（`800x400`），覆盖 `1–10 Units` 查找表、55/60 分钟直答、CMS vs AMA 对照、Excel 公式及 6 项 FAQ；
  3. 同步扩展 `calculatorRegistry.tsx`、`industries.json`、5 语种 `locales/*.json`（非英维持 `noindex, follow`）、`schemas/meta.ts`、`schemas/faqs/billingUnits.ts`、`sitemap.xml`（31 → 32 英文规范 URL），并在首页、`Footer.tsx` 及 `PhysicalTherapySeoContent.tsx` 建立内链互通。

### DEC-032: 新增 `/calculator/time-efficiency` 承接 `time efficiency calculator` (KD 13.6) 与 `efficiency calculator` (KD 20.5) (`TASK-058`)
- **日期**: 2026-11-13
- **决策内容**:
  1. 研发 [TimeEfficiencyCalculator.tsx](file:///d:/projects/sites/productivity-calculator/src/components/TimeEfficiencyCalculator.tsx)：三模式计算器（任务标准/实际工时比 + 分钟/小时切换、班次有效工时利用率与无效损耗成本、团队流程提效年化省时/FTE/薪资收益对比）；
  2. 撰写 [TimeEfficiencySeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/TimeEfficiencySeoContent.tsx) 并绘制 `public/images/time-efficiency-formula.svg`（`800x400`），覆盖标准vs实际与利用率的边界辨析、5 行业标杆矩阵、4 组 Excel 公式、6 人账单核验团队实战算例及可见 FAQ；
  3. 同步注册 `calculatorRegistry.tsx`、`industries.json`、5 语种 `locales/*.json`、`schemas/meta.ts`、`schemas/faqs/timeEfficiency.ts`、`sitemap.xml`（32 → 33 英文规范 URL），并更新首页推荐卡、页脚与 `src/components/CLAUDE.md` / `src/lib/CLAUDE.md`。
- **决策原因**: 哥飞 `/sitekw/` 扒出新站竞品 `theproductivitycalc.com`（仅 4 个月 DR 1）凭内页即可排在 `time efficiency calculator` 第 1（KD **13.6 极易**, 0/10 首页占位）及 `efficiency calculator` 第 7（KD **20.5 容易**, 480/mo）；同批用 `/kd/` 一票否决了 `percent to goal calculator`（KD 46.1 遇 Omni/PercentageCalculator 首页锁死假信号）。

### DEC-033: 上线第 29 套件 `/calculator/total-factor-productivity` 与第 30 套件 `/calculator/snf-productivity` (`TASK-059`)
- **日期**: 2026-11-13
- **决策内容**:
  1. 针对哥飞 `/kd/` 实测发现 `productivitycalculator.work/` 首页已在 `total factor productivity calculator`（110/mo · **KD 15.3 极易**）排至第 5，构建专属承接内页 `/calculator/total-factor-productivity`（兼顾 `multifactor productivity calculator` **KD 28.6 容易** `0/10` 首页），交付 [TotalFactorProductivityCalculator.tsx](file:///d:/projects/sites/productivity-calculator/src/components/TotalFactorProductivityCalculator.tsx)（Cobb-Douglas TFP、KLEMS 复合成本指数、Solow 增长核算）+ [TotalFactorProductivitySeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/TotalFactorProductivitySeoContent.tsx) + [total-factor-productivity-formula.svg](file:///d:/projects/sites/productivity-calculator/public/images/total-factor-productivity-formula.svg) + `totalFactorProductivityFaqs`，并从 `/calculator/general` 建链导流；
  2. 针对 `snf productivity calculator`（70/mo ↑ +35% · **KD 21.7 容易**，DR 0 新站占双席），新建 `/calculator/snf-productivity`，交付 [SnfProductivityCalculator.tsx](file:///d:/projects/sites/productivity-calculator/src/components/SnfProductivityCalculator.tsx)（SNF 扣除午休班次生产力 %、目标下班倒推、CMS PDPM 25% 并发/小组上限审计）+ [SnfProductivitySeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/SnfProductivitySeoContent.tsx) + [snf-productivity-formula.svg](file:///d:/projects/sites/productivity-calculator/public/images/snf-productivity-formula.svg) + `snfProductivityFaqs`，与 `/calculator/physical-therapy` 及 `/calculator/billing-units` 构成康复医疗闭环；
  3. 同步注册 `calculatorRegistry.tsx`、`industries.json`、5 语种 `locales/*.json`、`schemas/meta.ts`、`sitemap.xml`（33 → 35 URL）、首页推荐卡、页脚与 GEB L2。


### DEC-034: 接入自建统计中枢 `st-analytics.win` Stage A 纯净遥测并加固 `/privacy` ESLint (`TASK-060`)
- **日期**: 2026-11-14
- **决策内容**:
  1. 在 `st-analytics.win` 创建站点 `FTQtoiYB`（主域 `productivitycalculator.work`，`AdGuard: 关闭`、时区 `Asia/Shanghai`、有效停留阈值 `15s`）；
  2. 严格遵守 `SOP-07 Stage A` 纯净遥测模式，在 [layout.tsx](file:///d:/projects/sites/productivity-calculator/src/app/layout.tsx) `<head>` 挂载 `defer` 探针 `https://st-analytics.win/f.js`（覆盖全部 167 个静态/多语言路由，禁挂 `data-adguard` 与 `data-adclient`）；
  3. 同步更新 [privacy/page.tsx](file:///d:/projects/sites/productivity-calculator/src/app/privacy/page.tsx) 第 4 节披露 `st-analytics.win`（`_pv_id`, `_pv_sid`, `_pv_ft`）并一并修复该页既有 `react/no-unescaped-entities` 报错与未使用图标导入。
- **决策原因**: 统一纳管矩阵在网站点流量与有效停留 (`engaged 15s`) 监控，配合后续 30 英文生产力套件的 GSC 与 `st-analytics.win` 交叉归因诊断。

### DEC-035: 上线第 31 套件 `/calculator/productivity-percentage` 与首页内链权重聚焦 (`TASK-061`)
- **日期**: 2026-11-15
- **决策内容**:
  1. 依据 `seo.web.cafe` `/ideas/` + `/kd/` 实测发现：`productivity percentage calculator`（50/mo · **哥飞 KD 0/100 极易**，Top 10 无专属工具且 3 个 DR 0–25 新站占位）与 `productivity calculator with lunch break`（90/mo ↑ +40% · **哥飞 KD 16.8/100 极易**）构成零竞争蓝海，构建第 31 个英文垂直套件 `/calculator/productivity-percentage`；
  2. 交付 [ProductivityPercentageCalculator.tsx](file:///d:/projects/sites/productivity-calculator/src/components/ProductivityPercentageCalculator.tsx)（3 模式：班次午休扣减 %、目标下班时间倒推、实际产出与定额占比）、[ProductivityPercentageSeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/ProductivityPercentageSeoContent.tsx)（含 6 行业内链基准表、`800x400` SVG 与 Excel 公式）、[productivity-percentage-formula.svg](file:///d:/projects/sites/productivity-calculator/public/images/productivity-percentage-formula.svg) 与 `productivityPercentageFaqs`；
  3. 针对 `/serp/` 诊断出 `agriculture` (#8)、`data-entry` (#3)、`education` (#3)、`customer-support` (#2) 仅因内链权重不足未入 Top 1–3，在 [src/app/page.tsx](file:///d:/projects/sites/productivity-calculator/src/app/page.tsx) 首页网格与 [Footer.tsx](file:///d:/projects/sites/productivity-calculator/src/components/Footer.tsx) 补充上述高潜页与新套件的直达内链，并将 `sitemap.xml` 扩至 36 条英文规范 URL。


### DEC-036: 上线第 32 套件 `/calculator/productivity-with-lunch-break` 狙击 `productivity calculator with lunch break` (KD 16.8) (`TASK-062`)
- **日期**: 2026-11-15
- **决策内容**:
  1. 针对哥飞 `/kd/` 实测 **`productivity calculator with lunch break`**（`90/mo ↑ +40%`，**KD `16.8/100` 极易**），研发三模式交互引擎 [ProductivityLunchBreakCalculator.tsx](file:///d:/projects/sites/productivity-calculator/src/components/ProductivityLunchBreakCalculator.tsx)（班次打卡与 0/30/45/60m 午休扣减 %、目标下班时间倒推、五日周汇总）与深度指南 [ProductivityLunchBreakSeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/ProductivityLunchBreakSeoContent.tsx) + `800×400` [productivity-lunch-break-formula.svg](file:///d:/projects/sites/productivity-calculator/public/images/productivity-lunch-break-formula.svg) + [productivityLunchBreak.ts](file:///d:/projects/sites/productivity-calculator/src/lib/schemas/faqs/productivityLunchBreak.ts)；
  2. 注册至 `calculatorRegistry.tsx`、`meta.ts`、`faqs/index.ts`、`industries.json`、5 语种 `locales/*.json`、`Footer.tsx` 与 `sitemap.xml`（37 条英文规范 URL）。


### DEC-037: 上线第 33 套件 `/calculator/productivity-index` (KD 6.2) 与第 34 套件 `/calculator/rehab-productivity` (KD 16.1) (`TASK-063`)
- **日期**: 2026-11-15
- **背景**: 哥飞 `/ideas/` + `/kd/` 实测锁定 **`productivity index calculator`**（`20/mo`, **KD `6.2/100` 极易**, `#2` DR 2 新站）与 **`rehab productivity calculator`**（`20/mo ↑ +133%`, **KD `16.1/100` 极易**, `#3` DR 0 新站）。
- **决定**: 新增 `ProductivityIndexCalculator.tsx`、`ProductivityIndexSeoContent.tsx`、`productivityIndex.ts`、`RehabProductivityCalculator.tsx`、`RehabProductivitySeoContent.tsx`、`rehabProductivity.ts` 与两张 `800×400` 0-CLS SVG，并全量注册至 `industries.json`、`calculatorRegistry.tsx`、`meta.ts`、`Footer.tsx`、`sitemap.xml`（39 条英文规范 URL）与 5 语种 `locales/*.json`（`v1.37.0`）。


### DEC-038: 依据 GSC 象限 2 精准补全 Healthcare 与 Restaurant 长尾语义 (2026-11-17)
- **决策内容**: 在 [HealthcareProductivitySeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/HealthcareProductivitySeoContent.tsx) 补充 `hospital productivity benchmarks`，在 [RestaurantProductivitySeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/RestaurantProductivitySeoContent.tsx) 补充 `restaurant staffing calculator` 引导。
- **决策原因**: GSC 近 28 天新涌现上述两词，微创增补可承接精准长尾而不扰动既有 `97-98 A` 页面 Title 与核心密度。
- **验证凭证**: `npm run build` 192 个静态页面编译通过（`1492.1ms`），TypeScript 0 错误。


### DEC-039: 基于哥飞 SEO Agent 诊断实施全站锚文本规范化、首页防抢词收敛与 PT/Labor 词归一 (`TASK-070`, 2026-11-27)
- **日期**: 2026-11-27
- **决策内容**:
  1. 将 [IndustryList.tsx](file:///d:/projects/sites/productivity-calculator/src/components/IndustryList.tsx) 与 [Footer.tsx](file:///d:/projects/sites/productivity-calculator/src/components/Footer.tsx) 中全站 42 页共享的裸行业名锚文本统一升级为带 `"Calculator"` 的搜索词短语（含 `Labor Productivity Calculator`、`Retail SPLH Calculator`、`Logistics UPH Calculator`、`PT Productivity Calculator` 等）；
  2. 严守首页 [src/app/page.tsx](file:///d:/projects/sites/productivity-calculator/src/app/page.tsx) Title 与 H1 零改动（稳固 `productivity calculator` 5,400/月 `#9.4`），删除 `Single-Factor Labor vs. Multi-Factor` 整段改为 1 句导流、删掉 benchmark 表 `SPLH`/`UPH` 行、剔除 `labor productivity` meta keyword 并把 Popular 卡片扩为 16 卡（补入 `labor`/`employee`/`retail`/`logistics`）；
  3. 对 `/calculator/labor` 剥离 `Revenue per Employee (FTE)` 干扰，在首段 100 词写入 `units per labor hour`、`output per hour` 与 `labor cost per unit`；
  4. 对 `/calculator/physical-therapy`（狙击 `pt productivity calculator` 390/月 · KD `12.8`，前 8 席占 4 席 DR 0~4 新站）将 H1 升为 `Physical Therapy (PT) Productivity Calculator`，正文补全 `PT productivity calculator` 实体段并统一兄弟页回链锚文本（严守不碰冷却中的 `/calculator/8-minute-rule`）。
- **验证凭证**: `tsc --noEmit` 0 错、`next build` 198/198 静态页 `1384.6ms` PASS、产物 HTML 核验 `H1` / `units per labor hour` / `PT productivity calculator` 全部生效；`growth_changelog` `#42–#46` 已建改前 14 天基线。


### DEC-040: `/calculator/sales` (#2.1 零点击) 与首页 `/` CTR TDK 精修及非法嵌套 `<summary>` 修复 (`TASK-071`, 2026-12-09)
- **日期**: 2026-12-09
- **决策内容**:
  1. 针对 `/calculator/sales` 在 `what is the best productivity calculator for sales teams?` 排位 `#2.1`（56 曝光 0 点击，0 冷却锁），在 [calculatorRegistry.tsx](file:///d:/projects/sites/productivity-calculator/src/lib/calculatorRegistry.tsx)（保持总行数 804 不变）与 [meta.ts](file:///d:/projects/sites/productivity-calculator/src/lib/schemas/meta.ts) 将 `metaTitle` 升级为 `"Sales Productivity Calculator (2026): Free Sales Team Tool"`（58 字符）、`metaDescription` 升级为答案前置 4 指标+零注册钩子（153 字符），`subtitle` 自然带出 `for sales teams`。
  2. 在 [SalesProductivitySeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/SalesProductivitySeoContent.tsx) 将可见 FAQ #1 问句精准对齐为 `"What is the best productivity calculator for sales teams?"`（与 `faqs/sales.ts` JSON-LD 100% 一致）并在首句以 `<strong>` 给出三指标判定标准，同时修复第 276 行 `<summary>` 嵌套 `<summary>` 非法 HTML 标签（改为 `<span>`）。
  3. 对已出冷却窗（上次改版 `2026-11-27`）的首页 [src/app/page.tsx](file:///d:/projects/sites/productivity-calculator/src/app/page.tsx) 仅精修 `metadata`/`openGraph` Title（56 字符）与 Description（148 字符）承接 `how to calculate productivity`（#19.2），严禁触碰 `/calculator/labor`（REGRESSION）或修改任何 URL/正文结构。
- **验证凭证**: `npx tsc --noEmit` 0 错；`npm run build`（Turbopack）**198/198 静态页 `1446.7ms` PASS**；Commit `9684af4` 已快进合并 `master` 并推送 `origin/master` 触发 Cloudflare Pages 上线。


### DEC-041: 保留 `TASK-070` 成果，落地 `/calculator/labor` 长尾 FAQ 微补与支柱页 `/guides/how-to-calculate-productivity` 扩容至 1,595 词 (`TASK-072`, 2026-12-09)
- **日期**: 2026-12-09
- **决策内容**:
  1. **不回滚 `TASK-070`**：L0 诊断证实 `/calculator/labor` 均排 -17.5 中 85% 是有意去蚕食导致的度量假象（全站曝光 `5,089→5,172`、点击 `19→20`、核心 `labor productivity formula` 位置反升）。
  2. **B1+B2 精准微补**：不动 Title/H1/首段，在 [src/lib/schemas/faqs/labor.ts](file:///d:/projects/sites/productivity-calculator/src/lib/schemas/faqs/labor.ts) 与 [src/components/LaborProductivitySeoContent.tsx](file:///d:/projects/sites/productivity-calculator/src/components/LaborProductivitySeoContent.tsx) 同步追加 `How do you calculate labor utilization?` 与 `How do you find average labor productivity?`（同时对齐原 Q6 文案使 8 问 100% 一致），并在 Formula 2 补入 `productivity rate = output ÷ input per period` 短语。
  3. **B3 支柱页盘活**：将 28 天 0 曝光的 [src/app/guides/how-to-calculate-productivity/page.tsx](file:///d:/projects/sites/productivity-calculator/src/app/guides/how-to-calculate-productivity/page.tsx) 由 846 词扩容至 **1,595 词**（增补 Example 4 B2B FTE 案例、6 行业公式内链表、5 大计算误区、6 条 FAQ 与 56 字符 Title），并在 `LaborProductivitySeoContent.tsx` 与 `EmployeeProductivitySeoContent.tsx` 补描述性内链；严守不碰冷却中的 `/` 与 `/calculator/sales`。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npm run build` **198/198 静态页 PASS**；Commit `8257211` 已合入 `master` 并推送 `origin/master`。



### DEC-042: `BL-037` CWV 835 KB 单体拆包根治 + `BL-036` 5 英文曝光页手术 + `BL-044` Wave 1 三大 B2B 薪酬套件上线 (`TASK-073`, 2026-12-12)
- **日期**: 2026-12-12
- **决策内容**:
  1. **BL-037 CWV 根因手术**：将原静态全量导入 36 个客户端计算器（致单块 `835 KB`）的 `calculatorRegistry.tsx` 重构为 `src/lib/calculatorMeta.ts`（39 套件纯元数据，0 React 依赖）+ `src/lib/calculatorSeoLoaders.ts`（服务端按 slug 动态导入 SEO 内容）+ `src/components/IndustrySuiteCalculatorClient.tsx`（`next/dynamic` 按 slug 拆分 async chunk，保留完整 SSR HTML）；同步移除 `/` 与 `/calculator/[slug]` Hero `animate-fade-in`/`stagger` 与 `fixed` 全屏 `scan-line` 重绘层、收紧首屏间距使计算器直接进入首屏、收窄 `Orbitron` (`600/700`) / `Barlow` (`400/500/600`) 并显式 `display: "swap"`、为公式图补齐 `loading="lazy" decoding="async"`（保留 AdSense 与 `st-analytics.win` 脚本原样）。
  2. **BL-036 五页零锁英文曝光页处方**：更新 `/calculator/writing`（正文 `2,018→1,761` 词）、`/calculator/data-entry`、`/calculator/graphic-design`（`1,966→1,719` 词）、`/calculator/time-efficiency`（首页正文与 `productivity-percentage` 各补 1 条上下文内链）与 `/calculator/productivity-percentage`（严禁含 `employee`）的 Title/Meta/Quick Answer；严格遵守冷却红线，**零改动 `/` metadata、`/es` (`noindex`)、`/calculator/sales`、`/calculator/labor` 与 `/guides/*`**。
  3. **BL-044 Wave 1 三大高 CPC B2B 薪酬/工时套件（第 37–39 套件，零假联盟链接）**：上线 `/calculator/time-card-with-lunch`（`8.1K` KD `5.6`）、`/calculator/overtime-pay`（整合 `time and a half` Mode 2，合计 `20.2K` KD `8.9`/`31.7`）、`/calculator/pto-accrual`（`4.4K` KD `25.3`），配齐 3 张 `800×400` SVG、3 份 `FAQPage` Schema、`industries.json`、`Footer.tsx`、`sitemap.xml` 与 `llms.txt`。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npm run build` **213/213 静态页 `2.4s` PASS**；最大 JS chunk 由 **`835.0 KB` 降至 `219.3 KB`**（56 个拆分 chunk，单套件 `33.8–45.0 KB`）；13 个核心产物 HTML 实测 `H1=1`、真实 `<input>`、JSON-LD `FAQPage`、`scan=false` 与 `/es.html` `noindex=true` 全过；Commit `3a919dc` 已合入 `master` 并推送 `origin/master`。



### DEC-043: `BL-047` Wave 2 三大高 CPC B2B 薪酬/HR 计算器上线与 FLSA `§207(e)(6)` 防叠算盲审加固 (`TASK-074`, 2026-12-12)
- **日期**: 2026-12-12
- **决策内容**:
  1. **Wave 2 三大新套件（第 40–42 套件，零假联盟链接）**：上线 `/calculator/cost-of-an-employee`（`$27.77` CPC / KD `14.3`，雇主全成本负担与 W-2 vs 1099 对比）、`/calculator/shift-differential`（`+108%` / KD `21.2`，百分比/固定金额/混合班次 FLSA 加权加班）、`/calculator/holiday-pay`（`1.6K/月` KD `4.4`，假日工作/带薪假日价值/含假日工时 FLSA 周薪），无缝接入 `calculatorMeta.ts`、`calculatorSeoLoaders.ts` 与 `IndustrySuiteCalculatorClient.tsx`（`next/dynamic` 按 slug 拆包），同步更新 `industries.json`、`schemas/meta.ts`、`faqs/index.ts`、`Footer.tsx`、`sitemap.xml` 与 `llms.txt`。
  2. **独立盲审 FLSA 合规修补**：在 [HolidayPayCalculator.tsx](file:///d:/projects/sites/productivity-calculator/src/components/HolidayPayCalculator.tsx) Mode 3 补齐 `weekMultiplier >= 1` 夹紧与 `FLSA 29 U.S.C. § 207(e)(6) & (h)(2)` 防叠算守卫（`>= 1.5x` 假日溢价不计入 Regular Rate 且可抵扣周加班溢价，避免 1.5x 假日工时二次计提加班）。
  3. **零越界与零退化护栏**：严守禁动 `next.config.ts`、`/`、`sales`、`labor`、`guides/*`、`/es` 及 Wave 1 页面。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npx eslint`（15 个新增/改动 ts/tsx）`0 errors`（仅 6 个既有 `<img>` / `Footer` unused import warning）、`npm run build` **228/228 静态页 `3.0s` PASS**；`out/_next/static/chunks/` 最大单 chunk 仍保持 **`219.3 KB`**（59 chunks），3 新页面与 `/calculator/technician.html` 实测 `H1=1` / `<input>` / SVG / `FAQPage` / `scan=false` 全过，`/es.html` `noindex=true` 完好；Commit `d920573` + `cbab881` 已合并主干并推送 `origin/master`。



### DEC-044: `BL-058` 2027-01 报税峰核弹双页上线 + `BL-051` `/calculator/general` 去蚕食与 6 孤岛上下文内链 + IndexNow 基建 (`TASK-075`, 2026-12-13)
- **日期**: 2026-12-13
- **决策内容**:
  1. **`BL-058` 报税季双页（第 43–44 套件，零假联盟链接，`new_page` 0 锁）**：上线 `/calculator/no-tax-on-overtime`（狙击 `no tax on overtime calculator` 14.8K/1月峰 74K KD 29.7 + `overtime tax deduction calculator` 1K/3.6K峰 KD 10.9；严格遵循 OBBBA IRC §225 Schedule 1-A 2025–2028 口径，仅 FLSA `0.5x` 半倍溢价合格、Single/HoH `$12,500`、MFJ `$25,000`、MFS `$0` 不符资格、MAGI 超 `$150K/$300K` 每满 `$1,000` 扣 `$100`、FICA `7.65%` 仍征、可分享链接）与 `/calculator/no-tax-on-tips`（狙击 `no tax on tips calculator` 1K/4.4K峰 KD 12.8 + `tipped minimum wage calculator` KD 19.3；IRC §224 `$25,000` 上限、自雇净收益上限开关、联邦与 7 州小费最低工资/Tip Credit 核验、可分享链接），接入 `next/dynamic` 按 slug 拆包、2 SVG、2 FAQPage、`Footer`、`sitemap.xml` 与 `llms.txt`。
  2. **`BL-051` `/calculator/general` 65C 蚕食修复与孤岛内链（0 锁）**：将无量页 `/calculator/general` 的 Title/H1/Schema/正文全面收敛至 `General Productivity Calculator | Output, Hours & Efficiency`（1,417 词，去除 `Total Factor` 与重复 TFP 段落并仅保留一条语义链指向 `/calculator/total-factor-productivity`）；在严守不动首页 `metadata`/`<h1>`/Hero/既有正文与 6 枚 `97–99 A` 孤岛自身正文前提下，在首页及 6 兄弟页补齐指向 6 孤岛、`/guides/how-to-calculate-productivity` 与 2 报税新页的上下文锚文本内链；新增 `public/pcw2026indexnow9a7e4b31.txt` 补齐 04 站 IndexNow 基建。
  3. **独立盲审加固（`04a52f9`）**：修正 `NoTaxOnOvertimeCalculator` Tab 2 在 `MAGI<=threshold` 与 MFS 下的公式文本显示、将 `NoTaxOnTipsCalculator` 自雇净收益输入改为勾选后条件展示并默认 `$25,000`、修复 Tab 2 `shiftHours=0` 除零伪影与手改工资切 `custom`、为全部 `<select><option>` 补暗色背景类防 Windows 白底白字、并更新佛州 2026-09-30 生效最低工资 `$11.98/$15.00`。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npx eslint`（20 改动文件）`0 errors`、`npm run build` **238/238 静态页 `2.1s` PASS**；`out/_next/static/chunks/` 61 chunks 最大单 chunk 保持 **`219.3 KB`**；产物 HTML 核验 `no-tax-on-overtime`/`no-tax-on-tips`/`general`/`technician`/`index`/`es` (`noindex=true`) 及 `pcw2026indexnow9a7e4b31.txt` 全过；Commit `b7f8399` 已合入 `master` 并推送 `origin/master`。



### DEC-045: `BL-059` Batch 1 商业保洁与居家/退租/Airbnb 保洁报价双套件上线 (`TASK-076`, 2026-12-13)
- **日期**: 2026-12-13
- **决策内容**:
  1. **第 45–46 套件（零假联盟链接，`new_page` 0 锁）**：上线 `/calculator/commercial-cleaning-pricing`（狙击 `commercial cleaning pricing calculator` KD `0` + `commercial cleaning cost per square foot` 320/月 KD `10.1` + `janitorial cost per square foot calculator` 50/月 KD `0`；涵盖按月合同与单次访问双口径报价、班组负荷人工投标与 ISSA 612 `2,500–4,500 sq ft/hr` 审计）与 `/calculator/house-cleaning-price`（狙击 `house cleaning price calculator` 1K/春峰 1.6K KD `4.5` + `house cleaning estimate calculator` KD `1.6` + `move out cleaning cost calculator` 390 KD `3.8` + `airbnb cleaning fee calculator` 320 `$7` KD `16.0`；涵盖常规/深清/重度周期折扣、退租墙钟工时与 Airbnb 翻台房东净差额），接入 `next/dynamic` 按 slug 拆包、2 SVG、2 FAQPage、`Footer`、`sitemap.xml` 与 `llms.txt`。
  2. **独立盲审加固（`b7a4737`）**：纠正初稿 Mode 1 将 `$0.12/sq ft` 当单次直接成本再除以 `0.64` 乘 13 次导致月报价虚高 12 倍的口径错误，改为 US 市场月度合同（3x/周基准 + 频次系数 `0.55x–1.90x`）与单次访问双模式并同步更新案例/FAQ/SVG；修复双组件 `money()` 负号位置（`-$15.00`）；修复 `HouseCleaningPriceCalculator` Mode 1/2 零面积边界（全 0 输入归 `$0.00`）；对齐两页 H1 与标题后缀并优化关键词自然分布（0.86%–0.96% 渲染密度）。
  3. **零越界与互链**：仅在 0 锁 `/calculator/cleaning-services` 底部追加 `Related Cleaning Pricing Calculators` 双链，严守零改动 `next.config.ts`、`/`、`sales`、`labor`、`guides/*` 与 `/es`（`noindex=true`）。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npx eslint`（13 改动文件）`0 errors`、`npm run build` **248/248 静态页 `2.2s` PASS**；`out/_next/static/chunks/` 63 chunks 最大单 chunk 保持 **`219.3 KB`**；产物 HTML 核验双新页 `H1=1` / `<input>` / `<select>` / `FAQPage` / SVG / `sponsored=false` 与 `/es.html` `noindex=true` 全过；Commit `6025109` 已合入 `master` 并推送 `origin/master`。



### DEC-046: `BL-073` `/calculator/cleaning-services` 词页不对应修复 + `BL-074` S3 曝光页直答卡与 Title 落地 (`TASK-077`, 2026-12-14)
- **日期**: 2026-12-14
- **决策内容**:
  1. **`BL-073` `/calculator/cleaning-services`（65 C → 词页对齐）**：Title 改 `Cleaning Services Productivity Calculator: ISSA Rates & Sq Ft per Hour`、H1 对齐 `Cleaning Services Productivity Calculator`、Meta Description 含完整词组、开篇 100 词自然出现完整词组 2 次并新增 H2 `What Cleaning Services Productivity Means`（全页自然出现 7 次 / 1.31%），完整保留 ISSA 612 产率表与 `BL-059a` 商业/居家双链。
  2. **`BL-074` S3 曝光页三连发（0 锁，严禁动 `/calculator/manufacturing`）**：
     - `/calculator/billing-units`：Title 改 `How Many Units Is 55 Minutes? 8-Minute Rule Answer + Chart`、H1 改同一问句，新增纯服务端组件 `BillingUnitsAnswerCard.tsx` 紧贴 H1 下方直出「55 minutes = 4 billing units」直答与 13 行换算表（`data-highlight="55-minutes-4-units"` 高亮 55 分钟行），FAQ 补 4 条精确问答并同步 `FAQPage` Schema；
     - `/calculator/logistics`：Title 改 `UPH Calculator – Units Per Hour (Warehouse & Pick Rate)`、H1 改 `UPH Calculator (Units Per Hour)`，Title/H1 清除 `logistics productivity calculator` 消除与首页自相竞争；
     - `/calculator/video-production`：Title 补全 `Video Production Cost Calculator: Budget & Crew Rates` 与 Meta Description 完整词组。
  3. **零越界**：严守零改动 `/`、`/guides/how-to-calculate-productivity`、`/calculator/manufacturing`、`/es` 与既有 URL，零假联盟链接。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npm run build` **248/248 静态页 PASS**、最大 JS chunk 保持 **`219.3 KB`**（懒加载拆包未破坏）；Commit `70e9ec0` 盲审合入 `master` 并推送 `origin/master`。



### DEC-047: `BL-052` PVUV 目标埋点基建 + `GFW-03` Microsoft Clarity (`zsuzhl5vjf`) 异步接入与隐私披露 (`TASK-078`, 2026-12-14)
- **日期**: 2026-12-14
- **决策内容**:
  1. **统一 PVUV 埋点层（`src/lib/analytics.ts`）**：封装 `trackPvuvEvent`、`trackToolUse`、`trackCalcComplete`、`trackAffClick`；兼容 `defer` 模式下 `st-analytics.win/f.js` 尚未就绪时的 `window.pvuv.q` 排队回放机制，严禁在事件参数中上传用户输入数值或 PII。
  2. **零侵入全站套件覆盖（`CalculatorTelemetryBoundary.tsx` + `Calculator.tsx`）**：通过 `IndustrySuiteCalculatorClient.tsx` 外包 `CalculatorTelemetryBoundary` 统一捕获 46 套行业计算器首次交互 (`tool_use`) 与防抖/动作触发的有效计算结果 (`calc_complete`, 过滤 `NaN`/`Infinity` 并支持 `pagehide` flush)，无需改动 46 个子套件文件且保持按 slug 懒加载；通用 `Calculator.tsx` 同步补齐 `tool_use` 与 `calc_complete` 埋点。
  3. **异步 Clarity 与 `aff_click` 就绪（`AnalyticsBootstrap.tsx`）**：仅在非 `localhost` 环境下于 `load + requestIdleCallback(timeout: 3000)` 或首次用户交互（`pointerdown`/`keydown`/`scroll`）时异步注入 `https://www.clarity.ms/tag/zsuzhl5vjf`，避免拖垮首屏 LCP/CLS；同时挂载 `a[data-aff-partner]` 声明式点击代理监听承接未来 `BL-008` 真实联盟卡片，当前保持零假链接（`rel="sponsored"` 数量 = `0`）。
  4. **隐私合规与冷却锁红线**：更新 `src/app/privacy/page.tsx`（`Last Updated: December 14, 2026`）披露 PVUV 目标事件与 Microsoft Clarity 会话诊断及官方隐私政策链接；在 `src/app/contact/page.tsx` 表单与邮箱确认段加 `data-clarity-mask="true"`；零改动 `/`、`/guides/how-to-calculate-productivity`、`/es`（`noindex=true`）与 `next.config.ts`。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npx eslint`（8 改动/新增文件）`0 errors`、`npm run build` **248/248 静态页 PASS**；`out/_next/static/chunks/` 最大单 chunk 保持 **`219.3 KB`**（64 chunks）；产物核验 `zsuzhl5vjf` / `calc_complete` / `Microsoft Clarity` / `data-clarity-mask` / `es.html noindex` / `rel="sponsored" = 0` 全过；Commit `2df6fec`。



### DEC-048: `BL-014 + BL-020 + BL-076` 五页纯增量直答卡、RevPASH 扩容与 IRS/DOL 一手外链上线 (`TASK-079`, 2026-12-14)
- **日期**: 2026-12-14
- **决策内容**:
  1. **`/calculator/sales`（`BL-020` + 顺修 `BL-075` #2）**：修复 `SalesProductivityCalculator.tsx` `H1→H3` 跳级；新增纯服务端首屏直答卡 `SalesFormulaAnswerCard.tsx`；正文增量补充 `What Is the Best Productivity Calculator for Sales Teams?`（直击 GSC #1.9 零点击词）、`What to Measure`、`Common Mistakes`、3 条兄弟页内联锚文本与 5 条 FAQ（可见 11 = Schema 11）。
  2. **`/calculator/restaurant`（`BL-020`）**：增量补充 `How to Calculate RevPASH`、`RevPASH vs. RevPAR` 对比表、`How Often Should You Track RevPASH` 与 4 条 RevPASH FAQ（可见 10 = Schema 10）。
  3. **`/calculator/labor`（`BL-014`）**：新增首屏公式直答卡 `LaborFormulaAnswerCard.tsx` 与结果区下 4 条精简问答 `LaborQuickAnswers.tsx`，正文新增 `Labor Productivity Calculator by Industry` 基准表与 3 条内联锚文本，完整保留既有 8 条 FAQ 与 Schema。
  4. **`/calculator/no-tax-on-overtime` & `/calculator/no-tax-on-tips`（`BL-076`）**：正文中段各新增 2 条 IRS/DOL 一手官方外链（`target="_blank" rel="noopener noreferrer"`），解决报税簇 0 外链短板。
  5. **零越界**：严守零改动 5 页 URL / Title / Meta Description / H1，零触碰 `/`、`/guides/*`、`/es`，全站 `rel="sponsored"` = `0`。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npm run build` **248/248 静态页 PASS**、最大 JS chunk 保持 **`219.3 KB`**（64 chunks）；总管盲审修补直答卡 `above → below` 方位词（`299c29e`），`--no-ff` 合入 `master`（`399b1f5`）并推送 `origin/master`。



### DEC-049: `BL-092` Batch 1 双高意图新套件 + `BL-086`/`BL-094` Top-2 零锁精修上线 (`TASK-080`, 2026-12-15)
- **日期**: 2026-12-15
- **决策内容**:
  1. **新增第 47–48 套件（`new_page` 0 天锁，`next/dynamic` 懒加载，零假联盟链接）**：
     - `/calculator/pressure-washing-pricing`（`pressure washing pricing` 4,400/月 / 4–5 月峰 6,600 / KD 27.8）：4 类表面单价速查（Driveway/Concrete、Siding Soft Wash、Deck/Fence、Roof Soft Wash）+ 面积/污渍/楼层/地区/最低上门费/药剂与密封剂附加项/有效时薪 + 一键复制报价与分享链接 + SVG 图解 + 6 条 FAQ（可见 6 = Schema 6）；盲审补齐 `sqFt === 0` 归零守卫避免空面积返回最低上门费。
     - `/calculator/paid-sick-leave`（`paid sick leave calculator` KD 6.2 极易，Title 严禁含 `pto` 防蚕食 `/calculator/pto-accrual`）：12 州法定累积规则 + 4 档雇主人数规模 + NYC/Seattle/SF/Chicago 地方条例 + CSV/PDF 导出 + 合规免责；盲审修正「年度剩余可用上限」`usageCap - usedSafe` 算法缺陷（防止 `used + usable > usageCap`），同步校对 CA/NY/NJ/WA/AZ/CT/MI 现行法定上限与等待期（含 NY 100+ 56h、AZ 15+ 40h / <15 24h、MI ESTA 1:30 72h/40h、WA 无年累积上限）及 SEO 表/FAQ/对比文案。
  2. **`BL-086`/`BL-094` Top-2 零锁精修（跳过锁定至 12-19 的 `video-production`）**：
     - `/calculator/productivity-with-lunch-break`：不动 URL/Title/H1，自然写入 `lunch break calculator` 4 次，增补 8h/10h/12h 班次对比 H2、3 条 FAQ（可见 8 = Schema 8）及 2 条兄弟页内链；
     - `/calculator/physical-therapy`：Meta Description 167 → 145 字符（保留完整主词），修复 `PhysicalTherapySeoContent.tsx` 3 处 `H2→H4` 标题跳级（`skips=[]`）。
  3. **零越界**：严守零改动 `/`、`/guides/*`、`/es`、`video-production`、`cleaning-services`、`billing-units`、`writing`/`data-entry`/`graphic-design`，全站 `rel="sponsored"` = `0`。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npx eslint`（15 改动/新增文件）`0 errors`、`npm run build` **258/258 静态页 PASS**、最大 JS chunk 保持 **`219.3 KB`**（66 chunks）；DSH 交付 `1b94ab0` + 总管盲审修补 `cde4967`，`--no-ff` 合入 `master`（`d3d87df`）并推送 `origin/master`。



### DEC-050: `BL-050` 首页与指南意图解耦 + `BL-035` 员工页扩块 + `BL-094` 视频制作聚焦修复 (`TASK-081`, 2026-12-15)
- **日期**: 2026-12-15
- **决策内容**:
  1. **首页 `/` 意图解耦与结构修复（`BL-050` + `BL-035` #3）**：Title 改 `{ absolute: "Productivity Calculator: 48 Free Tools, No Signup" }`（49 字符，清除 `Formula` 与 `2026`）、Meta 153 字符零含 `Formula`、补齐 `openGraph`/`twitter` `og-image.png`；H1 下补 51 词工具直答段；修复 `H1→H3` 跳级（`skips=[]`）；精留 2 条指向 `/guides/how-to-calculate-productivity` 的上下文出链；经 `IndustryList compact` 与文案精简将主词密度由 `8.78%` 降至 `2.46%`；拆出纯服务端 `HomeSeoContent.tsx` 将 `src/app/page.tsx` 从 840 行压回 551 行（`<= 800`）。
  2. **指南页 `/guides/how-to-calculate-productivity` 解耦扩容（`BL-050` + `BL-035` #1）**：Title 改 `{ absolute: "How to Calculate Productivity: Formula & 3 Examples" }`（51 字符，彻底剥离模板追加的 `| Productivity Calculator` 蚕食）、Meta 153 字符零含 `calculator`、补齐 `og:image`；H1 对齐 `How to Calculate Productivity`；首屏新增 Quick Formula & Worked Example 速查卡；新增 `Productivity for Therapists (Billable Minutes ÷ Worked Minutes)` H2 章节并内链 `/calculator/physical-therapy` 与 `/calculator/billing-units`（FAQ 6=6，`skips=[]`）。
  3. **`/calculator/employee` 高意图模块扩充（`BL-035` #2）**：保持 Title/H1 与首屏表单优先不动，新增 `Revenue per Employee` 与 `Profit per Employee` 两块公式+行业基准+算例模块，补全 3 条语义内链（`/guides/how-to-calculate-productivity`、`/calculator/cost-of-an-employee`、`/calculator/labor`）。
  4. **`/calculator/video-production` 聚焦 69% 病灶修复（`BL-094` #6 · 方案 A 废锁解冻）**：将 H1 对齐 `Video Production Cost Calculator`（`calculatorMeta.ts` `titleSuffix`），在副标题/开篇/案例中自然写入完整 4 词短语共 4 次，不动 URL。
  5. **盲审原则（零 `eslint-disable` + 最小改动面）**：撤销 Worker 顺手改动的 8 枚无关文件（含 3 处 `eslint-disable`），确保本批仅改 7 枚目标文件。
- **验证凭证**: `npx tsc --noEmit` 0 错、`npx eslint`（7 改动文件）`0 errors`、`npm run build` **258/258 静态页 `3.0s` PASS**、最大 JS chunk 保持 **`219.3 KB`**（66 chunks）、`out/` `rel="sponsored"=0`、`out/es.html` `noindex` 完好；DSH `ead9c83` + 盲审清理 `d88fde7` → `--no-ff` 合入 `master`（`4744bc2`，回滚点 `433b551`）并推送 `origin/master`。


## DEC-051 (2026-12-16): 午班落地 `BL-113 + BL-068 + BL-110` 双新套件与三页手术微修 (`TASK-082`, Commit `07bfd83`)
- **决策依据**: 2026-12-16 免费 500 分产线（`free500_20261216.md`）确认 `military pay chart 2027`（KD 16.2 / 最新月 18,100 +124%，1 月涨薪窗）与 `hours tracker`（KD 14.5 / 2,400 月搜）为 04 站最高 ROI 新页；同时 `employee` Title 超 60 字符、`paid-sick-leave` 聚焦 80、`billing-units` 缺 `8 minute rule billing units` H2 换算表。
- **核心落地**:
  1. 抽离零 React 依赖纯计算层 `src/lib/militaryPay2027.ts` / `src/lib/hoursTracker.ts` 及 `src/lib/calculatorMetaExtra.ts`（守住 `calculatorMeta.ts` 行数预算），新增第 49–50 套件 `/calculator/military-pay-2027` 与 `/calculator/hours-tracker`（`hours-tracker` Title 零含 `time card`/`overtime`/`PTO`/`accrual`），全量接入 `next/dynamic` 按 slug 懒加载与 `sitemap.xml`/`llms.txt`/`Footer.tsx`；
  2. 手术微修 `/calculator/employee` Title（63→50c）、`/calculator/paid-sick-leave`（补 2 H2 + 州表 `<caption>` + FAQ 6→8，Title 零含 `pto`）、`/calculator/billing-units`（补 `8 Minute Rule Billing Units` H2 与换算表 + 内链，Title/H1/URL 严守未动）；
  3. 盲审发现 `MilitaryPay2027Calculator.tsx` 在未勾选 BAH 时输入正数 BAH 会被静默清零，补齐正值输入自动勾选联动（`8c4c2b4`）；
- **验证凭证**: `scripts/verify-bl113-calculators.mjs` `118/118` 断言 PASS + SOP-13 变异体检 `6/6 KILLED` 0 残留、`npx tsc --noEmit` 0 错、`npm run build` **268/268 静态页 `3.3s` PASS**、最大 JS chunk 保持 **`219.3 KB`**、`out/` `rel="sponsored"=0`、`out/es.html` `noindex` 完好；`--no-ff` 合入 `master`（`07bfd83`，回滚点 `0b7662c`）推送 `origin/master`，线上 5 路 `HTTP 200` 生效，`growth.db #205–#209`。

## DEC-052 (2026-12-16): 冲刺波次落地 `BL-113` Phase 2 双高价值套件与 5 页零风险精修 (`TASK-083`, Commit `e996913`)
- **决策依据**: 2026-12-16 免费 500 分产线（`free500_20261216.md` §4.1/§7.1/§12/§13.3）确证 `lottery tax calculator`（18,100/月、顶部出价 $19.03、KD 30.7）与 `dimensional weight calculator`（1,900/月、KD 39.9）为高价值新套件，并给出 `manufacturing`/`cleaning-services`/`writing`/`data-entry`/`graphic-design` 五张高曝光页零风险增量处方。
- **核心落地**:
  1. 抽离零 React 依赖纯计算层 `src/lib/lotteryTax.ts`（460 行）与 `src/lib/dimensionalWeight.ts`（264 行），新增第 51–52 套件 `/calculator/lottery-tax`（24% 联邦预扣 vs 37% 顶档差额警示、50 州+DC 税率表、一次性 vs 30 年年金总额守恒对比、两张 CSV、分享链接、8 FAQ）与 `/calculator/dimensional-weight`（UPS/FedEx 139、USPS 166、DHL 5000 与自定义除数、多包裹汇总与 CSV，Title 零含 `logistics`/`shipping cost`），全量接入 `next/dynamic` 懒加载、`sitemap.xml` 与 `llms.txt`；
  2. 5 页零风险增量精修（不动 URL/Title/H1）：`manufacturing` 补 Direct Labor vs Total Hours 表与算例、`cleaning-services` 补首屏 ISSA 612 直答卡与每 sq ft 耗时表及 FAQ 9=9、`writing`/`data-entry`/`graphic-design` 统一补首屏直答卡与按行业互链模块、`logistics` 补 1 条指向 `dimensional-weight` 内链；
  3. 严守 0 `eslint-disable`、0 `rel="sponsored"`（待 `BL-008` 联盟审批通过）、`/es` `noindex` 完好。
- **验证凭证**: `scripts/verify-bl113-phase2.mjs` `172/172` 断言 PASS + SOP-13 变异体检 `6/6 KILLED` 0 残留、`npx tsc --noEmit` 0 错、`npm run build` **278/278 静态页 `2.1s` PASS**、最大 JS chunk 保持 **`219.3 KB`**（224,520 B）、`out/` `rel="sponsored"=0`、`out/es.html` `noindex` 完好；`--no-ff` 合入 `master`（`e996913`，回滚点 `50c1e20`）并推送 `origin/master`。


## DEC-053 (2026-12-16): 晚班落地 `BL-093` 50 州税后工资 + `BL-054` FLSA 豁免双薪酬套件 (`TASK-084`, 承接 `BL-008` B2B 联盟审批)
- **决策依据**: `BL-093`（`take home pay calculator` 60.5K/月，KD 52）与 `BL-054`（`exempt vs non-exempt calculator` KD 16.6，0 专页）均为 04 站引擎侧最高 ROI 到期 `READY` 任务，直连明日 `12-17` `BL-008` Gusto/Rippling/Deel 薪酬软件联盟变现池。
- **核心落地**:
  1. 抽离零 React 依赖纯计算层 `src/lib/takeHomePay.ts`（470 行，2026 联邦三身份税表与标准扣除、FICA 社保 6.2% 封顶 $176,100 + 医保 1.45% + 附加医保 0.9%、50 州+DC 模型、401(k)/HSA 税前扣除规则与 50 州对比表）与 `src/lib/exemptStatus.ts`（462 行，三步 FLSA 判定引擎 + 联邦 $684/周与 HCE $107,432 + CA/NY/WA/CO/AK/ME 州高门槛 + 六大类别职责清单与加班费敞口）；
  2. 新增第 53–54 套件 `/calculator/take-home-pay`（Title 52 字符零含 `overtime`/`holiday`）与 `/calculator/exempt-vs-non-exempt`（Title 58 字符），均走 `next/dynamic` 按 slug 懒加载、8 FAQ 1:1 匹配 `FAQPage` Schema、接入 `sitemap.xml` 与 `llms.txt`；
  3. 严守 0 `eslint-disable`、0 `rel="sponsored"`、`/es` `noindex` 完好、既有老页零改动。
- **验证凭证**: 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash)` 隔离交付 `61b5469`，总管独立复跑 `scripts/verify-bl093-bl054.mjs --mutation` **16/16 KILLED** 0 残留、`318/318` 断言 PASS、`npx tsc --noEmit` 0 错、`npx eslint` 0 error、`npm run build` **288/288 静态页 `2.6s` PASS**、最大 JS chunk 保持 **`219.3 KB`**；`--no-ff` 合入 `master`（回滚点 `dde9baa`）并推送 `origin/master`。

## DEC-054 (2026-12-16): Wave D 上线第 55–58 套件与 `BL-086` 三老页精修 (`TASK-085`, Commit `2c19077`)
- **核心落地**: 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash)` 隔离交付 `8e8587f` 并经总管盲审合入 `2c19077`（回滚基线 `da7165f`），上线 `/calculator/percent-to-goal`（Title 零含 `percentage`）、`/calculator/billable-hours`、`/calculator/contractor-vs-employee-cost`（2026 W-2 vs 1099 含 `$176,100` SS 上限）与 `/calculator/employee-burden-rate`，并零 URL 改动精修 `construction` / `welding` / `technician` 三老页。
- **验证凭证**: `scripts/verify-waveD-bl059-077.mjs` `497/497` + SOP-13 变异体检 `6/6 KILLED` 0 残留、`next build 308/308`、最大 JS chunk `219.3 KB`、`out/` `rel="sponsored"=0`、`/es` `noindex` 完好、线上全 `HTTP 200` + IndexNow 7/7 `200`（`growth.db #244–#250`）。

## DEC-055 (2026-12-16): Wave F 收官上线第 59–62 套件清空 `BL-077 + BL-059` 词池 (`TASK-086`, Commit `3e33a67`)
- **核心落地**: 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash)` 隔离交付 `069289f` 并经总管盲审合入 `3e33a67`（回滚基线 `2c19077`），新增 `/calculator/employee-utilization`、`/calculator/work-efficiency`（全链路 0 `percentage`）、`/calculator/lawn-mowing-cost` 与 `/calculator/handyman-pricing`，全站计算器扩至 62 套 / 328 静态页。
- **验证凭证**: `scripts/verify-waveF-suites59-62.mjs` `569/569` + SOP-13 变异体检 `6/6 KILLED` 0 残留、`next build 328/328`、最大 JS chunk `219.3 KB`、`out/` `rel="sponsored"=0`、`/es` `noindex` 完好、线上 4 路 `HTTP 200` + IndexNow 4/4 `200`（`growth.db #267–#270`）。

## DEC-056 (2026-12-16): Wave H GEB 架构除锈——`calculatorMeta.ts` 拆分与全仓 ESLint 24→0 真修 (`TASK-087`, Commit `c1712aa`)
- **核心落地**: 将 `src/lib/calculatorMeta.ts`（892 行）零行为漂移拆为汇总出口 `calculatorMeta.ts`（59 行）+ `calculatorMetaCore.ts`（490 行）+ `calculatorMetaExtended.ts`（371 行），62 套编译 JSON 48,367 B 逐字节一致、`src/` 全仓 0 个超 800 行文件；真修 24 个历史 ESLint error（0 新增 `eslint-disable`/`@ts-ignore`，`scripts/submit-to-indexing.js` 迁 `.mjs` ESM）。
- **验证凭证**: `npm run lint` 退出码 `0`（0 errors）、`tsc 0`、`next build 328/328`、最大 JS chunk `219.3 KB`、四套验证脚本共 1,556 断言 + `6/6 KILLED` 全绿，推送 `origin/master`（`c1712aa`）。


## DEC-057 (2026-12-17): Wave I `BL-075 + BL-094` 五页纯增量摘要与正文聚焦精修 (`TASK-088`, Commit `e3f1747`)
- **核心落地**: 按 90/10 算力分流由 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash)` 隔离交付 `c239a5f` 并经总管盲审合入 `e3f1747`（回滚基线 `7f2b76c`）：① `BL-075` 零改动 Title/H1/URL 升级 `graphic-design`（136c）、`writing`（142c）、`data-entry`（138c）三页 Meta Description 前置主词并双源同步 `calculatorMetaCore.ts` + `schemas/meta.ts`；② `BL-094` 零改动 Title/H1/URL 精修 `time-card-with-lunch`（实用 H2 + 正文短语 3 次、密度 1.26%–2.41% `<=2.8%`、7 `<details>` == 7 FAQPage）与 `logistics`（2 个 UPH Calculator H2 含拣货/打包基准表与单均成本公式、6 `<details>` == 6 FAQPage）。
- **验证凭证**: `tsc 0`、`npm run lint` **`0 errors`**、`next build 328/328 (2.7s)`、最大 JS chunk `219.3 KB`、`scripts/verify-bl075-094.mjs --mutation` **`127/127` + `6/6 KILLED`** 0 残留、`out/` `rel="sponsored"=0`、`/es noindex` 完好，已推送 `origin/master`。

## DEC-058 (2026-12-17): 午班 `BL-131 + BL-135` 全部 C/B 病灶修复与高优纯增量 (`TASK-089`, Commit `ebad3af`)
- **决策依据**: 依据 `12-17 12:30` 免费 500 分出厂复检（`free500_20261217.md` §2.4/§2.5/§5/§8.2），修复全站唯一两个 65 C 页（`take-home-pay` 连字符聚焦 36%、`handyman-pricing` 未声明主词聚焦 50%）、`billing-units` 87 B 聚焦与 532 曝光直答卡/5 条真实搜索 FAQ、4 枚新套件超长描述与公式图 alt、`cleaning-services`/`time-card-with-lunch`/`welding`/`lawn-mowing-cost`/`pressure-washing-pricing` 与 `/guides/how-to-calculate-productivity` H1 `Productivity Formula`（严守清单外 8~30 名页不改 Title、URL 零改动、`/es noindex` 完好、`rel="sponsored"=0`）。
- **验证凭证**: 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash)` 隔离交付 `b25e3c5`，总管独立复跑 `scripts/verify-bl131-bl135.mjs --mutation` **`437/437` + `9/9 KILLED`** 0 残留、`npx tsc --noEmit` 0 错、`npm run lint` 0 errors、`next build` **328/328 静态页**、最大 JS chunk **`219.3 KB`**，`--no-ff` 合入 `master`（`ebad3af`，回滚基线 `5f0c7ef`）并推送 `origin/master`。

## DEC-059 (2026-12-17): `BL-135` Phase 2 八页纯增量词群互链、首屏直答卡与主词分工 (`TASK-090`, Commit `eee8747`)
- **决策依据**: 严守 `free500_20261217.md` §5 结论（8~30 名曝光页卡点为排名位次而非 CTR，禁止改动 9 页 Title/Description/URL），由 `gemini-4-hydrogen-xhigh`（双擎首战）隔离交付 `a8ce93b`：落地 `ProductivityClusterLinks` 8 页词群互链、`time-efficiency` 与 `productivity-percentage` 首屏直答卡、首页与 `/calculator/manufacturing` 纯正文导流分工、`writing` 与 `data-entry` 专属指标分工，并修复 4 页可见 FAQ 与 JSON-LD `FAQPage` 漂移至全 9 页 1:1 一致。
- **验证凭证**: 总管独立复跑 `scripts/verify-bl135-phase2.mjs --mutation` **`392/392` + `8/8 KILLED`** 0 残留、`tsc 0`、`eslint 0`、`next build 328/328 (2.7s)`、最大 JS chunk `219.3 KB`、`rel="sponsored"=0`、`/es noindex` 完好，`--no-ff` 合入 `master`（`eee8747`，回滚基线 `0da7a25`）并推送 `origin/master`（`growth.db #323–#326`）。


## DEC-060 (2026-12-17): `D3` 统一 `NumericInput` 根治全站 13 套计算器 `Math.max` 无法删空/输入怒点 Bug (`TASK-091`)
- **决策依据**: `2026-12-17` `GFW-03` Clarity 录屏抓出英国 Bing 访客 `rexn5b` 在 `/calculator/graphic-design` 停留 12m24s 狂点 255 次并触发 Rage Click，源码实证全站 13 套计算器存在 `onChange={(e)=>setX(Math.max(min, Number(e.target.value)))}` 受控数字输入缺陷（清空变 `min`、输小数前缀立刻弹回）。
- **核心落地**: 按 `DEC-20261217-323` 派 `antigravity (gemini-4-hydrogen-xhigh)` 在隔离分支 `zsthimself/d3-numeric-input`（`96e85fe`）抽离纯状态机 `src/lib/numericInput.ts`（109 行）与可复用 `<NumericInput />`（83 行），迁移全部 13 套计算器（0 改动任何 Title/Desc/H1/URL/FAQ/Schema，0 `eslint-disable`，0 `rel="sponsored"`）；同步排查确认 `RehabProductivityCalculator.tsx` 与 `PhysicalTherapyCalculator.tsx` 已采用字符串态无此缺陷。
- **验证凭证**: 总管盲审独立复跑 `scripts/verify-numeric-input.mjs --mutation` **`269/269 PASS` + `8/8 KILLED`** 0 残留、`tsc 0`、`npm run lint 0 errors`、`next build 328/328`、最大 JS chunk **`219.3 KB`**，`--no-ff` 合入 `master`（回滚基线 `0ced5a7`）并推送 `origin/master` 触发 Cloudflare Pages 自动上线。


## DEC-061 (2026-12-17): 落地确定性静态架构门禁 `scripts/arch-guard.mjs` (A01–A07) + 只减不增存量棘轮与 16 组夹具自测 (`TASK-092`, Commit `588898a`)
- **决策依据**: 复盘土豆姐倒置信任金字塔后确认 04 站虽完成 `DEC-060` 13 套 `NumericInput` 迁移与 `DEC-056` ESLint 清零，但仍靠一次性 `verify-*.mjs`（9 份共 317.6 KB）和散文规则约束，缺乏全仓自动化架构门禁。由 `gemini-4-hydrogen-xhigh`（`ctx_2143e293a403`）在隔离分支 `feat/arch-guard` 交付 `16d6411`，实扫同步暴露 3 项被先前波次遗漏的存量债：8 个新计算器（25 处）仍在 `onChange` 中调用 `Math.max/min`（`BillableHours`/`ContractorVsEmployee`/`EmployeeBurdenRate`/`ExemptStatus`/`HoursTracker`/`MilitaryPay2027`/`PercentToGoal`/`TakeHomePay`）、50 个组件含 358 处裸 `<input type="number">`、3 个组件超 800 行（`CallCenter` 802 / `Retail` 821 / `VideoProduction` 833）。
- **核心落地**: 新增零依赖 `scripts/arch-guard.mjs`（328 行，A01–A07 规则 + A01/A02/A03 冻结存量棘轮「只减不增」+ 冻结 A05 9 份旧 `verify-*.mjs` 禁增新碎片 + `ALLOW_SPONSORED_AFFILIATE=false` + A07 `out/` 构建护栏）与 `scripts/test-arch-guard.mjs`（231 行，16 组夹具全过含 `+1` 棘轮回归与注释/纯函数防误报），统一接入 `package.json` `check` / `guard` / `guard:all` / `test:guard`。
- **验证凭证**: Neon CTO 独立选注 6 项对抗变异（`CTO-M1..M6`：棘轮边界、+1 放行、A05 开关、225KB 边界、A02 正则、A04 开关）复测 **`6/6 KILLED`** 且原件 SHA-256 零残留；实跑 `npm run check`（`tsc 0`、`eslint 0 errors`、`arch-guard PASS 0 findings`、`test-arch-guard 16/16`）与 `npm run guard:all` 全绿，`--no-ff` 合入 `master`（`588898a`，回滚基线 `16be8bf`），无前端页面 bundle 改动不触发多余部署。


## DEC-062 (2026-12-17): `BL-141` 迁移最后 8 套 `A02` 计算器至 `<NumericInput />` 并彻底清零 `A02` 遗留棘轮 (`TASK-093`, Commit `2d2e28b`)
- **决策依据**: `DEC-061` 落地 `scripts/arch-guard.mjs` 首扫实锤暴露 8 个近期新上线计算器仍残存 25 处 `onChange Math.max/min` 输入弹回隐患（与 `DEC-060` Clarity 255 击怒点同源），按 `DEC-20261217-323` 派 `dsh (wb-proxy/deepseek-v4.1-flash, effort=max)` 隔离清零并把门禁收严为全仓零豁免。
- **核心落地**:
  1. 8 套计算器（`BillableHours`/`ContractorVsEmployee`/`EmployeeBurdenRate`/`ExemptStatus`/`HoursTracker`/`MilitaryPay2027`/`PercentToGoal`/`TakeHomePay`）全部 43 处 `<input type="number">` 与 25 处 `onChange` 夹紧平滑迁至统一 `<NumericInput />`（净减 44 行，保留 `id`/`aria-label`/`step`/`min`/`max`/URL 与 `localStorage` 状态及 `hours-tracker` `breakMinutes` 整数 `Math.trunc` 语义；0 改动任何 Title/Desc/H1/URL/FAQ/Schema/`src/lib`）；
  2. CTO 盲审补 1 行防御守卫（`f89d9bf`）：`MilitaryPay2027Calculator.tsx` `onValueChange` 加 `val !== bahMonthly` 守卫，避免用户手动取消勾选 BAH 后再次聚焦失焦无改值时被 `handleBlur` 误复勾；
  3. 收紧 `scripts/arch-guard.mjs`：`LEGACY_A02_ONCHANGE_CLAMP` 彻底置空 `{}`（全仓 0 豁免），`LEGACY_A01_INPUT_NUMBER` 从 `50` 文件 / `358` 标签收窄至 `42` 文件 / `315` 标签，`A07_TARGET_HTML` 从 2 路扩至 10 路强制校验 `inputMode="(?:decimal|numeric)"` 且 `0` 个 `type="number"`；`scripts/test-arch-guard.mjs` 扩至 18/18 夹具；0 新增 `verify-*.mjs`，0 `eslint-disable`，`rel="sponsored"=0`。
- **验证凭证**: Worker 自验 `8/8 KILLED` + Neon CTO 独立 4 项对抗变异（`CTO-B1..B4`）`4/4 KILLED` 且原件 SHA-256 零残留；修补后复跑 `npm run check`（`tsc 0` / `eslint 0 errors` / `arch-guard PASS 0` / `test-arch-guard 18/18`）、`npm run build`（`328/328` 静态页，最大 JS chunk **`219.3 KB`** `224,520 B`）、`npm run guard:all`（`PASS 0`）全绿，`--no-ff` 合入 `master`（`2d2e28b`，回滚基线 `1d4c8f6`）推送 `origin/master` 触发 Cloudflare Pages 自动部署。


## DEC-063 (2026-12-17): `BL-142` 根治 12 套计算器 `Number(params.get)` 首屏水合清零 P0 + 新增零豁免永久门禁 `A08` (`TASK-094`, Commit `c670002`)
- **决策依据**: `TASK-093` 线上真机 Chrome 实测 `/calculator/take-home-pay` 意外暴露重大隐藏 P0：无 `?` 参数打开页面时 SSR 正常渲染默认 `$100,000`，但 React 水合 `useEffect` 立刻执行 `Number(params.get("salary"))`（JS 中 `Number(null) === 0`），瞬间将默认示例值全部覆写为 `0`，全仓波及 10 套新计算器 56 个字段（外加 `LotteryTax` 与 `A08` 首扫新抓出的第 12 套 `NoTaxOnOvertimeCalculator` `Number(p.get("mult"))`）。
- **核心落地**:
  1. 在 `src/lib/numericInput.ts` 新增零依赖 `parseQueryNumber(params, key)`（对 `null` / 空串 / 纯空白 / 非有限值返回 `null`，`"-0"` 归 `+0`）；
  2. 统一修复全部 12 套组件（`BillableHours`/`ContractorVsEmployee`/`EmployeeBurdenRate`/`EmployeeUtilization`/`ExemptStatus`/`HandymanPricing`/`LawnMowingCost`/`LotteryTax`/`NoTaxOnOvertime`/`PercentToGoal`/`TakeHomePay`/`WorkEfficiency`），顶部增 `if (!window.location.search) return;` 短路、全部数值参数走 `parseQueryNumber` + `!== null` 守卫（保住无参/局部参数默认值，仍支持显式 `?salary=0`），`LawnMowingCost` 同步守卫 `unit` 参数；0 改动 TDK/H1/URL/FAQ/Schema/公式与 `A01` 存量基线；
  3. `scripts/arch-guard.mjs` 新增全仓 0 豁免规则 **`A08`**（带模板插值与字符串/注释掩码，封禁 `Number`/`parseFloat`/`parseInt`/一元 `+` 裸强转 `.get(...)`）；CTO 盲审发现并修补 `UNARY_GET_TAIL_RE` 可选链 `(?:\?\.)?\.` → `\??\.` 正则漏判（`b869558`），补齐可选链夹具，使 `scripts/test-arch-guard.mjs` 扩至 **25/25 夹具 + 14 条 `parseQueryNumber` 运行时单测**。
- **验证凭证**: Worker 自验 `7/7 KILLED` + Playwright 本地 `out/` 12/12 真机默认值全保 + Neon CTO 独立 4 项对抗变异（`CTO-Q1b..Q4`）`4/4 KILLED` 0 残留；复跑 `npm run check`（`tsc 0` / `eslint 0 errors` / `arch-guard PASS 0` / `test-arch-guard 25/25 + 14`）、`npm run build`（`328/328` 静态页 `2.4s`，最大 JS chunk **`219.3 KB`** `224,520 B`）、`npm run guard:all`（`PASS 0`）全绿，`--no-ff` 合入 `master`（`c670002`，回滚基线 `7314c20`）并推送 `origin/master` 触发 Cloudflare Pages 自动部署。


## DEC-064 (2026-12-18): `BL-155` 首页 HTML 瘦身 33.4%、三长页压词 `<=1,800`、联盟 5 页挂卡前置集群与指南 H2 问句化 (`TASK-095`, Commit `d24a0bb`)
- **决策依据**: 依据母舰 `2026-12-18 12:30` 免费 500 分全量体检（`free500_20261218.md` §3），解决首页 HTML 下载 1,834ms 与三页超长词数（`take-home-pay` 3,610、`billing-units` 2,823、`restaurant` 2,908）、`billing-units` 主词收敛、`handyman-pricing` 媒体 4/5、联盟 5 页挂卡前首屏直答与互链以及 `/guides` H2 命中 75%。
- **核心落地**: 按 `DEC-20261217-323` 派 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash max)` 隔离分支交付 `41e4041` → 总管 Neon 盲审合入 `d24a0bb`（回滚基线 `6e57cd3`）并推送上线：首页 61 行业卡+22 快捷卡改 `.industry-chip`/`.home-tool-card` 使 `out/index.html` `236,596 → 157,552 B (-33.4%)` 且 H2/H3 命中 10/10；三页实测压至 `1,765 / 1,746 / 1,511` 词（`take-home-pay` 新增 `selectComparisonRows` 默认 6 州摘要 + 一键展开 51 州）；`handyman-pricing` 新增 `handyman-pricing-formula.svg`；联盟 5 页新增 `PayrollClusterLinks` 与 `Quick Answer`（Title/H1/URL 未动、`rel="sponsored"=0`）；`/guides` H2 问句化 21/21 = 100%。
- **验证凭证**: 总管独立复跑 `npm run check`、`npm run guard:all`（0 findings，最大 JS chunk `219.3 KB`）、`node scripts/verify-bl131-bl135.mjs`（**543 断言 + 16/16 KILLED**）；线上实抓 `/` `157,329 B (chip=True)`、`take-home-pay` / `billing-units` / `restaurant` / `handyman-pricing` / `time-card-with-lunch` / `guides` / `/es (noindex=True)` 全部 `HTTP 200` 且 `rel="sponsored"=0`。


## DEC-065 (2026-12-19): `BL-178 + BL-169` 新建第 63 套件 `/calculator/revenue-per-employee` + 教程层零曝光与 3 处归因错位修内链 (`TASK-096`, Commit `ef057f4`)
- **决策依据**: 依据母舰 `2026-12-19` 早班诊断（教程层 `/guides` 仅 6 曝光且 3 处高排名词归因错位）与 `12:57` 免费 500 分判决（`revenue per employee calculator` KD 15.9 极易 GO、`cost to hire` 月均 10 NO-GO），按 `DEC-20261219-330` 派双擎主力 B `antigravity (gemini-helium-xhigh)` 隔离施工。
- **核心落地**: 隔离分支 `feat/bl178-bl169` 交付 `c3b5ea8` → 总管 Neon 盲审合入 `ef057f4`（回滚基线 `a8e126f`）推送上线：新增 `/calculator/revenue-per-employee`（纯数学库 `revenuePerEmployee.ts` + `NumericInput` + `parseQueryNumber` + 5 行业基准 + CSV + 8 FAQ 1:1 `FAQPage`），先收敛 `/calculator/employee` 同名模块为摘要+内链防争词；6 张高曝光工具页补上下文内链至 `/guides` 并在 guides 补 3 个直答块；补齐 `productivity-percentage`→`physical-therapy` 及首页→`logistics` UPH / `snf-productivity` 锚文本，严守 13 老页 Title/H1 零改动、`/es noindex`、0 `rel="sponsored"`。
- **验证凭证**: `npm run check` / `npm run guard:all` 0 findings、`test:guard`（25 夹具 + 14 + 51 单测）、SOP-13 变异 **`7/7 KILLED`** 0 残留、`next build 333/333`、首页 `158,685 B`、最大 chunk `219.3 KB`、`site_release_gate.py --site 04` PASS、线上直抓 6 路全 `200`（`revenue-per-employee` `212,082 B faq=True numInput=True spons=0`、`sitemap.xml hasNew=True`），登记 `growth.db #373–#375`。


## DEC-066 (2026-12-20): `BL-203 + BL-189` 新建第 64–65 套件 `/calculator/biweekly-time-card` & `/calculator/biweekly-payroll` + `physical-therapy`/`sales` 纯增量直答 (`TASK-097`, Commit `6fbf148`)
- **决策依据**: 依据母舰 `2026-12-20` 免费 500 分全进攻首战判决（`free500_20261220.md` §4：`biweekly time card calculator` KD 16.4 / 1,300、`biweekly timesheet calculator` KD 2.2、`biweekly payroll calculator` KD 9.1 / 6,600 三词 GO；`physical-therapy` 99 A 448 曝光与 `sales` 98 A 358 曝光不改 Title 只补直答与内链），按 `DEC-20261219-330` 派双擎主力 B `antigravity (gemini-helium high)` 隔离施工。
- **核心落地**: 隔离分支 `feat/bl203-biweekly-and-bl189` 交付 `5faa65e`（31 文件）→ 总管 Neon 盲审并独立加注 2 项对抗变异 `--no-ff` 合入 `master`（`6fbf148`，回滚基线 `0e1cd21`）推送上线：① 新增 `/calculator/biweekly-time-card`（`src/lib/biweeklyTimeCard.ts` FLSA 两周各自独立按 40h 计加班、跨午夜/午休夹紧/双倍加班/RFC 4180 CSV/8 FAQ 1:1）；② 新增 `/calculator/biweekly-payroll`（`src/lib/biweeklyPayroll.ts` 复用 2026 联邦税档与 FUTA 常量，支持 26/27 期年薪与 FLSA 时薪双模、401k vs Section 125 FICA 分口径及雇主 FICA/FUTA 总成本、CSV/8 FAQ 1:1）；③ 零改 Title/Desc/H1/URL 为 `physical-therapy` 与 `sales` 补首屏直答卡、1:1 FAQ 与上下文内链；严守 `/es noindex`、0 `rel="sponsored"`。
- **验证凭证**: `npm run check` / `npm run guard:all` 0 findings、`test:guard`（25 夹具 + 14 + 51 + 63 新断言）、SOP-13 变异 **`10/10 KILLED`**（Worker 8/8 + CTO 2/2）0 残留、`next build 343/343`、最大 chunk `219.26 KB`、`site_release_gate.py --sites 04` PASS、线上 5 路直抓 `HTTP 200`（`biweekly-time-card 215,502 B`、`biweekly-payroll 205,220 B`、`physical-therapy 240,265 B`、`sales 264,119 B`、`/es noindex`），登记 `growth.db #400–#403`。

## DEC-067 (2026-12-21): `BL-212` 收口 `employee productivity calculator` 三页分食（首屏直答卡 + FAQ 1:1 + 权重内链集中）(`TASK-098`, Commit `e5c0c20`)
- **决策依据**: 母舰 `2026-12-21` 早班 GSC 28d 实测该词 381 曝光 / 0 点击，被三页分食（首页 #18.0 / `/calculator/employee` #57.7 / `/calculator/productivity-percentage` #76.7）；专页 Title/H1/canonical/sitemap 均已对齐，病根是内链与权重未向专页集中。
- **核心落地**: 隔离分支 `feat/bl212-employee-cannibalization` 交付 `2340686` → 母舰 dsh 总管盲审后 `--no-ff` 合入 `master`（`e5c0c20`，回滚基线 `a040383`）推送上线：新增 `EmployeeProductivityAnswerCard.tsx`（SSR 直答卡）；`EmployeeProductivitySeoContent.tsx` FAQ 改为 `employeeFaqs` 单源渲染 + `ProductivityClusterLinks` 互链；首页与 `productivity-percentage` 各补锚文本内链（零改 Title/H1/URL）；`labor` 修正失实描述并补链。
- **验证凭证**: `npm run check` / `npm run guard:all` 0 findings、`test:guard` 36 条 BL-212 断言、SOP-13 变异 **6/6 KILLED**（Worker 交付）、`next build` 342 页、最大 chunk `224,520 B`、`site_release_gate.py --sites 04` PASS、线上 4 路 200 复验、`growth.db #429–#432`、IndexNow 4 URL 200。

## DEC-068 (2026-12-26): `BL-293` Part C 修复 `/calculator/overtime-pay` 首屏原始 HTML GEO 缺口（纯服务端零 JS `free / no signup` 事实句）(`TASK-099`, Commit `0cb97bc`)
- **决策依据**: 母舰 `2026-12-25` 原始 HTML GEO 只读实抓（`2026-12-25-p1p2-empirical-audit.md` §1）发现 `/calculator/overtime-pay` 首屏 0 处 `free` / `no signup` 表述（全页仅页脚 1 处），AI 爬虫无法从首屏读取免费无注册事实。
- **核心落地**: 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash max)` 在隔离分支 `feat/bl293-overtime-geo` 交付 `30f7650` → 总管 Neon 盲审 `--no-ff` 合入 `master`（`0cb97bc`，回滚基线 `7f432b2`）并推送 `origin/master` 触发 Cloudflare Pages 自动部署：新增纯服务端组件 `OvertimePayGeoNote.tsx`（0 客户端 JS）仅对 `slug === "overtime-pay"` 在 Hero 副标题下注入 SSR 事实句；抽离 `scripts/guard-html-assertions.mjs` 使 `scripts/test-arch-guard.mjs` 从 864 行压回 760 行（≤800）；Title/H1/canonical/URL/FAQ 零改动，`rel="sponsored"=0`，`/es noindex` 完好。
- **验证凭证**: `npm run check` / `npm run guard:all` 0 findings、`test:guard` 新增 18 条 `BL-293` 断言、SOP-13 变异 **`14/14 KILLED`**（11 产物 + 3 源码重建，0 残留）、`next build` 342 页、最大 chunk `224,520 B`、`site_release_gate.py --sites 04` PASS、线上直抓 `HTTP 200` 命中 `data-geo-note="overtime-pay"`。


## DEC-069 (2026-12-28): `BL-317` 04 号站 3 张老商业页绿灯 5 件套手术（首页 48→66 + `sales` #1.56 急救 + `lunch-break` 预设与对比表）(`TASK-100`, Commit `7b666ba`)
- **决策依据**: 承接母舰 `surgery_20261227.md` §一与老板 Item #63 `HYP-002`（`DEC-20261228-340`），04 站三页均 `recent_title_edit_5d=false`：首页 4+2 处工具数文案滞后（`48` vs `industries.json` 66 套）且 CTR 0.22%；`/calculator/sales` 排 #1.56 却 64 展 0 点击；`/calculator/productivity-with-lunch-break` 排 #7.7 缺按分钟一键预设与治疗师算例。
- **核心落地**: 按 `DEC-20261221-332` 派双擎主力 A 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash max)` 隔离分支交付 `e6e35df`（28 文件，均 `<=800` 行）→ 总管 Neon 独立盲审与 2 项对抗变异 `--no-ff` 合入 `master`（`7b666ba`，回滚基线 `eb00655`）：① `/` 6 处 `48→66` 对齐 + Therapy H2 + 3 条 1:1 FAQ + 5 强页入链 + 3 处旧断言同步；② `/calculator/sales` 问句 H1 + 新 Title/Desc + 30 秒直答卡 + 3 组团队预设 + 对比表 + CSV 导出（`src/lib/salesProductivityCsv.ts`）+ 2 条 1:1 FAQ + 5 强页入链；③ `/calculator/productivity-with-lunch-break` 新 Title/Desc + 30/45/60 分钟预设 + Therapist H2 算例 + 3 行对比表 + 3 条 1:1 FAQ + 5 强页入链。0 新页/0 删页/`rel="sponsored"=0`/`/es noindex` 完好。
- **验证凭证**: `npm run check` / `npm run guard:all` 0 findings、`test:guard` 新增 `runBl317Tests` 115 条断言、SOP-13 变异 **`10/10 KILLED`**（Worker 8/8 + CTO 2/2 0 残留）、`next build` 343 页、最大 chunk `219.26 KB`、线上直抓 3/3 `HTTP 200` 生效（`stale48=0`、`spon=0`）、登记 `growth.db #646–#648`（14d 复盘至 `2027-01-11`）。

## DEC-070 (2026-12-28): `BL-319` 04 号站 3 张零重叠老商业页绿灯 5 件套手术（`snf-productivity` + `commercial-cleaning-pricing` + `logistics`）(`TASK-101`, Commit `2e291d8`)
- **决策依据**: 承接母舰 12-28 11:45 动态操盘班 `surgery_20261228.md` §一（零重叠 `BL-317`，三页 `recent_title_edit_5d=false`）：`/calculator/snf-productivity` #4.07 零点击冲前 3；`/calculator/commercial-cleaning-pricing` 15d 0 曝光（KD 0/0.1，顶出价 `$8.84`）需补 `Cost`/`Bid` 词形与 `HowTo` 破冰；`/calculator/logistics` #7.8 零点击补 SSR UPH 公式卡与 KD 0/4.3 词群。
- **核心落地**: 按 `DEC-20261221-332` 50/50 派双擎主力 B `antigravity (gemini-helium-xhigh)` 隔离分支交付 `3d96ecb`（30 文件，均 `<=800` 行）→ 总管 Neon 独立盲审与 2 项对抗变异 `--no-ff` 合入 `master`（`2e291d8`，回滚基线 `7b666ba` / `eb00655`）并推送 `origin/master` 触发 Cloudflare Pages 自动部署：① `/calculator/snf-productivity` 新 Title/Desc + 3 组 SNF/PDPM 预设 + PT/OT/SLP 例表 + 2 条 1:1 FAQ + 5 强页入链；② `/calculator/commercial-cleaning-pricing` Title 补 `Pricing & Cost` + 3 行业预设 + Bid H2/Janitorial H3 + 3 步 `HowTo` JSON-LD + 5 强页入链；③ `/calculator/logistics` 新 Title/Desc + SSR `LogisticsUphAnswerCard.tsx` + Warehouse Productivity & Pick Rate H2 + 2 条 1:1 FAQ + 5 强页入链。0 新页/0 删页/`rel="sponsored"=0`/`/es noindex` 完好。
- **验证凭证**: `npm run check` / `npm run guard:all` 0 findings、`test:guard` 新增 `runBl319Tests` 117 条断言（全套 25 夹具 + 14 + 51 + 63 + 36 + 18 + 115 + 117 全绿）、SOP-13 变异 **`10/10 KILLED`**（Worker 8/8 + CTO 2/2 0 残留）、`next build` 343 页、最大 chunk `219.26 KB`、线上直抓 6/6 + `/es` 全 `HTTP 200` 生效（`HowTo=True`/`UPHCard=True`/`spon=0`/`noindex=True`）、IndexNow 6 URL `200`、`site_release_gate --all-active` `5/5 PASS`、登记 `growth.db #649–#651`（14d 复盘至 `2027-01-11`）。

## DEC-071 (2026-12-28): Item #74 老板拍板 R1 新建并上线 `/calculator/pto-payout`（休假折现计算器）+ 全站动态工具计数真源 (`TASK-102`)
- **决策依据**: 老板在 Item #74 正式批准 04 号站本周新增 R1 `/calculator/pto-payout`（`pto payout calculator`，月均 880 / CPC `$9.82–$9.83` / KD `10.2`，占本周限速 `1/3`），严禁新建 R2（`sales commission calculator`）。
- **核心落地**:
  1. 新增纯计算层 `src/lib/ptoPayout.ts`（时薪/年薪 `÷ 2,080`、小时/天数切换、可选联邦补充税 22%/州税/FICA 估算、负数/0/NaN/Infinity 安全兜底、CSV 与分享查询）、`<NumericInput />` + `parseQueryNumber` 客户端套件 `PtoPayoutCalculator.tsx`、SSR 首屏直答 `PtoPayoutAnswerCard.tsx` 与权威指南 `PtoPayoutSeoContent.tsx`（规划估算免责声明、`pto-payout-formula.svg`、3 步 HowTo、美国州级差异客观常识提示、速查表、7 条 1:1 FAQ）；
  2. JSON-LD 完整输出 `SoftwareApplication` + `HowTo`(3步) + `BreadcrumbList` + `FAQPage`(7问 1:1)；接入 `sitemap.xml`、`llms.txt`、`Footer.tsx`、`PayrollClusterLinks.tsx` 与 5 张强相关老页（`pto-accrual`/`overtime-pay`/`take-home-pay`/`biweekly-payroll`/`paid-sick-leave`）精准锚文本内链；
  3. 导出 `LIVE_CALCULATOR_COUNT = Object.keys(INDUSTRY_SUITE_META).length`（`=66`）并接入 `src/app/page.tsx`、`HomeSeoContent.tsx`、`Footer.tsx` 杜绝过期硬编码计数（首页渲染 Title 维持 `Productivity Calculator: 66 Free Tools, No Signup` 零抖动）。
- **验证凭证**: `next build 348/348`、`npm run check` / `npm run guard:all` 0 findings、`test:guard` 新增 `scripts/guard-pto-payout-tests.mjs` 105 条断言全绿、SOP-13 运行态变异 **`8/8 KILLED`**（M3 捕获负工时掩蔽盲区并补强单测复测全杀，SHA-256 0 残留）、最大 chunk **`219.26 KB`**、`rel="sponsored"=0`、`/es` `noindex` 完好；回滚基线 `2e291d8` / `5f243cc`。


## DEC-072 (2026-12-29): `BL-322` 04 号站 3 张全新非重叠老商业页绿灯 5 件套手术（`time-efficiency` + `employee-burden-rate` + `productivity-percentage`）(`TASK-103`, Commit `2ec4229`)
- **决策依据**: 承接母舰 12-29 11:45 动态操盘班 `surgery_20261229.md` §一（零重叠 `BL-317`/`BL-319`，三页均 `recent_title_edit_5d=false`）：`/calculator/time-efficiency` #6.8 零点击冲前 3（KD 2.6/2.8）；`/calculator/employee-burden-rate` 上线 13 天 0 曝光（KD 3.3 / CPC `$4.22–$18.96` ↑62%，同源 `payroll burden` KD 2）；`/calculator/productivity-percentage` #9.4 零点击且与 `/`/`employee`/`lunch-break` 4 页内耗。严守 0 新页、0 `/es` 触碰、0 `body_gap` 漏词夹带。
- **核心落地**: 按 `DEC-20261221-332` 派 0 积分 `dsh (wb-proxy/deepseek-v4.1-flash max)` 隔离分支交付 `b8febc2`（27 文件，均 `<=800` 行）→ 总管 Neon 独立盲审与 3 项对抗变异 `--no-ff` 合入 `master`（`2ec4229`，回滚基线 `a1cf1c7`）并推送 `origin/master` 自动部署 Cloudflare Pages：① `/calculator/time-efficiency` 新 Title/Meta + 3 场景一键预设 + `Time Efficiency Formula & Worked Examples`（含 `>100%` 解读）+ 分工收敛 + 5 强页入链；② `/calculator/employee-burden-rate` 新 Title/Meta + 3 行业一键预设 + `Payroll Burden Calculator` H2 与 22%/28%/35% 全负担时薪对照表 + 2 条 1:1 FAQ（8→10）+ 5 强页入链；③ `/calculator/productivity-percentage` 新 Title/Meta + `(Actual Output ÷ Target Output) × 100` 首屏直答与分工声明 + `2026 Industry Productivity % Benchmarks` 基准表 + 5 强页入链。
- **验证凭证**: `npm run check` / `npm run guard:all` 0 findings、`test:guard` 新增 `runBl322Tests` 240 条断言全绿、SOP-13 变异 **`14/14 KILLED`**（Worker 11/11 + CTO 3/3 0 残留）、`next build 348/348`、最大 chunk `219.26 KB`（`224,520 B`）、0 `body_gap` 夹带、`rel="sponsored"=0`、`/es noindex` 完好、线上 7/7 路 `HTTP 200` 实抓生效、IndexNow 5 URL `200`、`site_release_gate --sites 04 PASS`、登记 `growth.db #660–#662`（14d 复盘至 `2027-01-12`）。


## DEC-073 (2026-12-29): `BL-324` 五页正文漏词补齐 + `BL-325` 老板特批新建 3 套计算器（`bonus-tax` / `mileage-reimbursement` / `severance-pay`）与动态真源 `66 → 69` (`TASK-104`)
- **决策依据**: 承接老板 2026-12-29 14:39 拍板（`BL-324` 补 04 五页低样本漏词且严守不改 Title、禁补 6 组拦截词；`BL-325` 本周特批上限放宽至 4 页，补齐 R1 `bonus tax calculator` 22,200/月、R2 `mileage reimbursement calculator` 6,600/月、R3 `severance pay calculator` 2,400/月）。
- **核心落地**:
  1. `BL-324`：仅在正文自然补 1 次漏词且锁定 4 个内页 Title 逐字节不变、首页 Title 仅随动态真源 `LIVE_CALCULATOR_COUNT` 由 66 升至 69（`/` 补 `productivity calculation`、`logistics` 补 `warehouse units per hour benchmark`、`productivity-with-lunch-break` 补 `therapy productivity calculator with lunch`、`productivity-percentage` 补 `therapist productivity calculator with lunch`、`time-efficiency` 补 `efficiency calculator time`），严格零夹带 6 组拦截词。
  2. `BL-325`：按 `pto-payout` / TASK-102 规范交付 3 套纯计算层（`bonusTax.ts` / `mileageReimbursement.ts` / `severancePay.ts`，费率口径全部实时核对 IRS.gov 官方 Notice 2025-5 / Notice 2026-10 / Announcement 2026-11 / Notice 2027-2 与 Pub. 15 §7）、3 套 `<NumericInput />` + `parseQueryNumber` 客户端套件、3 张 SSR 直答卡、3 份 800×400 SVG、3 份 7 问 1:1 FAQ + SoftwareApplication/HowTo/BreadcrumbList JSON-LD、15 条强页入链与 `sitemap.xml`/`llms.txt`/`Footer`/`PayrollClusterLinks` 接线；动态真源 `LIVE_CALCULATOR_COUNT` 自动由 `66 → 69`。
- **验证凭证**: `next build 363/363`、`npm run check` / `guard:all` 0 findings、`test:guard` 新增 `scripts/guard-bl324-bl325-tests.mjs` 235 条断言全绿、SOP-13 运行态变异 **`11/11 KILLED`**（SHA-256 0 残留）、最大 chunk **`219.26 KB`**（`224,520 B`）、`rel="sponsored"=0`、`/es noindex` 完好；回滚基线 `cf346d9` / `2ec4229`。


## DEC-074 (2026-12-29): Wave 1A GEO 品牌消歧（`ProductivityCalculator.work`）与 Bing #1 冠军页 `/calculator/logistics` AI 易摘录四件套加固 (`TASK-105`)
- **决策依据**: 依据 `2026-12-28-a2-unlogged-geo-audit.md` 未登录 ChatGPT/Bing 实测：04 站在 Bing 拿下 `uph warehouse productivity calculator` #1 与 `best free productivity calculator online no signup` #2，但 ChatGPT 推荐与品牌实体被同名不同后缀竞品 `productivitycalculator.co` 撞名截流；需在不改动任何锁定老页 Title/H1 且保留今日 BL-324/BL-325 成果前提下完成全站品牌消歧与冠军页 SSR 易摘录加固。
- **核心落地**:
  1. 品牌消歧：新建 `src/lib/brand.ts` 单一真源，全站统一 `ProductivityCalculator.work`（`layout.tsx` 单块输出 `WebSite` + `Organization` JSON-LD 含 `alternateName`/`url`/`contactPoint`/独立声明；同步 `Header`/`Footer`/`og:site_name`/计算器与指南 `publisher`/`privacy`/`terms`/`public/llms.txt`）；`/about` 新增 `Independent Brand Notice` 区块逐字声明 `ProductivityCalculator.work is an independent tool suite and is not affiliated with productivitycalculator.co.` 并顺修标题双后缀。
  2. `/calculator/logistics` 四件套加固：严格保持 Title (`UPH Calculator: Warehouse Units Per Hour & Pick Rate (Free)`)、H1 (`UPH Calculator (Units Per Hour)`) 逐字节不变并保留 BL-324 `warehouse units per hour benchmark`；强化 SSR `LogisticsUphAnswerCard.tsx`（一句话定义 + `UPH = Total Units ÷ Total Labor Hours` 与 `960 ÷ 8 = 120 UPH` 算例 + `Labor Cost per Order` 公式 + 4 档语义 HTML `<table>` 行业基准示例表）；合并 UPH 定义 FAQ 至单一 `FAQPage`（9/9 与可见 HTML 1:1，前 3 条 `<details open>` SSR 展开，零重复 JSON-LD 块）。
- **验证凭证**: `next build 363/363`、`npm run check` / `guard:all` 0 findings、`test:guard` 新增 `scripts/guard-geo-wave1-tests.mjs` 118 条断言全绿、SOP-13 运行态变异 **`10/10 KILLED`**（M6 捕出 `<head>` 扫描盲区后收紧 `mainOf` 剥离 `<head>` 并复测 10/10 全杀，SHA-256 0 残留）、最大 chunk **`219.26 KB`**、`rel="sponsored"=0`、`/es noindex` 完好；回滚基线 `e58717f`。


## DEC-075 (2026-12-29): HYP-016 04 号站 AdSense 改造为客户端 3 门禁加载 + `arch-guard` A09 永久护栏 (`TASK-106`, Code Commit `703c401`)
- **决策依据**: 2026-12-29 HYP-016 只读审计实锤 `src/app/layout.tsx:95-99` 全局无条件静态加载 `adsbygoogle.js`（`ca-pub-5918682936014293`），导致 362/362 静态 HTML（含 404/noindex/协议页/`*.pages.dev`/`localhost`/自动化爬虫）均向 Google 发广告请求，存在 AdSense 无效流量限流风险；老板在 Item #87 拍板改为客户端 3 门禁受控加载。
- **核心落地**:
  1. 移除 `src/app/layout.tsx:95-99` 无条件静态 `<script>`，挂载轻量子组件 `src/components/AdSenseLoader.tsx`（风格对齐 `AnalyticsBootstrap.tsx`，`usePathname()` 驱动 SPA 路由重评估）。
  2. 抽离零依赖纯门禁层 `src/lib/adsenseGate.ts`，全部 3 门禁 + 防重复通过后才注入 `<script async data-adsense-loader="1" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5918682936014293" crossorigin="anonymous">`：① `NODE_ENV === "production"`；② 严格白名单 `productivitycalculator.work` / `www.productivitycalculator.work`；③ 扫描全部 `<meta name="robots">`（实证兼容 Next.js `404.html` 同时存在 `noindex` 与 `index, follow` 双标签）+ 路径黑名单 `/privacy`/`/terms`/`/404`/`/_not-found`/`/500` + `navigator.webdriver === true` + `document.visibilityState === "prerender"` + DOM 查重防重复注入。
  3. `scripts/arch-guard.mjs` 新增永久规则 **A09**（封禁 `layout.tsx` 与 `out/**/*.html` 静态 `adsbygoogle.js`、校验 `public/ads.txt:1` 与 `out/ads.txt:1`、`out/404.html` `noindex` 及 3 门禁要素齐全），`scripts/guard-adsense-gate-tests.mjs` 补齐 97 条断言。
- **验证凭证**: `next build 363/363`、`npm run check` / `guard:all` 0 findings、`test:guard` 97 条 AdSense-Gate 断言全绿、SOP-13 变异 **`8/8 KILLED`**（SHA-256 0 残留）、最大 chunk `219.26 KB`；线上 `703c401` 无 JS 5 路均 0 静态 `adsbygoogle.js` 且 `/ads.txt` 200 完好；`ego-browser` Profile 1 双视口实证 `webdriver=true`（`1440×900` & `390×844`）与 `/privacy`/`/es`/`404` 均 0 `googlesyndication.com` 请求、0 console error、0 溢出，正常访问 `/` 单次注入 `data-adsense-loader="1"`；回滚基线 `fbd6327`。


## DEC-076 (2026-12-30): 04 号站 PVUV 统计探针迁移至哥飞线上版 `www.pvuv.ai` (`bi4TZ67e`) + 隐私披露与 363 页零残留构建守卫 (`TASK-107`, Code Commit `11d7cec`)
- **决策依据**: 承接母舰 `DEC-20261230-343`（冻结自部署 `st-analytics.win v0.1.0`，主力站全迁哥飞线上版 `www.pvuv.ai` 获取前端真实报错 `/errors`、原生 404 榜、真假爬虫 IP 核验与流量撮合资质）。
- **核心落地**:
  1. `src/app/layout.tsx` 将 `<head>` 探针由 `https://st-analytics.win/f.js` / `FTQtoiYB` / `https://in.st-analytics.win` 切换为 `https://www.pvuv.ai/f.js` / `bi4TZ67e` / `https://in.pvuv.ai`；`src/lib/analytics.ts` 保持 `window.pvuv` 事件队列不变仅更新注释；
  2. `src/app/privacy/page.tsx` 与 `src/app/_META.md`、`src/app/privacy/_META.md` 同步将隐私披露与元数据更新为 `pvuv.ai`；
  3. `scripts/guard-adsense-gate-tests.mjs` 新增 5 条永久构建产物断言：全仓 363 页 HTML 零 `st-analytics.win` / `FTQtoiYB` 残留、`out/index.html` 挂载 `bi4TZ67e` 与 `www.pvuv.ai/f.js` / `in.pvuv.ai`、`out/privacy.html` 披露 `pvuv.ai`。
- **验证凭证**: `next build 363/363`、`npm run check` / `guard:all` 0 findings、`test:guard` 102 AdSense-Gate & PVUV 断言全绿、SOP-13 运行态变异 **`5/5 KILLED`**（SHA-256 0 残留）、母舰 `radar_pvuv.py` 自动优先路由 `productivitycalculator.work → bi4TZ67e`（`FTQtoiYB` 保留查历史）；回滚基线 `dc0ebd2`。


## DEC-077 (2026-12-30): `BL-327` 04 号站 3 张 0 曝光老商业页绿灯 5 件套手术（`pressure-washing-pricing` + `shift-differential` + `no-tax-on-tips`）(`TASK-108`, Merge Commit `7eb1445`)
- **决策依据**: 承接母舰 12-30 11:45 动态操盘班 `surgery_20261230.md` §一（零重叠 `BL-317/319/322/324/325`，3 页均 `recent_title_edit_5d=false`，晚班补单消化因 `autopilot_precheck.py` 严匹配 `READY` 被午班跳过的合法绿灯高 ROI 单）：`/calculator/pressure-washing-pricing` 15d 0 展（KD 1.7）；`/calculator/shift-differential` 18d 0 展（KD 19.8）；`/calculator/no-tax-on-tips` 17d 0 展且距 1 月报税峰 `4,400/月` 仅 2 天（KD 11.5）。严守 0 新页、0 `/es` 触碰、0 `body_gap` 漏词夹带、0 动 `AdSenseLoader` / `LIVE_CALCULATOR_COUNT=69`。
- **核心落地**: 派 `antigravity (gemini-helium-xhigh)` 在隔离分支 `feat/bl327-site04-surgery` 交付 `d6de4c2`（29 文件均 `<=800` 行，抽离 3 份纯计算模块 `src/lib/{pressureWashingPricing,shiftDifferential,noTaxOnTips}.ts`）→ 总管 Neon 独立盲审与 2 项对抗变异（AM1 破 `$25K` 封顶、AM2 破首页精确锚链）全杀后 `--no-ff` 合入 `master`（`7eb1445`，回滚基线 `4b5434c`）并推送 `origin/master` 自动部署 Cloudflare Pages：① 3 页新 Title/H1、场景一键预设、2026–2027 速查表与 1:1 `FAQPage` Schema；② 15 条精确锚文本站内强页入链全接入；③ 新增 `scripts/guard-bl327-tests.mjs` 179 条运行时与构建 HTML 永久断言。
- **验证凭证**: `next build 363/363`、`npm run check` / `guard:all` 0 findings、`test:guard` 含 `179 BL-327` 全绿、SOP-13 变异 **`12/12 KILLED`**（Worker 10/10 + CTO 2/2，0 残留）、最大 chunk `219.26 KB`、`rel="sponsored"=0`、`/es noindex` 与 `A09` 完好。


## DEC-078 (2026-12-30): `Item 115 · Y2+Y4+Y5` 04 号站 4 页自然正文漏词补齐 (`TASK-109`, Code Commit `56edf4e`)
- **决策依据**: 依据老板拍板（「补齐这 5 组正文漏词，不动 Title」）与母舰只读账本 `research/gefei_ops/free500_20261230.md` §1。严格不动 4 页 Title、H1、Meta Description、URL、计算公式、JSON-LD 结构、`LIVE_CALCULATOR_COUNT=69`、`AdSenseLoader.tsx`（3 门禁）及既有 BL-324 / GEO Wave 1A 文案；0 新建页、0 删页、0 命中拦截词（`snf-productivity`/`ppd`/荷语词等）。
- **核心落地**:
  1. Y2 `/calculator/logistics`（`LogisticsProductivitySeoContent.tsx`）：公式导语融入 `how to calculate UPH`、`UPH calculation`、`units per hour calculator`（各 1 次）。
  2. Y4 `/calculator/time-efficiency`（`TimeEfficiencySeoContent.tsx`）：定义段与班次利用率卡分别融入 `time efficiency online`、`efficiency calculator hours`（各 1 次）。
  3. Y5 按语义零互抢分配：`/calculator/productivity-percentage`（`ProductivityPercentageSeoContent.tsx`）公式卡融入 `calculate productivity rate`（1 次）；`/calculator/productivity-with-lunch-break`（`ProductivityLunchBreakSeoContent.tsx`）导语融入 `non productive time calculation`（1 次）。
  4. 守卫同步：`scripts/guard-html-assertions.mjs` 将 `runBl322Tests` 中 `time efficiency online` / `calculate productivity rate` 改为精确单页豁免（其余页继续拦截），新增 `runItem115Y245Tests`（+105 条构建产物 SSR 断言，挂入 `scripts/test-arch-guard.mjs` 唯一入口）。
- **验证凭证**: `next build 363/363`、`npm run check` / `guard:all` 0 findings、SOP-13 变异 **`8/8 KILLED`**（SHA-256 0 残留）、最大 chunk `219.26 KB`、推送 `origin/master`（`56edf4e`，回滚基线 `4023dba`）触发 Cloudflare Pages 上线、4/4 线上无 JS HTTP 200 生效且 0 静态 `adsbygoogle.js`、IndexNow 4 URL `HTTP 200`、`site_release_gate.py --sites 04` PASS、`ego-browser` Profile 1 双视口 8/8 0 横向溢出 0 console error。


## DEC-079 (2026-12-31): `BL-336` 04 号站 3 张 0 曝光老商业页绿灯 5 件套手术（`pto-accrual` + `no-tax-on-overtime` + `dimensional-weight`）(`TASK-110`, Merge Commit `e499aed`)
- **决策依据**: 承接母舰 12-31 11:45 动态操盘班 `surgery_20261231.md` §一（零重叠既有手术单，3 页均无 5 天 Title 锁，晚班补单消化因 `autopilot_precheck.py` 严匹配 `READY` 被午班跳过的合法绿灯高 ROI 单）：`/calculator/pto-accrual` 19d 0 展（4,400/月、4–5 月峰 8,100、KD 22.3）；`/calculator/no-tax-on-overtime` 18d 0 展且线上缺导出按钮 `export=False`（1 月报税峰 74,000）；`/calculator/dimensional-weight` 15d 0 展（1,600→1,900/月、CPC `$11.01`）。严守 0 新页、0 `/es` 触碰、0 `body_gap` 漏词夹带、0 动 `AdSenseLoader` / `LIVE_CALCULATOR_COUNT=69`。
- **核心落地**: 派 `antigravity (gemini-helium-xhigh)`（`ctx_b839be5f2f78`）在隔离分支 `feat/bl336-site04-surgery` 交付 `d37e83e`（27 文件均 `<=783` 行，抽离纯计算模块 `src/lib/{ptoAccrual,noTaxOnOvertime}.ts` + `CopyFormulaButton.tsx` 并复用 `dimensionalWeight.ts` `resolveDivisor` 单一真源）→ 总管 Neon 独立盲审与 2 项对抗变异（AM1 破 `$12,500` Single 上限、AM2 破 `/calculator/logistics` 精确入链锚文本）全杀后 `--no-ff` 合入 `master`（`e499aed`，回滚基线 `f246fa0`）并推送 `origin/master` 自动部署 Cloudflare Pages：① 3 页新 Title/H1、场景预设、CSV/打印导出、4 承运商 DIM 速查表、Excel 公式复制与合规免责；② 15 条精确锚文本站内强页入链全接入；③ 新增 `scripts/guard-bl336-tests.mjs` 212 条永久断言。
- **验证凭证**: `next build 363/363`、`npm run check` / `guard:all` 0 findings、`test:guard` 含 `212 BL-336` 全绿、SOP-13 变异 **`13/13 KILLED`**（Worker 11/11 + CTO 2/2，SHA-256 0 残留）、最大 chunk `219.26 KB`（`224,520 B`）、`rel="sponsored"=0`、`/es noindex` 与 `A09` 完好。


## DEC-080 (2026-12-31): `Item 120 · Y3+Y5` 04 号站 3 页残余自然正文漏词补齐 (`TASK-111`, Code Commit `f9c2929`)
- **决策依据**: 依据老板拍板（「5 组全部自然补齐（推荐，不动 Title）」）与母舰只读 `research/gefei_ops/free500_20261231.md` §2。严格保持 3 页 Title、H1、Meta Description、URL、Canonical、JSON-LD 哈希、计算公式、`AdSenseLoader.tsx` 3 门禁、`public/ads.txt:1` 及既有 BL-324 / BL-336 / Item 115 正文逐字节不变；0 新建页、0 删页、0 编造 tracker 软件功能、0 拦截词。
- **核心落地**:
  1. Y3 `/calculator/productivity-percentage`（`ProductivityPercentageSeoContent.tsx`）：公式双卡下方自然补 1 句含 `how to calculate productivity percentage` 与 `productivity calculation`（各 1 次）；核重确认姐妹页 `/calculator/productivity-with-lunch-break` 已含昨日 Item 115 Y5b 写入的 `non productive time calculation`（`ProductivityLunchBreakSeoContent.tsx:29`），严格不重复写入防互抢。
  2. Y5 `/calculator/logistics`（`LogisticsProductivitySeoContent.tsx`）：Pick Rate 段后自然补 1 句含 `warehouse labor productivity` 与 `units per hour warehouse`（各 1 次，纯概念对比）。
  3. Y5 `/calculator/time-efficiency`（`TimeEfficiencySeoContent.tsx`）：双卡后自然补 1 句含 `time efficient`（1 次，纯概念对比）。
  4. 守卫同步：`scripts/guard-html-assertions.mjs` 将 `runBl322Tests` 中 `productivity calculation` 收窄为 `label !== "productivity-percentage"` 精确豁免（保持 783 行）；新增 `scripts/guard-item120-tests.mjs`（215 行，120 条断言，精确 `=== 1` / 互斥 `=== 0` / 拦截词 `=== 0` / TDK & JSON-LD 结构锁定 / `ads.txt` & 0 静态 `adsbygoogle.js`）并接入 `scripts/test-arch-guard.mjs`（782 行）。
- **验证凭证**: `next build 363/363`、`tsc`/`eslint` 0 err、`arch-guard`/`guard:all` 0 findings、`test:guard` 含 `+120 Item120-Y35` 全绿、JSON-LD 与 `AdSenseLoader.tsx`/`public/ads.txt` SHA-256 零变动、SOP-13 变异 **`9/9 KILLED`**（SHA-256 0 残留）、最大 chunk `219.26 KB`（`224,520 B`）。代码提交 `f9c2929`（回滚基线 `a966ecd`）；首轮 CF 构建 `561712ba-b32e-4987-bc81-451c8a631fa0` 报 `failure`，本记忆提交用于单次重试部署，待线上验收后补记结果。


## DEC-081 (2027-01-01): `BL-341` 04 号站 3 张高曝光低/零点击老商业页绿灯 5 件套手术（`billing-units` + `cleaning-services` + `video-production`）(`TASK-112`, Merge Commit `38e62fb`)
- **决策依据**: 承接母舰 `2027-01-01` 11:45 动态操盘单 `surgery_20270101.md` §一（零重叠既往手术单，3 页均无 5 天 Title 锁，晚班补单消化白天遗留合法绿灯高 ROI 单）：`/calculator/billing-units`（S3 `585/1/#13.1`、`KD 0`、`#1` 仅 179 词）、`/calculator/cleaning-services`（S3 `478/3/#14.9`、已排 `#2` 冲 `#1`、`#1` 巴西站 DR 0）、`/calculator/video-production`（S3 `435/0/#14.8`、`KD 13.6`、`CPC $2.94–$13.05`）。严守 0 新页、0 动受锁首页 `/`、0 `/es` 触碰、0 `body_gap` 漏词夹带、0 动 `AdSenseLoader`/`public/ads.txt`/`LIVE_CALCULATOR_COUNT=69`。
- **核心落地**: 按 `DEC-20261230-342` 三擎分工派 `antigravity (gemini-helium-xhigh)`（`ctx_994cd5f97e3b`）在隔离分支 `feat/bl341-site04-surgery` 交付 `559ce26`（26 文件均 `<=800` 行，新增纯计算模块 `src/lib/{billingUnits,cleaningServices,videoProduction}.ts` 并将 `VideoProductionCalculator.tsx` 从 `833` 行瘦身至 `602` 行脱离 A03 棘轮、全量清零裸 `<input type="number">`、顺修 `CleaningServicesProductivitySeoContent.tsx` 既有 FAQ 漂移为同源 `.map()`）→ 总管 Neon 独立盲审、全量 `npm run check`/`guard:all` 复检与 2 项对抗变异（`AM1` 破 `SQ_FT_PER_SQ_M`、`AM2` 破 `employee-burden-rate` 精确入链锚文本）全杀后 `--no-ff` 合入 `master`（`38e62fb`，回滚基线 `f9a17d4`）并推送 `origin/master` 自动部署 Cloudflare Pages：① 3 页新 Title/H1、Medicare vs AMA 切换、公英制 `sq ft ↔ m²` 切换、剧本页数→预算分项表、各 3 组场景预设与 CSV/打印导出；② `video-production` 新增 1 条 `video production cost estimator` 1:1 FAQ；③ 15 条精确锚文本站内强页入链全接入（`/calculator/rehab-productivity` 承接原 `therapy`、`/calculator/time-efficiency` & `/calculator/sales` 按手术单备选承接）；④ 新增 `scripts/guard-bl341-tests.mjs` 199 条永久断言。
- **验证凭证**: `next build 363/363`、`npm run check` / `guard:all` 0 findings、`test:guard` 含 `199 BL-341` 全绿、SOP-13 变异 **`14/14 KILLED`**（Worker 12/12 + CTO 2/2，SHA-256 0 残留）、最大 chunk `219.26 KB`（`224,520 B`）、首页 `/` 0 字节改动、`rel="sponsored"=0`、`/es noindex` 与 `A09` 完好。


## DEC-082 (2027-01-01): `Item 129` 04 号站 2 组低难度正文漏词精准补齐 (`TASK-113`, Code Commit `22dcd01`)
- **决策依据**: 依据老板拍板（「直接安排补齐上线（推荐，不动标题）」）与母舰只读 `research/gefei_ops/free500_20270101.md` §2。严格保持两页 Title、H1、Meta Description、URL、Canonical、JSON-LD 哈希、计算公式、`AdSenseLoader.tsx` 3 门禁、`public/ads.txt:1` 及既有 BL-324/BL-336/Item 115/Item 120 正文逐字节不变；0 新建页、0 删页、0 编造 tracker 软件功能、0 命中拦截词（`snf-productivity`/`ppd`/`nhppd`/`link gift card`/`ideogram 4.6 dev nsfw` 等）。
- **核心落地**:
  1. `/calculator/productivity-with-lunch-break`（`ProductivityLunchBreakSeoContent.tsx`）：在现有午休规则段新增 1 张由单一常量数组动态计算的 45 分钟班次折算小表（6.0/7.5/8.0/8.5/9.0/10.0 h 总班次扣减 45 分钟无薪午休 → 净工时与 80%/85%/90% 精确目标分钟数，外包 `overflow-x-auto` 保证手机端零爆宽），自然融入 `45 minute lunch break chart`（KD 10.3）精确 1 次。
  2. `/calculator/time-efficiency`（`TimeEfficiencySeoContent.tsx`）：在概念说明段补 1 句纯概念定义句（`data-te-definition="true"`），自然融入 `time efficiency definition`（KD 25.3）精确 1 次，零编造 tracker/软件功能。
  3. 守卫同步：新增 `scripts/guard-item129-tests.mjs`（248 行，92 条断言：精确 1x/跨页隔离/既有短语留存/6 行数学逐行校验/`overflow-x-auto`/概念定义反编造/TDK & JSON-LD 结构锁定/拦截词 0 命中/0 静态 `adsbygoogle.js`），接入 `scripts/test-arch-guard.mjs`（785 行）。
- **验证凭证**: `next build 363/363`、`tsc` 0、`eslint` 0 err / 206 warn、`arch-guard`/`guard:all` 0 findings、`test:guard` 含 `+92 Item129` 全绿、改前后基线哈希全等、SOP-13 变异 **`8/8 KILLED`**（真实 SSR HTML 副本变异，源 SHA-256 0 残留）、最大 chunk `219.26 KB`（`224,520 B`）。推送 `origin/master`（`ba3a14e..22dcd01`）触发 CF Pages 自动上线；线上无 JS 2/2 `HTTP 200` 生效（`jsonLdShaMatch=true`、0 静态 `adsbygoogle.js`）、IndexNow 2 URL `HTTP 200`、`site_release_gate.py --sites 04` PASS、`ego-browser` Profile 1 双视口（`1440×900`/`390×844`）4/4 0 溢出 0 console error。


## DEC-083 (2027-01-02): `BL-346` 04 号站 3 张核心老商业页绿灯 5 件套手术（`/` 首页去目录化 + `physical-therapy` + `data-entry`）(`TASK-114`, Merge Commit `af2bebf`)
- **决策依据**: 承接母舰 `2027-01-02` 11:45 动态操盘单 `surgery_20270102.md` §一（零重叠既有手术单，0 触发 5 天 Title 锁，今日 `12-28` 首页 Title 锁正式解封）：① `/`（`741 曝光 / 1 点击 / #11.6`，5× 回撤根因系 `"69 Free Tools"` 目录标题陷阱且核心计算器被 16 卡目录网格压在下方）；② `/calculator/physical-therapy`（`/calculator/therapy` 301 目标，`517/2/#23.0`，`KD 17.4`，美区 `3,600/月`、`CPC $3.82–$9.06`，缺 Copy Result/CSV/打印与门诊预设）；③ `/calculator/data-entry`（已排 `#2`，`291/0/#8.2`，`KD 15.0`，`#1` 系无关治疗师首页，缺 WPM↔KPH 实时互算与导出）。严守 0 新页、0 删页、0 夹带 `body_gap`、不动已排 `#1` 的 `/calculator/writing`（仅增 1 条入链）、保留动态 `LIVE_CALCULATOR_COUNT=69`、`/es noindex`、`rel="sponsored"=0` 与 `A09` AdSense 门禁。
- **核心落地**: 按 `DEC-20261230-342` 三擎分工派 `antigravity (gemini-helium-xhigh)`（`run_ff3b8a341108` / `ctx_625933e4f385`）在隔离分支 `feat/bl346-site04-surgery` 交付 `8ad4fd7`（33 文件均 `<=786` 行，抽离纯计算/导出模块 `src/lib/{calculatorExport,clientExport,physicalTherapy,dataEntry}.ts` + `PtDisciplineTable.tsx`，并将 `PhysicalTherapyCalculator` 与 `DataEntryProductivityCalculator` 全部裸 `<input type="number">` 迁 `<NumericInput />`，收紧 `arch-guard.mjs` A01 至 40 文件/307 标签）→ 总管 Neon 独立盲审、复跑 `npm run check`/`guard:all` 与 3 项独立对抗变异（`AM1` 破 PT Outpatient 预设、`AM2` 破 Data Entry 10-Key 预设、`AM3` 破首页场景卡 HTML）全杀后 `--no-ff` 合入 `master`（`af2bebf`，回滚基线 `985e1b5`）、删临时分支并推送 `origin/master` 自动部署 Cloudflare Pages（`e859b70b` 首次成功）。
- **验证凭证**: `next build 363/363`、`tsc` 0、`eslint` 0 err、`arch-guard`/`guard:all` 0 findings、`test:guard` 新增 `scripts/guard-bl346-tests.mjs` 212 条断言全绿、SOP-13 变异 **`18/18 KILLED`**（Worker 15/15 + CTO 3/3，SHA-256 0 残留）、最大 chunk `219.26 KB`（`224,520 B`）、线上 13/13 无 JS 直抓 `HTTP 200` 生效（`noStaticAds=True`、`rel="sponsored"=0`、`/es noindex`、`/ads.txt` 完好）、IndexNow 13 URL `HTTP 200`、`site_release_gate.py --sites 04 PASS`、`ego-browser` Profile 1 双视口（`1440×900`/`390×844`）6/6 0 溢出 0 报错且实点预设/复制/互算全绿，Space 已关；登记母舰 `growth.db #773–#775`（14d 复盘至 `2027-01-16`）。
