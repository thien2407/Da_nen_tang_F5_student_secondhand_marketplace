import type { Settings } from "./config";

export type Input = {
  task: string;
  data: unknown;
  schema: unknown;
  image?: { mimeType: string; data: string };
};
export type Provider = (input: Input, signal: AbortSignal) => Promise<unknown>;

export function createProvider(
  env: Settings,
  fetch?: typeof globalThis.fetch,
): Provider {
  return async ({ task, data, schema, image }, signal) => {
    const { GoogleGenAI } = await import("@google/genai");
    const client = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
      httpOptions: {
        ...(fetch ? { fetch } : {}),
        retryOptions: { attempts: 1 },
        timeout: 15000,
      },
    });
    signal.throwIfAborted();
    const result = await client.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: [
        { text: JSON.stringify(data) },
        ...(image ? [{ inlineData: image }] : []),
      ],
      config: {
        systemInstruction: task,
        responseMimeType: "application/json",
        responseJsonSchema: schema,
        temperature: 0,
        abortSignal: signal,
      },
    });
    return JSON.parse(result.text ?? "");
  };
}
