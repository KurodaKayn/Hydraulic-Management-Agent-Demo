import dotenv from "dotenv";

dotenv.config();

export interface AIConfig {
  model: string;
  apiKey: string;
  baseURL?: string;
}

export function getAIConfig(): AIConfig {
  const model = process.env.AI_MODEL || "deepseek-chat";
  const apiKey = process.env.AI_API_KEY || "";
  const baseURL = process.env.AI_BASE_URL;

  if (!apiKey) {
    throw new Error("AI_API_KEY must be set in environment variables");
  }

  return {
    model,
    apiKey,
    baseURL,
  };
}

export function createAIProvider() {
  const config = getAIConfig();
  return {
    providerId: "openai-compatible",
    modelId: config.model,
    ...(config.baseURL && { url: config.baseURL }),
    apiKey: config.apiKey,
  } as const;
}
