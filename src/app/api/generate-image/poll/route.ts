import { NextResponse } from "next/server";
import { checkImageJobStatus } from "@/lib/dashscope";
import { pollQuerySchema } from "@/lib/api-schemas";
import { toErrorResponse } from "@/lib/api-errors";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  try {
    enforceRateLimit(req, "generate-image-poll", { windowMs: 60_000, limit: 120 });

    const { searchParams } = new URL(req.url);
    const parsedQuery = pollQuerySchema.safeParse({ taskId: searchParams.get("taskId") });

    if (!parsedQuery.success) {
      return NextResponse.json(
        {
          error: "Invalid query parameter.",
          code: "BAD_REQUEST",
          retriable: false,
          details: parsedQuery.error.flatten(),
        },
        { status: 400 }
      );
    }

    const result = await checkImageJobStatus(parsedQuery.data.taskId);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const mappedError = toErrorResponse(error);
    return NextResponse.json(mappedError.body, { status: mappedError.status });
  }
}
