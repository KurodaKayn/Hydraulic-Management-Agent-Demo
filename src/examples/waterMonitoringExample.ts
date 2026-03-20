import { waterMonitoringWorkflow } from "../workflows/waterMonitoring.js";

async function runWaterMonitoringExample() {
  console.log('=== 水利监测示例 ===\n');

  const input = {
    stationId: 'ST-001',
    timeRange: '24h',
  };

  console.log('输入参数:', JSON.stringify(input, null, 2));
  console.log('\n执行水利监测工作流...\n');

  const run = await waterMonitoringWorkflow.createRun();
  const result = await run.start({ inputData: input });

  if (result.status !== "success") {
    throw new Error("error" in result ? result.error.message : "水利监测工作流执行失败");
  }

  console.log('监测结果:');
  console.log('----------------------------------------');
  console.log(`摘要: ${result.result.summary}`);
  console.log(`当前水位: ${result.result.waterLevel} 米`);
  console.log(`流量: ${result.result.flowRate} 立方米/秒`);
  console.log(`降雨量: ${result.result.rainfall} 毫米`);
  console.log('\n检测到的异常:');
  result.result.anomalies.forEach((anomaly: string, index: number) => {
    console.log(`  ${index + 1}. ${anomaly}`);
  });
  console.log('\n建议措施:');
  result.result.recommendations.forEach((rec: string, index: number) => {
    console.log(`  ${index + 1}. ${rec}`);
  });
  console.log('----------------------------------------\n');
}

runWaterMonitoringExample().catch(console.error);
