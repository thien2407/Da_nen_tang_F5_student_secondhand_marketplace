import { PrismaClient } from "@prisma/client";
import { withActor } from "../../db/withActor";
import { AiFailure } from "./timeout";

export function period(now = Date.now()) {
  const date = new Date(now + 7 * 3600000).toISOString().slice(0, 10);
  return {
    date,
    resetAt: new Date(
      Date.parse(date + "T00:00:00+07:00") + 86400000,
    ).toISOString(),
  };
}
export async function reserve(
  db: PrismaClient,
  id: string,
  cap: number,
  first: boolean,
  signal: AbortSignal,
) {
  const day = period().date;
  await withActor(db, id, async (tx) => {
    signal.throwIfAborted();
    const rows = await tx.$queryRaw<
      { ok: boolean }[]
    >`SELECT public.vku_ai_reserve(${day}::date,${cap}::integer,${first}) AS ok`;
    signal.throwIfAborted();
    if (!rows[0]?.ok) throw new AiFailure(429);
  });
}

import type { Provider } from "./geminiClient";
export function metered(
  db: PrismaClient,
  id: string,
  cap: number,
  provider: Provider,
): Provider {
  let first = true;
  return async (input, signal) => {
    await reserve(db, id, cap, first, signal);
    first = false;
    signal.throwIfAborted();
    try {
      return await provider(input, signal);
    } catch (e) {
      signal.throwIfAborted();
      throw new AiFailure(
        e instanceof SyntaxError
          ? 502
          : (e as { status?: number })?.status === 429
            ? 429
            : 503,
      );
    }
  };
}
