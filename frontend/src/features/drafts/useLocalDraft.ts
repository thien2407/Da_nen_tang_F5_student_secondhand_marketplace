import { storageMessage } from "./data/sqliteDrafts";
import { AppState } from "react-native";
import { useMemo, useEffect, useCallback, useState, useRef } from "react";
import { randomUUID } from "expo-crypto";
import { useAppState } from "../../app/providers/AppProviders";
import { checkDraft } from "./domain/DraftRepository";
import type { Draft, DraftInput } from "./domain/DraftRepository";
export function useLocalDraft(accountId: string) {
  const { drafts, draftWriter } = useAppState();
  const writer = useMemo(
    () => draftWriter(accountId),
    [draftWriter, accountId],
  );
  const [items, list] = useState<readonly Draft[]>([]);
  const reload = useCallback(async () => {
    if (drafts) list(await (await drafts()).list(accountId));
  }, [accountId, drafts]);
  const [status, message] = useState("");
  useEffect(() => {
    let active = true;
    if (drafts)
      void drafts()
        .then((repo) => repo.list(accountId))
        .then(
          (rows) => {
            if (active) list(rows);
          },
          () => {
            if (active) message("Không đọc được nháp trên máy");
          },
        );
    return () => {
      active = false;
    };
  }, [accountId, drafts]);
  const [id, select] = useState(() => randomUUID() as string);
  const queue = useRef(Promise.resolve());
  const failure = useRef<unknown>(null);
  async function ensureSaved() {
    await queue.current;
    if (failure.current) throw Error(storageMessage(failure.current));
  }
  const latest = useRef<(() => Promise<void>) | null>(null);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" || !latest.current) return;
      const flush = latest.current;
      queue.current = queue.current
        .then(flush)
        .catch((err) => message(storageMessage(err)));
    });
    return () => subscription.remove();
  }, []);
  function persist(
    data: Omit<DraftInput, "accountId" | "schemaVersion" | "id">,
  ) {
    if (!drafts) return;
    message("Đang lưu nháp…");
    const flush = async () => {
      await writer.run(async () => {
        const repo = await drafts();
        writer.check();
        await repo.save({ ...data, id, accountId, schemaVersion: 1 });
      });
      failure.current = null;
      await reload();
    };
    latest.current = flush;
    const current = queue.current.then(flush);
    void current.then(
      () => {
        if (queue.current === tail) message("Đã lưu nháp trên máy");
      },
      () => {},
    );
    const tail = (queue.current = current.catch((err) => {
      if (queue.current === tail) {
        failure.current = err;
        message(storageMessage(err));
      }
    }));
  }
  async function discard(key: string) {
    if (!drafts) return;
    if (key === id) latest.current = null;
    await queue.current;
    await (await drafts()).remove(accountId, key);
    if (key === id) reset();
    await reload();
  }
  async function open(key: string) {
    await ensureSaved();
    if (!drafts) return;
    const row = await (await drafts()).find(accountId, key);
    if (!row) throw Error("Nháp không còn trên máy");
    latest.current = null;
    checkDraft(row);
    if (row.accountId !== accountId || row.id !== key)
      throw Error("Sai tài khoản");
    select(key);
    message("Đã mở nháp");
    return row;
  }
  function reset() {
    failure.current = null;
    latest.current = null;
    select(randomUUID());
    message("");
  }
  return {
    writer,
    ensureSaved,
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
