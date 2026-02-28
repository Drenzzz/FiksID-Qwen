import { NextResponse } from "next/server";
import { submitImageJob } from "@/lib/dashscope";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.visualPrompt) {
      return NextResponse.json(
        { error: "Missing required field: visualPrompt." },
        { status: 400 }
      );
    }

    const taskId = await submitImageJob(body.visualPrompt);

    return NextResponse.json({ taskId }, { status: 200 });
  } catch (error) {
    console.error("Error in /api/generate-image:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
