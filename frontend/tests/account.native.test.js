import { test, expect, jest } from "@jest/globals";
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
  const active = await render(<Account route={{}} navigation={{}} />);
  expect(active.getByText("Đăng xuất")).toBeTruthy();
  expect(active.queryByText("Đăng nhập")).toBeNull();
});
