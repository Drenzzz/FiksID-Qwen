const DEFAULT_BASE_URL = "https://dashscope-intl.aliyuncs.com";
const DEFAULT_QWEN_MODEL = "qwen3-max";
const DEFAULT_WAN_MODEL = "wan2.2-t2i-plus";
const DEFAULT_TRUSTED_IMAGE_HOST_PATTERNS = ["*.aliyuncs.com"];

export interface AiProviderConfig {
  apiKey: string;
  baseUrl: string;
  qwenModel: string;
  wanModel: string;
  trustedImageHosts: string[];
}

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function parseTrustedHosts(rawValue: string | undefined, baseUrl: string): string[] {
  const hosts = new Set<string>();

  for (const hostPattern of DEFAULT_TRUSTED_IMAGE_HOST_PATTERNS) {
    hosts.add(hostPattern.toLowerCase());
  }

  try {
    hosts.add(new URL(baseUrl).hostname.toLowerCase());
  } catch {
    // baseUrl validation is handled by provider requests.
  }

  if (!rawValue) {
    return [...hosts];
  }

  for (const value of rawValue.split(",")) {
    const host = value.trim().toLowerCase();
    if (host) {
      hosts.add(host);
    }
  }

  return [...hosts];
}

export function isTrustedImageHost(hostname: string, trustedImageHosts: string[]): boolean {
  const normalizedHost = hostname.toLowerCase();

  return trustedImageHosts.some((pattern) => {
    const normalizedPattern = pattern.toLowerCase();

    if (normalizedPattern.startsWith("*.")) {
      const suffix = normalizedPattern.slice(1);
      return normalizedHost.endsWith(suffix);
    }

    return normalizedHost === normalizedPattern;
  });
}

export function getAiProviderConfig(): AiProviderConfig {
  const apiKey = readEnv("DASHSCOPE_API_KEY");

  if (!apiKey) {
    throw new Error("DASHSCOPE_API_KEY is missing in environment variables.");
  }

  const baseUrl = readEnv("DASHSCOPE_BASE_URL") ?? DEFAULT_BASE_URL;

  return {
    apiKey,
    baseUrl,
    qwenModel: readEnv("DASHSCOPE_QWEN_MODEL") ?? DEFAULT_QWEN_MODEL,
    wanModel: readEnv("DASHSCOPE_WAN_MODEL") ?? DEFAULT_WAN_MODEL,
    trustedImageHosts: parseTrustedHosts(readEnv("DASHSCOPE_TRUSTED_IMAGE_HOSTS"), baseUrl),
  };
}
