import { KTPData } from "../types/ktp";
import { getAiProviderConfig } from "@/lib/ai-config";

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
    throw new Error(`Qwen API error: ${response.status} - ${errorData}`);
  }

  const data = await response.json();
  try {
    const contentStr = data.choices[0].message.content;
    const parsed: KTPData = JSON.parse(contentStr);
    return parsed;
  } catch (error) {
    throw new Error("Failed to parse Qwen JSON response: " + (error as Error).message);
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
    throw new Error(`Wan Image API error: ${response.status} - ${errorData}`);
  }

  const data = await response.json();
  if (!data.output || !data.output.task_id) {
    throw new Error("Failed to get task_id from Wan Image API: " + JSON.stringify(data));
  }

  return data.output.task_id;
}

export async function checkImageJobStatus(taskId: string): Promise<{ status: "PENDING" | "SUCCEEDED" | "FAILED"; imageUrl?: string }> {
  const config = getAiProviderConfig();

  const response = await fetch(`${config.baseUrl}/api/v1/tasks/${taskId}`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${config.apiKey}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`Wan Task Check API error: ${response.status} - ${errorData}`);
  }

  const data = await response.json();
  const status = data.output.task_status as "PENDING" | "SUCCEEDED" | "FAILED";

  if (status === "SUCCEEDED") {
    let imageUrl = data.output?.results?.[0]?.url;
    
    if (!imageUrl && data.output?.image_url) {
        imageUrl = data.output.image_url;
    }
    
    if (!imageUrl && data.output?.results?.[0]?.b64_image) {
        imageUrl = `data:image/png;base64,${data.output.results[0].b64_image}`;
    }

    if (!imageUrl) {
      console.warn("Wan API succeeded but no valid image field found in payload:", JSON.stringify(data));
    }
    
    return { status, imageUrl };
  }

  if (status === "FAILED") {
     console.error("Wan API task failed. Payload:", JSON.stringify(data));
  }

  return { status };
}
