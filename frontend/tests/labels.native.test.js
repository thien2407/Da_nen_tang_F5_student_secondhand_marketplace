import { test, expect, jest } from "@jest/globals";
import { act, renderHook } from "@testing-library/react-native";
import { useSuggestion } from "../src/features/ai/presentation/useSuggestion";
import { classify } from "../src/features/ai/data/imageLabeling";
jest.mock("../src/features/ai/data/imageLabeling", () => ({
  classify: jest.fn(),
}));
jest.mock("../src/features/ai/data/cache", () => ({
  cached: async () => [
    { id: "b", name: "Sách" },
    { id: "pc", name: "Điện tử" },
  ],
  remember: async () => {},
}));
test("ignores a late cover result and filters removed categories", async () => {
  let finish;
  classify
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    )
    .mockResolvedValueOnce({
      status: "ok",
      labels: [{ text: "Laptop", confidence: 0.94 }],
    });
  const { result, rerender, unmount } = await renderHook(
    ({ uri, rows }) => useSuggestion(uri, rows),
    { initialProps: { uri: "file:///a.jpg" } },
  );
  await rerender({ uri: "file:///b.jpg" });
  expect(result.current.option?.id).toBe("pc");
  await act(async () =>
    finish({ status: "ok", labels: [{ text: "Book", confidence: 1 }] }),
  );
  expect(result.current.option?.id).toBe("pc");
  await rerender({ uri: "file:///b.jpg", rows: [] });
  expect(result.current.option).toBeNull();
  await unmount();
});
