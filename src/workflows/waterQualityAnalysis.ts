import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";

const waterQualityInputSchema = z.object({
  sampleId: z.string().describe("样本ID"),
  location: z.string().describe("采样位置"),
  parameters: z.object({
    pH: z.number().describe("pH值"),
    dissolvedOxygen: z.number().describe("溶解氧(mg/L)"),
    COD: z.number().describe("化学需氧量(mg/L)"),
    ammoniaNitrogen: z.number().describe("氨氮(mg/L)"),
    totalPhosphorus: z.number().describe("总磷(mg/L)"),
    turbidity: z.number().describe("浊度(NTU)"),
    temperature: z.number().describe("水温(°C)"),
  }),
  historicalData: z.array(z.any()).optional().describe("历史数据"),
});

const waterQualityOutputSchema = z.object({
  qualityGrade: z.enum(["I", "II", "III", "IV", "V", "inferior-V"]).describe("水质类别"),
  overallAssessment: z.string().describe("综合评价"),
  pollutionSources: z.array(z.string()).describe("可能的污染源"),
  trendAnalysis: z.string().describe("趋势分析"),
  healthRisk: z.string().describe("健康风险评估"),
  recommendations: z.array(z.string()).describe("改善建议"),
  urgentActions: z.array(z.string()).describe("紧急措施（如需要）"),
});

const evaluateParametersStep = createStep({
  id: "evaluate-parameters",
  description: "步骤1: 评估水质指标",
  inputSchema: waterQualityInputSchema,
  outputSchema: z.object({
    pHStatus: z.string(),
    dissolvedOxygenStatus: z.string(),
    CODStatus: z.string(),
    ammoniaNitrogenStatus: z.string(),
    totalPhosphorusStatus: z.string(),
    turbidityStatus: z.string(),
    exceedingParameters: z.array(z.string()),
    exceedingRatios: z.object({
      COD: z.number(),
      ammoniaNitrogen: z.number(),
      totalPhosphorus: z.number(),
    }),
  }),
  execute: async () => ({
    pHStatus: "normal",
    dissolvedOxygenStatus: "good",
    CODStatus: "slightly-exceeded",
    ammoniaNitrogenStatus: "exceeded",
    totalPhosphorusStatus: "exceeded",
    turbidityStatus: "normal",
    exceedingParameters: ["COD", "ammoniaNitrogen", "totalPhosphorus"],
    exceedingRatios: {
      COD: 1.2,
      ammoniaNitrogen: 1.8,
      totalPhosphorus: 2.1,
    },
  }),
});

const determineQualityGradeStep = createStep({
  id: "determine-quality-grade",
  description: "步骤2: 确定水质类别",
  inputSchema: evaluateParametersStep.outputSchema,
  outputSchema: z.object({
    qualityGrade: z.enum(["I", "II", "III", "IV", "V", "inferior-V"]),
    limitingFactor: z.string(),
    functionalSuitability: z.string(),
    complianceStatus: z.string(),
    overallStatus: z.string(),
  }),
  execute: async () => ({
    qualityGrade: "IV" as const,
    limitingFactor: "totalPhosphorus",
    functionalSuitability: "适用于一般工业用水，不适合饮用水源",
    complianceStatus: "未达到III类水质要求",
    overallStatus: "poor",
  }),
});

const identifyPollutionSourcesStep = createStep({
  id: "identify-pollution-sources",
  description: "步骤3: 识别污染源",
  inputSchema: determineQualityGradeStep.outputSchema,
  outputSchema: z.object({
    pollutionType: z.string(),
    likelySources: z.array(z.string()),
    pollutionPathway: z.string(),
    pollutionPattern: z.string(),
    confidence: z.string(),
  }),
  execute: async () => ({
    pollutionType: "nutrient-pollution",
    likelySources: ["上游生活污水处理厂出水", "农业面源污染（化肥流失）", "沿岸畜禽养殖废水"],
    pollutionPathway: "direct-discharge-and-runoff",
    pollutionPattern: "continuous",
    confidence: "high",
  }),
});

const analyzeTrendsStep = createStep({
  id: "analyze-trends",
  description: "步骤4: 趋势分析",
  inputSchema: identifyPollutionSourcesStep.outputSchema,
  outputSchema: z.object({
    recentTrend: z.string(),
    seasonalPattern: z.string(),
    changePoints: z.array(z.string()),
    shortTermForecast: z.string(),
    keyDrivers: z.array(z.string()),
  }),
  execute: async () => ({
    recentTrend: "deteriorating",
    seasonalPattern: "夏季水质较差，冬季相对较好",
    changePoints: ["3个月前总磷浓度开始上升"],
    shortTermForecast: "未来1周水质可能继续恶化",
    keyDrivers: ["上游新增养殖场", "近期降雨较少导致稀释能力下降"],
  }),
});

const assessHealthRiskStep = createStep({
  id: "assess-health-risk",
  description: "步骤5: 健康风险评估",
  inputSchema: analyzeTrendsStep.outputSchema,
  outputSchema: z.object({
    directContactRisk: z.string(),
    drinkingRisk: z.string(),
    indirectExposureRisk: z.string(),
    sensitiveGroups: z.array(z.string()),
    overallRiskLevel: z.string(),
    riskDescription: z.string(),
  }),
  execute: async () => ({
    directContactRisk: "medium",
    drinkingRisk: "high",
    indirectExposureRisk: "medium",
    sensitiveGroups: ["儿童", "孕妇"],
    overallRiskLevel: "medium-high",
    riskDescription: "不适合作为饮用水源，避免直接接触。可用于一般工业用水，但不建议用于农田灌溉。",
  }),
});

const generateRecommendationsStep = createStep({
  id: "generate-recommendations",
  description: "步骤6: 生成改善建议",
  inputSchema: assessHealthRiskStep.outputSchema,
  outputSchema: waterQualityOutputSchema,
  execute: async () => ({
    qualityGrade: "IV" as const,
    overallAssessment:
      "水质为IV类，主要污染指标为总磷、氨氮和COD，呈现营养盐污染特征。近期水质呈恶化趋势，主要污染源为上游生活污水、农业面源和畜禽养殖。不适合作为饮用水源，仅可用于一般工业用水。需要采取综合治理措施改善水质。",
    pollutionSources: [
      "上游生活污水处理厂出水（总磷、氨氮超标）",
      "农业面源污染（化肥流失导致氮磷超标）",
      "沿岸畜禽养殖废水（高氨氮、高COD）",
    ],
    trendAnalysis:
      "近3个月水质呈恶化趋势，总磷浓度持续上升。夏季水质较差，冬季相对较好。主要驱动因素包括上游新增养殖场和近期降雨较少导致稀释能力下降。预计未来1周水质可能继续恶化。",
    healthRisk:
      "健康风险等级：中高。不适合作为饮用水源，避免直接接触。可用于一般工业用水，但不建议用于农田灌溉。儿童和孕妇应特别注意避免接触。",
    recommendations: [
      "源头控制：要求上游污水处理厂提标改造，增加除磷脱氮工艺，出水达到一级A标准",
      "农业面源治理：推广测土配方施肥，减少化肥使用量30%，建设生态沟渠拦截农田径流",
      "养殖污染治理：关停沿岸500米范围内的畜禽养殖场，其他养殖场必须配套粪污处理设施",
      "生态修复：建设人工湿地2000平方米，种植水生植物，增强水体自净能力",
      "河道治理：实施生态护岸改造，增加曝气增氧设施，改善溶解氧状况",
      "监测加强：将监测频次从每月1次增加到每周1次，增加叶绿素a等富营养化指标",
      "生态补水：协调上游水库在枯水期增加生态补水，提高水体稀释能力",
      "执法监管：加强排污口监管，建立24小时在线监测系统，严厉打击偷排漏排",
      "公众参与：设立水质公示牌，定期发布水质信息，接受公众监督",
      "应急预案：制定水污染应急预案，储备应急处理药剂，建立应急响应机制",
    ],
    urgentActions: [
      "立即对上游污水处理厂进行执法检查，确保达标排放",
      "启动加密监测，每日监测一次，密切跟踪水质变化",
      "发布水质预警信息，通知下游取水单位暂停取水或加强处理",
      "组织排污口全面排查，查处违法排污行为",
      "启动应急处理措施，在关键断面投加除磷剂和增氧剂",
    ],
  }),
});

export const waterQualityAnalysisWorkflow = createWorkflow({
  id: "water-quality-analysis",
  description: "水质分析工作流 - 监测和分析水质指标，识别污染源",
  inputSchema: waterQualityInputSchema,
  outputSchema: waterQualityOutputSchema,
})
  .then(evaluateParametersStep)
  .then(determineQualityGradeStep)
  .then(identifyPollutionSourcesStep)
  .then(analyzeTrendsStep)
  .then(assessHealthRiskStep)
  .then(generateRecommendationsStep)
  .commit();
