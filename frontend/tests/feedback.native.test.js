import { test, expect, jest } from "@jest/globals";
import { render, fireEvent } from "@testing-library/react-native";
import { Feedback } from "../src/shared/ui/Feedback";

test("show loading, empty and retry states", async () => {
  const retry = jest.fn();
  const view = await render(<Feedback status="loading" />);
  expect(view.getByText("Đang tải…")).toBeTruthy();
  await view.rerender(<Feedback status="empty" />);
  expect(view.getByText("Không tìm thấy sản phẩm.")).toBeTruthy();
  await view.rerender(<Feedback status="error" retry={retry} />);
  await fireEvent.press(view.getByText("Thử lại"));
  expect(retry).toHaveBeenCalledTimes(1);
});
