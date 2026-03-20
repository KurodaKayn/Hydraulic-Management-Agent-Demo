import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";

const reservoirSchedulingInputSchema = z.object({
  reservoirId: z.string().describe("水库ID"),
  currentLevel: z.number().describe("当前水位(米)"),
  inflow: z.number().describe("入库流量(立方米/秒)"),
  downstreamDemand: z.object({
    irrigation: z.number().describe("灌溉需水量"),
    domestic: z.number().describe("生活用水需求"),
    ecological: z.number().describe("生态流量需求"),
  }),
  weatherForecast: z.string().describe("天气预报"),
});

const reservoirSchedulingOutputSchema = z.object({
  schedulingPlan: z.string().describe("调度方案"),
  releaseVolume: z.number().describe("建议泄洪量(立方米/秒)"),
  targetLevel: z.number().describe("目标水位(米)"),
  downstreamImpact: z.string().describe("下游影响评估"),
  riskAssessment: z.string().describe("风险评估"),
  timeframe: z.string().describe("执行时间框架"),
  contingencyPlan: z.array(z.string()).describe("应急预案"),
});

const analyzeReservoirStatusStep = createStep({
  id: "analyze-reservoir-status",
  description: "步骤1: 分析水库当前状态",
  inputSchema: reservoirSchedulingInputSchema,
  outputSchema: z.object({
    waterLevelStatus: z.string(),
    availableCapacity: z.number(),
    floodControlCapacity: z.number(),
    inflowTrend: z.string(),
    predictedInflow: z.number(),
    risks: z.array(z.string()),
  }),
  execute: async () => ({
    waterLevelStatus: "normal",
    availableCapacity: 5000000,
    floodControlCapacity: 2000000,
    inflowTrend: "increasing",
    predictedInflow: 180,
    risks: ["未来48小时可能接近汛限水位"],
  }),
});

const evaluateDownstreamNeedsStep = createStep({
  id: "evaluate-downstream-needs",
  description: "步骤2: 评估下游需求",
  inputSchema: analyzeReservoirStatusStep.outputSchema,
  outputSchema: z.object({
    totalDemand: z.number(),
    priorityOrder: z.array(z.string()),
    demandGap: z.number(),
    peakDemandTime: z.string(),
    conflicts: z.array(z.string()),
  }),
  execute: async () => ({
    totalDemand: 85,
    priorityOrder: ["domestic", "ecological", "irrigation"],
    demandGap: 0,
    peakDemandTime: "早6-8点，晚18-20点",
    conflicts: ["汛期需要预留防洪库容，可能影响灌溉供水"],
  }),
});

const optimizeSchedulingStep = createStep({
  id: "optimize-scheduling",
  description: "步骤3: 优化调度方案",
  inputSchema: evaluateDownstreamNeedsStep.outputSchema,
  outputSchema: z.object({
    recommendedRelease: z.number(),
    targetLevel: z.number(),
    schedulingStrategy: z.string(),
    adjustmentInterval: z.string(),
    gateOpening: z.string(),
  }),
  execute: async () => ({
    recommendedRelease: 120,
    targetLevel: 85.5,
    schedulingStrategy: "flood-peak-reduction",
    adjustmentInterval: "每6小时调整一次",
    gateOpening: "3号闸门开度40%，5号闸门开度30%",
  }),
});

const assessDownstreamImpactStep = createStep({
  id: "assess-downstream-impact",
  description: "步骤4: 下游影响评估",
  inputSchema: optimizeSchedulingStep.outputSchema,
  outputSchema: z.object({
    waterLevelImpact: z.string(),
    floodingRisk: z.string(),
    waterSupplyImpact: z.string(),
    ecologicalImpact: z.string(),
    notificationRequired: z.array(z.string()),
    notificationTime: z.string(),
  }),
  execute: async () => ({
    waterLevelImpact: "下游主要断面水位上涨0.3-0.5米，在安全范围内",
    floodingRisk: "low",
    waterSupplyImpact: "所有取水口正常运行，供水保证率100%",
    ecologicalImpact: "生态流量满足要求，对鱼类洄游无不利影响",
    notificationRequired: ["下游XX市水务局", "沿河3个灌溉站", "河道管理所", "环保监测站"],
    notificationTime: "调度实施前2小时",
  }),
});

const generateSchedulingPlanStep = createStep({
  id: "generate-scheduling-plan",
  description: "步骤5: 生成完整调度计划",
  inputSchema: assessDownstreamImpactStep.outputSchema,
  outputSchema: reservoirSchedulingOutputSchema,
  execute: async () => ({
    schedulingPlan:
      "基于未来48小时降雨预报和入库流量增加趋势，采用削峰调度策略，通过控制出库流量120立方米/秒，将水位从当前水位控制在85.5米，确保防洪安全的同时满足下游各类用水需求。",
    releaseVolume: 120,
    targetLevel: 85.5,
    downstreamImpact:
      "下游主要断面水位上涨0.3-0.5米，在安全范围内。所有取水口正常运行，供水保证率100%。生态流量满足要求，对鱼类洄游无不利影响。",
    riskAssessment:
      "主要风险：未来48小时可能接近汛限水位。应对措施：加强水情监测，每2小时报告一次；预留应急调度能力；做好加大泄洪准备。总体风险可控。",
    timeframe: "立即执行，持续48小时，每6小时评估调整一次",
    contingencyPlan: [
      "入库流量超过200立方米/秒时，立即增加出库流量至150立方米/秒",
      "水位超过汛限水位86米时，启动应急泄洪预案，出库流量增至180立方米/秒",
      "3号或5号闸门故障时，启用备用闸门，调整其他闸门开度补偿",
      "下游出现险情报告时，立即减小出库流量至80立方米/秒，同时上报上级部门",
      "通信中断时，按照预定方案继续执行，同时启用备用通信手段",
      "极端暴雨情况（入库流量超过300立方米/秒），启动最大泄洪能力，同时发布下游红色预警",
    ],
  }),
});

export const reservoirSchedulingWorkflow = createWorkflow({
  id: "reservoir-scheduling",
  description: "水库调度工作流 - 智能优化水库调度决策",
  inputSchema: reservoirSchedulingInputSchema,
  outputSchema: reservoirSchedulingOutputSchema,
})
  .then(analyzeReservoirStatusStep)
  .then(evaluateDownstreamNeedsStep)
  .then(optimizeSchedulingStep)
  .then(assessDownstreamImpactStep)
  .then(generateSchedulingPlanStep)
  .commit();
