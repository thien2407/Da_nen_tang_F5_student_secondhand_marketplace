import { test, expect, jest } from "@jest/globals";
import { requireOptionalNativeModule } from "expo";
import { classify } from "../src/features/ai/data/imageLabeling";
jest.mock("expo", () => ({ requireOptionalNativeModule: jest.fn() }));
test("image errors are distinguishable without leaking paths", async () => {
  const uri = "file:///test.jpg";
  expect((await classify("https://example.test/a.jpg")).status).toBe(
    "invalid-image",
  );
  expect(requireOptionalNativeModule).not.toHaveBeenCalled();
  requireOptionalNativeModule.mockReturnValue(null);
  expect((await classify(uri)).status).toBe("unavailable");
  requireOptionalNativeModule.mockReturnValue({
    labels: async () => {
      throw Error(uri);
    },
  });
  expect(await classify(uri)).toEqual({ status: "failed", labels: [] });
  for (const [labels, status] of [
    [[], "empty"],
    [[null], "failed"],
    [[{ text: "Book", confidence: 1 }], "ok"],
  ]) {
    requireOptionalNativeModule.mockReturnValue({ labels: async () => labels });
    expect((await classify(uri)).status).toBe(status);
  }
});
