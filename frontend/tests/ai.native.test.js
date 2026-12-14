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
  expect(card.getByText("Chưa có ảnh hiển thị")).toBeTruthy();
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

test("recommendation preserves cover and falls back on error", async () => {
  const { repository } = require("../src/features/ai/data/api");
  const coverId = "00000000-0000-4000-8000-000000000001";
  const request = async () => ({
    data: {
      requestId: "test",
      data: {
        answer: "ok",
        recommendations: [],
        items: [
          {
            id: coverId,
            coverId,
            title: "Sách",
            condition: "GOOD",
            priceVnd: 100,
            status: "ACTIVE",
          },
        ],
      },
    },
  });
  const { items } = await repository({ request })(
    "advice",
    {},
    new AbortController().signal,
  );
  expect(items[0].coverId).toBe(coverId);
  const screen = await render(
    <RecommendationCard item={items[0]} open={jest.fn()} />,
  );
  await fireEvent(screen.getByLabelText("Ảnh bìa Sách"), "error", {
    nativeEvent: { error: "missing" },
  });
  expect(screen.getByText("Chưa có ảnh hiển thị")).toBeTruthy();
});

test("T061.27 assistant keeps follow-ups separate from comparison and clears context", async () => {
  const {
    AiAssistantScreen,
  } = require("../src/features/ai/presentation/AiAssistantScreen");
  const items = [1, 2, 3, 4].map((n) => ({
    id: "00000000-0000-4000-8000-00000000000" + n,
    title: "Laptop " + n,
    condition: "GOOD",
    priceVnd: n * 1000000,
    status: "ACTIVE",
  }));
  const request = jest.fn().mockResolvedValue({
    data: {
      requestId: "qa",
      data: {
        items,
        answer: "Gợi ý",
        recommendations: [],
      },
    },
  });
  useAppState.mockReturnValue({
    session: { getState: () => ({ sessionId: "s" }) },
    api: { request },
  });
  const navigate = jest.fn();
  const ui = await render(
    <AiAssistantScreen navigation={{ navigate }} route={{}} />,
  );
  const click = (label) => fireEvent.press(ui.getByText(label));
  const ask = async (label) => {
    await click(label);
    await click("Gửi câu hỏi");
    await ui.findByText("4 món phù hợp");
  };
  await click("Laptop dưới 7 triệu");
  expect(request).not.toHaveBeenCalled();
  await click("Gửi câu hỏi");
  await ui.findByText("4 món phù hợp");
  for (const item of items.slice(0, 3))
    await fireEvent.press(ui.getByLabelText("So sánh " + item.title));
  expect(
    ui.getByLabelText("So sánh Laptop 4").props.accessibilityState.disabled,
  ).toBe(true);
  await click("So sánh 3 món");
  expect(navigate).toHaveBeenCalledWith("Compare", {
    ids: items.slice(0, 3).map((i) => i.id),
  });
  await ask("Món nào rẻ nhất?");
  await ask("Các món khác nhau thế nào?");
  for (const call of request.mock.calls.slice(1, 3))
    expect(call[0].data.selectedListingIds).toEqual(items.map((i) => i.id));
  await click("Toàn bộ chợ");
  await ask("Đồ miễn phí");
  expect(request.mock.calls[3][0].data.selectedListingIds).toBeUndefined();
  await click("Bắt đầu lại");
  expect(ui.queryByText("4 món phù hợp")).toBeNull();
  await ask("Bàn học dưới 1 triệu");
  expect(request.mock.calls[4][0].data.context).toEqual([]);
  await ui.unmount();
});

test("AI-UX.01 scales down columns at narrow widths or large type", () => {
  const {
    columnsFor,
  } = require("../src/features/ai/presentation/SelectProducts");
  expect([288, 460, 736, 1108].map((w) => columnsFor(w, 1))).toEqual([
    1, 2, 3, 4,
  ]);
  expect(columnsFor(736, 1.6)).toBe(2);
});

test("AI-UX.02 combines ranked results with a cursor page once, without another AI request", async () => {
  const {
    useCatalogResults,
  } = require("../src/features/ai/presentation/useCatalogResults");
  const items = Array.from({ length: 12 }, (_, n) => ({
    id: "00000000-0000-4000-8000-" + String(n).padStart(12, "0"),
    title: "Demo",
    priceVnd: 1,
    condition: "GOOD",
    status: "ACTIVE",
  }));
  const get = jest.fn().mockResolvedValue({
    data: { data: { items }, meta: { nextCursor: null } },
  });
  useAppState.mockReturnValue({ api: { get } });
  const result = {
    items: items.slice(0, 5).reverse(),
    total: 12,
    filters: { keyword: "Demo" },
  };
  const hook = await renderHook(() => useCatalogResults(result));
  await act(async () => {
    await Promise.all([hook.result.current.more(), hook.result.current.more()]);
  });
  expect(hook.result.current.visible).toHaveLength(10);
  expect(hook.result.current.visible[0].id).toBe(items[4].id);
  await act(async () => {
    await hook.result.current.more();
  });
  expect(new Set(hook.result.current.visible.map((i) => i.id)).size).toBe(12);
  expect(hook.result.current.hasMore).toBe(false);
  expect(get).toHaveBeenCalledTimes(1);
  expect(get.mock.calls[0][0]).toBe("/listings");
});

test("AI-UX.03 opens marketplace filters without sending the conversation", () => {
  const {
    marketValues,
  } = require("../src/features/ai/presentation/useCatalogResults");
  const {
    marketQuery,
    readMarketQuery,
  } = require("../src/features/catalog/domain/marketQuery");
  const id = "00000000-0000-4000-8000-000000000001";
  const values = marketValues({
    keyword: "bàn",
    schoolId: id,
    areaId: id,
    categoryId: id,
    minPrice: 0,
    maxPrice: 800000,
    condition: "GOOD",
    sort: "price_desc",
    question: "private",
  });
  expect(readMarketQuery(marketQuery(values))).toEqual(values);
  expect(values.minPrice).toBe("0");
  expect(marketQuery(values)).not.toHaveProperty("question");
});

test("AI-UX.04 newer catalog filter wins even when a delayed request resolves", async () => {
  const {
    useCatalogResults,
  } = require("../src/features/ai/presentation/useCatalogResults");
  let release;
  const get = jest
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    )
    .mockResolvedValue({
      data: { data: { items: [] }, meta: { nextCursor: null } },
    });
  useAppState.mockReturnValue({ api: { get } });
  const result = { items: [], filters: { keyword: "Laptop" } };
  const hook = await renderHook(() => useCatalogResults(result));
  await act(() =>
    hook.result.current.filter({ keyword: "Laptop", sort: "price_asc" }),
  );
  await act(() =>
    hook.result.current.filter({ keyword: "Laptop", sort: "price_desc" }),
  );
  await act(() => release({ data: { invalid: true } }));
  expect(hook.result.current.criteria.sort).toBe("price_desc");
  expect(hook.result.current.error).toBe(false);
  expect(get.mock.calls[1][1].params.q).toBe("Laptop");
});

test("AI-UX.05 compare first and later page, clear on filter", async () => {
  const {
    AiAssistantScreen,
  } = require("../src/features/ai/presentation/AiAssistantScreen");
  const items = Array.from({ length: 8 }, (_, n) => ({
    id: "00000000-0000-4000-8000-" + String(n).padStart(12, "0"),
    title: "Item " + n,
    priceVnd: n,
    condition: "GOOD",
    status: "ACTIVE",
  }));
  const request = jest.fn().mockResolvedValue({
    data: {
      requestId: "qa",
      data: {
        items: items.slice(0, 5),
        total: 8,
        filters: {},
        answer: "OK",
        recommendations: [],
      },
    },
  });
  const get = jest.fn().mockResolvedValue({
    data: { data: { items }, meta: { nextCursor: null } },
  });
  useAppState.mockReturnValue({
    session: { getState: () => ({ sessionId: "s" }) },
    api: { request, get },
  });
  const navigate = jest.fn();
  const ui = await render(
    <AiAssistantScreen navigation={{ navigate }} route={{}} />,
  );
  const click = async (name) => fireEvent.press(await ui.findByText(name));
  await fireEvent.changeText(ui.getByLabelText("Câu hỏi cho trợ lý"), "Demo");
  await click("Gửi câu hỏi");
  await fireEvent.press(await ui.findByLabelText("So sánh Item 0"));
  await click("Xem thêm 3 món");
  await fireEvent.press(await ui.findByLabelText("So sánh Item 7"));
  await click("So sánh 2 món");
  expect(navigate).toHaveBeenCalledWith("Compare", {
    ids: [items[0].id, items[7].id],
  });
  await click("Giá cao nhất");
  expect(ui.queryByText("Bỏ chọn tất cả")).toBeNull();
  expect(request).toHaveBeenCalledTimes(1);
  await ui.unmount();
});

test("AI-UX.06 sticky input clears on reset and disables empty submits", async () => {
  const {
    AiAssistantScreen,
  } = require("../src/features/ai/presentation/AiAssistantScreen");
  useAppState.mockReturnValue({ api: {} });
  const ui = await render(<AiAssistantScreen navigation={{}} route={{}} />);
  await fireEvent.changeText(ui.getByLabelText("Câu hỏi cho trợ lý"), "Demo");
  expect(ui.getByText("4/500")).toBeTruthy();
  await fireEvent.press(ui.getByText("Bắt đầu lại"));
  expect(ui.getByLabelText("Câu hỏi cho trợ lý").props.value).toBe("");
  expect(
    ui.getByRole("button", { name: "Gửi câu hỏi" }).props.accessibilityState
      .disabled,
  ).toBe(true);
  await ui.unmount();
});

test("AI-UX.07 questions reflect actual prices, title and condition", () => {
  const {
    suggestionsFor,
  } = require("../src/features/ai/presentation/suggestions");
  const desk = { title: "Bàn gấp", priceVnd: 500000, condition: "GOOD" };
  expect(suggestionsFor([desk]).join(" ")).toMatch(/Bàn gấp/);
  expect(suggestionsFor([desk]).join(" ")).toMatch(/còn tốt/);
  expect(suggestionsFor([desk, { ...desk, priceVnd: 0 }]).join(" ")).toMatch(
    /miễn phí/,
  );
  expect(suggestionsFor([desk, desk])).not.toContain("Món nào rẻ nhất?");
});

test("AI-UX.07 cursor retry never overwrites a newer conversation", async () => {
  const {
    useCatalogResults,
  } = require("../src/features/ai/presentation/useCatalogResults");
  const items = Array.from({ length: 5 }, (_, n) => ({
    id: "00000000-0000-4000-8000-" + String(n).padStart(12, "0"),
    title: "Demo",
    priceVnd: 1,
    condition: "GOOD",
    status: "ACTIVE",
  }));
  let finish;
  const get = jest
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({
      data: { data: { items }, meta: { nextCursor: "next" } },
    })
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
  useAppState.mockReturnValue({ api: { get } });
  const first = { items, filters: {}, total: 12 };
  const hook = await renderHook((result) => useCatalogResults(result), {
    initialProps: first,
  });
  await act(async () => {
    await hook.result.current.more();
  });
  expect(hook.result.current.error).toBe(true);
  let pending;
  await act(async () => {
    pending = hook.result.current.more();
    await Promise.resolve();
  });
  expect(get.mock.calls[2][1].params.cursor).toBe("next");
  await hook.rerender({ items: [], filters: {}, total: 0 });
  await act(async () => {
    finish({ data: { data: { items }, meta: { nextCursor: null } } });
    await pending;
  });
  expect(hook.result.current.visible).toEqual([]);
  expect(hook.result.current.error).toBe(false);
});
