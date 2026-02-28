import { NextResponse } from "next/server";
import { checkImageJobStatus } from "@/lib/dashscope";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get("taskId");

    if (!taskId) {
      return NextResponse.json(
        { error: "Missing required query parameter: taskId." },
        { status: 400 }
      );
    }

    const result = await checkImageJobStatus(taskId);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error in /api/generate-image/poll:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
