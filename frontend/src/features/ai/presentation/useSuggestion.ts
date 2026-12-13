import { useState, useEffect } from "react";
import { classify } from "../data/imageLabeling";
import { suggest } from "../domain/suggestion";
import { cached, remember } from "../data/cache";
import type { Category } from "../../catalog/domain/CatalogRepository";
export function useSuggestion(
  uri: string,
  live: readonly Category[] | undefined,
) {
  const [offline, store] = useState<readonly Category[]>([]);
  useEffect(() => {
    if (live) {
      void remember(live).catch(() => {});
      return;
    }
    void cached()
      .then(store)
      .catch(() => {});
  }, [live]);
  const categories = live ?? offline;
  const [result, set] = useState<{
    uri: string;
    durationMs: number;
    outcome: Awaited<ReturnType<typeof classify>>;
  }>();
  useEffect(() => {
    let active = true;
    const start = performance.now();
    if (uri)
      void classify(uri).then((outcome) => {
        if (active)
          set({ uri, outcome, durationMs: performance.now() - start });
      });
    return () => {
      active = false;
    };
  }, [uri]);
  return {
    categories,
    durationMs: result?.uri === uri ? result.durationMs : null,
    status: result?.uri === uri ? result.outcome.status : null,
    option:
      result?.uri === uri ? suggest(result.outcome.labels, categories) : null,
  };
}
