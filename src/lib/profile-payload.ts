import { KTPData } from "@/types/ktp";

export interface CharacterProfilePayload {
  name: string;
  nik: string;
  ttl: string;
  pekerjaan: string;
  mbti: string;
  mbtiReasoning: string;
  golonganDarah: string;
  zodiakAlternatif: string;
  kelemahanFatal: string;
  quoteHidup: string;
  levelIntrovert: number;
  imageUrl?: string;
}

export function buildCharacterProfilePayload(name: string, data: KTPData, imageUrl?: string): CharacterProfilePayload {
  return {
    name,
    nik: data.nik,
    ttl: data.ttl,
    pekerjaan: data.pekerjaan,
    mbti: data.mbti,
    mbtiReasoning: data.mbtiReasoning,
    golonganDarah: data.golonganDarah,
    zodiakAlternatif: data.zodiakAlternatif,
    kelemahanFatal: data.kelemahanFatal,
    quoteHidup: data.quoteHidup,
    levelIntrovert: data.levelIntrovert,
    imageUrl,
  };
}

export function encodeCharacterProfilePayload(payload: CharacterProfilePayload): string {
  const json = JSON.stringify(payload);
  const base64 =
    typeof window === "undefined"
      ? Buffer.from(json, "utf8").toString("base64")
      : btoa(String.fromCharCode(...new TextEncoder().encode(json)));

  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeCharacterProfilePayload(input: string): CharacterProfilePayload | null {
  try {
    const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
    const padding = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
    const normalized = base64 + padding;
    const json =
      typeof window === "undefined"
        ? Buffer.from(normalized, "base64").toString("utf8")
        : new TextDecoder().decode(Uint8Array.from(atob(normalized), (char) => char.charCodeAt(0)));
    const parsed = JSON.parse(json) as CharacterProfilePayload;

    if (!parsed?.name || !parsed?.nik || !parsed?.quoteHidup) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
