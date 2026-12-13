import { AppState } from "react-native";
import { test, expect, jest } from "@jest/globals";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConnectedChat } from "../src/features/chat/presentation/ConnectedChat";
import { ConnectedFavorites } from "../src/features/favorites/presentation/ConnectedFavorites";
import { ConnectedNotifications } from "../src/features/notifications/presentation/ConnectedNotifications";

function host(screen) {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false, gcTime: 0 },
            mutations: { gcTime: 0 },
          },
        })
      }
    >
      {screen}
    </QueryClientProvider>,
  );
}

// Allow cold React Native startup for this multi-screen test only. Keep waitFor deadlines unchanged.
test("offline favorites search and open a snapshot, show a pending change and refresh after sync", async () => {
  const listing = {
    id: "desk",
    title: "Bàn học",
    priceVnd: 10,
    description: "Chi tiết đã lưu",
  };
  let favorite = false;
  let pending = false;
  const store = {
    items: async () =>
      favorite
        ? [
            {
              listingId: listing.id,
              present: true,
              snapshot: { ...listing, description: undefined },
              status: pending ? "PENDING" : "SYNCED",
            },
          ]
        : [],
    viewed: async () => [listing],
    saveViewed: jest.fn(async () => {}),
    enqueue: jest.fn(async () => {
      favorite = true;
      pending = true;
    }),
    checkpoint: async () => "0",
    applyPage: async () => {},
    claim: async () =>
      pending
        ? {
            operationId: "op",
            listingId: listing.id,
            present: true,
            baseVersion: 0,
          }
        : null,
    acknowledge: async () => {
      pending = false;
    },
    nextRetryAt: async () => null,
  };
  const remote = {
    changes: async () => ({ items: [], nextCursor: null }),
    set: jest.fn(async () => ({
      present: true,
      version: 1,
      revision: "1",
    })),
  };
  let resume;
  const props = {
    store,
    remote,
    accountId: "a",
    online: false,
    source: "mock",
    operationId: () => "op",
    onResume: (next) => {
      resume = next;
      return () => {};
    },
  };
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { gcTime: 0 },
    },
  });
  const screen = (online) => (
    <QueryClientProvider client={client}>
      <ConnectedFavorites {...props} online={online} />
    </QueryClientProvider>
  );
  const view = await render(screen(false));
  await fireEvent.press(await view.findByText("Đã xem"));
  await fireEvent.changeText(
    view.getByLabelText("Tìm trong dữ liệu đã lưu"),
    "bàn",
  );
  await fireEvent.press(await view.findByText("Bàn học"));
  expect(view.getByText("Chi tiết đã lưu")).toBeTruthy();
  await fireEvent.press(view.getByText("Quay lại"));
  await fireEvent.press(view.getByText("Đã xem"));
  await fireEvent.press(await view.findByText("Lưu yêu thích"));
  await fireEvent.press(view.getByText("Yêu thích"));
  expect(await view.findByText("Chờ đồng bộ")).toBeTruthy();
  await fireEvent.press(await view.findByText("Bàn học"));
  expect(view.getByText("Chi tiết đã lưu")).toBeTruthy();
  await fireEvent.press(view.getByText("Quay lại"));
  expect(remote.set).not.toHaveBeenCalled();
  await view.rerender(screen(true));
  await waitFor(() => expect(view.queryByText("Chờ đồng bộ")).toBeNull());
  expect(remote.set).toHaveBeenCalledTimes(1);
  expect(typeof resume).toBe("function");
}, 20000);

test("connected chat keeps a draft when canceling an image or returning and retries on demand", async () => {
  const subscribe = jest.spyOn(AppState, "addEventListener");
  const summary = { conversationId: "chat", canSend: true, unreadCount: 1 };
  const page = (items) => ({ data: { items }, meta: { nextCursor: null } });
  const sender = jest
    .fn()
    .mockRejectedValueOnce(new Error("Lỗi gửi thử"))
    .mockResolvedValueOnce({});
  const api = {
    list: jest.fn(async () => page([summary])),
    history: jest.fn(async () =>
      page([{ messageId: "old", type: "TEXT", text: "Tin bên kia" }]),
    ),
    send: sender,
    read: jest
      .fn(async () => ({ unreadCount: 0 }))
      .mockRejectedValueOnce(Error("offline")),
    hide: jest.fn(async () => {}),
  };
  const view = await host(
    <ConnectedChat
      focused
      source="mock"
      accountId="alice"
      sessionId="first"
      signal={new AbortController().signal}
      api={api}
      makeId={() => "message-id"}
      pickPhoto={async () => ({
        uri: "test://photo",
        mimeType: "image/png",
        sizeBytes: 1024,
      })}
      upload={jest.fn()}
      openPhoto={jest.fn()}
    />,
  );
  await fireEvent.press(await view.findByText("Hội thoại · 1 tin chưa đọc"));
  expect(await view.findByText("Tin bên kia")).toBeTruthy();
  const change = subscribe.mock.calls.find(([event]) => event === "change")[1];
  const see = async (index) =>
    fireEvent(view.getByTestId("thread-messages"), "viewableItemsChanged", {
      viewableItems: [
        {
          index,
          isViewable: true,
          item: { messageId: index ? "older" : "old" },
        },
      ],
    });
  expect(api.read).not.toHaveBeenCalled();
  await act(async () => change("active"));
  await see(1);
  expect(api.read).not.toHaveBeenCalled();
  await act(async () => change("background"));
  await see(0);
  expect(api.read).not.toHaveBeenCalled();
  await act(async () => change("active"));
  await waitFor(() => expect(api.read).toHaveBeenCalledTimes(1));
  await fireEvent.press(await view.findByText("Thử lại đánh dấu đã đọc"));
  await waitFor(() => expect(api.read).toHaveBeenCalledTimes(2));
  subscribe.mockRestore();
  await fireEvent.changeText(view.getByLabelText("Nhập tin nhắn"), "Bản soạn");
  await fireEvent.press(view.getByText("Chọn ảnh"));
  await fireEvent.press(view.getByText("Thư viện ảnh"));
  await fireEvent.press(await view.findByText("Hủy ảnh"));
  await fireEvent.press(view.getByText("Quay lại"));
  await fireEvent.press(await view.findByText("Hội thoại · 1 tin chưa đọc"));
  expect((await view.findByLabelText("Nhập tin nhắn")).props.value).toBe(
    "Bản soạn",
  );
  await fireEvent.press(view.getByText("Gửi"));
  expect(await view.findByText("Lỗi gửi thử")).toBeTruthy();
  await fireEvent.press(view.getByText("Gửi lại"));
  await waitFor(() =>
    expect(view.getByLabelText("Nhập tin nhắn").props.value).toBe(""),
  );
  expect(sender.mock.calls.map((call) => call[1])).toEqual([
    { clientMessageId: "message-id", text: "Bản soạn" },
    { clientMessageId: "message-id", text: "Bản soạn" },
  ]);
  expect(api.read).toHaveBeenCalledWith("chat", "old", expect.anything());
  await fireEvent.press(view.getByText("Quay lại"));
  await fireEvent.press(view.getByText("Ẩn hội thoại"));
  expect(api.hide).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText("Xác nhận ẩn"));
  expect(api.hide).toHaveBeenCalledWith("chat", expect.anything());
});

test("connected notifications filter, mark the exact row, and guard navigation by session", async () => {
  const scope = new AbortController();
  const targetId = "00000000-0000-4000-8000-000000000009";
  const report = {
    notificationId: "report",
    eventId: "e1",
    type: "REPORT_RESOLVED",
    targetId,
    readAt: null,
    createdAt: "2026-12-13T01:00:00Z",
  };
  const read = {
    ...report,
    notificationId: "seen",
    eventId: "e2",
    type: "LISTING_WARNED",
    readAt: report.createdAt,
  };
  const api = {
    list: async ({ unreadOnly }) => ({
      items: unreadOnly ? [report] : [read, report],
      nextCursor: null,
    }),
    unreadCount: async () => 1,
    read: jest.fn(async () => ({ readAt: report.createdAt, unreadCount: 0 })),
    readAll: jest.fn(async () => 0),
  };
  const navigate = jest.fn();
  const view = await host(
    <ConnectedNotifications
      source="mock"
      accountId="alice"
      session={{ id: "s", signal: scope.signal }}
      api={api}
      navigate={navigate}
    />,
  );
  expect(await view.findByText("Tin đăng nhận cảnh báo")).toBeTruthy();
  await fireEvent.press(view.getByText("Chưa đọc"));
  await waitFor(() =>
    expect(view.queryByText("Tin đăng nhận cảnh báo")).toBeNull(),
  );
  await fireEvent.press(
    await view.findByText("Báo cáo đã được xử lý · Chưa đọc"),
  );
  expect(view.getByText("Báo cáo đã được xử lý")).toBeTruthy();
  expect(api.read).toHaveBeenCalledWith("report", scope.signal);
  await fireEvent.press(view.getByText("Mở nội dung liên quan"));
  expect(navigate).toHaveBeenCalledWith({ screen: "report", id: targetId });
  await act(async () => scope.abort());
  await fireEvent.press(view.getByText("Mở nội dung liên quan"));
  expect(navigate).toHaveBeenCalledTimes(1);
});

test("permission denial refreshes the thread and hides the composer", async () => {
  const sub = jest
    .spyOn(AppState, "addEventListener")
    .mockReturnValue({ remove: jest.fn() });
  let allowed = true;
  const api = {
    list: async () => ({ data: { items: [] }, meta: { nextCursor: null } }),
    history: async () => ({
      data: { items: [] },
      meta: { nextCursor: null, canSend: allowed },
    }),
    send: async () => {
      allowed = false;
      throw Object.assign(Error("Quyền gửi đã thay đổi"), { status: 403 });
    },
  };
  const v = await host(
    <ConnectedChat
      initialConversation="restricted"
      accountId="alice"
      sessionId="permission"
      signal={new AbortController().signal}
      api={api}
      makeId={() => "m"}
    />,
  );
  await fireEvent.changeText(await v.findByLabelText("Nhập tin nhắn"), "draft");
  await fireEvent.press(v.getByText("Gửi"));
  expect(await v.findByText("Hội thoại chỉ đọc")).toBeTruthy();
  expect(v.queryByLabelText("Nhập tin nhắn")).toBeNull();
  sub.mockRestore();
});

test("switching the route target opens the new thread for the same session", async () => {
  const sub = jest
    .spyOn(AppState, "addEventListener")
    .mockReturnValue({ remove: jest.fn() });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const signal = new AbortController().signal;
  const page = (items) => ({ data: { items }, meta: { nextCursor: null } });
  const api = {
    list: async () => page([]),
    history: async (id) =>
      page([{ messageId: id, type: "TEXT", text: "thread " + id }]),
  };
  const tree = (id) => (
    <QueryClientProvider client={client}>
      <ConnectedChat
        accountId="owner"
        sessionId="nav"
        api={api}
        initialConversation={id}
        signal={signal}
      />
    </QueryClientProvider>
  );
  const v = await render(tree("a"));
  expect(await v.findByText("thread a")).toBeTruthy();
  await v.rerender(tree("b"));
  expect(await v.findByText("thread b")).toBeTruthy();
  expect(v.queryByText("thread a")).toBeNull();
  sub.mockRestore();
});
test("H11.03 · reopen during a slow read only sends once", async () => {
  let finish;
  const read = jest.fn(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const item = {
    notificationId: "n",
    eventId: "e",
    type: "MESSAGE_CREATED",
    createdAt: new Date().toISOString(),
    readAt: null,
  };
  const view = await host(
    <ConnectedNotifications
      source="mock"
      accountId="a"
      session={{ id: "s", signal: new AbortController().signal }}
      api={{
        list: async () => ({ items: [item], nextCursor: null }),
        unreadCount: async () => 1,
        read,
      }}
    />,
  );
  for (let n = 0; n < 2; n++) {
    await fireEvent.press(
      await view.findByText("Bạn có tin nhắn mới · Chưa đọc"),
    );
    expect(view.queryByText("Đánh dấu đã đọc")).toBeNull();
    if (!n) await fireEvent.press(view.getByText("Quay lại"));
  }
  expect(read).toHaveBeenCalledTimes(1);
  await act(async () => finish({ readAt: item.createdAt }));
});
test("H11.04 · server type and unread filter start a new page", async () => {
  const list = jest.fn(async () => ({ items: [], nextCursor: "next" }));
  const v = await host(
    <ConnectedNotifications
      accountId="a"
      session={{ id: "s", signal: new AbortController().signal }}
      source="mock"
      api={{ list, unreadCount: async () => 0 }}
    />,
  );
  await fireEvent.press(await v.findByText("Tất cả loại"));
  await fireEvent.press(v.getByText("Lọc · Tin đăng nhận cảnh báo"));
  await fireEvent.press(await v.findByText("Chưa đọc"));
  await waitFor(() =>
    expect(list.mock.calls.at(-1)[0]).toEqual({
      type: "LISTING_WARNED",
      unreadOnly: true,
      cursor: undefined,
    }),
  );
});
test.each([
  [true, "ACTIVE"],
  [false, "ACTIVE"],
  [true, "SOLD"],
])(
  "H11.05 · thread outside inbox buying=%s status=%s",
  async (buying, status) => {
    const listener = jest
      .spyOn(AppState, "addEventListener")
      .mockReturnValue({ remove: jest.fn() });
    try {
      const detail = jest.fn(),
        report = jest.fn();
      const view = await host(
        <ConnectedChat
          source="mock"
          accountId="alice"
          sessionId="s"
          signal={new AbortController().signal}
          initialConversation="c"
          detail={detail}
          report={report}
          makeId={() => "x"}
          api={{
            list: async () => ({
              data: { items: [] },
              meta: { nextCursor: null },
            }),
            history: async () => ({
              data: { items: [] },
              meta: {
                nextCursor: null,
                listingId: "p",
                context: { name: "Mai", buying, status, title: "Bàn học" },
                canSend: false,
              },
            }),
          }}
        />,
      );
      await fireEvent.press(await view.findByText("•••"));
      expect(!!view.queryByText("Báo cáo tin đăng")).toBe(
        buying && status === "ACTIVE",
      );
      expect(!!view.queryByText("Xem tin đăng")).toBe(status === "ACTIVE");
      expect(view.queryByLabelText("Nhập tin nhắn")).toBeNull();
      if (status === "ACTIVE") {
        await fireEvent.press(view.getByText("Xem tin đăng"));
        expect(detail).toHaveBeenCalledWith("p");
      }
      await view.unmount();
    } finally {
      listener.mockRestore();
    }
  },
);

test.each(["a", "b"])(
  "H11.09 · failed read %s arrives last, preserve retry on B",
  async (last) => {
    const pending = {};
    const rows = ["a", "b"].map((id, i) => ({
      notificationId: id,
      eventId: id,
      type: i ? "REPORT_RESOLVED" : "MESSAGE_CREATED",
      createdAt: "2026-12-13T01:00:00Z",
      readAt: null,
    }));
    const api = {
      list: async () => ({ items: rows, nextCursor: null }),
      unreadCount: async () => 2,
      read: jest.fn(
        (id) =>
          new Promise((resolve, reject) => {
            pending[id] = { resolve, reject };
          }),
      ),
    };
    const view = await host(
      <ConnectedNotifications
        source="mock"
        accountId="alice"
        session={{ id: "s", signal: new AbortController().signal }}
        api={api}
        navigate={jest.fn()}
      />,
    );
    const press = async (label) =>
      fireEvent.press(await view.findByText(label));
    await press("Bạn có tin nhắn mới · Chưa đọc");
    await press("Quay lại");
    await press("Báo cáo đã được xử lý · Chưa đọc");
    const retry = "Thử lại đánh dấu đã đọc";
    for (const id of [last === "a" ? "b" : "a", last]) {
      await act(async () => {
        pending[id].reject(Error("offline"));
      });
      if (id === "a" && last === "b")
        expect(view.queryByText(retry)).toBeNull();
    }
    await press(retry);
    expect(api.read.mock.calls.map((args) => args[0])).toEqual(["a", "b", "b"]);
    await act(async () => {
      pending.b.resolve({
        notificationId: "b",
        readAt: rows[1].createdAt,
        unreadCount: 1,
      });
    });
    await waitFor(() => expect(view.queryByText(retry)).toBeNull());
  },
);
