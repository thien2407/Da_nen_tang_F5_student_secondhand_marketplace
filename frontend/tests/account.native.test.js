import { test, expect, jest } from "@jest/globals";
import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react-native";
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
