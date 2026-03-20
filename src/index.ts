import { Mastra } from "@mastra/core";
import { waterConservancyAgent } from "./agents/waterConservancyAgent.js";
import { floodWarningWorkflow } from "./workflows/floodWarning.js";
import { reservoirSchedulingWorkflow } from "./workflows/reservoirScheduling.js";
import { waterMonitoringWorkflow } from "./workflows/waterMonitoring.js";
import { waterQualityAnalysisWorkflow } from "./workflows/waterQualityAnalysis.js";

const mastra = new Mastra({
  agents: {
    waterConservancyAgent,
  },
  workflows: {
    waterMonitoringWorkflow,
    floodWarningWorkflow,
    reservoirSchedulingWorkflow,
    waterQualityAnalysisWorkflow,
  },
});

export { mastra, waterConservancyAgent };

async function main() {
  console.log("🌊 水利监管系统启动中...");
  console.log("📊 可用工作流:");
  console.log("  1. 水利监测 (water-monitoring)");
  console.log("  2. 防汛预警 (flood-warning)");
  console.log("  3. 水库调度 (reservoir-scheduling)");
  console.log("  4. 水质分析 (water-quality-analysis)");
  console.log("\n✅ 系统就绪，等待指令...\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
