import { reservoirSchedulingWorkflow } from "../workflows/reservoirScheduling.js";

async function runReservoirSchedulingExample() {
  console.log('=== 水库调度示例 ===\n');

  const input = {
    reservoirId: 'RES-001',
    currentLevel: 85.0,
    inflow: 160,
    downstreamDemand: {
      irrigation: 50,
      domestic: 25,
      ecological: 10,
    },
    weatherForecast: '未来48小时有中到大雨，入库流量预计增加',
  };

  console.log('输入参数:', JSON.stringify(input, null, 2));
  console.log('\n执行水库调度工作流...\n');

  const run = await reservoirSchedulingWorkflow.createRun();
  const result = await run.start({ inputData: input });

  if (result.status !== "success") {
    throw new Error("error" in result ? result.error.message : "水库调度工作流执行失败");
  }

  console.log('调度方案:');
  console.log('========================================');
  console.log(`方案描述:\n${result.result.schedulingPlan}\n`);
  console.log(`建议泄洪量: ${result.result.releaseVolume} 立方米/秒`);
  console.log(`目标水位: ${result.result.targetLevel} 米`);
  console.log(`执行时间框架: ${result.result.timeframe}`);
  console.log(`\n下游影响评估:\n${result.result.downstreamImpact}\n`);
  console.log(`风险评估:\n${result.result.riskAssessment}\n`);
  console.log('应急预案:');
  result.result.contingencyPlan.forEach((plan: string, index: number) => {
    console.log(`  ${index + 1}. ${plan}`);
  });
  console.log('========================================\n');
}

runReservoirSchedulingExample().catch(console.error);
