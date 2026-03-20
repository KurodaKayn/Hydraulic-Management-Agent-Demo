import { waterQualityAnalysisWorkflow } from "../workflows/waterQualityAnalysis.js";

async function runWaterQualityExample() {
  console.log('=== 水质分析示例 ===\n');

  const input = {
    sampleId: 'WQ-2024-001',
    location: 'XX河下游监测断面',
    parameters: {
      pH: 7.2,
      dissolvedOxygen: 5.5,
      COD: 24,
      ammoniaNitrogen: 1.8,
      totalPhosphorus: 0.42,
      turbidity: 15,
      temperature: 18.5,
    },
  };

  console.log('输入参数:', JSON.stringify(input, null, 2));
  console.log('\n执行水质分析工作流...\n');

  const run = await waterQualityAnalysisWorkflow.createRun();
  const result = await run.start({ inputData: input });

  if (result.status !== "success") {
    throw new Error("error" in result ? result.error.message : "水质分析工作流执行失败");
  }

  console.log('分析结果:');
  console.log('========================================');
  console.log(`水质类别: ${result.result.qualityGrade}类`);
  console.log(`\n综合评价:\n${result.result.overallAssessment}\n`);
  console.log('可能的污染源:');
  result.result.pollutionSources.forEach((source: string, index: number) => {
    console.log(`  ${index + 1}. ${source}`);
  });
  console.log(`\n趋势分析:\n${result.result.trendAnalysis}\n`);
  console.log(`健康风险评估:\n${result.result.healthRisk}\n`);
  console.log('改善建议:');
  result.result.recommendations.forEach((rec: string, index: number) => {
    console.log(`  ${index + 1}. ${rec}`);
  });
  if (result.result.urgentActions && result.result.urgentActions.length > 0) {
    console.log('\n⚠️  紧急措施:');
    result.result.urgentActions.forEach((action: string, index: number) => {
      console.log(`  ${index + 1}. ${action}`);
    });
  }
  console.log('========================================\n');
}

runWaterQualityExample().catch(console.error);
