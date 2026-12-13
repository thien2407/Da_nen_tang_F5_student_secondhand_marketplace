import { useInfiniteQuery } from "@tanstack/react-query";
import { Text } from "react-native";
import { chatApi } from "../../chat/data/api";
import { useAppState } from "../../../app/providers/AppProviders";
import { Button, Sheet } from "./Parts";
import { usePalette } from "../../../shared/theme/usePalette";
export function Related({
  owner,
  id,
  close,
  open,
}: {
  owner: string;
  id: string;
  close: () => void;
  open: (id: string) => void;
}) {
  const { api } = useAppState(),
    c = usePalette();
  const q = useInfiniteQuery({
    queryKey: ["seller-threads", owner, id],
    gcTime: 0,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) => chatApi(api).list(pageParam, signal),
    getNextPageParam: (last) => last.meta.nextCursor ?? undefined,
  });
  const rows =
    q.data?.pages
      .flatMap((page) => page.data.items)
      .filter((x) => x.listingId === id) ?? [];
  return (
    <Sheet title="Trao đổi về sản phẩm" close={close}>
      {rows.map((x) => (
        <Button
          key={x.conversationId}
          kind="light"
          label={[
            x.context?.name ?? "Người mua",
            x.preview,
            x.canSend ? "" : "Chỉ đọc",
            x.unreadCount ? x.unreadCount + " chưa đọc" : "",
          ]
            .filter(Boolean)
            .join(" · ")}
          onPress={() => open(x.conversationId)}
        />
      ))}
      {q.isFetching ? (
        <Text style={{ color: c.ink }}>Đang tải…</Text>
      ) : q.isError ? (
        <Button
          label="Thử lại"
          onPress={() =>
            q.isFetchNextPageError ? q.fetchNextPage() : q.refetch()
          }
        />
      ) : q.hasNextPage ? (
        <Button label="Tìm thêm hội thoại" onPress={() => q.fetchNextPage()} />
      ) : !rows.length ? (
        <Text style={{ color: c.muted }}>Chưa có cuộc trao đổi nào.</Text>
      ) : null}
    </Sheet>
  );
}
