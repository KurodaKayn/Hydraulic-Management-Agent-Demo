import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";

const floodWarningInputSchema = z.object({
  region: z.string().describe("区域名称"),
  weatherData: z.object({
    rainfall: z.number().describe("降雨量(毫米)"),
    forecast: z.string().describe("天气预报"),
  }),
  riverData: z.object({
    waterLevel: z.number().describe("河流水位(米)"),
    flowRate: z.number().describe("流量(立方米/秒)"),
  }),
});

const floodWarningOutputSchema = z.object({
  riskLevel: z.enum(["low", "medium", "high", "critical"]).describe("风险等级"),
  warningMessage: z.string().describe("预警信息"),
  affectedAreas: z.array(z.string()).describe("受影响区域"),
  emergencyActions: z.array(z.string()).describe("应急措施"),
  evacuationNeeded: z.boolean().describe("是否需要疏散"),
  estimatedImpactTime: z.string().describe("预计影响时间"),
});

const analyzeRainfallStep = createStep({
  id: "analyze-rainfall",
  description: "步骤1: 降雨量分析与预测",
  inputSchema: floodWarningInputSchema,
  outputSchema: z.object({
    rainfallLevel: z.string(),
    duration: z.string(),
    totalExpected: z.number(),
    peakTime: z.string(),
    historicalComparison: z.string(),
  }),
  execute: async () => ({
    rainfallLevel: "heavy",
    duration: "持续12-18小时",
    totalExpected: 150,
    peakTime: "未来6小时内",
    historicalComparison: "接近2020年7月暴雨水平",
  }),
});

const assessFloodRiskStep = createStep({
  id: "assess-flood-risk",
  description: "步骤2: 洪水风险评估",
  inputSchema: analyzeRainfallStep.outputSchema,
  outputSchema: z.object({
    predictedPeakLevel: z.number(),
    riskLevel: z.enum(["low", "medium", "high", "critical"]),
    affectedAreas: z.array(z.string()),
    criticalInfrastructure: z.array(z.string()),
  }),
  execute: async () => ({
    predictedPeakLevel: 5.2,
    riskLevel: "high" as const,
    affectedAreas: ["低洼地区A", "河滨公园", "老城区东部"],
    criticalInfrastructure: ["第三小学", "中心医院分院"],
  }),
});

const determineWarningLevelStep = createStep({
  id: "determine-warning-level",
  description: "步骤3: 确定预警级别",
  inputSchema: assessFloodRiskStep.outputSchema,
  outputSchema: z.object({
    warningLevel: z.string(),
    warningTitle: z.string(),
    evacuationNeeded: z.boolean(),
    evacuationAreas: z.array(z.string()),
    estimatedEvacuees: z.number(),
  }),
  execute: async () => ({
    warningLevel: "orange",
    warningTitle: "橙色预警：XX流域可能发生重大洪水",
    evacuationNeeded: true,
    evacuationAreas: ["低洼地区A", "河滨公园周边"],
    estimatedEvacuees: 3500,
  }),
});

const generateEmergencyPlanStep = createStep({
  id: "generate-emergency-plan",
  description: "步骤4: 生成应急响应方案",
  inputSchema: determineWarningLevelStep.outputSchema,
  outputSchema: floodWarningOutputSchema,
  execute: async () => ({
    riskLevel: "high" as const,
    warningMessage:
      "橙色预警：受持续强降雨影响，XX流域水位快速上涨，预计6小时内达到峰值5.2米，超过警戒水位0.7米。低洼地区存在淹没风险，请相关区域居民做好防范和疏散准备。",
    affectedAreas: [
      "低洼地区A",
      "河滨公园",
      "老城区东部",
      "第三小学周边",
      "中心医院分院周边",
    ],
    emergencyActions: [
      "立即启动防汛三级应急响应",
      "组织低洼地区A和河滨公园周边约3500名居民疏散至安置点",
      "第三小学和中心医院分院启动防洪预案，转移重要设备和物资",
      "在主要路口设置警示标志，禁止车辆和行人进入危险区域",
      "调集200名抢险人员和30台设备到指定地点待命",
      "开放3个临时安置点，准备食品、饮用水、医疗物资",
      "每小时更新一次水情信息，通过短信、广播等渠道发布",
      "加强堤坝巡查，每30分钟巡查一次重点堤段",
      "协调电力、通信部门确保应急设施供电和通信畅通",
      "准备冲锋舟、救生衣等水上救援装备",
    ],
    evacuationNeeded: true,
    estimatedImpactTime: "未来6小时内达到峰值，影响持续12-18小时",
  }),
});

export const floodWarningWorkflow = createWorkflow({
  id: "flood-warning",
  description: "防汛预警工作流 - 分析降雨、水位数据，发布洪水预警",
  inputSchema: floodWarningInputSchema,
  outputSchema: floodWarningOutputSchema,
})
  .then(analyzeRainfallStep)
  .then(assessFloodRiskStep)
  .then(determineWarningLevelStep)
  .then(generateEmergencyPlanStep)
  .commit();
