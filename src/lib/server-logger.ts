interface RequestContext {
  requestId: string;
  route: string;
  method: string;
  startedAt: number;
}

type LogLevel = "info" | "error";

export function createRequestContext(req: Request, route: string): RequestContext {
  return {
    requestId: req.headers.get("x-request-id") ?? crypto.randomUUID(),
    route,
    method: req.method,
    startedAt: Date.now(),
  };
}

export function getRequestHeaders(context: RequestContext): Record<string, string> {
  return { "x-request-id": context.requestId };
}

export function logInfo(context: RequestContext, event: string, metadata: Record<string, unknown> = {}): void {
  writeLog("info", context, event, metadata);
}

export function logError(context: RequestContext, event: string, metadata: Record<string, unknown> = {}): void {
  writeLog("error", context, event, metadata);
}

export function elapsedMs(context: RequestContext): number {
  return Date.now() - context.startedAt;
}

function writeLog(
  level: LogLevel,
  context: RequestContext,
  event: string,
  metadata: Record<string, unknown>
): void {
  const line = {
    level,
    event,
    requestId: context.requestId,
    route: context.route,
    method: context.method,
    timestamp: new Date().toISOString(),
    ...metadata,
  };

  if (level === "error") {
    console.error(JSON.stringify(line));
    return;
  }

  console.info(JSON.stringify(line));
}
