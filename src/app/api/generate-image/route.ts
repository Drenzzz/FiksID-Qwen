import { NextResponse } from "next/server";
import { submitImageJob } from "@/lib/dashscope";
import { generateImageBodySchema } from "@/lib/api-schemas";
import { toErrorResponse } from "@/lib/api-errors";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsedBody = generateImageBodySchema.safeParse(body);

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

    const taskId = await submitImageJob(parsedBody.data.visualPrompt);

    return NextResponse.json({ taskId }, { status: 200 });
  } catch (error) {
    const mappedError = toErrorResponse(error);
    return NextResponse.json(mappedError.body, { status: mappedError.status });
  }
}
