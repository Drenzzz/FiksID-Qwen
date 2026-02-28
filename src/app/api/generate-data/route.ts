import { NextResponse } from "next/server";
import { generateKTPData } from "@/lib/dashscope";
import { generateSystemPrompt, generateUserPrompt } from "@/lib/prompts";
import { generateDataBodySchema } from "@/lib/api-schemas";
import { toErrorResponse } from "@/lib/api-errors";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    enforceRateLimit(req, "generate-data", { windowMs: 60_000, limit: 10 });

    const body = await req.json();
    const parsedBody = generateDataBodySchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Invalid request body.",
          code: "BAD_REQUEST",
          retriable: false,
          details: parsedBody.error.flatten(),
        },
        { status: 400 }
      );
    }

    const payload = parsedBody.data;

    const systemPrompt = generateSystemPrompt(payload.theme);
    const userPrompt = generateUserPrompt(payload.name, payload.description);

    const ktpData = await generateKTPData(systemPrompt, userPrompt);

    return NextResponse.json(ktpData, { status: 200 });
  } catch (error) {
    const mappedError = toErrorResponse(error);
    return NextResponse.json(mappedError.body, { status: mappedError.status });
  }
}
