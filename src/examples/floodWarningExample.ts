import { floodWarningWorkflow } from "../workflows/floodWarning.js";

async function runFloodWarningExample() {
  console.log('=== 防汛预警示例 ===\n');

  const input = {
    region: 'XX流域',
    weatherData: {
      rainfall: 85,
      forecast: '未来12小时持续强降雨，累计降雨量可达150毫米',
    },
    riverData: {
      waterLevel: 4.5,
      flowRate: 150,
    },
  };

  console.log('输入参数:', JSON.stringify(input, null, 2));
  console.log('\n执行防汛预警工作流...\n');

  const run = await floodWarningWorkflow.createRun();
  const result = await run.start({ inputData: input });

  if (result.status !== "success") {
    throw new Error("error" in result ? result.error.message : "防汛预警工作流执行失败");
  }

  console.log('预警结果:');
  console.log('========================================');
  console.log(`风险等级: ${result.result.riskLevel.toUpperCase()}`);
  console.log(`\n预警信息:\n${result.result.warningMessage}`);
  console.log('\n受影响区域:');
  result.result.affectedAreas.forEach((area: string, index: number) => {
    console.log(`  ${index + 1}. ${area}`);
  });
  console.log(`\n是否需要疏散: ${result.result.evacuationNeeded ? '是' : '否'}`);
  console.log(`预计影响时间: ${result.result.estimatedImpactTime}`);
  console.log('\n应急措施:');
  result.result.emergencyActions.forEach((action: string, index: number) => {
    console.log(`  ${index + 1}. ${action}`);
  });
  console.log('========================================\n');
}

runFloodWarningExample().catch(console.error);
