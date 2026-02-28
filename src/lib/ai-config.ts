const DEFAULT_BASE_URL = "https://dashscope-intl.aliyuncs.com";
const DEFAULT_QWEN_MODEL = "qwen3-max";
const DEFAULT_WAN_MODEL = "wan2.2-t2i-plus";

export interface AiProviderConfig {
  apiKey: string;
  baseUrl: string;
  qwenModel: string;
  wanModel: string;
}

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function getAiProviderConfig(): AiProviderConfig {
  const apiKey = readEnv("DASHSCOPE_API_KEY");

  if (!apiKey) {
    throw new Error("DASHSCOPE_API_KEY is missing in environment variables.");
  }

  return {
    apiKey,
    baseUrl: readEnv("DASHSCOPE_BASE_URL") ?? DEFAULT_BASE_URL,
    qwenModel: readEnv("DASHSCOPE_QWEN_MODEL") ?? DEFAULT_QWEN_MODEL,
    wanModel: readEnv("DASHSCOPE_WAN_MODEL") ?? DEFAULT_WAN_MODEL,
  };
}
