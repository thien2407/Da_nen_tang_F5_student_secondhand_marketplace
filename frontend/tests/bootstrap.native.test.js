import { test, expect, jest } from "@jest/globals";
import { render, fireEvent } from "@testing-library/react-native";
import { Text } from "react-native";
import { AppProviders } from "../src/app/providers/AppProviders";
import { createAppState } from "../src/app/providers/state";

jest.mock("../src/app/bootstrap/services", () => ({
  createServices: jest.fn(),
}));
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: require("react-native").View,
  SafeAreaProvider: ({ children }) => children,
}));
jest.mock("@react-navigation/native", () => ({
  NavigationContainer: ({ children }) => children,
  DarkTheme: { colors: {} },
  DefaultTheme: { colors: {} },
}));

test("failed initialization can retry without leaking subscriptions", async () => {
  const stop = jest.fn();
  const initialize = jest
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue(null);
  const factory = jest.fn(() => ({
    ...createAppState(),
    initialize,
    observe: () => stop,
  }));
  const view = await render(
    <AppProviders factory={factory}>
      <Text>ready</Text>
    </AppProviders>,
  );
  expect(view.queryByText("ready")).toBeNull();
  await fireEvent.press(await view.findByText("Thử lại"));
  expect(await view.findByText("ready")).toBeTruthy();
  expect(factory).toHaveBeenCalledTimes(1);
  expect(initialize).toHaveBeenCalledTimes(2);
  await view.unmount();
  expect(stop).toHaveBeenCalledTimes(2);
});
