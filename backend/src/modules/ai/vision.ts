import { draft, jsonSchema } from "./schemas";
import { prompts } from "./prompts";
import type { Provider } from "./geminiClient";
import { AiFailure } from "./timeout";
export async function vision(
  call: Provider,
  signal: AbortSignal,
  image: { mimeType: string; data: string },
  categories: string[],
) {
  const parsed = draft.safeParse(
    await call(
      {
        task: prompts.draft,
        schema: jsonSchema(draft),
        data: { categories },
        image,
      },
      signal,
    ),
  );
  if (!parsed.success) throw new AiFailure(502);
  return parsed.data;
}
