import { z } from "zod";

export const settings = z.object({
  GEMINI_MODEL: z.literal("gemini-3.1-flash-lite"),
  GEMINI_API_KEY: z.string().trim().min(20),
  AI_DAILY_LIMIT: z.literal("20"),
  AI_TIMEOUT_MS: z.literal("15000"),
  AI_PROVIDER_DAILY_LIMIT: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.int().positive()),
});
export type Settings = z.infer<typeof settings>;

export function aiSettings(env: NodeJS.ProcessEnv = process.env) {
  if (env.AI_ENABLED !== "true") return;
  const result = settings.safeParse(env);
  return result.success ? result.data : undefined;
}
