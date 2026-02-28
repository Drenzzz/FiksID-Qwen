import { NextResponse } from "next/server";
import { generateKTPData } from "@/lib/dashscope";
import { generateSystemPrompt, generateUserPrompt } from "@/lib/prompts";
import { CharacterInput } from "@/types/ktp";

export async function POST(req: Request) {
  try {
    const body: CharacterInput = await req.json();

    if (!body.name || !body.description || !body.theme) {
      return NextResponse.json(
        { error: "Missing required fields: name, description, or theme." },
        { status: 400 }
      );
    }

    const systemPrompt = generateSystemPrompt(body.theme);
    const userPrompt = generateUserPrompt(body.name, body.description);

    const ktpData = await generateKTPData(systemPrompt, userPrompt);

    return NextResponse.json(ktpData, { status: 200 });
  } catch (error) {
    console.error("Error in /api/generate-data:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
