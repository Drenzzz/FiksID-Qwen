import { z } from "zod";

export const themeSchema = z.enum(["Random", "Ramadan", "Fantasy", "Sci-Fi"]);

export const generateDataBodySchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(10).max(1500),
  theme: themeSchema,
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
export type GenerateImageBody = z.infer<typeof generateImageBodySchema>;
export type PollQuery = z.infer<typeof pollQuerySchema>;
export type ImageProxyQuery = z.infer<typeof imageProxyQuerySchema>;
export type QrQuery = z.infer<typeof qrQuerySchema>;
