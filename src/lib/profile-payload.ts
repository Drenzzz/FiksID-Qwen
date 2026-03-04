import { KTPData } from "@/types/ktp";
import { z } from "zod";

export interface CharacterProfilePayload {
  name: string;
  nik: string;
  provinsi: string;
  ttl: string;
  pekerjaan: string;
  mbti: string;
  mbtiReasoning: string;
  golonganDarah: string;
  sifatDominan: string;
  kelemahanFatal: string;
  quoteHidup: string;
  levelIntrovert: number;
  imageUrl?: string;
}

function isValidProfileImageUrl(value: string): boolean {
  if (value.startsWith("/") || value.startsWith("data:image/")) {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const profilePayloadSchema = z.object({
  name: z.string().trim().min(1).max(80),
  nik: z.string().trim().regex(/^\d{16}$/),
  provinsi: z.string().trim().min(4).max(80),
  ttl: z.string().trim().min(3).max(160),
  pekerjaan: z.string().trim().min(2).max(120),
  mbti: z.string().trim().regex(/^[A-Z]{4}$/),
  mbtiReasoning: z.string().trim().min(6).max(220),
  golonganDarah: z.string().trim().min(2).max(80),
  sifatDominan: z.string().trim().min(2).max(120),
  kelemahanFatal: z.string().trim().min(6).max(220),
  quoteHidup: z.string().trim().min(6).max(220),
  levelIntrovert: z.number().int().min(0).max(100),
  imageUrl: z
    .string()
    .trim()
    .max(4096)
    .refine((value) => isValidProfileImageUrl(value), { message: "Invalid image URL" })
    .optional(),
});

const MAX_PROFILE_PAYLOAD_LENGTH = 6000;

export function buildCharacterProfilePayload(name: string, data: KTPData, imageUrl?: string): CharacterProfilePayload {
  return {
    name,
    nik: data.nik,
    provinsi: data.provinsi,
    ttl: data.ttl,
    pekerjaan: data.pekerjaan,
    mbti: data.mbti,
    mbtiReasoning: data.mbtiReasoning,
    golonganDarah: data.golonganDarah,
    sifatDominan: data.sifatDominan,
    kelemahanFatal: data.kelemahanFatal,
    quoteHidup: data.quoteHidup,
    levelIntrovert: data.levelIntrovert,
    imageUrl,
  };
}

export function encodeCharacterProfilePayload(payload: CharacterProfilePayload): string {
  const validatedPayload = profilePayloadSchema.parse(payload);
  const json = JSON.stringify(validatedPayload);
  const base64 =
    typeof window === "undefined"
      ? Buffer.from(json, "utf8").toString("base64")
      : btoa(String.fromCharCode(...new TextEncoder().encode(json)));

  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeCharacterProfilePayload(input: string): CharacterProfilePayload | null {
  if (!input || input.length > MAX_PROFILE_PAYLOAD_LENGTH) {
    return null;
  }

  try {
    const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
    const padding = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
    const normalized = base64 + padding;
    const json =
      typeof window === "undefined"
        ? Buffer.from(normalized, "base64").toString("utf8")
        : new TextDecoder().decode(Uint8Array.from(atob(normalized), (char) => char.charCodeAt(0)));
    const parsed = JSON.parse(json) as unknown;
    const validated = profilePayloadSchema.safeParse(parsed);
    return validated.success ? validated.data : null;
  } catch {
    return null;
  }
}
