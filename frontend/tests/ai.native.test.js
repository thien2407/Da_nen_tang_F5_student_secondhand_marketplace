import { test, expect, jest } from "@jest/globals";
import {
  render,
  fireEvent,
  renderHook,
  act,
} from "@testing-library/react-native";
import { ImageConsent } from "../src/features/ai/presentation/ImageConsent";
import { useConversation } from "../src/features/ai/presentation/useConversation";
import { RecommendationCard } from "../src/features/ai/presentation/RecommendationCard";
import { useAppState } from "../src/app/providers/AppProviders";
jest.mock("../src/app/providers/AppProviders", () => ({
  useAppState: jest.fn(),
}));
jest.mock("../src/core/config/environment", () => ({
  appConfig: { source: "api" },
}));
test("consent cancellation and fallback", async () => {
  const request = jest.fn().mockRejectedValue({ status: 429 });
  useAppState.mockReturnValue({
    session: { getState: () => ({ sessionId: "s" }) },
    api: { request },
  });
  const screen = await render(
    <ImageConsent categories={[]} uri="file:///demo.jpg" apply={jest.fn()} />,
  );
  await fireEvent.press(screen.getByText("Gợi ý nội dung từ ảnh bìa"));
  await fireEvent.press(screen.getByText("Không gửi"));
  expect(request).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText("Gợi ý nội dung từ ảnh bìa"));
  await fireEvent.press(screen.getByText("Đồng ý gửi lần này"));
  expect(await screen.findByText(/hết lượt/)).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(1);
});
test("six turns and reset plus product navigation", async () => {
  const hook = await renderHook(() => useConversation());
  await act(() => {
    for (let i = 0; i < 7; i++)
      hook.result.current.add(String(i), { answer: "ok" });
  });
  expect(hook.result.current.context).toHaveLength(6);
  await act(() => hook.result.current.clear());
  expect(hook.result.current.context).toEqual([]);
  const open = jest.fn();
  const card = await render(
    <RecommendationCard item={{ title: "Bàn", priceVnd: 10 }} open={open} />,
  );
  await fireEvent.press(card.getByText("Xem tin và liên hệ"));
  expect(open).toHaveBeenCalledTimes(1);
});

test("late responses and known offline state", async () => {
  const { useAi } = require("../src/features/ai/presentation/AiState");
  let current = "A",
    online = true,
    resolve;
  const request = jest.fn(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  useAppState.mockReturnValue({
    session: { getState: () => ({ sessionId: current }) },
    network: { getState: () => ({ online }) },
    api: { request },
  });
  const hook = await renderHook(() => useAi());
  const done = jest.fn();
  let pending;
  await act(() => {
    pending = hook.result.current.run("usage", undefined, done);
  });
  expect(hook.result.current.busy).toBe(true);
  current = "B";
  await act(async () => {
    resolve({
      data: {
        requestId: "r",
        data: { limit: 20, remaining: 5, resetAt: "2026-12-13T17:00:00.000Z" },
      },
    });
    await pending;
  });
  expect(done).not.toHaveBeenCalled();
  expect(hook.result.current.busy).toBe(false);
  online = false;
  await act(async () => {
    await hook.result.current.run("usage", undefined, done);
  });
  expect(request).toHaveBeenCalledTimes(1);
});
