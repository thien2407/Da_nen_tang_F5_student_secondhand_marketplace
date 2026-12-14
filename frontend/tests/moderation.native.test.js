jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: require("react-native").View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock("@expo-google-fonts/be-vietnam-pro", () => ({
  useFonts: () => [true, null],
}));
import { test, expect, jest } from "@jest/globals";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import { createAppState } from "../src/app/providers/state";
import { useAppState } from "../src/app/providers/AppProviders";
import { ModerationScreen } from "../src/features/moderation/presentation/Screen";
import { preparePhoto } from "../src/core/api/photo";
jest.mock("../src/app/providers/AppProviders", () => ({
  useAppState: jest.fn(),
}));
jest.mock("../src/core/api/photo", () => ({ preparePhoto: jest.fn() }));
jest.setTimeout(30000);
const id = "7c0596d9-5591-47b7-9d44-4d5bca355807";
const owner = "e692b30a-481f-48a4-9194-adf005a2a087";
const createdAt = "2026-12-13T00:00:00Z";
const user = {
  id: owner,
  publicName: "An",
  role: "USER",
  status: "ACTIVE",
  createdAt,
  restriction: null,
  listings: 2,
  reports: 1,
};
const listing = {
  id,
  title: "Xe P14",
  status: "ACTIVE",
  priceVnd: 200000,
  version: 2,
  createdAt,
  seller: { ...user, id },
  photoIds: [],
};
const report = {
  id: owner,
  listingId: id,
  reason: "R02",
  listing,
  reporter: { id, publicName: "Minh" },
  createdAt,
  status: "PENDING",
  title: "Xe P14",
};
const mockData = {
  "/admin/dashboard": {
    users: 1,
    listings: 2,
    reports: 1,
    pending: 1,
    restricted: 0,
  },
  "/admin/users": { items: [user] },
  ["/admin/users/" + owner]: user,
  "/admin/listings": { items: [listing] },
  ["/admin/listings/" + id]: listing,
  "/admin/reports": { items: [report] },
  ["/admin/reports/" + owner]: report,
  "/admin/categories": {
    items: [{ id, name: "Sách", status: "ACTIVE", used: false }],
  },
  "/admin/audit-logs": {
    items: [{ id, action: "CATEGORY_CREATED", createdAt, reason: "Tạo mới" }],
  },
  ["/listings/" + id]: listing,
  ["/me/reports/" + owner]: report,
};
async function open(page, role = "ADMIN", target, custom = {}) {
  const state = createAppState();
  if (role) state.setSession(owner, "test-only");
  const api = {
    get: jest.fn(async (url) => ({
      data: { data: url === "/me" ? { id: owner, role } : mockData[url] },
    })),
    request: jest.fn(async () => ({ data: { data: report } })),
    ...custom,
  };
  useAppState.mockReturnValue({ ...state, api });
  const go = jest.fn(),
    login = jest.fn(),
    upload = jest.fn(async () => owner);
  const view = await render(
    <QueryClientProvider client={state.queryClient}>
      <ModerationScreen
        params={{ page, id: target }}
        go={go}
        login={login}
        upload={upload}
      />
    </QueryClientProvider>,
  );
  return { view, api, go, login, upload };
}
const cases = [
  ["K01", undefined, "Tài khoản · 1"],
  ["K02", undefined, "An"],
  ["K03", owner, "Quyền tài khoản"],
  ["K04", undefined, "Xe P14"],
  ["K05", id, "Gỡ tin"],
  ["K06", undefined, "Xe P14"],
  ["K07", owner, "Bắt đầu xem xét"],
  ["K08", undefined, "Sách"],
  ["K11", undefined, "CATEGORY_CREATED"],
];
test.each(cases)(
  "%s · mock role gate and admin content",
  async (page, key, label) => {
    const regular = await open(page, "USER", key);
    expect(
      await regular.view.findByText("Bạn không có quyền quản trị."),
    ).toBeTruthy();
    expect(regular.api.get).toHaveBeenCalledTimes(1);
    await regular.view.unmount();
    const admin = await open(page, "ADMIN", key);
    if (page === "K01") {
      expect(
        await admin.view.findByRole("button", { name: label }),
      ).toBeTruthy();
      expect(admin.view.getByText("Khoảng thời gian")).toBeTruthy();
    } else expect(await admin.view.findByText(label)).toBeTruthy();
    await admin.view.unmount();
  },
);
test("C05 mock · upload only on submit, preserve selection on cancellation", async () => {
  const { view, upload, api, go } = await open("C05", "USER", id);
  await view.findByText("Xe P14");
  preparePhoto.mockResolvedValueOnce("file:///test.jpg");
  await fireEvent.press(view.getByText("Chọn ảnh"));
  await fireEvent.press(await view.findByText("Thư viện ảnh"));
  await fireEvent.press(await view.findByText("Mở thư viện"));
  await view.findByText("Bỏ ảnh");
  expect(upload).not.toHaveBeenCalled();
  preparePhoto.mockResolvedValueOnce(undefined);
  await fireEvent.press(view.getByText("Đổi ảnh"));
  await fireEvent.press(await view.findByText("Thư viện ảnh"));
  await fireEvent.press(await view.findByText("Mở thư viện"));
  expect(view.getByLabelText("Ảnh đã chọn").props.source.uri).toBe(
    "file:///test.jpg",
  );
  await fireEvent.press(view.getByText("Bỏ ảnh"));
  preparePhoto.mockResolvedValueOnce(undefined);
  await fireEvent.press(view.getByText("Chọn ảnh"));
  await fireEvent.press(await view.findByText("Thư viện ảnh"));
  await fireEvent.press(await view.findByText("Mở thư viện"));
  expect(upload).not.toHaveBeenCalled();
  preparePhoto.mockResolvedValueOnce("file:///proof.jpg");
  await fireEvent.press(view.getByText("Chọn ảnh"));
  await fireEvent.press(await view.findByText("Thư viện ảnh"));
  await fireEvent.press(await view.findByText("Mở thư viện"));
  await view.findByText("Bỏ ảnh");
  await fireEvent.press(view.getByText("Sản phẩm bị cấm"));
  await fireEvent.press(view.getByText("Gửi báo cáo"));
  await view.findByText("Đã gửi báo cáo");
  expect(upload).toHaveBeenCalledTimes(1);
  expect(api.request).toHaveBeenCalledWith(
    expect.objectContaining({
      url: "/reports",
      data: expect.objectContaining({
        listingId: id,
        reason: "R02",
        evidenceId: owner,
      }),
    }),
  );
  await fireEvent.press(view.getByText("Xem kết quả"));
  expect(go).toHaveBeenCalledWith({ page: "H03", id: owner });
  expect(view.queryByText("Xem kết quả")).toBeNull();
  expect(view.queryByText("Đã gửi báo cáo")).toBeNull();
  await view.unmount();
});
test("K07 mock · open the reported listing, not the report ID", async () => {
  const { view, go } = await open("K07", "ADMIN", owner);
  await fireEvent.press(await view.findByText(/Xe P14/));
  expect(go).toHaveBeenCalledWith({ page: "K05", id });
  await view.unmount();
});
test("mock · no session, no admin read", async () => {
  const { view, api, login } = await open("K01", null);
  await fireEvent.press(await view.findByText("Đăng nhập"));
  expect(api.get).not.toHaveBeenCalled();
  expect(login).toHaveBeenCalled();
  await view.unmount();
});
test("K07 mock · racing decision causes refetch", async () => {
  const { api, view } = await open("K07", "ADMIN", owner, {
    request: jest.fn(async () => {
      throw Object.assign(Error("Xung đột"), { status: 409 });
    }),
  });
  await fireEvent.press(await view.findByText("Bắt đầu xem xét"));
  await waitFor(() =>
    expect(
      api.get.mock.calls.filter(([url]) => url === "/admin/reports/" + owner)
        .length,
    ).toBeGreaterThan(1),
  );
  await view.findByText(/Xung đột/);
  await view.unmount();
});

test("C05 camera rationale can be dismissed before requesting access", async () => {
  const { view } = await open("C05", "USER", id);
  await view.findByText("Xe P14");
  preparePhoto.mockClear();
  await fireEvent.press(view.getByText("Chọn ảnh"));
  await fireEvent.press(await view.findByText("Chụp ảnh"));
  await view.findByText("Quyền máy ảnh");
  expect(preparePhoto).not.toHaveBeenCalled();
  await view.unmount();
});

test("FE24.02 date only previews end of day and submits restriction, never disable", async () => {
  const { view, api } = await open("K03", "ADMIN", owner);
  await view.findByText("Quyền tài khoản");
  for (const [label, value] of [
    ["Lý do quyết định", "Spam"],
    ["Loại vi phạm", "Trùng tin"],
    ["Mức độ", "Nhẹ"],
    ["Hết hạn theo giờ địa phương (YYYY-MM-DD HH:mm)", "2099-12-15"],
  ]) {
    await fireEvent.changeText(view.getByLabelText(label), value);
  }
  await view.findByText(/Hết hạn lúc .*23:59/);
  await fireEvent.press(view.getByText("Hạn chế đăng bán và gửi tin"));
  await fireEvent.press(await view.findByText("Xác nhận"));
  await waitFor(() =>
    expect(api.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "/admin/users/" + owner + "/restrictions",
        data: expect.objectContaining({
          endsAt: new Date(2099, 11, 15, 23, 59).toISOString(),
        }),
      }),
    ),
  );
  await view.unmount();
});

test("K04/K05 deleted listing is read only and never downloads old photos", async () => {
  const row = { ...listing, status: "DELETED", photoIds: [owner] };
  const get = jest.fn(async (url) => ({
    data: {
      data:
        url === "/me"
          ? { id: owner, role: "ADMIN" }
          : url === "/admin/listings"
            ? { items: [row] }
            : row,
      meta: { nextCursor: null },
    },
  }));
  const list = await open("K04", "ADMIN", undefined, { get });
  await fireEvent.press(await list.view.findByText("Xem chi tiết"));
  expect(list.go).toHaveBeenCalledWith({ page: "K05", id });
  await list.view.unmount();
  const { view, api } = await open("K05", "ADMIN", id, { get });
  await view.findByText("Tin đã xóa");
  expect(view.queryByText("Gỡ tin")).toBeNull();
  expect(view.queryByText("Cảnh báo người bán")).toBeNull();
  expect(get.mock.calls.every(([url]) => !url.includes("/media/"))).toBe(true);
  expect(api.request).not.toHaveBeenCalled();
  await view.unmount();
});
