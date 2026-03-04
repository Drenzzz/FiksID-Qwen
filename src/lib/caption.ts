import { KTPData } from "@/types/ktp";

export type SocialPlatform = "instagram" | "tiktok" | "x";

export function buildViralCaption(platform: SocialPlatform, name: string, data: KTPData): string {
  const baseLines = [
    `Meet ${name}, officially registered in FiksID multiverse.`,
    `Province: ${data.provinsi}`,
    `Job: ${data.pekerjaan}`,
    `Dominant trait: ${data.sifatDominan}`,
    `MBTI: ${data.mbti} (${data.mbtiReasoning})`,
    `Fatal weakness: ${data.kelemahanFatal}`,
    `Life quote: "${data.quoteHidup}"`,
  ];

  const platformLine =
    platform === "instagram"
      ? "Drop your fictional identity next and tag your chaos partner."
      : platform === "tiktok"
        ? "POV: your parallel-universe ID card is more real than your Monday schedule."
        : "This fictional ID card has better lore than most timelines.";

  const hashtags =
    platform === "instagram"
      ? "#FiksID #KTPFiksi #AIIndonesia #CharacterGenerator #RamadanCreativity"
      : platform === "tiktok"
        ? "#FiksID #AIGenerator #KTPFiksi #TikTokIndonesia #StoryTime"
        : "#FiksID #KTPFiksi #BuildInPublic #AlibabaCloud #AICreativity";

  return `${baseLines.join("\n")}\n${platformLine}\n\n${hashtags}`;
}
