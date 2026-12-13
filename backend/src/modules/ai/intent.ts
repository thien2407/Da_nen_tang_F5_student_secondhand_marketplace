import { intent, jsonSchema } from "./schemas";
import { prompts, redact } from "./prompts";
import type { Provider } from "./geminiClient";
import { AiFailure } from "./timeout";
export async function interpret(
  call: Provider,
  signal: AbortSignal,
  question: string,
  history: string[],
) {
  const raw = await call(
    {
      task: prompts.intent,
      data: {
        question: redact(question.normalize("NFC")),
        history: history.map(redact),
      },
      schema: jsonSchema(intent),
    },
    signal,
  );
  const parsed = intent.safeParse(raw);
  if (!parsed.success) throw new AiFailure(502);
  return parsed.data;
}
