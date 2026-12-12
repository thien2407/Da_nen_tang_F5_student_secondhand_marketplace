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
    labels: Awaited<ReturnType<typeof classify>>;
  }>();
  useEffect(() => {
    let active = true;
    if (uri)
      void classify(uri).then((labels) => {
        if (active) set({ uri, labels });
      });
    return () => {
      active = false;
    };
  }, [uri]);
  return {
    categories,
    option: result?.uri === uri ? suggest(result.labels, categories) : null,
  };
}
