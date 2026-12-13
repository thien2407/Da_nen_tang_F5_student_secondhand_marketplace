import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
import { useNotificationQueries } from "../data/queries";
import { noticeDestination, type Notice } from "../domain/useCases";
import { NotificationScreen } from "./Screen";

type Props = {
  accountId: string;
  session: { id: string; signal: AbortSignal };
  api: Parameters<typeof useNotificationQueries>[1];
  source: "mock" | "remote";
  navigate: (
    destination: NonNullable<ReturnType<typeof noticeDestination>>,
  ) => void;
};

export function ConnectedNotifications(props: Props) {
  return (
    <SessionInbox
      key={JSON.stringify([props.accountId, props.session.id])}
      {...props}
    />
  );
}

function SessionInbox({ accountId, session, api, source, navigate }: Props) {
  const activeReads = useRef(new Set<string>());
  const [failed, setFailed] = useState(() => new Set<string>());
  function setFailure(id: string, value: boolean) {
    setFailed((previous) => {
      if (previous.has(id) === value) return previous;
      const next = new Set(previous);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
  }
  const [kind, filter] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selected, select] = useState<Notice | null>(null);
  const colors = usePalette();
  const { items, feed, read, readAll, count } = useNotificationQueries(
    accountId,
    api,
    unreadOnly,
    kind || undefined,
    session,
  );
  const destination = selected && noticeDestination(selected);
  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      {count.isError && (
        <Pressable
          accessibilityRole="button"
          onPress={() => void count.refetch()}
        >
          <Text style={{ color: colors.primary }}>Thử tải lại số chưa đọc</Text>
        </Pressable>
      )}
      {count.data !== undefined && (
        <Text
          style={{
            color: colors.onPrimary,
            backgroundColor: colors.primary,
            fontWeight: "700",
            padding: 14,
            textAlign: "center",
          }}
        >
          {count.data} thông báo chưa đọc
        </Text>
      )}
      {(selected
        ? !selected.readAt && failed.has(selected.notificationId)
        : readAll.isError) &&
        !session.signal.aborted && (
          <Text accessibilityRole="alert" style={{ color: colors.ink }}>
            Chưa cập nhật được dấu đã đọc.
          </Text>
        )}
      <NotificationScreen
        source={source}
        items={items}
        selected={selected}
        retryRead={!!selected && failed.has(selected.notificationId)}
        unreadOnly={unreadOnly}
        kind={kind}
        filter={filter}
        status={feed.isError ? "error" : feed.isPending ? "loading" : "ready"}
        more={feed.hasNextPage}
        setUnreadOnly={setUnreadOnly}
        select={(row) => {
          if (session.signal.aborted) return;
          select(row);
          if (!row || row.readAt || activeReads.current.has(row.notificationId))
            return;
          const id = row.notificationId;
          activeReads.current.add(id);
          setFailure(id, false);
          void read
            .mutateAsync(id)
            .then(
              ({ readAt }) => {
                if (!session.signal.aborted)
                  select((current) =>
                    current?.notificationId === id
                      ? { ...current, readAt }
                      : current,
                  );
              },
              () => {
                if (!session.signal.aborted) setFailure(id, true);
              },
            )
            .finally(() => activeReads.current.delete(id));
        }}
        readAll={() => {
          if (!session.signal.aborted && !readAll.isPending)
            readAll.mutate(undefined, {
              onSuccess: () => setFailed(new Set<string>()),
            });
        }}
        loadMore={() => void feed.fetchNextPage()}
        reload={() => {
          void feed.refetch();
          void count.refetch();
        }}
        openTarget={
          destination
            ? () => {
                if (!session.signal.aborted) navigate(destination);
              }
            : undefined
        }
      />
    </View>
  );
}
