import { NextResponse } from "next/server";
import { submitImageJob } from "@/lib/dashscope";
import { generateImageBodySchema } from "@/lib/api-schemas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsedBody = generateImageBodySchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Invalid request body.", issues: parsedBody.error.flatten() },
        { status: 400 }
      );
    }

    const taskId = await submitImageJob(parsedBody.data.visualPrompt);

    return NextResponse.json({ taskId }, { status: 200 });
  } catch (error) {
    console.error("Error in /api/generate-image:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
