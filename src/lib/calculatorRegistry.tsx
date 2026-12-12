/**
 * [INPUT]: 依赖各垂直行业专用的交互式计算器与深度 SEO 内容组件
 * [OUTPUT]: 导出 IndustrySuiteDefinition 接口与 getIndustrySuite 路由注册表函数
 * [POS]: src/lib/calculatorRegistry.tsx 解耦 slug 路由与组件/元数据绑定，严格控制 page.tsx < 300 行
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import React from "react";
import EightMinuteRuleCalculator from "@/components/EightMinuteRuleCalculator";
import EightMinuteRuleSeoContent from "@/components/EightMinuteRuleSeoContent";
import ProductivityLunchBreakCalculator from "@/components/ProductivityLunchBreakCalculator";
import ProductivityLunchBreakSeoContent from "@/components/ProductivityLunchBreakSeoContent";
import PhysicalTherapyCalculator from "@/components/PhysicalTherapyCalculator";
import PhysicalTherapySeoContent from "@/components/PhysicalTherapySeoContent";
import ManufacturingCalculator from "@/components/ManufacturingCalculator";
import ManufacturingSeoContent from "@/components/ManufacturingSeoContent";
import LaborProductivityCalculator from "@/components/LaborProductivityCalculator";
import LaborProductivitySeoContent from "@/components/LaborProductivitySeoContent";
import EmployeeProductivityCalculator from "@/components/EmployeeProductivityCalculator";
import EmployeeProductivitySeoContent from "@/components/EmployeeProductivitySeoContent";
import VideoProductionCalculator from "@/components/VideoProductionCalculator";
import VideoProductionSeoContent from "@/components/VideoProductionSeoContent";
import CallCenterProductivityCalculator from "@/components/CallCenterProductivityCalculator";
import CallCenterProductivitySeoContent from "@/components/CallCenterProductivitySeoContent";
import { LogisticsProductivityCalculator } from "@/components/LogisticsProductivityCalculator";
import LogisticsProductivitySeoContent from "@/components/LogisticsProductivitySeoContent";
import { CleaningServicesProductivityCalculator } from "@/components/CleaningServicesProductivityCalculator";
import CleaningServicesProductivitySeoContent from "@/components/CleaningServicesProductivitySeoContent";
import { HealthcareProductivityCalculator } from "@/components/HealthcareProductivityCalculator";
import HealthcareProductivitySeoContent from "@/components/HealthcareProductivitySeoContent";
import WeldingProductivityCalculator from "@/components/WeldingProductivityCalculator";
import WeldingProductivitySeoContent from "@/components/WeldingProductivitySeoContent";
import TechnicianProductivityCalculator from "@/components/TechnicianProductivityCalculator";
import TechnicianProductivitySeoContent from "@/components/TechnicianProductivitySeoContent";
import MachineProductivityCalculator from "@/components/MachineProductivityCalculator";
import MachineProductivitySeoContent from "@/components/MachineProductivitySeoContent";
import ConstructionProductivityCalculator from "@/components/ConstructionProductivityCalculator";
import ConstructionProductivitySeoContent from "@/components/ConstructionProductivitySeoContent";
import SalesProductivityCalculator from "@/components/SalesProductivityCalculator";
import SalesProductivitySeoContent from "@/components/SalesProductivitySeoContent";
import DataEntryProductivityCalculator from "@/components/DataEntryProductivityCalculator";
import DataEntryProductivitySeoContent from "@/components/DataEntryProductivitySeoContent";
import MarketingProductivityCalculator from "@/components/MarketingProductivityCalculator";
import MarketingProductivitySeoContent from "@/components/MarketingProductivitySeoContent";
import RetailProductivityCalculator from "@/components/RetailProductivityCalculator";
import RetailProductivitySeoContent from "@/components/RetailProductivitySeoContent";
import AgricultureProductivityCalculator from "@/components/AgricultureProductivityCalculator";
import AgricultureProductivitySeoContent from "@/components/AgricultureProductivitySeoContent";
import RestaurantProductivityCalculator from "@/components/RestaurantProductivityCalculator";
import RestaurantProductivitySeoContent from "@/components/RestaurantProductivitySeoContent";
import SoftwareDevelopmentProductivityCalculator from "@/components/SoftwareDevelopmentProductivityCalculator";
import SoftwareDevelopmentSeoContent from "@/components/SoftwareDevelopmentSeoContent";
import RealEstateProductivityCalculator from "@/components/RealEstateProductivityCalculator";
import RealEstateProductivitySeoContent from "@/components/RealEstateProductivitySeoContent";
import EducationProductivityCalculator from "@/components/EducationProductivityCalculator";
import EducationProductivitySeoContent from "@/components/EducationProductivitySeoContent";
import CustomerSupportProductivityCalculator from "@/components/CustomerSupportProductivityCalculator";
import CustomerSupportProductivitySeoContent from "@/components/CustomerSupportProductivitySeoContent";
import GraphicDesignProductivityCalculator from "@/components/GraphicDesignProductivityCalculator";
import GraphicDesignProductivitySeoContent from "@/components/GraphicDesignProductivitySeoContent";
import WritingProductivityCalculator from "@/components/WritingProductivityCalculator";
import WritingProductivitySeoContent from "@/components/WritingProductivitySeoContent";
import GeneralProductivityCalculator from "@/components/GeneralProductivityCalculator";
import GeneralProductivitySeoContent from "@/components/GeneralProductivitySeoContent";
import BillingUnitsCalculator from "@/components/BillingUnitsCalculator";
import BillingUnitsSeoContent from "@/components/BillingUnitsSeoContent";
import TimeEfficiencyCalculator from "@/components/TimeEfficiencyCalculator";
import TimeEfficiencySeoContent from "@/components/TimeEfficiencySeoContent";
import TotalFactorProductivityCalculator from "@/components/TotalFactorProductivityCalculator";
import TotalFactorProductivitySeoContent from "@/components/TotalFactorProductivitySeoContent";
import SnfProductivityCalculator from "@/components/SnfProductivityCalculator";
import SnfProductivitySeoContent from "@/components/SnfProductivitySeoContent";
import ProductivityPercentageCalculator from "@/components/ProductivityPercentageCalculator";
import ProductivityPercentageSeoContent from "@/components/ProductivityPercentageSeoContent";
import ProductivityIndexCalculator from "@/components/ProductivityIndexCalculator";
import ProductivityIndexSeoContent from "@/components/ProductivityIndexSeoContent";
import RehabProductivityCalculator from "@/components/RehabProductivityCalculator";
import RehabProductivitySeoContent from "@/components/RehabProductivitySeoContent";
import NetPrimaryProductivityCalculator from "@/components/NetPrimaryProductivityCalculator";
import NetPrimaryProductivitySeoContent from "@/components/NetPrimaryProductivitySeoContent";
import TimeCardWithLunchCalculator from "@/components/TimeCardWithLunchCalculator";
import TimeCardWithLunchSeoContent from "@/components/TimeCardWithLunchSeoContent";
import OvertimePayCalculator from "@/components/OvertimePayCalculator";
import OvertimePaySeoContent from "@/components/OvertimePaySeoContent";
import PtoAccrualCalculator from "@/components/PtoAccrualCalculator";
import PtoAccrualSeoContent from "@/components/PtoAccrualSeoContent";

export interface IndustrySuiteDefinition {
    badgeText: string;
    titlePrefix: string;
    titleSuffix?: string;
    subtitle: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    Calculator: React.ComponentType;
    SeoContent: React.ComponentType;
}

const REGISTRY: Record<string, IndustrySuiteDefinition> = {
    "physical-therapy": {
        badgeText: "Physical Therapy Clinical Suite",
        titlePrefix: "Physical Therapy (PT)",
        subtitle: "Calculate PT, OT & SLP billable utilization, plan shift clock-out targets, and apply the Medicare 8-minute rule.",
        metaTitle: "Physical Therapy Productivity Calculator | PT & OT",
        metaDescription: "Free physical therapy productivity calculator for PT, OT, and therapists. Calculate clinical productivity percentage, treatment minutes, lunch break, and target hours.",
        keywords: [
            "physical therapy productivity calculator",
            "pt productivity calculator",
            "occupational therapy productivity calculator",
            "ot productivity calculator",
            "slp productivity calculator",
            "productivity calculator for physical therapy",
            "productivity calculator",
        ],
        Calculator: PhysicalTherapyCalculator,
        SeoContent: PhysicalTherapySeoContent,
    },
    manufacturing: {
        badgeText: "Manufacturing Operations Suite",
        titlePrefix: "Manufacturing",
        subtitle: "Measure machine line throughput, shift output per labor hour, and Overall Equipment Effectiveness (OEE).",
        metaTitle: "Manufacturing Productivity Calculator | OEE & Labor Rate",
        metaDescription: "Free manufacturing productivity calculator. Measure factory output, labor productivity per hour, machine cycle efficiency, and OEE benchmarks instantly.",
        keywords: [
            "manufacturing productivity calculator",
            "manufacturing calculator",
            "factory calculator",
            "calculate manufacturing productivity",
            "manufacturing efficiency calculator",
            "production productivity calculator",
            "overall equipment effectiveness calculator",
            "oee calculator",
            "productivity calculator",
        ],
        Calculator: ManufacturingCalculator,
        SeoContent: ManufacturingSeoContent,
    },
    labor: {
        badgeText: "Workforce Operations Suite",
        titlePrefix: "Labor",
        subtitle: "Compare output per worked hour against blended team payroll rates and shift capacity utilization.",
        metaTitle: "Labor Productivity Calculator | Units & Output per Hour",
        metaDescription: "Free labor productivity calculator. Measure workforce units per hour, revenue per labor dollar, and team capacity utilization with real-time benchmarks.",
        keywords: [
            "labor productivity calculator",
            "labor productivity formula",
            "productivity calculator per hour",
            "labor productivity formula with example",
            "how to calculate labor productivity",
            "calculate labor productivity",
            "workforce productivity calculator",
            "productivity calculator",
        ],
        Calculator: LaborProductivityCalculator,
        SeoContent: LaborProductivitySeoContent,
    },
    employee: {
        badgeText: "Workforce Executive Suite",
        titlePrefix: "Employee",
        subtitle: "Evaluate revenue per full-time employee (FTE), department output ratios, and quota pacing.",
        metaTitle: "Employee Productivity Calculator | Revenue per FTE & Target ROI",
        metaDescription: "Free employee productivity calculator. Measure revenue per employee, net profit per FTE, and employee compensation ROI with industry-level benchmarks.",
        keywords: [
            "employee productivity calculator",
            "how to calculate productivity per employee",
            "calculate productivity per employee",
            "revenue per employee calculator",
            "profit per employee",
            "workforce productivity calculator",
            "employee performance calculator",
            "productivity calculator",
            "employee efficiency",
        ],
        Calculator: EmployeeProductivityCalculator,
        SeoContent: EmployeeProductivitySeoContent,
    },
    "video-production": {
        badgeText: "Broadcast & Studio Production Suite",
        titlePrefix: "Video Production",
        subtitle: "Estimate delivered video minutes per editing hour, post-production turnaround, and shoot cost efficiency.",
        metaTitle: "Video Production Calculator | Cost & Turnaround Estimator",
        metaDescription: "Free video production calculator. Estimate video production costs per minute, editing turnaround time, and crew labor efficiency across all project tiers.",
        keywords: [
            "video production calculator",
            "video production cost estimator",
            "video production costs estimator",
            "video editing time calculator",
            "cost per minute video production",
            "video turnaround time calculator",
            "video editor productivity calculator",
            "shooting ratio calculator",
            "video production efficiency",
            "productivity calculator",
        ],
        Calculator: VideoProductionCalculator,
        SeoContent: VideoProductionSeoContent,
    },
    "call-center": {
        badgeText: "Contact Center Operations Suite",
        titlePrefix: "Call Center",
        subtitle: "Measure contact center handle velocity, agent occupancy, and shrinkage-adjusted shift staffing.",
        metaTitle: "Call Center Productivity Calculator | Agent Occupancy & CPH",
        metaDescription: "Free call center productivity calculator. Measure agent occupancy, calls per hour (CPH), handling velocity (AHT), and shrinkage with WFM benchmarks.",
        keywords: [
            "call center productivity calculator",
            "call center productivity",
            "agent productivity calculator",
            "call center metrics calculator",
            "calls per hour calculator",
            "call center occupancy calculator",
            "call center shrinkage calculator",
            "bpo productivity calculator",
            "average handle time calculator",
            "productivity calculator",
        ],
        Calculator: CallCenterProductivityCalculator,
        SeoContent: CallCenterProductivitySeoContent,
    },
    logistics: {
        badgeText: "Warehouse & Supply Chain Suite",
        titlePrefix: "Logistics",
        subtitle: "Calculate warehouse units per hour (UPH), dock-to-stock speed, and per-order fulfillment labor cost.",
        metaTitle: "Logistics Productivity Calculator | Warehouse & Pick Rate",
        metaDescription: "Free logistics productivity calculator to measure warehouse units per hour (UPH), picking velocity, order fulfillment cycle time, and labor cost per order.",
        keywords: [
            "logistics productivity calculator",
            "warehouse productivity calculator",
            "warehouse productivity calculation",
            "units per hour uph",
            "warehouse pick rate calculator",
            "order fulfillment cycle time",
            "warehouse labor productivity",
            "dock to stock calculator",
            "3pl productivity calculator",
            "productivity calculator",
        ],
        Calculator: LogisticsProductivityCalculator,
        SeoContent: LogisticsProductivitySeoContent,
    },
    "cleaning-services": {
        badgeText: "Commercial Janitorial & ISSA 612 Suite",
        titlePrefix: "Commercial Cleaning Time",
        titleSuffix: "& Productivity Calculator",
        subtitle: "Calculate commercial cleaning hours per building, square feet per cleaner hour, and bid margins using ISSA 612 rates.",
        metaTitle: "Commercial Cleaning Time Calculator | ISSA Production Rates",
        metaDescription: "Free commercial cleaning time calculator to estimate janitorial labor hours, square footage production rates, and contract bidding costs with ISSA standards.",
        keywords: [
            "commercial cleaning time calculator",
            "cleaning time calculator",
            "cleaning times calculator",
            "how to calculate cleaning times",
            "cleaning productivity calculator",
            "commercial cleaning productivity calculator",
            "janitorial bidding calculator",
            "issa 612 cleaning times",
            "cleaning square footage calculator",
            "productivity calculator",
        ],
        Calculator: CleaningServicesProductivityCalculator,
        SeoContent: CleaningServicesProductivitySeoContent,
    },
    healthcare: {
        badgeText: "Clinical Healthcare & Hospital Operations Suite",
        titlePrefix: "Healthcare & Clinical",
        subtitle: "Track clinic visits per provider hour, physician wRVU output, and nursing hours per patient day (HPPD).",
        metaTitle: "Healthcare Productivity Calculator | wRVU & HPPD Benchmark",
        metaDescription: "Free clinical healthcare productivity calculator. Measure physician wRVU production, inpatient nursing HPPD staffing, and ambulatory patient encounter velocity.",
        keywords: [
            "healthcare productivity calculator",
            "healthcare productivity",
            "physician productivity calculator",
            "productivity in healthcare",
            "wrvu calculator",
            "nursing hppd calculator",
            "hours per patient day calculator",
            "clinical productivity calculator",
            "hospital productivity calculator",
            "productivity calculator",
        ],
        Calculator: HealthcareProductivityCalculator,
        SeoContent: HealthcareProductivitySeoContent,
    },
    welding: {
        badgeText: "Structural Welding & AWS D1.1 Suite",
        titlePrefix: "Welding & Fabrication",
        subtitle: "Calculate weld metal deposition rates, arc-on time utilization, and fabrication labor cost per foot.",
        metaTitle: "Welding Productivity Calculator | Deposition Rate & AWS",
        metaDescription: "Free welding productivity calculator to measure filler metal deposition rate, arc-on operating factor, joint volume consumption, and fabrication cost per foot.",
        keywords: [
            "welding productivity calculator",
            "welding productivity",
            "welder productivity per day",
            "welding deposition rate calculator",
            "welding cost per foot",
            "welding operating factor",
            "welding joint volume calculator",
            "welder efficiency calculator",
            "aws welding calculator",
            "productivity calculator",
        ],
        Calculator: WeldingProductivityCalculator,
        SeoContent: WeldingProductivitySeoContent,
    },
    technician: {
        badgeText: "Automotive & Field Service Operations Suite",
        titlePrefix: "Technician & Field Service",
        subtitle: "Compare billed flat-rate hours against clocked shop time and measure field service wrench-time utilization.",
        metaTitle: "Technician Productivity Calculator | Efficiency & Hours",
        metaDescription: "Free technician productivity calculator to measure automotive flat-rate efficiency, labor productivity, wrench-time utilization, and shop billable gross margin.",
        keywords: [
            "technician productivity calculator",
            "technician efficiency calculator",
            "service technician productivity",
            "how to calculate technician efficiency",
            "technician proficiency formula",
            "automotive technician productivity",
            "wrench time calculator",
            "flat rate technician calculator",
            "mechanic efficiency calculator",
            "productivity calculator",
        ],
        Calculator: TechnicianProductivityCalculator,
        SeoContent: TechnicianProductivitySeoContent,
    },
    machine: {
        badgeText: "Automated Machinery & TPM Efficiency Suite",
        titlePrefix: "Machine & Equipment OEE",
        subtitle: "Measure equipment availability, performance yield, and takt-time vs cycle-time production capacity.",
        metaTitle: "Machine Productivity Calculator | OEE & Cycle Time",
        metaDescription: "Free machine productivity calculator to measure OEE (Availability x Performance x Quality), cycle time vs takt time, throughput, and equipment downtime cost.",
        keywords: [
            "machine productivity calculator",
            "productivity machine",
            "how to calculate machine productivity",
            "machine productivity formula",
            "machine efficiency calculator",
            "overall equipment effectiveness calculator",
            "oee calculator",
            "machine capacity calculator",
            "cycle time calculator",
            "productivity calculator",
        ],
        Calculator: MachineProductivityCalculator,
        SeoContent: MachineProductivitySeoContent,
    },
    construction: {
        badgeText: "Heavy Civil & Commercial Construction Suite",
        titlePrefix: "Construction & Crew Labor",
        subtitle: "Measure trade man-hours per completed unit, crew daily output pacing, and Earned Value cost performance.",
        metaTitle: "Construction Productivity Calculator | Labor & Crew Rate",
        metaDescription: "Free construction productivity calculator to measure labor output rate, man-hours per unit, crew daily velocity, project duration, and CPI cost efficiency.",
        keywords: [
            "construction productivity calculator",
            "construction labor productivity",
            "construction productivity rates",
            "calculate labor productivity in construction",
            "construction productivity calculation",
            "how to measure construction productivity",
            "standard labor productivity rates in construction",
            "crew productivity calculator",
            "construction time calculator",
            "productivity calculator",
        ],
        Calculator: ConstructionProductivityCalculator,
        SeoContent: ConstructionProductivitySeoContent,
    },
    sales: {
        badgeText: "Revenue Operations & B2B Sales Suite",
        titlePrefix: "Sales Pipeline & Quota",
        subtitle: "Free sales productivity calculator for sales teams—track revenue per rep, pipeline velocity, and quota attainment against direct selling hours.",
        metaTitle: "Sales Productivity Calculator (2026): Free Sales Team Tool",
        metaDescription: "Free sales productivity calculator for sales teams. Measure quota attainment, pipeline velocity, sales per hour, and revenue per rep instantly—no signup.",
        keywords: [
            "sales productivity calculator",
            "sales per hour calculator",
            "sales per hour",
            "sales velocity formula",
            "how to calculate sales productivity",
            "sales rep productivity",
            "quota attainment calculator",
            "revenue per rep calculator",
            "sales capacity calculator",
            "productivity calculator",
        ],
        Calculator: SalesProductivityCalculator,
        SeoContent: SalesProductivitySeoContent,
    },
    "data-entry": {
        badgeText: "Back-Office Operations & BPO Data Entry Suite",
        titlePrefix: "Data Entry Speed & Accuracy",
        subtitle: "Calculate gross and net keystrokes per hour (KPH), error-adjusted speed, and BPO record processing costs.",
        metaTitle: "Data Entry Productivity Calculator | KPH & WPM Rate",
        metaDescription: "Free data entry productivity calculator to calculate keystrokes per hour (KPH), Net KPH accuracy, records per hour, batch velocity, and unit cost per 1,000 records.",
        keywords: [
            "data entry productivity calculator",
            "data entry speed calculator",
            "keystrokes per hour calculator",
            "kph calculator",
            "net kph formula",
            "data entry accuracy calculator",
            "data entry cost per 1000 records",
            "data entry words per minute",
            "data entry production rate",
            "productivity calculator",
        ],
        Calculator: DataEntryProductivityCalculator,
        SeoContent: DataEntryProductivitySeoContent,
    },
    marketing: {
        badgeText: "Growth Marketing & Demand Generation Suite",
        titlePrefix: "Marketing ROI & Pipeline Velocity",
        subtitle: "Calculate marketing return on ad spend, LTV:CAC payback ratios, pipeline velocity, and campaign labor output.",
        metaTitle: "Marketing Productivity Calculator | ROI & CAC Rate",
        metaDescription: "Free marketing productivity calculator to measure marketing ROI, LTV:CAC ratio, pipeline velocity, cost per opportunity, and campaign labor efficiency.",
        keywords: [
            "marketing productivity calculator",
            "marketing roi calculator",
            "marketing efficiency calculator",
            "cac to ltv calculator",
            "marketing velocity formula",
            "marketing labor productivity",
            "how to calculate marketing productivity",
            "cost per qualified opportunity",
            "marketing capacity calculator",
            "productivity calculator",
        ],
        Calculator: MarketingProductivityCalculator,
        SeoContent: MarketingProductivitySeoContent,
    },
    retail: {
        badgeText: "Store Performance & Retail Operations Suite",
        titlePrefix: "Retail Store Sales & Space",
        subtitle: "Free retail productivity calculator to measure sales per labor hour (SPLH), floor space density (SPSF), store labor cost percentage, GMROI, and shrinkage loss.",
        metaTitle: "Retail Productivity Calculator | SPLH & Space Density",
        metaDescription: "Free retail productivity calculator to measure sales per labor hour (SPLH), sales per square foot (SPSF), payroll cost percentage, GMROI, and store shrinkage.",
        keywords: [
            "retail productivity calculator",
            "retail store productivity",
            "sales per labor hour calculator",
            "splh calculator",
            "sales per square foot calculator",
            "spsf calculator",
            "gmroi calculator",
            "retail labor cost percentage",
            "retail shrinkage formula",
            "how to calculate retail productivity",
            "productivity calculator",
        ],
        Calculator: RetailProductivityCalculator,
        SeoContent: RetailProductivitySeoContent,
    },
    agriculture: {
        badgeText: "Agronomic Operations & Field Logistics Suite",
        titlePrefix: "Agriculture Yield & Field Capacity",
        subtitle: "Free agriculture productivity calculator to measure crop yield per acre, ASABE effective field capacity (EFC), tractor fuel rate, and per-acre breakeven margin.",
        metaTitle: "Agriculture Productivity Calculator | Yield & Field Capacity",
        metaDescription: "Free agriculture productivity calculator. Measure crop yield per acre, machinery effective field capacity (EFC), fuel efficiency, and operating gross margins.",
        keywords: [
            "agriculture productivity calculator",
            "agricultural productivity calculator",
            "farm productivity calculator",
            "crop yield calculator",
            "effective field capacity calculator",
            "efc calculator",
            "machinery field capacity calculator",
            "breakeven yield calculator",
            "farm operating margin calculator",
            "usda crop yield benchmarks",
            "productivity calculator",
        ],
        Calculator: AgricultureProductivityCalculator,
        SeoContent: AgricultureProductivitySeoContent,
    },
    restaurant: {
        badgeText: "Hospitality & Dining Operations Suite",
        titlePrefix: "Restaurant RevPASH & Labor Cost",
        subtitle: "Measure restaurant revenue per available seat hour (RevPASH), prime cost ratios, and kitchen ticket speed.",
        metaTitle: "Restaurant Productivity Calculator | RevPASH & Labor Cost",
        metaDescription: "Free restaurant productivity calculator. Measure RevPASH, table turnover velocity, prime cost ratios, and kitchen ticket output with industry benchmarks.",
        keywords: [
            "restaurant productivity calculator",
            "revpash calculator",
            "restaurant labor cost calculator",
            "how to calculate restaurant productivity",
            "restaurant productivity formula",
            "restaurant prime cost calculator",
            "table turn rate calculator",
            "productivity calculator",
        ],
        Calculator: RestaurantProductivityCalculator,
        SeoContent: RestaurantProductivitySeoContent,
    },
    "software-development": {
        badgeText: "DevOps & Engineering Velocity Suite",
        titlePrefix: "Software Development",
        subtitle: "Benchmark engineering deployment frequency, sprint story throughput, and annual revenue per developer.",
        metaTitle: "Software Development Productivity Calculator | DORA Velocity",
        metaDescription: "Free software development productivity calculator. Measure DORA cycle velocity, sprint point throughput, and developer revenue ROI with industry benchmarks.",
        keywords: [
            "software development productivity calculator",
            "developer productivity calculator",
            "engineering productivity calculator",
            "how to measure developer productivity",
            "software developer productivity metrics",
            "dora metrics calculator",
            "software engineering productivity",
            "productivity calculator",
        ],
        Calculator: SoftwareDevelopmentProductivityCalculator,
        SeoContent: SoftwareDevelopmentSeoContent,
    },
    "real-estate": {
        badgeText: "Realty & Brokerage Operations Suite",
        titlePrefix: "Real Estate Agent Commission &",
        subtitle: "Calculate net brokerage commission after splits, showing-to-closing conversion rate, and real hourly earnings.",
        metaTitle: "Real Estate Productivity Calculator | Realtor Commission ROI",
        metaDescription: "Free real estate productivity calculator. Measure realtor commission splits, buyer showing conversion rates, and annual GCI per working hour with NAR standards.",
        keywords: [
            "real estate productivity calculator",
            "realtor productivity calculator",
            "real estate agent productivity",
            "real estate agent commission calculator",
            "real estate lead conversion rate",
            "realtor income calculator",
            "productivity calculator",
        ],
        Calculator: RealEstateProductivityCalculator,
        SeoContent: RealEstateProductivitySeoContent,
    },
    education: {
        badgeText: "Academic & Institutional Suite",
        titlePrefix: "Education & Teaching Faculty",
        subtitle: "Evaluate student-to-teacher ratios, instructional hour allocation, and cost per completed credit hour.",
        metaTitle: "Education Productivity Calculator | Teacher & School Metrics",
        metaDescription: "Free education productivity calculator. Measure student-teacher ratios, instructional hours per student, and academic tuition ROI with NCES benchmarks.",
        keywords: [
            "education productivity calculator",
            "teacher productivity calculator",
            "school productivity calculator",
            "how to measure teacher productivity",
            "student teacher ratio calculator",
            "instructional cost per student",
            "education efficiency metrics",
            "productivity calculator",
        ],
        Calculator: EducationProductivityCalculator,
        SeoContent: EducationProductivitySeoContent,
    },
    "customer-support": {
        badgeText: "Customer Experience & Helpdesk Suite",
        titlePrefix: "Customer Support & Helpdesk",
        subtitle: "Track support tickets resolved per hour (TPH), first-contact resolution rate, and cost per support case.",
        metaTitle: "Customer Support Productivity Calculator | Helpdesk Metrics",
        metaDescription: "Free customer support productivity calculator. Measure tickets per agent hour, first contact resolution (FCR), CSAT yield, and support staffing with HDI data.",
        keywords: [
            "customer support productivity calculator",
            "support agent productivity calculator",
            "helpdesk productivity",
            "how to measure customer support productivity",
            "customer service productivity calculator",
            "tickets per agent per day calculator",
            "first response time calculator",
            "productivity calculator",
        ],
        Calculator: CustomerSupportProductivityCalculator,
        SeoContent: CustomerSupportProductivitySeoContent,
    },
    "graphic-design": {
        badgeText: "Creative Studio & Agency Suite",
        titlePrefix: "Graphic Design & Creative Studio",
        subtitle: "Measure asset turnaround time, client revision drag percentage, and realized effective hourly rate.",
        metaTitle: "Graphic Design Productivity Calculator | Studio Metrics",
        metaDescription: "Free graphic design productivity calculator. Measure design turnaround time, revision loss ratio, effective hourly rate, and agency utilization with AIGA data.",
        keywords: [
            "graphic design productivity calculator",
            "designer productivity calculator",
            "design studio productivity",
            "how to measure graphic designer productivity",
            "design turnaround time calculator",
            "graphic design revision rate",
            "designer hourly rate calculator",
            "productivity calculator",
        ],
        Calculator: GraphicDesignProductivityCalculator,
        SeoContent: GraphicDesignProductivitySeoContent,
    },
    writing: {
        badgeText: "Editorial & Author Suite",
        titlePrefix: "Writing & Content Creation",
        subtitle: "Calculate drafted words per hour (WPH), editing overhead ratio, and effective per-word hourly pay.",
        metaTitle: "Writing Productivity Calculator | Words Per Hour & Rates",
        metaDescription: "Free writing productivity calculator. Measure words per hour (WPH), effective freelance hourly rate, editing loss, and project ROI with editorial benchmarks.",
        keywords: [
            "freelance writing productivity calculator",
            "writing productivity calculator",
            "words per hour calculator",
            "how to measure writer productivity",
            "writer hourly rate calculator",
            "content writing speed calculator",
            "per word rate to hourly rate",
            "productivity calculator",
        ],
        Calculator: WritingProductivityCalculator,
        SeoContent: WritingProductivitySeoContent,
    },
    general: {
        badgeText: "Enterprise & Universal Baseline Suite",
        titlePrefix: "Universal Business Productivity",
        subtitle: "Measure labor output per hour, Cobb-Douglas Total Factor Productivity (TFP), and multifactor operating yield.",
        metaTitle: "Productivity Calculator | Total Factor & Business Metrics",
        metaDescription: "Free business productivity calculator. Measure Total Factor Productivity (TFP), labor efficiency ratios, capital return yields, and operational benchmarks.",
        keywords: [
            "productivity calculator",
            "general productivity calculator",
            "business productivity calculator",
            "how to calculate productivity",
            "total factor productivity calculator",
            "labor productivity formula",
            "multifactor productivity calculator",
            "cobb douglas production function calculator",
        ],
        Calculator: GeneralProductivityCalculator,
        SeoContent: GeneralProductivitySeoContent,
    },
    "billing-units": {
        badgeText: "CMS 8-Minute & CPT Billing Suite",
        titlePrefix: "Billing Units",
        titleSuffix: "Calculator",
        subtitle: "Convert direct therapy minutes to Medicare billing units, compare CMS vs. AMA payer rules, and split mixed CPT claims.",
        metaTitle: "Billing Units Calculator | Medicare 8-Minute Rule",
        metaDescription: "Free billing units calculator for Medicare 8-minute rule and medical CPT billing. Convert therapy minutes to units, compare CMS vs AMA rules, and audit claims.",
        keywords: [
            "billing units calculator",
            "medical billing units calculator",
            "8 minute rule billing units calculator",
            "minutes to units calculator",
            "therapy minutes to units calculator",
            "medicare 8 minute rule chart",
            "billing units calculator excel",
            "how many units is 60 minutes",
        ],
        Calculator: BillingUnitsCalculator,
        SeoContent: BillingUnitsSeoContent,
    },
    "time-efficiency": {
        badgeText: "Time Utilization & Cycle Speed Suite",
        titlePrefix: "Time Efficiency",
        titleSuffix: "Calculator",
        subtitle: "Free time efficiency calculator and work efficiency calculator to compare standard vs. actual task duration, shift utilization percentage, and team hours saved.",
        metaTitle: "Time Efficiency Calculator | Free Work Efficiency Formula & Tool",
        metaDescription: "Free time efficiency calculator and work efficiency calculator. Compare standard vs. actual task time, shift utilization percentage, and Excel formulas.",
        keywords: [
            "time efficiency calculator",
            "efficiency calculator",
            "work efficiency calculator",
            "time utilization calculator",
            "how to calculate time efficiency",
            "time efficiency formula excel",
            "task efficiency percentage calculator",
            "cycle time efficiency calculator",
        ],
        Calculator: TimeEfficiencyCalculator,
        SeoContent: TimeEfficiencySeoContent,
    },
    "total-factor-productivity": {
        badgeText: "Cobb-Douglas TFP & KLEMS MFP Suite",
        titlePrefix: "Total Factor",
        titleSuffix: "Productivity Calculator",
        subtitle: "Free total factor productivity calculator and multifactor productivity calculator for Cobb-Douglas TFP, KLEMS index comparison, and Solow Residual growth.",
        metaTitle: "Total Factor Productivity Calculator | Cobb-Douglas & MFP",
        metaDescription: "Free total factor productivity calculator and multifactor productivity calculator. Calculate Cobb-Douglas TFP, KLEMS MFP index, and Solow Residual growth.",
        keywords: [
            "total factor productivity calculator",
            "multifactor productivity calculator",
            "tfp calculator",
            "cobb douglas productivity calculator",
            "solow residual calculator",
            "klems multifactor productivity formula",
            "productivity calculator",
        ],
        Calculator: TotalFactorProductivityCalculator,
        SeoContent: TotalFactorProductivitySeoContent,
    },
    "snf-productivity": {
        badgeText: "Skilled Nursing Rehab & PDPM Suite",
        titlePrefix: "SNF",
        titleSuffix: "Productivity Calculator",
        subtitle: "Free SNF productivity calculator for skilled nursing PT, PTA, OT, COTA, and SLP clinicians. Track shift % with lunch deduction, clock-out time, and 25% PDPM cap.",
        metaTitle: "SNF Productivity Calculator | PT, OT & PDPM 25% Cap",
        metaDescription: "Free SNF productivity calculator for skilled nursing therapy. Calculate daily SNF % with lunch break, target clock-out time, and CMS PDPM 25% group/conc cap.",
        keywords: [
            "snf productivity calculator",
            "skilled nursing productivity calculator",
            "snf therapy productivity calculator",
            "pt pta ot cota productivity calculator",
            "pdpm 25 percent group concurrent calculator",
            "physical therapy productivity calculator",
        ],
        Calculator: SnfProductivityCalculator,
        SeoContent: SnfProductivitySeoContent,
    },
    "productivity-percentage": {
        badgeText: "Shift & Lunch Break Percentage Suite",
        titlePrefix: "Productivity Percentage",
        titleSuffix: "Calculator",
        subtitle: "Free productivity percentage calculator with unpaid lunch break deduction, target clock-out time solver, and output vs. quota percentage tracking.",
        metaTitle: "Productivity Percentage Calculator | Shift & Lunch %",
        metaDescription: "Free productivity percentage calculator with lunch break deduction. Compute shift efficiency %, target clock-out time, and output vs. quota percentage.",
        keywords: [
            "productivity percentage calculator",
            "productivity calculator with lunch break",
            "how to calculate productivity percentage",
            "shift productivity percentage calculator",
            "work productivity percentage formula",
            "clock out time productivity calculator",
        ],
        Calculator: ProductivityPercentageCalculator,
        SeoContent: ProductivityPercentageSeoContent,
    },
    "productivity-with-lunch-break": {
        badgeText: "Unpaid Meal Deduction & Shift Suite",
        titlePrefix: "Productivity Calculator",
        titleSuffix: "With Lunch Break",
        subtitle: "Free productivity calculator with lunch break deduction. Subtract 30, 45, or 60-minute unpaid meal breaks, compute net shift efficiency %, and solve clock-out times.",
        metaTitle: "Productivity Calculator With Lunch Break | Net Shift %",
        metaDescription: "Free productivity calculator with lunch break deduction. Subtract unpaid 30, 45, or 60-min meal breaks, calculate net efficiency %, and solve clock-out time.",
        keywords: [
            "productivity calculator with lunch break",
            "lunch break productivity calculator",
            "work productivity calculator with lunch",
            "therapy productivity calculator with lunch",
            "clock out time with lunch break",
        ],
        Calculator: ProductivityLunchBreakCalculator,
        SeoContent: ProductivityLunchBreakSeoContent,
    },
    "productivity-index": {
        badgeText: "Base-100 & Multi-Factor Index Suite",
        titlePrefix: "Productivity Index",
        titleSuffix: "Calculator",
        subtitle: "Free productivity index calculator (Base = 100.0). Measure output-to-input gains across quarters, shifts, or labor + capital investments.",
        metaTitle: "Productivity Index Calculator | Base-100 Efficiency",
        metaDescription: "Free productivity index calculator (Base = 100.0). Compare current vs. base period output-to-input ratios, multi-factor efficiency, and percentage gains.",
        keywords: [
            "productivity index calculator",
            "labor productivity index calculator",
            "multifactor productivity index",
            "productivity index formula",
            "base 100 productivity index",
        ],
        Calculator: ProductivityIndexCalculator,
        SeoContent: ProductivityIndexSeoContent,
    },
    "rehab-productivity": {
        badgeText: "PT / OT / SLP Rehab Clinical Suite",
        titlePrefix: "Rehab Productivity",
        titleSuffix: "Calculator",
        subtitle: "Free rehab productivity calculator for PT, OT, and SLP therapists. Deduct unpaid lunch, verify Medicare PDPM 25% group/concurrent caps, and solve clock-out time.",
        metaTitle: "Rehab Productivity Calculator | PT, OT & SLP %",
        metaDescription: "Free rehab productivity calculator for PT, OT, and SLP therapists. Deduct unpaid lunch, check Medicare PDPM 25% group/concurrent caps, and solve clock-out time.",
        keywords: [
            "rehab productivity calculator",
            "therapy productivity calculator",
            "pt ot slp productivity calculator",
            "snf rehab productivity calculator",
            "rehab productivity percentage",
        ],
        Calculator: RehabProductivityCalculator,
        SeoContent: RehabProductivitySeoContent,
    },
    "net-primary-productivity": {
        badgeText: "Ecology & APES Biomass Suite",
        titlePrefix: "Net Primary Productivity",
        titleSuffix: "Calculator",
        subtitle: "Free net primary productivity calculator (NPP = GPP - R) with Light/Dark Bottle dissolved oxygen lab mode and biome benchmarks.",
        metaTitle: "Net Primary Productivity Calculator | NPP = GPP - R",
        metaDescription: "Free net primary productivity calculator. Solve NPP = GPP - R, Carbon Use Efficiency %, and AP Biology Light/Dark Bottle dissolved oxygen formulas instantly.",
        keywords: [
            "net primary productivity calculator",
            "npp calculator",
            "npp gpp r calculator",
            "light dark bottle productivity calculator",
            "net primary productivity formula",
        ],
        Calculator: NetPrimaryProductivityCalculator,
        SeoContent: NetPrimaryProductivitySeoContent,
    },
    "8-minute-rule": {
        badgeText: "CMS Medicare Part B Billing",
        titlePrefix: "8 Minute Rule",
        titleSuffix: "Calculator",
        subtitle: "Free Medicare 8 minute rule calculator for PT, OT, and SLP timed CPT billing with 8/15/23-minute threshold chart and multi-code remainder allocator.",
        metaTitle: "8 Minute Rule Calculator | Medicare PT Billing Units",
        metaDescription: "Free 8 minute rule calculator for physical therapy, OT, and speech billing. Convert treatment minutes into Medicare CPT units with 8, 15, and 23-min tables.",
        keywords: [
            "8 minute rule calculator",
            "medicare 8 minute rule calculator",
            "pt 8 minute rule chart",
            "8 minute rule billing units",
            "cpt timed code calculator",
        ],
        Calculator: EightMinuteRuleCalculator,
        SeoContent: EightMinuteRuleSeoContent,
    },
    "time-card-with-lunch": {
        badgeText: "Payroll & Timekeeping Suite",
        titlePrefix: "Time Card",
        titleSuffix: "Calculator with Lunch",
        subtitle: "Free time card calculator with lunch break deduction. Punch in, punch out, subtract unpaid meal minutes, and total weekly regular hours, overtime, and gross pay.",
        metaTitle: "Time Card Calculator with Lunch Break: Weekly Hours & Pay",
        metaDescription: "Free time card calculator with lunch break deduction. Enter daily clock-in, clock-out, and meal minutes to total regular hours, overtime, and weekly pay.",
        keywords: [
            "time card calculator with lunch",
            "weekly time card calculator with lunch break",
            "hours worked calculator with lunch",
            "timecard calculator",
            "payroll hours calculator",
        ],
        Calculator: TimeCardWithLunchCalculator,
        SeoContent: TimeCardWithLunchSeoContent,
    },
    "overtime-pay": {
        badgeText: "Payroll & FLSA Wage Suite",
        titlePrefix: "Overtime Pay & Time and a Half",
        titleSuffix: "Calculator",
        subtitle: "Calculate overtime pay and time and a half (1.5x) rates instantly. Enter hourly wage, regular hours, and overtime or double-time hours for gross paycheck.",
        metaTitle: "Overtime Pay & Time and a Half Calculator (1.5x & 2x Rate)",
        metaDescription: "Calculate overtime pay and time and a half (1.5x) rates instantly. Enter hourly wage, regular hours, and overtime or double-time hours for gross paycheck.",
        keywords: [
            "overtime pay calculator",
            "time and a half calculator",
            "overtime calculator",
            "calculate time and a half",
            "1.5x overtime rate",
            "double time pay calculator",
            "flsa overtime calculator",
        ],
        Calculator: OvertimePayCalculator,
        SeoContent: OvertimePaySeoContent,
    },
    "pto-accrual": {
        badgeText: "HR & Leave Management Suite",
        titlePrefix: "PTO Accrual",
        titleSuffix: "Calculator",
        subtitle: "Free PTO accrual calculator for HR and employees. Compute paid time off earned per pay period or hour worked, current balance, and unused PTO cash-out.",
        metaTitle: "PTO Accrual Calculator: Paid Time Off Per Pay Period & Hr",
        metaDescription: "Free PTO accrual calculator for HR and employees. Compute paid time off earned per pay period or hour worked, current balance, and unused PTO cash-out.",
        keywords: [
            "pto accrual calculator",
            "vacation accrual calculator",
            "paid time off accrual calculator",
            "pto balance calculator",
            "pto payout calculator",
            "pto earned per pay period",
        ],
        Calculator: PtoAccrualCalculator,
        SeoContent: PtoAccrualSeoContent,
    },
};

export function getIndustrySuite(slug: string): IndustrySuiteDefinition | undefined {
    return REGISTRY[slug];
}
