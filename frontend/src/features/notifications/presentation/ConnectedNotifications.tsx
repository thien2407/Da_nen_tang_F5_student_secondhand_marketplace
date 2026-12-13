import { useState } from "react";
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
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selected, select] = useState<Notice | null>(null);
  const colors = usePalette();
  const { items, feed, read, readAll, count } = useNotificationQueries(
    accountId,
    api,
    unreadOnly,
    undefined,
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
      {(read.isError || readAll.isError) && !session.signal.aborted && (
        <Text accessibilityRole="alert" style={{ color: colors.ink }}>
          Chưa cập nhật được dấu đã đọc.
        </Text>
      )}
      <NotificationScreen
        source={source}
        items={items}
        selected={selected}
        unreadOnly={unreadOnly}
        status={feed.isError ? "error" : feed.isPending ? "loading" : "ready"}
        more={feed.hasNextPage}
        setUnreadOnly={setUnreadOnly}
        select={(row) => {
          if (session.signal.aborted) return;
          select(row);
          if (row && !row.readAt)
            read.mutate(row.notificationId, {
              onSuccess: ({ readAt }) =>
                select((current) =>
                  current?.notificationId === row.notificationId
                    ? { ...current, readAt }
                    : current,
                ),
            });
        }}
        readAll={() => {
          if (!session.signal.aborted && !readAll.isPending) readAll.mutate();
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
