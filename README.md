# 水利监管系统 (Water Conservancy Management System)

基于 Mastra AI Agent 框架的智能水利监管系统，包含以下核心功能：

## 功能模块

### 1. 水利监测 (Water Monitoring)
- 实时监测水位、流量、降雨量等关键指标
- 数据采集与分析
- 异常检测与报告

### 2. 防汛预警 (Flood Warning)
- 降雨量分析与预测
- 洪水风险评估
- 多级预警发布
- 应急响应建议

### 3. 水库调度 (Reservoir Scheduling)
- 水库水位监控
- 智能调度决策
- 下游影响评估
- 调度方案优化

### 4. 水质分析 (Water Quality Analysis)
- 水质指标监测
- 污染源识别
- 水质趋势分析
- 改善建议生成

## 项目结构

```
src/
├── agents/          # AI Agent 配置
├── workflows/       # 工作流定义
├── tools/           # 工具函数
└── index.ts         # 入口文件
```

## 安装与运行

```bash
# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入你的 API Key

# 开发模式
pnpm dev

# 构建
pnpm build

# 生产运行
pnpm start
```

## 使用说明

每个工作流都有清晰的逻辑步骤和 AI Prompt，可以根据实际需求进行调整和扩展。
