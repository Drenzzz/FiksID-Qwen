type ApiErrorCode =
  | "BAD_REQUEST"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "DASHSCOPE_HTTP_ERROR"
  | "DASHSCOPE_BAD_PAYLOAD";

interface ApiErrorPayload {
  error: string;
  code: ApiErrorCode;
  retriable: boolean;
  details?: Record<string, unknown>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly retriable: boolean;
  readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code: ApiErrorCode,
    retriable = false,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.retriable = retriable;
    this.details = details;
  }
}

export function createProviderHttpError(service: string, status: number, rawBody: string): ApiError {
  const parsed = safeJsonParse(rawBody);
  const providerMessage = getProviderMessage(parsed) ?? rawBody;
  const providerCode = getProviderCode(parsed);

  return new ApiError(
    `${service} request failed with status ${status}.`,
    mapStatus(status),
    "DASHSCOPE_HTTP_ERROR",
    isRetriableStatus(status),
    {
      service,
      providerCode,
      providerMessage,
      providerStatus: status,
    }
  );
}

export function toErrorResponse(error: unknown): { status: number; body: ApiErrorPayload } {
  if (error instanceof ApiError) {
    return {
      status: error.status,
      body: {
        error: error.message,
        code: error.code,
        retriable: error.retriable,
        details: error.details,
      },
    };
  }

  return {
    status: 500,
    body: {
      error: "Unexpected server error.",
      code: "INTERNAL_ERROR",
      retriable: false,
    },
  };
}

function mapStatus(status: number): number {
  if (status >= 400 && status < 600) {
    return status;
  }

  return 502;
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function getProviderCode(parsed: unknown): string | undefined {
  if (isRecord(parsed) && typeof parsed.code === "string") {
    return parsed.code;
  }

  return undefined;
}

function getProviderMessage(parsed: unknown): string | undefined {
  if (isRecord(parsed) && typeof parsed.message === "string") {
    return parsed.message;
  }

  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRetriableStatus(status: number): boolean {
  return status === 408 || status === 409 || status === 425 || status === 429 || status >= 500;
}
