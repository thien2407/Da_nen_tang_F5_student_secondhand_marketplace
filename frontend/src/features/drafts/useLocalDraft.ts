import { storageMessage } from "./data/sqliteDrafts";
import { useCallback, useState, useRef } from "react";
import { randomUUID } from "expo-crypto";
import { useAppState } from "../../app/providers/AppProviders";
import type { Draft, DraftInput } from "./domain/DraftRepository";
export function useLocalDraft(accountId: string) {
  const { drafts } = useAppState();
  const [items, list] = useState<readonly Draft[]>([]);
  const reload = useCallback(async () => {
    if (drafts) list(await (await drafts()).list(accountId));
  }, [accountId, drafts]);
  const [status, message] = useState("");
  const [id, select] = useState(() => randomUUID() as string);
  const queue = useRef(Promise.resolve());
  function persist(
    data: Omit<DraftInput, "accountId" | "schemaVersion" | "id">,
  ) {
    if (!drafts) return;
    message("Đang lưu nháp…");
    const current = queue.current.then(async () => {
      await (await drafts()).save({ ...data, id, accountId, schemaVersion: 1 });
      await reload();
    });
    void current.then(
      () => {
        if (queue.current === tail) message("Đã lưu nháp trên máy");
      },
      () => {},
    );
    const tail = (queue.current = current.catch((err) => {
      if (queue.current === tail) message(storageMessage(err));
    }));
  }
  return { items, reload, status, persist, id, select, enabled: !!drafts };
}
