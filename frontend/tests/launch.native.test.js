import { test, expect } from "@jest/globals";
import { render, fireEvent } from "@testing-library/react-native";
import { LaunchScreen } from "../src/app/bootstrap/LaunchScreen";

test("launch details can be shown and hidden", async () => {
  const view = await render(<LaunchScreen />);
  const details = /Màn hình này chạy độc lập/;
  expect(view.queryByText(details)).toBeNull();
  await fireEvent.press(view.getByRole("button"));
  expect(view.getByText(details)).toBeTruthy();
  await fireEvent.press(view.getByRole("button"));
  expect(view.queryByText(details)).toBeNull();
});

test("only local access exposes the offline draft shortcut", async () => {
  let opened = false;
  const view = await render(<LaunchScreen />);
  expect(view.queryByText("Mở nháp ngoại tuyến")).toBeNull();
  await view.rerender(
    <LaunchScreen
      onDrafts={() => {
        opened = true;
      }}
    />,
  );
  await fireEvent.press(view.getByText("Mở nháp ngoại tuyến"));
  expect(opened).toBe(true);
  await view.unmount();
});
