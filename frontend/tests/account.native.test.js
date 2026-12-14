jest.mock("@expo-google-fonts/be-vietnam-pro", () => ({
  useFonts: () => [true, null],
}));
import { test, expect, jest } from "@jest/globals";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render } from "@testing-library/react-native";
import { Account } from "../src/features/auth/presentation/Account";
import { createAppState } from "../src/app/providers/state";
import { useAppState } from "../src/app/providers/AppProviders";
jest.mock("../src/app/providers/AppProviders", () => ({
  useAppState: jest.fn(),
}));
jest.setTimeout(30000);
test("account routes depend on active session", async () => {
  const state = createAppState();
  useAppState.mockReturnValue(state);
  const screen = await render(<Account route={{}} navigation={{}} />);
  expect(screen.getByText("Đăng nhập")).toBeTruthy();
  await screen.unmount();
  state.setSession("a", "demo");
  const get = jest.fn().mockResolvedValue({
    data: { data: { id: "a", role: "ADMIN", restriction: null } },
  });
  useAppState.mockReturnValue({ ...state, api: { get } });
  const active = await render(
    <QueryClientProvider client={state.queryClient}>
      <Account route={{}} navigation={{}} />
    </QueryClientProvider>,
  );
  expect(await active.findByText("Quản trị")).toBeTruthy();
  expect(active.getByText("Đăng xuất")).toBeTruthy();
  expect(active.queryByText("Đăng nhập")).toBeNull();
  await active.unmount();
  state.queryClient.clear();
});

async function signedScreen() {
  const state = createAppState();
  state.setSession("a", "demo");
  const post = jest.fn(),
    clear = jest.fn(),
    clearDrafts = jest.fn();
  useAppState.mockReturnValue({
    ...state,
    auth: { clear },
    clearDrafts,
    api: { post, get: async () => ({ data: { data: { role: "USER" } } }) },
  });
  const ui = await render(
    <QueryClientProvider client={state.queryClient}>
      <Account route={{}} navigation={{}} />
    </QueryClientProvider>,
  );
  return {
    ui,
    post,
    clear,
    clearDrafts,
    press: async (name) => fireEvent.press(await ui.findByText(name)),
  };
}
test("F02-02 cancel or reject keeps drafts, success shows server deadline", async () => {
  const { ui, post, clearDrafts, press } = await signedScreen();
  await press("Yêu cầu xóa tài khoản");
  expect(ui.getByText(/mất ngay toàn bộ/)).toBeTruthy();
  await press("Hủy yêu cầu xóa");
  expect(post).not.toHaveBeenCalled();
  await press("Yêu cầu xóa tài khoản");
  post.mockRejectedValueOnce(Error("wrong"));
  await press("Xác nhận xóa");
  expect(clearDrafts).not.toHaveBeenCalled();
  post.mockResolvedValueOnce({
    data: { data: { deleteAt: "2031-04-15T00:00:00Z" } },
  });
  await press("Xác nhận xóa");
  expect(await ui.findByText(/2031/)).toBeTruthy();
  expect(clearDrafts).toHaveBeenCalledTimes(1);
  await ui.unmount();
});

test("F02-06 logout only after confirming", async () => {
  const { ui, press, post, clear } = await signedScreen();
  await press("Đăng xuất");
  await press("Hủy");
  expect(clear).not.toHaveBeenCalled();
  await press("Đăng xuất");
  await press("Xác nhận");
  expect(post).toHaveBeenCalledWith("/auth/logout");
  expect(clear).toHaveBeenCalledTimes(1);
  await ui.unmount();
});

test("F02-07 choose theme and restore system", async () => {
  const { press, ui } = await signedScreen();
  await press("Cài đặt và trợ giúp");
  await press("Tối");
  expect(ui.getByText("✓ Tối")).toBeTruthy();
  await press("Theo thiết bị");
  await ui.unmount();
});

async function guestForm(mode, token) {
  const state = createAppState(),
    post = jest.fn(async () => ({ data: { data: {} } })),
    navigation = { setParams: jest.fn() };
  useAppState.mockReturnValue({ ...state, api: { post } });
  const ui = await render(
    <Account route={{ params: { mode, token } }} navigation={navigation} />,
  );
  return {
    ui,
    post,
    navigation,
    fill: (label, value) =>
      fireEvent.changeText(ui.getByLabelText(label), value),
    press: (label) => fireEvent.press(ui.getByRole("button", { name: label })),
  };
}
test("UI04 register confirms locally and does not carry credentials to login", async () => {
  const { ui, fill, press, post } = await guestForm("register");
  await fill("Mật khẩu (ít nhất 8 ký tự)", "mock-only");
  await press("Tạo tài khoản");
  await ui.findByText("Mật khẩu nhập lại chưa khớp.");
  expect(post).not.toHaveBeenCalled();
  await press("Quay lại đăng nhập");
  expect(ui.getByLabelText("Mật khẩu (ít nhất 8 ký tự)").props.value).toBe("");
  await ui.unmount();
});
test("UI04 verification requires explicit consent and strips route token", async () => {
  const { navigation, ui, post, press } = await guestForm("verify", "sample");
  expect(ui.queryByLabelText("Email")).toBeNull();
  expect(ui.queryByText("Gửi lại liên kết")).toBeNull();
  expect(ui.queryByLabelText("Mã xác minh")).toBeNull();
  expect(navigation.setParams).toHaveBeenCalledWith({ token: undefined });
  expect(post).not.toHaveBeenCalled();
  await press("Xác minh email");
  expect(post).toHaveBeenCalledWith("/auth/verify-email", { token: "sample" });
  await ui.findByText("Đã xác minh email.");
  await ui.unmount();
});
test("UI04 invalid recovery email never submits", async () => {
  const { ui, post, press, fill } = await guestForm("forgot");
  await fill("Email", "invalid");
  await press("Gửi liên kết");
  await ui.findByText("Nhập địa chỉ email hợp lệ.");
  expect(post).not.toHaveBeenCalled();
  await ui.unmount();
});
test("UI04 reset confirms password and sends only API fields", async () => {
  const { ui, post, press, fill } = await guestForm("reset", "mock");
  await fill("Mật khẩu mới", "demo-only");
  await press("Đặt lại mật khẩu");
  expect(post).not.toHaveBeenCalled();
  await fill("Nhập lại mật khẩu mới", "demo-only");
  await press("Đặt lại mật khẩu");
  expect(post).toHaveBeenCalledWith("/auth/reset-password", {
    token: "mock",
    newPassword: "demo-only",
  });
  await ui.findByText("Đã đặt lại mật khẩu.");
  await press("Quay lại đăng nhập");
  expect(ui.getByLabelText("Email")).toBeTruthy();
  await ui.unmount();
});
test("UI04 unsupported guest mode does not open protected content", async () => {
  const { ui } = await guestForm("profile");
  expect(ui.queryByText("Lưu hồ sơ")).toBeNull();
  expect(ui.getByText("Đăng nhập")).toBeTruthy();
  await ui.unmount();
});

test("H10.21.06 login offers recovery without resending automatically", async () => {
  const { ui, post, press, fill } = await guestForm("login");
  await fill("Email", "test@example.test");
  await press("Chưa nhận được email xác minh?");
  expect(post).not.toHaveBeenCalled();
  await press("Gửi lại liên kết");
  expect(post).toHaveBeenCalledWith("/auth/resend-verification", {
    email: "test@example.test",
  });
  await ui.findByText(/Nếu tài khoản cần xác minh/);
  await ui.unmount();
});

test("H10.26.02 manual verification trims paste whitespace and retains case", async () => {
  const {ui, post, fill, press} = await guestForm("verify");
  await fill("Mã xác minh", "  Ab-_C  ");
  await press("Xác minh email");
  expect(post).toHaveBeenCalledWith("/auth/verify-email", {token: "Ab-_C"});
  await ui.unmount();
});

test.each([
  ["VERIFICATION_USED", /đã được sử dụng/],
  ["VERIFICATION_REPLACED", /đã được thay thế/],
  ["VERIFICATION_EXPIRED", /đã hết hạn/],
  ["VERIFICATION_INVALID", /không hợp lệ/],
])("H10.26.05 %s clears the submitted link", async (code, message) => {
  const {ui, post, press} = await guestForm("verify", "sample");
  post.mockRejectedValueOnce({status:400,code});
  await press("Xác minh email");
  await ui.findByText(message);
  if (code === "VERIFICATION_USED") expect(ui.getByText("Đăng nhập")).toBeTruthy();
  else expect(ui.getByLabelText("Mã xác minh").props.value).toBe("");
  await ui.unmount();
});

test("H16.02.01 preserves a live receipt when resend is throttled", () => {
  const {newPending, matchesReceipt, cooldown} = require("../src/features/auth/presentation/verificationState");
  const email = "qa@example.test";
  const first = newPending("a".repeat(64), email);
  const second = newPending("b".repeat(64), email, first);
  const limited = newPending("c".repeat(64), email, second);
  expect(matchesReceipt(limited, second.ref)).toBe(true);
  expect(cooldown(limited, first.sent)).toBe(900);
  expect(cooldown(limited, first.sent + 900000)).toBe(0);
  expect(matchesReceipt(newPending("d".repeat(64), "other@example.test", limited), second.ref)).toBe(false);
});

test("H16.02.02 reload guides the user without submitting or showing an empty code", async () => {
  const { ui, post, press } = await guestForm("verify-link");
  expect(ui.getByText(/thư xác minh mới nhất để tiếp tục/)).toBeTruthy();
  expect(ui.queryByLabelText("Mã xác minh")).toBeNull();
  await press("Nhập mã xác minh thủ công");
  expect(ui.getByLabelText("Mã xác minh")).toBeTruthy();
  expect(post).not.toHaveBeenCalled();
  await ui.unmount();
});

test("H16.02.03 recovery waiting is scoped to the tab and expires in 15 minutes", () => {
  const { rememberRecovery, recoveryEmail } = require("../src/features/auth/presentation/verificationState");
  const original = global.sessionStorage;
  const entries = new Map();
  global.sessionStorage = {setItem: (k,v) => entries.set(k,v), getItem: k => entries.get(k), removeItem: k => entries.delete(k)};
  const time = jest.spyOn(Date, "now").mockReturnValue(1000);
  try {
    rememberRecovery(" qa@example.test ", "a".repeat(64));
    expect(recoveryEmail()).toBe("qa@example.test");
    time.mockReturnValue(901000);
    expect(recoveryEmail()).toBeUndefined();
    expect(entries.size).toBe(0);
    rememberRecovery("second@example.test", "b".repeat(64));
    rememberRecovery();
    expect(recoveryEmail()).toBeUndefined();
  } finally {
    time.mockRestore();
    global.sessionStorage = original;
  }
});

test("H16.02.04 reset reload offers a new request without keeping secrets", async () => {
  const { ui, post, press } = await guestForm("reset-link");
  expect(ui.getByText(/Mở lại thư đặt lại mật khẩu/)).toBeTruthy();
  expect(ui.queryByLabelText("Mật khẩu mới")).toBeNull();
  await press("Yêu cầu thư mới");
  expect(ui.getByLabelText("Email")).toBeTruthy();
  expect(post).not.toHaveBeenCalled();
  await ui.unmount();
});

test.each([
  ["RESET_USED", /đã được sử dụng/],
  ["RESET_REPLACED", /đã được thay thế/],
  ["RESET_EXPIRED", /đã hết hạn/],
  ["RESET_INVALID", /không hợp lệ/],
  ["NETWORK", /Không thể kết nối/],
  ["VALIDATION_ERROR", /Kiểm tra lại mã/],
])("H16.02.05 reset %s", async (code, message) => {
  const {ui, post, press, fill} = await guestForm("reset", "sample");
  await fill("Mật khẩu mới", "demo-only");
  await fill("Nhập lại mật khẩu mới", "demo-only");
  post.mockRejectedValueOnce({status:code === "NETWORK" ? 0 : 400,code});
  await press("Đặt lại mật khẩu");
  await ui.findByText(message);
  if (code === "NETWORK" || code === "VALIDATION_ERROR")
    expect(ui.getByLabelText("Mã khôi phục").props.value).toBe("sample");
  else expect(ui.queryByLabelText("Mã khôi phục")).toBeNull();
  await ui.unmount();
});

test("H16.04.01 manual verification binds the email and keeps it after rejection", async () => {
  const {ui, post, fill, press} = await guestForm("verify");
  await fill("Email", " A@example.test ");
  await fill("Mã xác minh", "wrong-account");
  post.mockRejectedValueOnce({status:400, code:"VERIFICATION_INVALID"});
  await press("Xác minh email");
  await ui.findByText(/không hợp lệ/);
  expect(post).toHaveBeenCalledWith("/auth/verify-email", {token:"wrong-account", email:"a@example.test"});
  expect(ui.getByLabelText("Email").props.value.trim()).toBe("A@example.test");
  expect(ui.getByLabelText("Mã xác minh").props.value).toBe("");
  await ui.unmount();
});

test("H16.04.02 reset receipts clear only the matching recovery across resends", () => {
  const {rememberRecovery, pendingRecovery, recordReceipt, received} = require("../src/features/auth/presentation/verificationState");
  const prior = [global.sessionStorage, global.localStorage];
  const makeStore = () => {
    const items = new Map();
    return {setItem:(k,v)=>items.set(k,v),getItem:k=>items.get(k),removeItem:k=>items.delete(k)};
  };
  global.sessionStorage = makeStore();
  global.localStorage = makeStore();
  try {
    rememberRecovery("a@example.test", "a".repeat(64));
    rememberRecovery("a@example.test", "b".repeat(64));
    recordReceipt("c".repeat(64));
    expect(received(pendingRecovery())).toBe(false);
    recordReceipt("a".repeat(64));
    expect(received(pendingRecovery())).toBe(true);
    rememberRecovery("other@example.test", "d".repeat(64));
    expect(received(pendingRecovery())).toBe(false);
  } finally {
    [global.sessionStorage, global.localStorage] = prior;
  }
});

test("H16.05.01 verified email returns to login without a password", async () => {
  const {ui, post, fill, press} = await guestForm("register");
  post.mockResolvedValueOnce({data:{data:{accepted:true,alreadyVerified:true}}});
  await fill("Email", "known@example.test");
  await fill("Mật khẩu (ít nhất 8 ký tự)", "test-password");
  await fill("Nhập lại mật khẩu", "test-password");
  await fill("Tên hiển thị", "Demo");
  await press("Tạo tài khoản");
  await ui.findByText(/Email này đã được đăng ký/);
  expect(ui.getByLabelText("Email").props.value).toBe("known@example.test");
  expect(ui.getByLabelText("Mật khẩu (ít nhất 8 ký tự)").props.value).toBe("");
  expect(ui.queryByLabelText("Mã xác minh")).toBeNull();
  expect(post).toHaveBeenCalledTimes(1);
  await ui.unmount();
});

test("H16.05.03 only a matching live recovery channel returns the waiting email", () => {
  const { shareRecovery, newPending } = require("../src/features/auth/presentation/verificationState");
  const original = global.BroadcastChannel;
  const channels = new Map();
  global.BroadcastChannel = class {
    constructor(name) { channels.set(name, this); }
    postMessage = jest.fn();
    close = jest.fn();
  };
  try {
    const ref = "a".repeat(64);
    const item = newPending(ref, "waiting@example.test");
    const stop = shareRecovery(item);
    expect(channels.has("vku:reset:" + "b".repeat(64))).toBe(false);
    const channel = channels.get("vku:reset:" + ref);
    channel.onmessage({data:"request"});
    expect(channel.postMessage).toHaveBeenCalledWith({address:item.address});
    item.sent -= 900001;
    channel.onmessage({data:"request"});
    expect(channel.postMessage).toHaveBeenCalledTimes(1);
    stop();
    expect(channel.close).toHaveBeenCalled();
  } finally { global.BroadcastChannel = original; }
});

test.each(["pending","limited"])("H16.05.04 registration %s", async kind => {
  const {ui, post, fill, press} = await guestForm("register");
  if (kind === "pending") post.mockResolvedValueOnce({data:{data:{pendingVerification:true}}});
  else post.mockRejectedValueOnce({status:429});
  await fill("Email","test@example.test");
  await fill("Mật khẩu (ít nhất 8 ký tự)","demo-pass");
  await fill("Nhập lại mật khẩu","demo-pass");
  await fill("Tên hiển thị","Demo");
  await press("Tạo tài khoản");
  await ui.findByText(kind === "pending" ? /Email đã đăng ký nhưng chưa xác minh/ : /Quá nhiều lần đăng ký/);
  expect(Boolean(ui.queryByLabelText("Mã xác minh"))).toBe(kind === "pending");
  await ui.unmount();
});
