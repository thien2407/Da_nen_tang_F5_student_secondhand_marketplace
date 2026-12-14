jest.mock("@expo-google-fonts/be-vietnam-pro", () => ({
  useFonts: () => [true, null],
}));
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

test("Android Next moves through the account form without submitting it", async () => {
  const { Platform } = require("react-native");
  const { render, fireEvent } = require("@testing-library/react-native/pure");
  const { Input } = require("../src/features/auth/presentation/AccountUI");
  const next = jest.fn(),
    os = Platform.OS;
  Platform.OS = "android";
  try {
    const ui = await render(
      <Input
        label="Email"
        secure={false}
        value=""
        onChange={() => {}}
        next={next}
      />,
    );
    const email = ui.getByLabelText("Email");
    expect(email.props.returnKeyType).toBe("next");
    await fireEvent(email, "submitEditing");
    expect(next).toHaveBeenCalledTimes(1);
    await ui.unmount();
  } finally {
    Platform.OS = os;
  }
});

test("inbox and saved history share account keyboard protection, not listing canvas", () => {
  const { tabForm } = require("../src/shared/ui/mobileLayout");
  expect(["Account", "Favorites", "Chat", "Home", "Sell"].map(tabForm)).toEqual(
    [true, true, true, false, false],
  );
});

test("consent and cancellation remain in a scrollable dialog", async () => {
  const { render, fireEvent } = require("@testing-library/react-native/pure");
  const { Confirm } = require("../src/shared/ui/Controls");
  const cancel = jest.fn(),
    confirm = jest.fn();
  const ui = await render(
    <Confirm message="Đổi ý?" cancel={cancel} confirm={confirm} />,
  );
  await fireEvent.press(ui.getByText("Hủy"));
  expect(cancel).toHaveBeenCalledTimes(1);
  expect(confirm).not.toHaveBeenCalled();
  await ui.unmount();
});

test("moderation fields retain their values and disabled state in a scrollable panel", async () => {
  const { render, fireEvent } = require("@testing-library/react-native/pure");
  const { Panel, Field } = require("../src/shared/ui/Controls");
  const change = jest.fn();
  const ui = await render(
    <Panel>
      <Field label="Lý do" value="Cũ" onChange={change} />
      <Field label="Mức độ" value="1" editable={false} onChange={change} />
    </Panel>,
  );
  await fireEvent.changeText(ui.getByLabelText("Lý do"), "Bổ sung");
  expect(change).toHaveBeenCalledWith("Bổ sung");
  expect(ui.getByLabelText("Mức độ").props.editable).toBe(false);
  await ui.unmount();
});

test("scale and available width independently select short labels", () => {
  const { narrowControls } = require("../src/shared/ui/mobileLayout");
  expect(narrowControls(412, 1)).toBe(false);
  expect(narrowControls(412, 1.5)).toBe(true);
  expect(narrowControls(320, 1)).toBe(true);
  expect(narrowControls(800, 1.5)).toBe(false);
});
