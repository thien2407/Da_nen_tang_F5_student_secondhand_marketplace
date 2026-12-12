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
  async function discard(key: string) {
    if (!drafts) return;
    await queue.current;
    await (await drafts()).remove(accountId, key);
    if (key === id) reset();
    await reload();
  }
  async function open(key: string) {
    await queue.current;
    if (!drafts) return;
    const row = await (await drafts()).find(accountId, key);
    if (!row) throw Error("Nháp không còn trên máy");
    select(key);
    message("Đã mở nháp");
    return row;
  }
  function reset() {
    select(randomUUID());
    message("");
  }
  return {
    discard,
    open,
    reset,
    items,
    reload,
    status,
    persist,
    id,
    select,
    enabled: !!drafts,
  };
}
