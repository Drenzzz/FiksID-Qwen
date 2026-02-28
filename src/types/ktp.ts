export interface KTPData {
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
  visualPrompt: string;
}

export interface CharacterInput {
  name: string;
  description: string;
  theme: "Random" | "Ramadan" | "Fantasy" | "Sci-Fi";
}

export interface WanImageJobResponse {
  taskId: string;
}

export interface WanImagePollResponse {
  status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED";
  imageUrl?: string;
}
