import { marketEdges } from "../src/shared/ui/mobileLayout";
test("only standalone results own the bottom edge", () => {
  expect(marketEdges(true)).toContain("bottom");
  expect(marketEdges(false)).not.toContain("bottom");
});

test("keyboard visibility follows show and hide and removes listeners", async () => {
  const { Keyboard, Platform } = require("react-native");
  const { renderHook, act } = require("@testing-library/react-native/pure");
  const { useAndroidKeyboard } = require("../src/shared/ui/mobileLayout");
  const os = Platform.OS;
  Platform.OS = "android";
  const listeners = {};
  const remove = jest.fn();
  const sub = jest
    .spyOn(Keyboard, "addListener")
    .mockImplementation((name, fn) => {
      listeners[name] = fn;
      return { remove };
    });
  const metrics = jest.spyOn(Keyboard, "metrics").mockReturnValue(undefined);
  try {
    const hook = await renderHook(() => useAndroidKeyboard());
    expect(hook.result.current).toBeNull();
    metrics.mockReturnValue({ screenY: 350 });
    await act(() => listeners.keyboardDidShow());
    expect(hook.result.current).toBe(350);
    metrics.mockReturnValue(undefined);
    await act(() => listeners.keyboardDidHide());
    expect(hook.result.current).toBeNull();
    await hook.unmount();
    expect(remove).toHaveBeenCalledTimes(2);
  } finally {
    Platform.OS = os;
    sub.mockRestore();
    metrics.mockRestore();
  }
});

test("assistant reserves space for input on short keyboards", () => {
  const { composerSpace } = require("../src/shared/ui/mobileLayout");
  expect(composerSpace(300, 800)).toEqual({
    tight: true,
    tiny: true,
    limit: 50,
  });
  expect(composerSpace(400, 800).limit).toBe(62);
  expect(composerSpace(null, 800).limit).toBe(94);
});

test("chat enters compact mode even when window height stays unchanged", () => {
  const { composerSpace } = require("../src/shared/ui/mobileLayout");
  for (const top of [240, 280, 340, 480])
    expect(composerSpace(top, 915).tight).toBe(true);
});

test("scroll only as far as a focused field needs", () => {
  const { scrollDelta } = require("../src/shared/ui/FocusScroll");
  expect(scrollDelta(320, 48, 80, 340)).toBe(40);
  expect(scrollDelta(75, 48, 80, 340)).toBe(-17);
  expect(scrollDelta(100, 48, 80, 340)).toBe(0);
});
