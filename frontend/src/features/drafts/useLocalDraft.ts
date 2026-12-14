import { storageMessage } from "./data/sqliteDrafts";
import { AppState, Platform } from "react-native";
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
  const revision = useRef(0);
  const [conflict, setConflict] = useState<false | "gone" | "changed">(false);
  const channel = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    if (Platform.OS !== "web" || typeof BroadcastChannel === "undefined")
      return;
    const bus = new BroadcastChannel("listing-drafts:" + accountId);
    channel.current = bus;
    bus.onmessage = () =>
      void reload().catch(() => message("Không đọc được nháp trên máy"));
    return () => {
      channel.current = null;
      bus.close();
    };
  }, [accountId, reload]);
  type Content = Omit<DraftInput, "accountId" | "schemaVersion" | "id">;
  const unsaved = useRef<Content | null>(null);
  const queue = useRef(Promise.resolve());
  const failure = useRef<unknown>(null);
  async function ensureSaved() {
    await queue.current;
    if (failure.current) throw Error(storageMessage(failure.current));
  }
  const latest = useRef<(() => Promise<void>) | null>(null);
  useEffect(() => {
    if (Platform.OS === "web") return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" || !latest.current) return;
      const flush = latest.current;
      queue.current = queue.current
        .then(flush)
        .catch((err) => message(storageMessage(err)));
    });
    return () => subscription.remove();
  }, []);
  function persist(data: Content, target = id) {
    if (!drafts) return;
    unsaved.current = data;
    message("Đang lưu nháp…");
    const flush = async () => {
      await writer.run(async () => {
        const repo = await drafts();
        writer.check();
        const saved = await repo.save(
          { ...data, id: target, accountId, schemaVersion: 1 },
          revision.current,
        );
        revision.current = saved?.revision ?? 0;
        channel.current?.postMessage(target);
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
        const stale = err?.name === "DraftConflict";
        setConflict(
          stale ? "changed" : err?.name === "DraftGone" ? "gone" : false,
        );
        message(
          stale || err?.name === "DraftGone"
            ? err.message
            : storageMessage(err),
        );
      }
    }));
  }
  async function discard(key: string) {
    if (!drafts) return;
    if (key === id) latest.current = null;
    await queue.current;
    await (
      await drafts()
    ).remove(
      accountId,
      key,
      key === id
        ? revision.current
        : items.find((item) => item.id === key)?.revision,
    );
    channel.current?.postMessage(key);
    if (key === id) reset();
    await reload();
  }
  async function open(key: string, force = false) {
    if (force) await queue.current;
    else await ensureSaved();
    if (!drafts) return;
    const row = await (await drafts()).find(accountId, key);
    if (!row) throw Error("Nháp không còn trên máy");
    latest.current = null;
    checkDraft(row);
    if (row.accountId !== accountId || row.id !== key)
      throw Error("Sai tài khoản");
    revision.current = row.revision ?? 0;
    failure.current = null;
    setConflict(false);
    select(key);
    message("Đã mở nháp");
    return row;
  }
  async function saveCopy() {
    await queue.current;
    if (!conflict || !unsaved.current) return;
    const key = randomUUID();
    reset(key);
    persist(unsaved.current, key);
    await ensureSaved();
  }
  function reset(key: string = randomUUID()) {
    revision.current = 0;
    setConflict(false);
    failure.current = null;
    latest.current = null;
    select(key);
    message("");
  }
  return {
    revision,
    conflict,
    saveCopy,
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
