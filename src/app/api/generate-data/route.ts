import { NextResponse } from "next/server";
import { generateKTPData } from "@/lib/dashscope";
import { generateSystemPrompt, generateUserPrompt } from "@/lib/prompts";
import { generateDataBodySchema } from "@/lib/api-schemas";
import { toErrorResponse } from "@/lib/api-errors";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createRequestContext, elapsedMs, getRequestHeaders, logError, logInfo } from "@/lib/server-logger";

export async function POST(req: Request) {
  const context = createRequestContext(req, "/api/generate-data");

  try {
    logInfo(context, "request.received");
    enforceRateLimit(req, "generate-data", { windowMs: 60_000, limit: 10 });

    const body = await req.json();
    const parsedBody = generateDataBodySchema.safeParse(body);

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

    const payload = parsedBody.data;

    const systemPrompt = generateSystemPrompt(payload.theme);
    const userPrompt = generateUserPrompt(payload.name, payload.description);

    const ktpData = await generateKTPData(systemPrompt, userPrompt);

    logInfo(context, "request.succeeded", { status: 200, durationMs: elapsedMs(context) });

    return NextResponse.json(ktpData, { status: 200, headers: getRequestHeaders(context) });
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
