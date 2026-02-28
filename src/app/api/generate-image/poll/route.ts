import { NextResponse } from "next/server";
import { checkImageJobStatus } from "@/lib/dashscope";
import { pollQuerySchema } from "@/lib/api-schemas";
import { toErrorResponse } from "@/lib/api-errors";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createRequestContext, elapsedMs, getRequestHeaders, logError, logInfo } from "@/lib/server-logger";

export async function GET(req: Request) {
  const context = createRequestContext(req, "/api/generate-image/poll");

  try {
    logInfo(context, "request.received");
    enforceRateLimit(req, "generate-image-poll", { windowMs: 60_000, limit: 120 });

    const { searchParams } = new URL(req.url);
    const parsedQuery = pollQuerySchema.safeParse({ taskId: searchParams.get("taskId") });

    if (!parsedQuery.success) {
      logInfo(context, "request.invalid", { status: 400, durationMs: elapsedMs(context) });
      return NextResponse.json(
        {
          error: "Invalid query parameter.",
          code: "BAD_REQUEST",
          retriable: false,
          details: parsedQuery.error.flatten(),
        },
        { status: 400, headers: getRequestHeaders(context) }
      );
    }

    const result = await checkImageJobStatus(parsedQuery.data.taskId);

    logInfo(context, "request.succeeded", {
      status: 200,
      durationMs: elapsedMs(context),
      taskStatus: result.status,
    });

    return NextResponse.json(result, { status: 200, headers: getRequestHeaders(context) });
  } catch (error) {
    const mappedError = toErrorResponse(error);

    logError(context, "request.failed", {
      status: mappedError.status,
      code: mappedError.body.code,
      durationMs: elapsedMs(context),
      details: mappedError.body.details,
    });

    return NextResponse.json(
      { ...mappedError.body, requestId: context.requestId },
      { status: mappedError.status, headers: getRequestHeaders(context) }
    );
  }
}
