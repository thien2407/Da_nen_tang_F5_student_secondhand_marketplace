import { AppState, Pressable, Text, View } from "react-native";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  onlineManager,
  useInfiniteQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { chatQueryKey } from "../data/communicationQueries";
import type { chatApi } from "../data/api";
import {
  chatDrafts,
  type DraftState,
  type PhotoDraft,
} from "../domain/useCases";
import { ChatScreen } from "./Screen";

type Props = {
  report?: (id: string) => void;
  detail?: (id: string) => void;
  explore?: () => void;
  focused?: boolean;
  media?: (id: string, size: number) => React.ReactNode;
  initialConversation?: string;
  accountId: string;
  sessionId: string;
  signal: AbortSignal;
  api: Pick<
    ReturnType<typeof chatApi>,
    "list" | "history" | "send" | "read" | "hide"
  >;
  source: "mock" | "remote";
  makeId: () => string;
  pickPhoto: (camera?: boolean) => Promise<PhotoDraft | null>;
  upload: Parameters<typeof chatDrafts>[3];
  openPhoto: (assetId: string) => void;
};

export function ConnectedChat(props: Props) {
  return (
    <SessionChat
      key={JSON.stringify([
        props.accountId,
        props.sessionId,
        props.initialConversation,
      ])}
      {...props}
    />
  );
}

function SessionChat({
  report,
  detail,
  explore,
  focused = false,
  media,
  initialConversation,
  accountId,
  sessionId,
  signal,
  api,
  source,
  makeId,
  pickPhoto,
  upload,
  openPhoto,
}: Props) {
  const [selected, select] = useState<string | null>(
    initialConversation ?? null,
  );
  const [warning, setWarning] = useState("");
  const [, renderDraft] = useState<DraftState>();
  const cache = useQueryClient();
  const root = useMemo(
    () => chatQueryKey(accountId, sessionId),
    [accountId, sessionId],
  );
  const drafts = useMemo(
    () =>
      chatDrafts(
        accountId,
        makeId,
        async (_owner, id, data, session) => {
          await api.send(id, data, session);
        },
        upload,
        sessionId,
      ),
    [accountId, makeId, api, upload, sessionId],
  );
  const inbox = useInfiniteQuery({
    queryKey: [...root, "inbox"],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal: request }) => api.list(pageParam, request),
    getNextPageParam: (last) => last.meta.nextCursor ?? undefined,
  });
  const history = useInfiniteQuery({
    queryKey: [...root, "thread", selected],
    enabled: selected !== null,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal: request }) =>
      api.history(selected!, pageParam, request),
    getNextPageParam: (last) => last.meta.nextCursor ?? undefined,
  });
  const summaries = inbox.data?.pages.flatMap((page) => page.data.items) ?? [];
  const messages = history.data?.pages.flatMap((page) => page.data.items) ?? [];
  const uniqueMessages = [
    ...new Map(
      messages.map((message) => [message.messageId, message]),
    ).values(),
  ];
  const latest = uniqueMessages[0]?.messageId;
  const conversation = summaries.find((row) => row.conversationId === selected);
  const canSend =
    history.data?.pages[0]?.meta.canSend ?? conversation?.canSend === true;

  useEffect(() => {
    const cancel = () => {
      void cache.cancelQueries({ queryKey: root });
    };
    signal.addEventListener("abort", cancel);
    if (signal.aborted) cancel();
    return () => signal.removeEventListener("abort", cancel);
  }, [cache, root, signal]);

  const [online, setOnline] = useState(onlineManager.isOnline());
  useEffect(() => onlineManager.subscribe(setOnline), []);
  const [retryRead, retry] = useState(0);
  const [failedRead, setFailedRead] = useState<string>();
  const [active, setActive] = useState(AppState.currentState === "active");
  useEffect(() => {
    if (active && focused && selected && !signal.aborted)
      void cache.invalidateQueries({ queryKey: [...root, "thread", selected] });
  }, [active, focused, selected, signal, cache, root]);
  const [visible, setVisible] = useState<string>();
  const onVisible = useCallback(
    ({
      viewableItems,
    }: {
      viewableItems: {
        index?: number | null;
        isViewable: boolean;
        item: { messageId: string };
      }[];
    }) => {
      setVisible(
        viewableItems.find((t) => t.index === 0 && t.isViewable)?.item
          .messageId,
      );
    },
    [],
  );
  useEffect(() => {
    const listener = AppState.addEventListener("change", (s) =>
      setActive(s === "active"),
    );
    return () => listener.remove();
  }, []);
  useEffect(() => {
    if (
      !selected ||
      !latest ||
      signal.aborted ||
      !focused ||
      !online ||
      !active ||
      visible !== latest ||
      history.isError
    )
      return;
    let current = true;
    void api
      .read(selected, latest, signal)
      .then(() => {
        if (current && !signal.aborted) setFailedRead(undefined);
        if (current && !signal.aborted)
          void cache.invalidateQueries({ queryKey: [...root, "inbox"] });
      })
      .catch(() => {
        if (current && !signal.aborted) setFailedRead(latest);
      });
    return () => {
      current = false;
    };
  }, [
    api,
    cache,
    root,
    selected,
    latest,
    signal,
    visible,
    online,
    retryRead,
    focused,
    active,
    history.isError,
  ]);

  function safe(action: () => Promise<unknown>, error: string) {
    if (signal.aborted) return;
    setWarning("");
    void action().catch(() => {
      if (!signal.aborted) setWarning(error);
    });
  }

  if (!selected)
    return (
      <View style={{ flex: 1 }}>
        {!!warning && <Text accessibilityRole="alert">{warning}</Text>}
        <ChatScreen
          mode="inbox"
          explore={explore}
          media={media}
          source={source}
          status={
            inbox.isError ? "error" : inbox.isPending ? "loading" : "ready"
          }
          reload={() => void inbox.refetch()}
          items={summaries}
          open={(id) => {
            setWarning("");
            select(id);
          }}
          hide={(id) =>
            safe(async () => {
              await api.hide(id, signal);
              if (!signal.aborted) {
                const result = await inbox.refetch();
                if (!signal.aborted && !result.isError)
                  setWarning("Đã ẩn hội thoại khỏi hộp thư của bạn.");
              }
            }, "Chưa ẩn được hội thoại.")
          }
        />
        {inbox.hasNextPage && (
          <Pressable
            accessibilityRole="button"
            onPress={() => void inbox.fetchNextPage()}
          >
            <Text>Tải thêm hội thoại</Text>
          </Pressable>
        )}
      </View>
    );

  return (
    <View style={{ flex: 1 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setWarning("");
          setVisible(undefined);
          select(null);
        }}
      >
        <Text>Quay lại</Text>
      </Pressable>
      {!!warning && <Text accessibilityRole="alert">{warning}</Text>}
      {failedRead &&
        failedRead === latest &&
        visible === latest &&
        focused &&
        online &&
        active && (
          <Pressable
            accessibilityRole="button"
            onPress={() => retry((n) => n + 1)}
          >
            <Text>Thử lại đánh dấu đã đọc</Text>
          </Pressable>
        )}
      <ChatScreen
        mode="thread"
        report={
          report &&
          conversation?.context?.buying &&
          conversation.listingStatus === "ACTIVE"
            ? () => report(conversation.listingId)
            : undefined
        }
        detail={
          conversation && detail && conversation.listingStatus === "ACTIVE"
            ? () => detail(conversation.listingId)
            : undefined
        }
        key={selected}
        accountId={accountId}
        media={media}
        context={history.data?.pages[0]?.meta.context ?? conversation?.context}
        source={source}
        status={
          history.isError ? "error" : history.isPending ? "loading" : "ready"
        }
        reload={() => void history.refetch()}
        canSend={canSend}
        onVisible={onVisible}
        messages={uniqueMessages}
        draft={drafts.get(selected)}
        editText={(text) =>
          renderDraft(drafts.edit(selected, { ...drafts.get(selected), text }))
        }
        choosePhoto={(camera) =>
          safe(
            async () => {
              const photo = await pickPhoto(camera);
              if (photo && !signal.aborted)
                renderDraft(
                  drafts.edit(selected, {
                    text: drafts.get(selected).text,
                    photo,
                  }),
                );
            },
            camera
              ? "Không thể chụp ảnh. Kiểm tra quyền camera trong cài đặt hoặc chọn từ thư viện."
              : "Không thể dùng ảnh. Hãy chọn một ảnh JPEG, PNG hoặc WebP tối đa 5 MB.",
          )
        }
        cancelPhoto={() =>
          renderDraft(
            drafts.edit(selected, {
              text: drafts.get(selected).text,
              photo: null,
            }),
          )
        }
        openPhoto={openPhoto}
        send={() =>
          safe(async () => {
            const pending = drafts.submit(selected, canSend, signal);
            renderDraft(drafts.get(selected));
            const result = await pending;
            if (signal.aborted) return;
            renderDraft(result);
            if (result.refreshAccess)
              setWarning(result.error ?? "Quyền gửi tin đã thay đổi.");
            if (result.phase !== "failed" || result.refreshAccess)
              await Promise.all([history.refetch(), inbox.refetch()]);
          }, "Không gửi được tin nhắn.")
        }
        older={
          history.hasNextPage ? () => void history.fetchNextPage() : undefined
        }
      />
    </View>
  );
}
