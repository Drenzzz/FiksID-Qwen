import { KTPData } from "../types/ktp";
import { getAiProviderConfig } from "@/lib/ai-config";
import { ApiError, createProviderHttpError } from "@/lib/api-errors";
import { generatedKtpDataSchema } from "@/lib/api-schemas";

export async function generateKTPData(systemPrompt: string, userPrompt: string): Promise<KTPData> {
  const config = getAiProviderConfig();

  const response = await fetch(`${config.baseUrl}/compatible-mode/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.qwenModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw createProviderHttpError("qwen", response.status, errorData);
  }

  const data = await response.json();
  try {
    const contentStr = data.choices[0].message.content;
    const parsedContent = JSON.parse(contentStr) as unknown;
    const parsedResult = generatedKtpDataSchema.safeParse(parsedContent);

    if (!parsedResult.success) {
      throw new ApiError("Qwen response does not match KTP schema.", 502, "DASHSCOPE_BAD_PAYLOAD", true, {
        service: "qwen",
        issues: parsedResult.error.issues,
      });
    }

    return parsedResult.data as KTPData;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError("Qwen returned malformed JSON content.", 502, "DASHSCOPE_BAD_PAYLOAD", true, {
      service: "qwen",
      parseError: error instanceof Error ? error.message : "unknown",
    });
  }
}

export async function submitImageJob(visualPrompt: string): Promise<string> {
  const config = getAiProviderConfig();

  const response = await fetch(`${config.baseUrl}/api/v1/services/aigc/text2image/image-synthesis`, {
    method: "POST",
    headers: {
      "X-DashScope-Async": "enable",
      "Content-Type": "application/json",
      "Authorization": `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.wanModel,
      input: {
        prompt: visualPrompt,
      },
      parameters: {
        size: "1024*1024",
      },
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw createProviderHttpError("wan-image", response.status, errorData);
  }

  const data = await response.json();
  if (!data.output || !data.output.task_id) {
    throw new ApiError("Wan image response missing task id.", 502, "DASHSCOPE_BAD_PAYLOAD", true, {
      service: "wan-image",
    });
  }

  return data.output.task_id;
}

export async function checkImageJobStatus(taskId: string): Promise<{ status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED"; imageUrl?: string }> {
  const config = getAiProviderConfig();

  const response = await fetch(`${config.baseUrl}/api/v1/tasks/${taskId}`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${config.apiKey}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw createProviderHttpError("wan-task", response.status, errorData);
  }

  const data = await response.json();
  const status = data.output.task_status as "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED";

  if (status === "SUCCEEDED") {
    let imageUrl = data.output?.results?.[0]?.url;
    
    if (!imageUrl && data.output?.image_url) {
        imageUrl = data.output.image_url;
    }
    
    if (!imageUrl && data.output?.results?.[0]?.b64_image) {
        imageUrl = `data:image/png;base64,${data.output.results[0].b64_image}`;
    }

    if (!imageUrl) {
      throw new ApiError("Wan task succeeded without image URL.", 502, "DASHSCOPE_BAD_PAYLOAD", true, {
        service: "wan-task",
      });
    }

    return { status, imageUrl };
  }

  return { status };
}
