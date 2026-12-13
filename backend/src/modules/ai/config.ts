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

export function inspectAiConfig(env: NodeJS.ProcessEnv) {
  if (env.AI_ENABLED !== "true") return { state: "disabled" } as const;
  const result = settings.safeParse(env);
  if (!result.success) {
    const fields = Object.keys(result.error.flatten().fieldErrors);
    return { state: "invalid", fields } as const;
  }
  return { state: "ready", data: result.data } as const;
}

export function aiSettings(env: NodeJS.ProcessEnv = process.env) {
  return inspectAiConfig(env).data;
}
