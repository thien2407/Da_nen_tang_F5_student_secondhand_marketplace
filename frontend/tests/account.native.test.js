jest.mock("@expo-google-fonts/be-vietnam-pro", () => ({
  useFonts: () => [true, null],
}));
import { test, expect, jest } from "@jest/globals";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render } from "@testing-library/react-native";
import { Account } from "../src/features/auth/presentation/Account";
import { createAppState } from "../src/app/providers/state";
import { useAppState } from "../src/app/providers/AppProviders";
jest.mock("../src/app/providers/AppProviders", () => ({
  useAppState: jest.fn(),
}));
test("account routes depend on active session", async () => {
  const state = createAppState();
  useAppState.mockReturnValue(state);
  const screen = await render(<Account route={{}} navigation={{}} />);
  expect(screen.getByText("Đăng nhập")).toBeTruthy();
  await screen.unmount();
  state.setSession("a", "demo");
  const get = jest.fn().mockResolvedValue({
    data: { data: { id: "a", role: "ADMIN", restriction: null } },
  });
  useAppState.mockReturnValue({ ...state, api: { get } });
  const active = await render(
    <QueryClientProvider client={state.queryClient}>
      <Account route={{}} navigation={{}} />
    </QueryClientProvider>,
  );
  expect(await active.findByText("Quản trị")).toBeTruthy();
  expect(active.getByText("Đăng xuất")).toBeTruthy();
  expect(active.queryByText("Đăng nhập")).toBeNull();
});

async function signedScreen() {
  const state = createAppState();
  state.setSession("a", "demo");
  const post = jest.fn(),
    clear = jest.fn(),
    clearDrafts = jest.fn();
  useAppState.mockReturnValue({
    ...state,
    auth: { clear },
    clearDrafts,
    api: { post, get: async () => ({ data: { data: { role: "USER" } } }) },
  });
  const ui = await render(
    <QueryClientProvider client={state.queryClient}>
      <Account route={{}} navigation={{}} />
    </QueryClientProvider>,
  );
  return {
    ui,
    post,
    clear,
    clearDrafts,
    press: async (name) => fireEvent.press(await ui.findByText(name)),
  };
}
test("F02-02 cancel or reject keeps drafts, success shows server deadline", async () => {
  const { ui, post, clearDrafts, press } = await signedScreen();
  await press("Yêu cầu xóa tài khoản");
  expect(ui.getByText(/mất ngay toàn bộ/)).toBeTruthy();
  await press("Hủy yêu cầu xóa");
  expect(post).not.toHaveBeenCalled();
  await press("Yêu cầu xóa tài khoản");
  post.mockRejectedValueOnce(Error("wrong"));
  await press("Xác nhận xóa");
  expect(clearDrafts).not.toHaveBeenCalled();
  post.mockResolvedValueOnce({
    data: { data: { deleteAt: "2031-04-15T00:00:00Z" } },
  });
  await press("Xác nhận xóa");
  expect(await ui.findByText(/2031/)).toBeTruthy();
  expect(clearDrafts).toHaveBeenCalledTimes(1);
  await ui.unmount();
});

test("F02-06 logout only after confirming", async () => {
  const { ui, press, post, clear } = await signedScreen();
  await press("Đăng xuất");
  await press("Hủy");
  expect(clear).not.toHaveBeenCalled();
  await press("Đăng xuất");
  await press("Xác nhận");
  expect(post).toHaveBeenCalledWith("/auth/logout");
  expect(clear).toHaveBeenCalledTimes(1);
  await ui.unmount();
});

test("F02-07 choose theme and restore system", async () => {
  const { press, ui } = await signedScreen();
  await press("Cài đặt và trợ giúp");
  await press("Tối");
  expect(ui.getByText("✓ Tối")).toBeTruthy();
  await press("Theo thiết bị");
  await ui.unmount();
});
