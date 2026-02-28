import { NextResponse } from "next/server";
import { checkImageJobStatus } from "@/lib/dashscope";
import { pollQuerySchema } from "@/lib/api-schemas";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const parsedQuery = pollQuerySchema.safeParse({ taskId: searchParams.get("taskId") });

    if (!parsedQuery.success) {
      return NextResponse.json(
        { error: "Invalid query parameter.", issues: parsedQuery.error.flatten() },
        { status: 400 }
      );
    }

    const result = await checkImageJobStatus(parsedQuery.data.taskId);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error in /api/generate-image/poll:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
