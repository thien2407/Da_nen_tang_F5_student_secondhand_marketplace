export class AiFailure extends Error {
  readonly status: number;
  constructor(status: number) {
    super("AI");
    this.status = status;
  }
}
export async function bounded<T>(
  work: (signal: AbortSignal) => Promise<T>,
  external?: AbortSignal,
  budgetMs = 15000,
) {
  const controller = new AbortController();
  const abort = () => controller.abort(new AiFailure(504));
  const timer = setTimeout(abort, Math.min(15000, budgetMs));
  const signal = controller.signal;
  external?.addEventListener("abort", abort, { once: true });
  try {
    if (external?.aborted) throw new AiFailure(504);
    return await Promise.race([
      work(signal),
      new Promise<never>((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), {
          once: true,
        });
      }),
    ]);
  } finally {
    clearTimeout(timer);
    external?.removeEventListener("abort", abort);
    controller.abort();
  }
}
