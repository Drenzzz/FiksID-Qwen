"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CharacterInput, KTPData } from "@/types/ktp";

type GenerationPhase = "idle" | "generating-data" | "submitting-image" | "polling-image" | "success" | "error";

interface ApiErrorPayload {
  error?: string;
  code?: string;
  requestId?: string;
}

const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 120_000;
const MAX_IMAGE_RETRY_ATTEMPTS = 2;

function toRenderableImageUrl(sourceUrl: string): string {
  if (sourceUrl.startsWith("data:")) {
    return sourceUrl;
  }

  return `/api/image-proxy?url=${encodeURIComponent(sourceUrl)}`;
}

export function useGenerator() {
  const [phase, setPhase] = useState<GenerationPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [ktpData, setKtpData] = useState<KTPData | null>(null);
  const [ktpPhoto, setKtpPhoto] = useState<string | null>(null);
  const [characterName, setCharacterName] = useState<string>("");
  const [lastInput, setLastInput] = useState<CharacterInput | null>(null);
  const [imageRetryCount, setImageRetryCount] = useState(0);

  const generationTokenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const isGenerating = phase === "generating-data" || phase === "submitting-image" || phase === "polling-image";

  const stopActiveRequests = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      stopActiveRequests();
    };
  }, [stopActiveRequests]);

  const parseErrorMessage = useCallback(async (response: Response, fallbackMessage: string) => {
    let payload: ApiErrorPayload | null = null;

    try {
      payload = (await response.json()) as ApiErrorPayload;
    } catch {
      payload = null;
    }

    if (!payload?.error) {
      return fallbackMessage;
    }

    if (!payload.requestId) {
      return payload.error;
    }

    return `${payload.error} (Request ID: ${payload.requestId})`;
  }, []);

  const wait = useCallback((durationMs: number, signal: AbortSignal) => {
    return new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(resolve, durationMs);

      signal.addEventListener(
        "abort",
        () => {
          window.clearTimeout(timeout);
          reject(new DOMException("Request cancelled", "AbortError"));
        },
        { once: true }
      );
    });
  }, []);

  const waitWithoutSignal = useCallback((durationMs: number) => {
    return new Promise<void>((resolve) => {
      window.setTimeout(resolve, durationMs);
    });
  }, []);

  const isRetriableError = useCallback((error: unknown): boolean => {
    if (error instanceof DOMException && error.name === "AbortError") {
      return false;
    }

    if (!(error instanceof Error)) {
      return false;
    }

    const message = error.message.toLowerCase();
    return (
      message.includes("timed out") ||
      message.includes("network") ||
      message.includes("unable to check") ||
      message.includes("request failed") ||
      message.includes("too many requests") ||
      message.includes("status 5")
    );
  }, []);

  const pollImageStatus = useCallback(
    async (taskId: string, signal: AbortSignal, token: number): Promise<string> => {
      const startedAt = Date.now();

      while (Date.now() - startedAt < POLL_TIMEOUT_MS) {
        if (signal.aborted || generationTokenRef.current !== token) {
          throw new DOMException("Request cancelled", "AbortError");
        }

        const response = await fetch(`/api/generate-image/poll?taskId=${encodeURIComponent(taskId)}`, {
          signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(await parseErrorMessage(response, "Unable to check image job status."));
        }

        const payload = (await response.json()) as {
          status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED";
          imageUrl?: string;
        };

        if (payload.status === "SUCCEEDED") {
          if (!payload.imageUrl) {
            throw new Error("Image task succeeded but image URL is missing.");
          }

          return payload.imageUrl;
        }

        if (payload.status === "FAILED") {
          throw new Error("Image generation failed on provider side.");
        }

        await wait(POLL_INTERVAL_MS, signal);
      }

      throw new Error("Image generation timed out. Please try again.");
    },
    [parseErrorMessage, wait]
  );

  const requestImageForPrompt = useCallback(
    async (visualPrompt: string, token: number, controller: AbortController) => {
      let attempt = 0;

      while (attempt <= MAX_IMAGE_RETRY_ATTEMPTS) {
        setImageRetryCount(attempt);
        setPhase("submitting-image");

        try {
          const imageResponse = await fetch("/api/generate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ visualPrompt }),
            signal: controller.signal,
          });

          if (!imageResponse.ok) {
            throw new Error(await parseErrorMessage(imageResponse, "Failed to start image generation job."));
          }

          const { taskId } = (await imageResponse.json()) as { taskId: string };

          if (!taskId) {
            throw new Error("Image generation job ID is missing.");
          }

          if (generationTokenRef.current !== token) {
            return;
          }

          setPhase("polling-image");

          const imageUrl = await pollImageStatus(taskId, controller.signal, token);

          if (generationTokenRef.current !== token) {
            return;
          }

          setKtpPhoto(toRenderableImageUrl(imageUrl));
          setPhase("success");
          setError(null);
          setImageRetryCount(attempt);
          return;
        } catch (error) {
          if (controller.signal.aborted || generationTokenRef.current !== token) {
            throw error;
          }

          if (attempt >= MAX_IMAGE_RETRY_ATTEMPTS || !isRetriableError(error)) {
            throw error;
          }

          attempt += 1;
          setPhase("submitting-image");
          await waitWithoutSignal(700 * attempt);
        }
      }
    },
    [isRetriableError, parseErrorMessage, pollImageStatus, waitWithoutSignal]
  );

  const generate = useCallback(
    async (input: CharacterInput) => {
      generationTokenRef.current += 1;
      const token = generationTokenRef.current;

      stopActiveRequests();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setPhase("generating-data");
      setError(null);
      setKtpData(null);
      setKtpPhoto(null);
      setImageRetryCount(0);
      setCharacterName(input.name);
      setLastInput(input);

      try {
        const dataResponse = await fetch("/api/generate-data", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: controller.signal,
        });

        if (!dataResponse.ok) {
          throw new Error(await parseErrorMessage(dataResponse, "Failed to generate character identity data."));
        }

        const generatedData = (await dataResponse.json()) as KTPData;

        if (generationTokenRef.current !== token) {
          return;
        }

        setKtpData(generatedData);

        if (generationTokenRef.current !== token) {
          return;
        }

        await requestImageForPrompt(generatedData.visualPrompt, token, controller);
      } catch (caughtError) {
        if (controller.signal.aborted || generationTokenRef.current !== token) {
          return;
        }

        const message = caughtError instanceof Error ? caughtError.message : "Unexpected generation error.";
        setError(message);
        setPhase("error");
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
    [parseErrorMessage, requestImageForPrompt, stopActiveRequests]
  );

  const retryImage = useCallback(async () => {
    if (!ktpData?.visualPrompt) {
      setError("Visual prompt is missing. Please generate data again.");
      return;
    }

    generationTokenRef.current += 1;
    const token = generationTokenRef.current;

    stopActiveRequests();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setError(null);
    setKtpPhoto(null);
    setImageRetryCount(0);

    try {
      await requestImageForPrompt(ktpData.visualPrompt, token, controller);
    } catch (caughtError) {
      if (controller.signal.aborted || generationTokenRef.current !== token) {
        return;
      }

      const message = caughtError instanceof Error ? caughtError.message : "Unexpected image retry error.";
      setError(message);
      setPhase("error");
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, [ktpData?.visualPrompt, requestImageForPrompt, stopActiveRequests]);

  const regenerate = useCallback(async () => {
    if (!lastInput || isGenerating) {
      return;
    }

    await generate(lastInput);
  }, [generate, isGenerating, lastInput]);

  return {
    generate,
    regenerate,
    retryImage,
    phase,
    isGenerating,
    error,
    ktpData,
    ktpPhoto,
    characterName,
    imageRetryCount,
    canRetryImage: Boolean(ktpData?.visualPrompt) && !isGenerating,
    canRegenerate: Boolean(lastInput) && !isGenerating,
  };
}
