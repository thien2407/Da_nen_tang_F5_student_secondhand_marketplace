import { test, expect, jest } from "@jest/globals";
import { fireEvent, render } from "@testing-library/react-native";
import { FavoritesScreen } from "../src/features/favorites/presentation/Screen";
import { ChatScreen } from "../src/features/chat/presentation/Screen";
import { NotificationScreen } from "../src/features/notifications/presentation/Screen";

test("favorites show a pending item and retry its exact failed operation", async () => {
  const retry = jest.fn();
  const item = {
    listingId: "listing",
    present: true,
    snapshot: { id: "listing", title: "Bàn học", priceVnd: 1 },
    status: "ERROR",
    error: "NETWORK",
    operationId: "operation",
  };
  const view = await render(
    <FavoritesScreen
      items={[item]}
      viewed={[]}
      status="ready"
      source="mock"
      onOpen={jest.fn()}
      onToggle={jest.fn()}
      onRetry={retry}
      refresh={jest.fn()}
    />,
  );
  expect(view.getByText("Dữ liệu mẫu")).toBeTruthy();
  await fireEvent.press(view.getByText("Thử lại"));
  expect(retry).toHaveBeenCalledWith("operation");
});

test("restricted chat renders history with no composer", async () => {
  const view = await render(
    <ChatScreen
      mode="thread"
      messages={[{ messageId: "m", type: "TEXT", text: "Tin cũ" }]}
      canSend={false}
      status="ready"
      source="mock"
      draft={{ phase: "idle", text: "", photo: null }}
      reload={jest.fn()}
      editText={jest.fn()}
      choosePhoto={jest.fn()}
      cancelPhoto={jest.fn()}
      openPhoto={jest.fn()}
      send={jest.fn()}
    />,
  );
  expect(view.getByText("Tin cũ")).toBeTruthy();
  expect(view.getByText("Hội thoại chỉ đọc")).toBeTruthy();
  expect(view.queryByLabelText("Nhập tin nhắn")).toBeNull();
});

test("tapping an inbox row carries its record to the detail", async () => {
  const selected = {
    notificationId: "notice",
    type: "REPORT_RESOLVED",
    readAt: null,
    createdAt: "2026-12-13T01:00:00Z",
  };
  const select = jest.fn();
  const props = {
    items: [selected],
    selected: null,
    unreadOnly: false,
    status: "ready",
    source: "mock",
    more: false,
    select,
    setUnreadOnly: jest.fn(),
    readAll: jest.fn(),
    loadMore: jest.fn(),
    reload: jest.fn(),
  };
  const view = await render(<NotificationScreen {...props} />);
  await fireEvent.press(view.getByText("Báo cáo đã được xử lý · Chưa đọc"));
  expect(select).toHaveBeenCalledWith(selected);
  await view.rerender(<NotificationScreen {...props} selected={selected} />);
  expect(view.getByText("Chi tiết thông báo")).toBeTruthy();
  expect(view.getByText("Báo cáo đã được xử lý")).toBeTruthy();
});

test("chat inbox identifies participant, item and latest message", async () => {
  const view = await render(
    <ChatScreen
      mode="inbox"
      status="ready"
      items={[
        {
          conversationId: "c",
          context: {
            name: "Mai",
            buying: true,
            status: "SOLD",
            title: "Bàn học",
          },
          preview: "Còn hàng?",
          unreadCount: 2,
        },
      ]}
    />,
  );
  for (const label of [
    "Mai · Người bán",
    "Bàn học",
    "Đã bán",
    "Còn hàng?",
    "Hội thoại · 2 tin chưa đọc",
  ])
    expect(view.getByText(label)).toBeTruthy();
});

test("H · lọc cục bộ không đọc, hủy và xác nhận đọc tất cả", async () => {
  const readAll = jest.fn(),
    view = await render(
      <NotificationScreen
        items={["MESSAGE_CREATED", "LISTING_WARNED"].map((type, i) => ({
          type,
          notificationId: String(i),
          createdAt: "2026-10-01T00:00:00Z",
        }))}
        status="ready"
        readAll={readAll}
      />,
    );
  await fireEvent.press(view.getByText("Lọc · Bạn có tin nhắn mới"));
  expect(view.queryByText("Tin đăng nhận cảnh báo · Chưa đọc")).toBeNull();
  await fireEvent.press(view.getByText("Đọc tất cả"));
  await fireEvent.press(view.getByText("Đóng"));
  expect(readAll).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText("Đọc tất cả"));
  await fireEvent.press(view.getByText("Xác nhận đọc tất cả"));
  expect(readAll).toHaveBeenCalledTimes(1);
});
test("F · lọc tên có dấu không ẩn hay gửi tin", async () => {
  const hide = jest.fn(),
    view = await render(
      <ChatScreen
        mode="inbox"
        items={[
          {
            conversationId: "c",
            context: { name: "Thiện", title: "Xe", buying: true },
            unreadCount: 0,
          },
        ]}
        status="ready"
        hide={hide}
      />,
    );
  await fireEvent.changeText(view.getByLabelText("Tìm hội thoại"), "sách");
  expect(view.getByText("Không tìm thấy hội thoại.")).toBeTruthy();
  await fireEvent.press(view.getByText("Xóa tìm kiếm"));
  await fireEvent.press(view.getByText("Ẩn hội thoại"));
  await fireEvent.press(view.getByText("Đóng"));
  expect(hide).not.toHaveBeenCalled();
});
test("E · tin bị gỡ trong lúc xác nhận không bị ghi lại", async () => {
  const toggle = jest.fn(),
    ui = (ids) => (
      <FavoritesScreen
        source="mock"
        onToggle={toggle}
        viewed={[]}
        status="ready"
        items={ids.map((id) => ({
          listingId: id,
          snapshot: { id, title: "Tin " + id, priceVnd: 100 },
          present: true,
          status: "SYNCED",
        }))}
      />
    );
  const view = await render(ui(["a", "b"]));
  await fireEvent.press(view.getByText("Quản lý"));
  await fireEvent.press(view.getAllByText("Chọn")[0]);
  await fireEvent.press(view.getByText("Chọn"));
  await fireEvent.press(view.getByText("Bỏ lưu (2)"));
  await view.rerender(ui(["b"]));
  await fireEvent.press(view.getByText("Xác nhận bỏ lưu"));
  expect(toggle.mock.calls).toEqual([["b", false]]);
});
test("J · mất mạng không nhận trạng thái máy chủ thay người dùng", async () => {
  const accept = jest.fn(),
    view = await render(
      <FavoritesScreen
        online={false}
        onAccept={accept}
        status="ready"
        viewed={[]}
        items={[
          {
            listingId: "x",
            operationId: "op",
            present: true,
            status: "ERROR",
            error: "VERSION_CONFLICT",
          },
        ]}
      />,
    );
  expect(view.getByText("Đang ngoại tuyến")).toBeTruthy();
  await fireEvent.press(view.getByText("Giữ trạng thái máy chủ"));
  expect(accept).not.toHaveBeenCalled();
});
test("F · bản soạn lỗi chỉ thử lại khi nhấn gửi lại", async () => {
  const send = jest.fn(),
    view = await render(
      <ChatScreen
        status="ready"
        mode="thread"
        messages={[]}
        canSend
        draft={{ phase: "failed", text: "Vẫn còn chứ?", error: "Mất mạng" }}
        send={send}
      />,
    );
  expect(view.getByDisplayValue("Vẫn còn chứ?")).toBeTruthy();
  expect(send).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText("Gửi lại"));
  expect(send).toHaveBeenCalledTimes(1);
});
