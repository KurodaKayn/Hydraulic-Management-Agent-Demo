# 配置指南 - 使用 Vercel AI SDK 和环境变量

本项目已配置为使用环境变量和 Vercel AI SDK 进行模型解耦，支持灵活切换不同的 AI 提供商和模型。

## 环境变量配置

### 1. 创建 `.env` 文件

复制 `.env.example` 文件并重命名为 `.env`：

```bash
cp .env.example .env
```

### 2. 配置 AI 模型参数

在 `.env` 文件中设置以下变量：

```env
# 主要配置（推荐使用）
AI_PROVIDER=openai                    # AI 提供商: openai, anthropic
AI_MODEL=gpt-4-turbo-preview         # 模型名称
AI_API_KEY=your_api_key_here         # API 密钥

# 备用配置（可选）
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# AI Gateway URL（可选，用于请求代理和缓存）
VERCEL_AI_GATEWAY_URL=https://gateway.ai.cloudflare.com/v1/your-account-id/your-gateway-id
```

## 支持的 AI 提供商

### Deepseek (默认)

```env
AI_PROVIDER=deepseek
AI_MODEL=deepseek-chat
AI_API_KEY=sk-...
```

支持的模型：
- `deepseek-chat`
- `deepseek-coder`

### OpenAI

```env
AI_PROVIDER=openai
AI_MODEL=gpt-4-turbo-preview
AI_API_KEY=sk-...
```

支持的模型：
- `gpt-4-turbo-preview`
- `gpt-4`
- `gpt-3.5-turbo`

### Anthropic

```env
AI_PROVIDER=anthropic
AI_MODEL=claude-3-opus-20240229
AI_API_KEY=sk-ant-...
```

支持的模型：
- `claude-3-opus-20240229`
- `claude-3-sonnet-20240229`
- `claude-3-haiku-20240307`

## AI Gateway 配置

### 使用 Cloudflare AI Gateway

Cloudflare AI Gateway 提供：
- 请求缓存
- 速率限制
- 请求日志
- 成本分析

配置步骤：

1. 在 Cloudflare Dashboard 创建 AI Gateway
2. 获取 Gateway URL
3. 在 `.env` 中配置：

```env
VERCEL_AI_GATEWAY_URL=https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}
```

### 使用其他 Gateway

您也可以使用其他兼容的 AI Gateway 服务，只需将 URL 配置到 `VERCEL_AI_GATEWAY_URL` 即可。

## 配置文件说明

### `src/config/env.ts`

这是核心配置模块，提供以下功能：

```typescript
// 获取 AI 配置
const config = getAIConfig();
// 返回: { provider, model, apiKey, gatewayUrl }

// 创建 AI 提供商实例
const provider = createAIProvider();

// 获取模型实例（用于 Vercel AI SDK）
const model = getModelInstance();
```

### Agent 配置

Agent 会自动从环境变量读取配置：

```typescript
// src/agents/waterConservancyAgent.ts
import { getAIConfig } from '../config/env';

const aiConfig = getAIConfig();

export const waterConservancyAgent = new Agent({
  // ...
  model: {
    provider: aiConfig.provider,  // 从环境变量读取
    name: aiConfig.model,          // 从环境变量读取
    toolChoice: 'auto',
  },
});
```

## 安装依赖

```bash
pnpm install
```

安装的主要依赖：
- `ai` - Vercel AI SDK 核心库
- `@ai-sdk/openai` - OpenAI 提供商
- `@ai-sdk/anthropic` - Anthropic 提供商
- `dotenv` - 环境变量加载

## 使用示例

### 切换到 OpenAI GPT

```env
AI_PROVIDER=openai
AI_MODEL=gpt-4-turbo-preview
AI_API_KEY=sk-your-key-here
```

### 切换到 Anthropic Claude

```env
AI_PROVIDER=anthropic
AI_MODEL=claude-3-opus-20240229
AI_API_KEY=sk-ant-your-key-here
```

### 使用 AI Gateway

```env
AI_PROVIDER=deepseek
AI_MODEL=deepseek-chat
AI_API_KEY=sk-your-key-here
VERCEL_AI_GATEWAY_URL=https://gateway.ai.cloudflare.com/v1/abc123/my-gateway
```

## 优势

### 1. **解耦配置**
- 模型配置与代码分离
- 无需修改代码即可切换模型
- 便于不同环境使用不同配置

### 2. **灵活性**
- 支持多个 AI 提供商
- 轻松切换模型
- 可选的 Gateway 支持

### 3. **安全性**
- API 密钥不会硬编码在代码中
- `.env` 文件已加入 `.gitignore`
- 支持环境变量注入

### 4. **可观测性**
- 通过 AI Gateway 追踪请求（`DEEPSEEK_API_KEY`、`OPENAI_API_KEY` 或 `ANTHROPIC_API_KEY`）
- 监控成本和使用情况
- 请求日志和分析

## 故障排查`deepseek`、

### 错误：`AI_API_KEY must be set`

确保在 `.env` 文件中设置了 `AI_API_KEY` 或对应提供商的 API 密钥。

### 错误：`Unsupported AI provider`

检查 `AI_PROVIDER` 的值是否为支持的提供商（`openai` 或 `anthropic`）。

### Gateway 连接失败

1. 检查 `VERCEL_AI_GATEWAY_URL` 格式是否正确
2. 确认 Gateway 已正确配置
3. 验证网络连接

## 最佳实践

1. **开发环境**：使用 `.env` 文件
2. **生产环境**：使用环境变量注入（如 Vercel、Docker 等）
3. **团队协作**：共享 `.env.example`，各自配置 `.env`
4. **安全性**：永远不要提交 `.env` 文件到版本控制
5. **成本控制**：使用 AI Gateway 监控和限制请求
