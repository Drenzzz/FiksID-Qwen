import { NextResponse } from "next/server";
import { submitImageJob } from "@/lib/dashscope";
import { generateImageBodySchema } from "@/lib/api-schemas";
import { toErrorResponse } from "@/lib/api-errors";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createRequestContext, elapsedMs, getRequestHeaders, logError, logInfo } from "@/lib/server-logger";

export async function POST(req: Request) {
  const context = createRequestContext(req, "/api/generate-image");

  try {
    logInfo(context, "request.received");
    enforceRateLimit(req, "generate-image", { windowMs: 60_000, limit: 10 });

    const body = await req.json();
    const parsedBody = generateImageBodySchema.safeParse(body);

    if (!parsedBody.success) {
      logInfo(context, "request.invalid", { status: 400, durationMs: elapsedMs(context) });
      return NextResponse.json(
        {
          error: "Invalid request body.",
          code: "BAD_REQUEST",
          retriable: false,
          details: parsedBody.error.flatten(),
        },
        { status: 400, headers: getRequestHeaders(context) }
      );
    }

    const taskId = await submitImageJob(parsedBody.data.visualPrompt);

    logInfo(context, "request.succeeded", { status: 200, durationMs: elapsedMs(context) });

    return NextResponse.json({ taskId }, { status: 200, headers: getRequestHeaders(context) });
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
