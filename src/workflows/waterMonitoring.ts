import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";

const waterMonitoringInputSchema = z.object({
  stationId: z.string().describe("监测站ID"),
  timeRange: z.string().describe('时间范围，如 "24h", "7d"'),
});

const waterMonitoringOutputSchema = z.object({
  summary: z.string().describe("监测摘要"),
  waterLevel: z.number().describe("当前水位(米)"),
  flowRate: z.number().describe("流量(立方米/秒)"),
  rainfall: z.number().describe("降雨量(毫米)"),
  anomalies: z.array(z.string()).describe("检测到的异常"),
  recommendations: z.array(z.string()).describe("建议措施"),
});

const collectDataOutputSchema = z.object({
  rawData: z.object({
    waterLevel: z.array(z.number()),
    flowRate: z.array(z.number()),
    rainfall: z.array(z.number()),
  }),
  quality: z.string(),
  completeness: z.number(),
});

const analyzeTrendsOutputSchema = z.object({
  trend: z.string(),
  changeRate: z.number(),
  prediction: z.string(),
});

const detectAnomaliesOutputSchema = z.object({
  anomalies: z.array(z.string()),
  severity: z.string(),
});

const collectDataStep = createStep({
  id: "collect-data",
  description: "步骤1: 采集监测数据",
  inputSchema: waterMonitoringInputSchema,
  outputSchema: collectDataOutputSchema,
  execute: async ({ inputData }) => ({
    rawData: {
      waterLevel: [2.3, 2.4, 2.5, 2.6, 2.8],
      flowRate: [120, 125, 130, 135, 145],
      rainfall: [0, 2, 5, 8, 12],
    },
    quality: "good",
    completeness: 0.98,
  }),
});

const analyzeTrendsStep = createStep({
  id: "analyze-trends",
  description: "步骤2: 分析数据趋势",
  inputSchema: collectDataStep.outputSchema,
  outputSchema: analyzeTrendsOutputSchema,
  execute: async () => ({
    trend: "rising",
    changeRate: 0.05,
    prediction: "未来6小时水位预计上升0.3米",
  }),
});

const detectAnomaliesStep = createStep({
  id: "detect-anomalies",
  description: "步骤3: 异常检测",
  inputSchema: analyzeTrendsStep.outputSchema,
  outputSchema: detectAnomaliesOutputSchema,
  execute: async () => ({
    anomalies: ["水位上升速度超过正常值30%", "降雨量达到暴雨级别"],
    severity: "medium",
  }),
});

const generateReportStep = createStep({
  id: "generate-report",
  description: "步骤4: 生成监测报告",
  inputSchema: detectAnomaliesStep.outputSchema,
  outputSchema: waterMonitoringOutputSchema,
  execute: async ({ getStepResult }) => {
    const collected = getStepResult<z.infer<typeof collectDataOutputSchema>>("collect-data");
    const anomalies = getStepResult<z.infer<typeof detectAnomaliesOutputSchema>>("detect-anomalies");

    return {
      summary: "监测站运行正常，水位呈上升趋势，需密切关注",
      waterLevel: collected.rawData.waterLevel.at(-1) ?? 2.8,
      flowRate: collected.rawData.flowRate.at(-1) ?? 145,
      rainfall: collected.rawData.rainfall.at(-1) ?? 12,
      anomalies: anomalies.anomalies,
      recommendations: [
        "加强巡查频次，每2小时巡查一次",
        "通知下游相关单位做好准备",
        "检查排水设施是否正常运行",
        "准备应急预案，随时启动",
      ],
    };
  },
});

export const waterMonitoringWorkflow = createWorkflow({
  id: "water-monitoring",
  description: "水利监测工作流 - 实时监测水位、流量、降雨量等关键指标",
  inputSchema: waterMonitoringInputSchema,
  outputSchema: waterMonitoringOutputSchema,
})
  .then(collectDataStep)
  .then(analyzeTrendsStep)
  .then(detectAnomaliesStep)
  .then(generateReportStep)
  .commit();
