import { z } from "zod";

export const themeSchema = z.enum(["Random", "Ramadan", "Fantasy", "Sci-Fi"]);

export const generateDataBodySchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(10).max(1500),
  theme: themeSchema,
});

export const generatedKtpDataSchema = z.object({
  nik: z.string().trim().regex(/^\d{16}$/, "NIK must contain 16 digits."),
  provinsi: z.string().trim().min(4).max(80),
  ttl: z.string().trim().min(3).max(160),
  pekerjaan: z.string().trim().min(2).max(120),
  mbti: z.string().trim().regex(/^[A-Z]{4}$/, "MBTI must contain 4 uppercase letters."),
  mbtiReasoning: z.string().trim().min(6).max(220),
  golonganDarah: z.string().trim().min(2).max(80),
  sifatDominan: z.string().trim().min(2).max(120),
  kelemahanFatal: z.string().trim().min(6).max(220),
  quoteHidup: z.string().trim().min(6).max(220),
  levelIntrovert: z.number().int().min(0).max(100),
  visualPrompt: z.string().trim().min(20).max(4000),
});

export const generateImageBodySchema = z.object({
  visualPrompt: z.string().trim().min(20).max(4000),
});

export const pollQuerySchema = z.object({
  taskId: z.string().trim().min(1).max(128),
});

export const imageProxyQuerySchema = z.object({
  url: z
    .string()
    .url()
    .max(4096)
    .transform((value, context) => {
      try {
        return new URL(value);
      } catch {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Image URL is invalid.",
        });
        return z.NEVER;
      }
    })
    .refine((value) => value.protocol === "https:", {
      message: "Image URL must use https protocol.",
    }),
});

export const qrQuerySchema = z.object({
  data: z.string().trim().min(1).max(4096),
});

export type GenerateDataBody = z.infer<typeof generateDataBodySchema>;
export type GeneratedKtpData = z.infer<typeof generatedKtpDataSchema>;
export type GenerateImageBody = z.infer<typeof generateImageBodySchema>;
export type PollQuery = z.infer<typeof pollQuerySchema>;
export type ImageProxyQuery = z.infer<typeof imageProxyQuerySchema>;
export type QrQuery = z.infer<typeof qrQuerySchema>;
