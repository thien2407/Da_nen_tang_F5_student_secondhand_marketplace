import { test, expect, jest } from "@jest/globals";
import { render, fireEvent, act } from "@testing-library/react-native";
import { QueryClientProvider, onlineManager } from "@tanstack/react-query";
import { createWriteBarrier } from "../src/features/drafts/data/writeBarrier";
import { Sell } from "../src/features/listings/presentation/Sell";
import { useAppState } from "../src/app/providers/AppProviders";
import { createAppState } from "../src/app/providers/state";
jest.mock("../src/app/providers/AppProviders", () => ({
  useAppState: jest.fn(),
}));
jest.mock("../src/core/api/photo", () => ({
  uploadUri: async () => ({ id: "asset" }),
}));
jest.mock("../src/features/drafts/data/draftFiles", () => ({
  draftFiles: { exists: () => true },
}));
jest.mock("expo-crypto", () => {
  let n = 0;
  return { randomUUID: () => String(++n) };
});
jest.setTimeout(20000);
async function setup(saved = { key: null, uploads: {} }, offline = false) {
  const accountId = "6ee04bd2-5e9b-4e2a-85da-365081d7d29d",
    draft = {
      id: "466d88a1-45c9-4c30-bd4f-0d0d5700223e",
      accountId,
      title: "Laptop",
      description: "used",
      area: "B",
      categoryId: "c",
      priceVnd: 100,
      photoPaths: ["file:///a.jpg"],
      coverIndex: 0,
      schemaVersion: 1,
    };
  const state = createAppState();
  state.queryClient.setDefaultOptions({
    queries: { retry: false, gcTime: Infinity },
  });
  if (offline) state.session.setState({ localOwner: accountId });
  else state.setSession(accountId, "demo");
  const remove = jest.fn(),
    post = jest
      .fn()
      .mockRejectedValueOnce(Error("NETWORK"))
      .mockResolvedValue({});
  useAppState.mockReturnValue({
    ...state,
    draftWriter: createWriteBarrier().writer,
    api: {
      delete: post,
      get: async (url) => ({
        data: {
          data: {
            items:
              url === "/me/listings"
                ? [{ id: "x", title: "Desk", status: "ACTIVE", version: 3 }]
                : [],
          },
        },
      }),
      post,
    },
    catalog: { categories: async () => [] },
    drafts: async () => ({
      list: async () => [draft],
      find: async () => draft,
      preparePublish: async (a, id, source, key) => {
        saved.key ??= key;
        return saved;
      },
      rememberUpload: jest.fn(async (a, id, key, path, asset) => {
        saved.uploads[path] = asset;
      }),
      remove,
    }),
  });
  const ui = await render(
    <QueryClientProvider client={state.queryClient}>
      <Sell />
    </QueryClientProvider>,
  );
  const press = async (name) =>
    fireEvent.press(await ui.findByRole("button", { name }));
  await press("Bản nháp (1)");
  await press("Mở nháp");
  return { post, remove, press, ui };
}
test("retry after failure keeps the same key and deletes only on success", async () => {
  const { post, remove, press, ui } = await setup();
  await press("Xem trước");
  await press("Đăng tin");
  await press("Xác nhận");
  expect(remove).not.toHaveBeenCalled();
  await press("Thử lại");
  await press("Xác nhận");
  expect(post).toHaveBeenCalledTimes(2);
  expect(post.mock.calls[0][2]).toEqual(post.mock.calls[1][2]);
  expect(remove).toHaveBeenCalledTimes(1);
  await ui.unmount();
});

test("reconnect does not publish restored draft", async () => {
  const { post, ui } = await setup();
  await act(async () => {
    onlineManager.setOnline(false);
    onlineManager.setOnline(true);
  });
  expect(post).not.toHaveBeenCalled();
  await ui.unmount();
});

test("retry after editor restart reuses persisted request and photo ids", async () => {
  const saved = { key: null, uploads: {} };
  const first = await setup(saved);
  await first.press("Xem trước");
  await first.press("Đăng tin");
  await first.press("Xác nhận");
  const request = first.post.mock.calls[0];
  expect(saved.uploads["file:///a.jpg"]).toBe("asset");
  await first.ui.unmount();
  const second = await setup(JSON.parse(JSON.stringify(saved)));
  second.post.mockReset().mockResolvedValue({});
  await second.press("Xem trước");
  await second.press("Đăng tin");
  await second.press("Xác nhận");
  expect(second.post.mock.calls[0]).toEqual(request);
  expect(second.remove).toHaveBeenCalledTimes(1);
  await second.ui.unmount();
});

test("offline owner can restore and preview a draft without access to publish", async () => {
  const { ui, press, post } = await setup(undefined, true);
  await press("Xem trước");
  expect(ui.getByText("Xác thực lại để đăng tin.")).toBeTruthy();
  expect(ui.queryByRole("button", { name: "Đăng tin" })).toBeNull();
  expect(post).not.toHaveBeenCalled();
  await ui.unmount();
});

test("F02-01 deletion requires explicit confirmation", async () => {
  const { ui, press, post } = await setup();
  post.mockReset().mockResolvedValue({});
  await press("Tin của tôi");
  await press("Tùy chọn tin đăng");
  await press("Xóa tin");
  await press("Hủy");
  expect(post).not.toHaveBeenCalled();
  await press("Tùy chọn tin đăng");
  await press("Xóa tin");
  await press("Xác nhận");
  expect(post).toHaveBeenCalledWith("/listings/x", { params: { version: 3 } });
  expect(post).toHaveBeenCalledTimes(1);
  await ui.unmount();
});

test("F02-05 filter by status and return to all", async () => {
  const { ui, press } = await setup();
  await press("Tin của tôi");
  await press("Đã bán (0)");
  expect(ui.getByText("Chưa có tin trong nhóm này.")).toBeTruthy();
  await press("Tất cả (1)");
  expect(ui.getByText(/Desk ·/)).toBeTruthy();
  await ui.unmount();
});

test("F02-09 cancellation before publishing sends nothing", async () => {
  const { ui, post, press } = await setup();
  await press("Xem trước");
  await press("Đăng tin");
  await press("Hủy");
  await press("Quay lại chỉnh sửa");
  expect(post).not.toHaveBeenCalled();
  await ui.unmount();
});

test("UI-05 offline drafts survive cancelling removal and choosing another section", async () => {
  const { ui, press, remove } = await setup(undefined, true);
  await press("Bản nháp (1)");
  await press("Xóa nháp");
  await press("Giữ lại");
  expect(remove).not.toHaveBeenCalled();
  expect(ui.getByDisplayValue("Laptop")).toBeTruthy();
  await ui.unmount();
});
test("UI-05 discard requires explicit confirmation and clears the active draft", async () => {
  const { ui, press, remove } = await setup();
  await press("Bản nháp (1)");
  await press("Xóa nháp");
  await press("Xóa");
  expect(remove).toHaveBeenCalledTimes(1);
  expect(ui.queryByDisplayValue("Laptop")).toBeNull();
  await ui.unmount();
});
test("UI-05 changing a draft and cancelling exit retains the entered value", async () => {
  const { ui, press, post } = await setup();
  await fireEvent.changeText(ui.getByDisplayValue("Laptop"), "Laptop mới");
  await press("Tin của tôi");
  await press("Tiếp tục chỉnh sửa");
  expect(ui.getByDisplayValue("Laptop mới")).toBeTruthy();
  expect(post).not.toHaveBeenCalled();
  await ui.unmount();
});
test("UI-05 removing the cover blocks preview and publish", async () => {
  const { ui, press, post } = await setup();
  await press("Bỏ ảnh");
  await press("Xác nhận bỏ ảnh");
  await press("Xem trước");
  expect(ui.queryByRole("button", { name: "Đăng tin" })).toBeNull();
  expect(post).not.toHaveBeenCalled();
  await ui.unmount();
});
test("UI-05 receipt prevents repost when removing a draft fails", async () => {
  const { ui, press, post, remove } = await setup();
  post.mockReset().mockResolvedValue({ data: { data: { id: "new" } } });
  remove.mockRejectedValueOnce(Error("storage"));
  await press("Xem trước");
  await press("Đăng tin");
  await press("Xác nhận");
  expect(await ui.findByText(/Tin đã đăng/)).toBeTruthy();
  expect(ui.queryByRole("button", { name: "Đăng tin" })).toBeNull();
  expect(post).toHaveBeenCalledTimes(1);
  await ui.unmount();
});
