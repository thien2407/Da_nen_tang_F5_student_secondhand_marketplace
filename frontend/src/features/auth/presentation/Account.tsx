import {
  usePreventRemove,
  useNavigation,
  type NavigationAction,
} from "@react-navigation/native";
import { Stats, Recent, Identity, School } from "./Profile";
import { Preview, Frame, Action, Input } from "./AccountUI";
import { AiUsage } from "../../ai/presentation/AiUsage";
import { useValidatedForm } from "../../../shared/hooks/formOptions";
import {
  registerSchema,
  profileSchema,
} from "../../../shared/hooks/marketForms";
import { ModerationEntry } from "../../moderation/presentation/Screen";
import { Avatar } from "./Avatar";
import { useEffect, useState } from "react";
import { Text, Platform, Linking } from "react-native";
import { useStore } from "zustand";
import { useAppState } from "../../../app/providers/AppProviders";
import { Confirm, useAction } from "../../../shared/ui/Controls";
import { useAppearance, usePalette } from "../../../shared/theme/usePalette";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParams } from "../../../app/navigation/routes";
import { shareRecovery, requestRecovery, pendingRecovery, rememberRecovery, cooldown, matchesReceipt, newPending, pendingEmail, rememberEmail, recordReceipt, received } from "./verificationState";

function verificationChannel() {
  if (Platform.OS !== "web" || typeof BroadcastChannel === "undefined") return;
  try { return new BroadcastChannel("vku:email-verified"); }
  catch { return; }
}
const titles: Record<string, string> = {
  resetDone: "Đổi mật khẩu thành công",
  waiting: "Kiểm tra hộp thư",
  login: "Chào mừng trở lại!",
  register: "Tạo tài khoản",
  "verify-link": "Mở lại thư xác minh",
  verify: "Xác minh email",
  forgot: "Quên mật khẩu",
  "reset-link": "Mở lại thư khôi phục",
  reset: "Đặt lại mật khẩu",
  recent: "Đã xem gần đây",
  info: "Thông tin cá nhân",
  profile: "Chỉnh sửa hồ sơ",
  restore: "Khôi phục tài khoản",
  delete: "Xóa tài khoản",
  change: "Đổi mật khẩu",
  terms: "Điều khoản sử dụng",
  privacy: "Chính sách quyền riêng tư",
  support: "Trợ giúp và hỗ trợ",
  help: "Cài đặt",
};

function LeaveGuard({ dirty }: { dirty: boolean }) {
  const nav = useNavigation(),
    [action, hold] = useState<NavigationAction>();
  usePreventRemove(dirty, ({ data }) => hold(data.action));
  return action ? (
    <Confirm
      message="Bỏ thay đổi chưa lưu?"
      cancel={() => hold(undefined)}
      confirm={() => nav.dispatch(action)}
    />
  ) : null;
}
export function Account({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParams, "Account">) {
  const [baseline, base] = useState(""),
    [discard, warn] = useState(false);
  const [remove, askRemove] = useState(false);
  const [logout, askLogout] = useState(false);
  const appearance = useAppearance();
  const registration = useValidatedForm(registerSchema),
    profile = useValidatedForm(profileSchema);
  const services = useAppState(),
    { api } = services;
  const offline = useStore(services.network, (s) => s.online === false);
  const aiSession = useStore(services.session, (s) => s.sessionId);
  const account = useStore(services.session, (s) => s.accountId);
  const signed = !!account;
  const c = usePalette(),
    { busy, notice, run } = useAction();
  const [recovery, setRecovery] = useState(() =>
    Platform.OS === "web" && !signed && route.params?.mode === "waiting"
      ? pendingRecovery() : undefined,
  );
  const initial = route.params?.mode === "waiting" && !recovery
    ? "forgot" : route.params?.mode ?? "login";
  const [mode, change] = useState(
    signed
      ? "login"
      : [
            "login",
            "register",
            "verify-link",
            "verify",
            "waiting",
            "forgot",
            "reset-link",
            "reset",
            "restore",
            "help",
            "support",
            "privacy",
            "terms",
          ].includes(initial)
        ? initial
        : "login",
  );
  const [waiting, setWaiting] = useState(() =>
    Platform.OS === "web" && !signed && initial === "verify" && !route.params?.token
      ? pendingEmail() : undefined,
  );
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!waiting || mode !== "verify") return;
    const tick = () => {
      const left = cooldown(waiting, Date.now());
      setSeconds(left);
      return left;
    };
    if (!tick()) return;
    const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
    return () => clearInterval(timer);
  }, [waiting, mode]);
  const waitForReceipt = (ref: unknown, email: string) => {
    const next = newPending(ref, email, waiting);
    setWaiting(next);
    if (Platform.OS === "web") {
      rememberEmail(next);
      navigation.setParams({mode: "verify", token: undefined});
    }
  };
  const [linkToken, setLinkToken] = useState(
    !signed && initial === "verify" ? route.params?.token : undefined,
  );
  const [values, update] = useState<Record<string, string>>({
    email: waiting?.address ?? recovery?.address ?? "",
    token:
      !signed && initial === "reset"
        ? (route.params?.token ?? "")
        : "",
  });
  useEffect(() => {
    if (Platform.OS !== "web" || signed || mode !== "reset" || !values.token) return;
    return requestRecovery(values.token, email =>
      update(prev => prev.email || prev.token !== values.token ? prev : {...prev, email}));
  }, [mode, signed, values.token]);
  useEffect(() => {
    if (Platform.OS === "web" && !signed && mode === "waiting" && recovery)
      return shareRecovery(recovery);
  }, [mode, signed, recovery]);
  const incoming = route.params?.mode === "verify" ? route.params.token : undefined;
  const [previous, setPrevious] = useState(incoming);
  if (incoming !== previous) {
    setPrevious(incoming);
    if (!signed && incoming) {
      change("verify");
      setLinkToken(incoming);
    }
  }
  useEffect(() => {
    const link = route.params;
    if (!link?.token) return;

    if (Platform.OS === "web" && !signed && link.mode === "verify")
      navigation.setParams({ mode: "verify-link", token: undefined });
    else if (Platform.OS === "web" && !signed && link.mode === "reset")
      navigation.setParams({ mode: "reset-link", token: undefined });
    else navigation.setParams({ token: undefined });
  }, [navigation, route.params, signed]);
  useEffect(() => {
    if (signed || linkToken || mode !== "verify" || !waiting ||
        values.email?.trim().toLowerCase() !== waiting.address) return;
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const channel = verificationChannel();
    let handled = false;
    const complete = () => {
      if (handled) return;
      handled = true;
      rememberEmail(undefined);
      navigation.setParams({mode: "login", token: undefined});
      setWaiting(undefined);
      update({email: waiting.address});
      change("login");
      void run(async () => "Đã xác minh email. Hãy đăng nhập.");
    };
    const check = () => { if (received(waiting)) complete(); };
    if (channel) channel.onmessage = event => {
      if (matchesReceipt(waiting, event.data)) complete();
    };
    window.addEventListener("storage", check);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    check();
    return () => {
      channel?.close();
      window.removeEventListener("storage", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
    };
  }, [signed, linkToken, mode, waiting, values.email, run, navigation]);
  useEffect(() => {
    if (Platform.OS !== "web" || !recovery || mode !== "waiting" || signed) return;
    const until = recovery.sent + 900000;
    const check = () => {
      const done = received(recovery);
      if (!done && Date.now() < until) return;
      const target = done ? "login" : "forgot";
      rememberRecovery();
      setRecovery(undefined);
      update(done ? {email: recovery.address} : {});
      change(target);
      navigation.setParams({mode: target, token: undefined});
      void run(async () => done
        ? "Đã đặt lại mật khẩu. Hãy đăng nhập."
        : "Đã hết thời gian chờ. Hãy yêu cầu liên kết mới.");
    };
    const timer = setTimeout(check, Math.max(0, until - Date.now()));
    window.addEventListener("storage", check);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    check();
    return () => {
      clearTimeout(timer);
      window.removeEventListener("storage", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
    };
  }, [mode, recovery, signed, navigation, run]);
  const [fields] = useState(() => new Map<string, { focus: () => void }>());
  const focusField = (key:string) => {
    if (Platform.OS === "android") fields.get(key)?.focus();
  };
  const invalid = (key:string,message:string) => {
    focusField(key);
    return Error(message);
  };
  const nextField: Record<string,string> = mode === "register"
    ? {email:"password",password:"confirm",confirm:"publicName"}
    : mode === "login" ? {email:"password"}
    : mode === "change" ? {currentPassword:"newPassword",newPassword:"confirm"}
    : mode === "reset" || mode === "reset-link" ? {token:"newPassword",newPassword:"confirm"} : {};
  const field = (key: string, label: string, secure = false) => (
    <Input
      key={mode + key}
      inputRef={(node) => { if (node) fields.set(key, node); else fields.delete(key); }}
      next={nextField[key] ? ()=>focusField(nextField[key]) : undefined}
      label={label}
      secure={secure}
      value={values[key] ?? ""}
      onChange={(v) => update((prev) => ({ ...prev, [key]: v }))}
    />
  );
  const go = (screen: string) => {
    registration.reset({ email: "", password: "", publicName: "" });
    askRemove(false);
    warn(false);
    setLinkToken(undefined);
    if (Platform.OS === "web" && (mode === "waiting" || screen === "waiting" ||
        mode === "forgot" || mode === "reset" || mode === "reset-link")) {
      if (screen !== "waiting" && mode === "waiting") {
        rememberRecovery();
        setRecovery(undefined);
      }
      navigation.setParams({mode: screen === "resetDone" ? "login" : screen, token: undefined});
    }
    if (Platform.OS === "web" && mode === "verify-link")
      navigation.setParams({mode: screen, token: undefined});
    if (screen !== "verify") {
      setWaiting(undefined);
      if (Platform.OS === "web" && (waiting || mode === "verify")) {
        rememberEmail(undefined);
        navigation.setParams({mode: screen, token: undefined});
      }
    }
    change(screen);
    update(signed ? {} : { email: values.email });
  };
  const submit = (label: string, fn: () => Promise<string | void>) => (
    <Action
      danger={label === "Xác nhận xóa"}
      primary={label !== "Thông tin cá nhân"}
      label={label}
      disabled={busy || offline}
      onPress={() => run(fn)}
    />
  );
  const credentials = { email: values.email, password: values.password };
  const loginFields = (
    <>
      {field("email", "Email")}
      {field("password", "Mật khẩu (ít nhất 8 ký tự)", true)}
    </>
  );
  const [schools, setSchools] = useState<{ id: string; name: string }[]>([]);
  // hooks
  return (
    <Frame
      key={mode}
      wide={signed}
      title={
        signed && mode === "login" ? "Cá nhân" : (titles[mode] ?? "Tài khoản")
      }
      back={
        mode === "login"
          ? undefined
          : () => {
              if (busy) return;
              if (
                mode === "profile" &&
                JSON.stringify([values.publicName, values.schoolId]) !==
                  baseline
              )
                return warn(true);
              go(["privacy", "support"].includes(mode) ? "help" : "login");
            }
      }
    >
      {typeof navigation.addListener === "function" &&
        signed &&
        mode === "profile" && (
          <LeaveGuard
            dirty={
              JSON.stringify([values.publicName, values.schoolId]) !== baseline
            }
          />
        )}
      {discard && (
        <Confirm
          message="Bỏ thay đổi chưa lưu?"
          cancel={() => warn(false)}
          confirm={() => {
            warn(false);
            go("login");
          }}
        />
      )}
      {account && mode === "login" && (
        <>
          <Identity id={account} />
          <Stats id={account} />
          <Text style={{ color: c.ink, fontWeight: "700", fontSize: 18 }}>
            Tài khoản của tôi
          </Text>
        </>
      )}
      {signed && mode === "login" && (
        <ModerationEntry
          go={(params) => navigation.navigate("Moderation", params)}
        />
      )}
      {offline && (
        <Text accessibilityRole="alert" style={{ color: c.muted }}>
          Đang ngoại tuyến. Kết nối lại để tiếp tục.
        </Text>
      )}
      {busy && <Text style={{ color: c.muted }}>Đang xử lý…</Text>}
      {!!notice && (
        <Text accessibilityRole="alert" style={{ color: c.ink }}>
          {notice}
        </Text>
      )}
      {!signed && mode === "login" && <>{loginFields}</>}
      {!signed && mode === "register" && (
        <>
          {loginFields}
          {field("confirm", "Nhập lại mật khẩu", true)}
          {field("publicName", "Tên hiển thị")}
          <Action label="Đọc điều khoản sử dụng" onPress={() => go("terms")} />
          {submit("Tạo tài khoản", async () => {
            if (values.password !== values.confirm)
              throw invalid("confirm","Mật khẩu nhập lại chưa khớp.");
            registration.reset({
              email: values.email ?? "",
              password: values.password ?? "",
              publicName: values.publicName ?? "",
            });
            let alreadyVerified = false, pendingVerification = false;
            await registration.handleSubmit(
              async (data) => {
                try {
                  const result = await api.post("/auth/register", data);
                  alreadyVerified = result.data?.data?.alreadyVerified === true;
                  pendingVerification = result.data?.data?.pendingVerification === true;
                  if (!alreadyVerified)
                    waitForReceipt(result.data?.data?.verificationRef, String(data.email));
                } catch (error) {
                  if ((error as { status?: number })?.status === 429)
                    throw Error("Quá nhiều lần đăng ký. Vui lòng thử lại sau hoặc đăng nhập.");
                  if ((error as { status?: number })?.status === 500)
                    throw Error("Chưa thể hoàn tất đăng ký. Vui lòng thử lại sau.");
                  throw error;
                }
              },
              (errors) => {
                focusField(Object.keys(errors)[0]);
                throw Error(
                  Object.values(errors)
                    .map((e) => e?.message)
                    .join(" · "),
                );
              },
            )();
            if (alreadyVerified) {
              go("login");
              if (Platform.OS === "web") navigation.setParams({mode: "login"});
              return "Email này đã được đăng ký. Hãy đăng nhập hoặc chọn Quên mật khẩu.";
            }
            go("verify");
            if (pendingVerification) return "Email đã đăng ký nhưng chưa xác minh. Kiểm tra thư mới nhất hoặc chọn Gửi lại liên kết.";
            return "Kiểm tra hộp thư và thư rác để xác minh email.";
          })}
        </>
      )}
      {!signed && mode === "verify-link" && (
        <>
          <Text style={{ color: c.ink }}>
            Trang đã tải lại. Hãy mở lại liên kết trong thư xác minh mới nhất để tiếp tục.
          </Text>
          <Action label="Mở Gmail" onPress={() => run(async () => {
            await Linking.openURL("https://mail.google.com/");
          })} />
          <Action label="Nhập mã xác minh thủ công" onPress={() => go("verify")} />
        </>
      )}
      {!signed && mode === "verify" && (
        <>
          {linkToken ? (
            <Text style={{ color: c.ink }}>
              Nhấn xác minh để hoàn tất đăng ký. Bạn không cần nhập lại email.
            </Text>
          ) : (
            <>
              {field("email", "Email")}
              <Text style={{ color: c.ink }}>
                Liên kết có hiệu lực 24 giờ và chỉ dùng một lần. Mở hộp thư của
                email đã đăng ký, kiểm tra cả thư rác và dùng liên kết xác minh mới
                nhất.
              </Text>
              {Platform.OS === "web" && (
                <Action
                  label="Mở Gmail"
                  onPress={() =>
                    run(async () => {
                      await Linking.openURL("https://mail.google.com/");
                    })
                  }
                />
              )}
            </>
          )}
          {!linkToken && field("token", "Mã xác minh", true)}
          {submit("Xác minh email", async () => {
            const token = linkToken ?? values.token?.trim();
            if (!token)
              throw Error("Thiếu mã xác minh. Mở liên kết trong email.");
            try {
              const address = values.email?.trim().toLowerCase();
              if (!linkToken && waiting && address !== waiting.address)
                throw Error("Hãy nhập đúng email đang chờ xác minh hoặc yêu cầu liên kết mới.");
              const result = await api.post("/auth/verify-email", {
                token, ...(!linkToken && address ? { email: address } : {}),
              });
              const ref = result.data?.data?.verificationRef;
              if (typeof ref === "string" && /^[a-f0-9]{64}$/.test(ref)) {
                if (Platform.OS === "web") recordReceipt(ref);
                const channel = verificationChannel();
                try { channel?.postMessage(ref); }
                catch { /* Other tabs may be unavailable. Verification still succeeded. */ }
                finally { channel?.close(); }
              }
            } catch (e) {
              if ([400, 410].includes((e as { status: number }).status)) {
                setLinkToken(undefined);
                update({ email: values.email });
                const {code, status} = e as {code?: string; status: number};
                if (code === "VERIFICATION_USED") {
                  go("login");
                  return "Liên kết đã được sử dụng. Hãy đăng nhập.";
                }
                if (code === "VERIFICATION_REPLACED")
                  throw Error("Liên kết đã được thay thế. Mở thư xác minh mới nhất.");
                if (code === "VERIFICATION_EXPIRED" || status === 410)
                  throw Error("Liên kết đã hết hạn. Hãy yêu cầu liên kết mới.");
                throw Error("Liên kết không hợp lệ. Kiểm tra đúng trang và mở thư xác minh mới nhất.");
              }
              throw e;
            }
            go("login");
            return "Đã xác minh email.";
          })}
          {!linkToken && waiting && seconds > 0 && waiting.address === values.email?.trim().toLowerCase() ? (
            <Text style={{ color: c.muted }}>Mở thư mới nhất hoặc gửi lại sau {seconds} giây.</Text>
          ) : !linkToken && submit("Gửi lại liên kết", async () => {
            if (!values.email?.trim())
              throw Error("Nhập email để gửi lại liên kết.");
            const result = await api.post("/auth/resend-verification", {
              email: values.email,
            });
            waitForReceipt(result.data?.data?.verificationRef, values.email);
            update({ email: values.email });
            return "Nếu tài khoản cần xác minh, hãy kiểm tra hộp thư và thư rác. Nếu chưa nhận được, thử lại sau 15 phút.";
          })}
        </>
      )}

      {!signed &&
        mode === "login" &&
        submit("Đăng nhập", async () => {
          const response = await api.post("/auth/login", credentials);
          await services.auth.accept(response.data.data);
          update({});
          const target = route.params?.resume;
          if (target === "Sell") navigation.replace("Sell");
          else if (target === "Favorites") navigation.replace("Favorites");
          else if (target === "Chat") navigation.replace("Chat");
          else if (navigation.getState().routes.at(-2)?.name === "Detail")
            navigation.goBack();
          else navigation.replace("Home");
        })}

      {!signed && mode === "login" && (
        <>
          <Action label="Chưa nhận được email xác minh?" onPress={() => go("verify")} />
          <Action label="Quên mật khẩu?" onPress={() => go("forgot")} />
          <Action label="Đăng ký" onPress={() => go("register")} />
          <Action
            label="Tiếp tục với tư cách khách"
            onPress={() => navigation.navigate("Home")}
          />
        </>
      )}
      {!signed && mode === "forgot" && (
        <>
          {field("email", "Email")}
          {submit("Gửi liên kết", async () => {
            const email = values.email?.trim();
            if (!email || !/^\S+@\S+\.\S+$/.test(email))
              throw invalid("email","Nhập địa chỉ email hợp lệ.");
            const response = await api.post("/auth/forgot-password", { email });
            if (Platform.OS === "web")
              setRecovery(rememberRecovery(email, response.data?.data?.recoveryRef));
            go("waiting");
            return "Nếu tài khoản đã xác minh, hãy kiểm tra hộp thư và thư rác. Có thể thử lại sau 15 phút.";
          })}
        </>
      )}
      {!signed && mode === "waiting" && (
        <>
          <Text style={{ color: c.ink }}>{values.email?.trim()}</Text>
          <Text style={{ color: c.ink }}>
            Nếu email đã đăng ký, liên kết sẽ được gửi đến hộp thư. Hãy kiểm tra
            cả thư rác.
          </Text>
          {submit("Gửi lại email", async () => {
            const response = await api.post("/auth/forgot-password", {
              email: values.email?.trim(),
            });
            if (Platform.OS === "web")
              setRecovery(rememberRecovery(values.email, response.data?.data?.recoveryRef));
            return "Hãy kiểm tra email.";
          })}
          <Action label="Đổi email" onPress={() => { go("forgot"); update({}); }} />
          <Action label="Nhập mã khôi phục" onPress={() => go("reset")} />
        </>
      )}
      {!signed && mode === "reset-link" && (
        <>
          <Text style={{ color: c.ink }}>
            Trang đã tải lại. Mở lại thư đặt lại mật khẩu mới nhất trong vòng 15 phút. Nếu đã hết hạn, hãy yêu cầu thư mới.
          </Text>
          <Action label="Mở Gmail" onPress={() => run(async () => {
            await Linking.openURL("https://mail.google.com/");
          })} />
          <Action label="Yêu cầu thư mới" onPress={() => go("forgot")} />
          <Action label="Nhập mã khôi phục" onPress={() => go("reset")} />
        </>
      )}
      {!signed && mode === "reset" && (
        <>
          {field("email", "Email nhận lại liên kết")}
          {submit("Gửi lại liên kết khôi phục", async () => {
            const email = values.email?.trim();
            if (!email) return "Nhập email để nhận lại liên kết.";
            await api.post("/auth/forgot-password", { email });
            update({ email });
            return "Hãy kiểm tra email và dùng liên kết mới nhất.";
          })}
          {field("token", "Mã khôi phục", true)}
          {field("newPassword", "Mật khẩu mới", true)}
          <Text style={{ color: c.muted }}>
            Liên kết chỉ dùng một lần trong 15 phút. Mật khẩu tối thiểu 8 ký tự.
          </Text>
          {field("confirm", "Nhập lại mật khẩu mới", true)}
          {submit("Đặt lại mật khẩu", async () => {
            if (!values.token) throw invalid("token","Thiếu mã khôi phục.");
            if (
              !values.newPassword ||
              values.newPassword.length < 8 ||
              values.confirm !== values.newPassword
            )
              throw invalid((values.newPassword?.length ?? 0)<8?"newPassword":"confirm","Kiểm tra độ dài và xác nhận mật khẩu.");
            try {
              const result = await api.post("/auth/reset-password", {
                token: values.token,
                newPassword: values.newPassword,
              });
              const ref = result.data?.data?.recoveryRef;
              if (Platform.OS === "web" && typeof ref === "string") {
                recordReceipt(ref);
                const pending = pendingRecovery();
                if (pending && matchesReceipt(pending, ref)) rememberRecovery();
              }
            } catch (e) {
              const { code, status } = e as { code?: string; status?: number };
              if (code === "NETWORK")
                throw Error("Không thể kết nối máy chủ. Vui lòng thử lại.");
              if (status === 400 || status === 410) {
                if (code === "VALIDATION_ERROR")
                  throw Error("Kiểm tra lại mã và mật khẩu mới.");
                if (code === "RESET_USED") {
                  go("login");
                  return "Liên kết đã được sử dụng. Hãy đăng nhập.";
                }
                go("forgot");
                if (code === "RESET_REPLACED")
                  throw Error("Liên kết đã được thay thế. Mở thư đặt lại mật khẩu mới nhất.");
                if (code === "RESET_EXPIRED" || status === 410)
                  throw Error("Liên kết đã hết hạn. Hãy yêu cầu liên kết mới.");
                throw Error("Liên kết không hợp lệ. Hãy kiểm tra lại email.");
              }
              throw e;
            }
            go("resetDone");
            return "Đã đặt lại mật khẩu.";
          })}
        </>
      )}
      {!signed && mode === "resetDone" && Platform.OS === "web" && (
        <>
          <Text style={{color: c.ink}}>Bạn có thể đăng nhập ở đây hoặc quay lại tab trước. Nếu trình duyệt không cho đóng tự động, hãy đóng tab bằng nút ×.</Text>
          <Action label="Đóng tab này" onPress={() => window.close()} />
        </>
      )}
      {!signed && mode !== "login" && (
        <Action label="Quay lại đăng nhập" onPress={() => go("login")} />
      )}
      {signed &&
        mode === "login" &&
        submit("Thông tin cá nhân", async () => {
          const [me, list] = await Promise.all([
            api.get("/me"),
            api.get("/schools"),
          ]);
          if (
            services.session.getState().accountId !== account ||
            me.data.data.id !== account
          )
            throw Error("Phiên đã thay đổi. Hãy đăng nhập lại.");
          base(
            JSON.stringify([
              me.data.data.publicName,
              me.data.data.schoolId ?? "",
            ]),
          );
          go("info");
          update({
            email: me.data.data.email,
            avatar: me.data.data.avatarAssetId ?? "",
            publicName: me.data.data.publicName,
            schoolId: me.data.data.schoolId ?? "",
          });
          setSchools(list.data.data.items);
        })}
      {signed && mode === "info" && (
        <>
          <Identity id={account} />
          <Text style={{ color: c.ink }}>
            Trường học ·{" "}
            {schools.find((s) => s.id === values.schoolId)?.name ?? "Chưa chọn"}
          </Text>
          <Action
            primary
            label="Chỉnh sửa hồ sơ"
            onPress={() => change("profile")}
          />
        </>
      )}
      {signed && mode === "profile" && (
        <>
          <Text style={{ color: c.muted }}>
            Hoàn thiện hồ sơ để người mua nhận ra bạn. Trường học là tùy chọn.
          </Text>
          <Identity id={account} />
          {field("publicName", "Tên hiển thị")}
          <School
            options={schools}
            value={values.schoolId}
            select={(schoolId) => update({ ...values, schoolId })}
          />
          {submit("Lưu hồ sơ", async () => {
            profile.reset({ publicName: values.publicName ?? "" });
            await profile.handleSubmit(
              async (data) =>
                await api.patch("/me", {
                  publicName: data.publicName,
                  schoolId: values.schoolId || null,
                }),
              (errors) => {
                focusField("publicName");
                throw Error(errors.publicName?.message);
              },
            )();
            await services.queryClient.invalidateQueries({
              queryKey: ["accountCard", account],
            });
            go("login");
            return "Đã cập nhật hồ sơ.";
          })}
          {values.avatar && (
            <Action
              label="Gỡ ảnh đại diện"
              disabled={busy}
              onPress={() => askRemove(true)}
            />
          )}
          {remove && (
            <Confirm
              message="Gỡ ảnh đại diện hiện tại?"
              cancel={() => askRemove(false)}
              confirm={() => {
                askRemove(false);
                void run(async () => {
                  await api.delete("/me/avatar");
                  update((prev) => ({ ...prev, avatar: "" }));
                  await services.queryClient.invalidateQueries({
                    queryKey: ["accountCard", account],
                  });
                  return "Đã gỡ ảnh.";
                });
              }}
            />
          )}
          <Avatar
            busy={busy}
            run={run}
            changed={(avatar) => {
              update((prev) => ({ ...prev, avatar }));
              void services.queryClient.invalidateQueries({
                queryKey: ["accountCard", account],
              });
            }}
          />
        </>
      )}
      {signed && mode === "login" && (
        <Action
          label="Khu vực tìm kiếm"
          onPress={() => {
            navigation.push("Results", { pickRegion: true });
          }}
        />
      )}
      {signed && mode === "login" && (
        <Action label="Đổi mật khẩu" onPress={() => go("change")} />
      )}
      {signed && mode === "change" && (
        <>
          {field("currentPassword", "Mật khẩu hiện tại", true)}
          {field("newPassword", "Mật khẩu mới", true)}
          {field("confirm", "Nhập lại mật khẩu mới", true)}
          {submit("Xác nhận thay đổi", async () => {
            if (
              !values.currentPassword ||
              !values.newPassword ||
              values.newPassword.length < 8 ||
              values.newPassword !== values.confirm
            )
              throw invalid(!values.currentPassword?"currentPassword":(values.newPassword?.length ?? 0)<8?"newPassword":"confirm","Vui lòng kiểm tra mật khẩu và xác nhận.");
            await api.put("/me/password", {
              currentPassword: values.currentPassword,
              newPassword: values.newPassword,
            });
            await services.auth.clear();
            go("login");
            return "Vui lòng đăng nhập lại.";
          })}
        </>
      )}
      {account && mode === "login" && (
        <>
          <Action label="Đã xem gần đây" onPress={() => go("recent")} />
          <Action
            label="Tin đăng của tôi"
            onPress={() => navigation.navigate("Sell", { manage: true })}
          />
          <Action
            label="Yêu thích"
            onPress={() => navigation.navigate("Favorites")}
          />
        </>
      )}
      {account && mode === "recent" && (
        <Recent id={account} open={(id) => navigation.push("Detail", { id })} />
      )}
      {aiSession && mode === "login" && <AiUsage key={aiSession} />}
      {mode === "login" && (
        <Action label="Cài đặt và trợ giúp" onPress={() => go("help")} />
      )}
      {(mode === "terms" || mode === "privacy") && (
        <>
          <Text style={{ color: c.primary }}>Bản dự thảo phục vụ đồ án</Text>
          <Text style={{ color: c.ink }}>
            {mode === "terms"
              ? "Chỉ đăng sản phẩm được phép giao dịch. Mô tả trung thực tình trạng và giá. Tôn trọng người dùng khác. Tin vi phạm có thể bị ẩn và tài khoản có thể bị hạn chế."
              : "Email dùng để xác minh và khôi phục tài khoản. Tên hiển thị dùng trên tin công khai. Lịch sử xem lưu trên thiết bị trong 30 ngày. Bạn có thể sửa hồ sơ hoặc yêu cầu xóa tài khoản trong phần cài đặt."}
          </Text>
        </>
      )}
      {mode === "support" && (
        <>
          <Text style={{ color: c.ink }}>
            Không nhận được email? Kiểm tra thư rác và dùng liên kết mới nhất.
            Nếu quên mật khẩu, yêu cầu liên kết mới tại trang đăng nhập.
          </Text>
          <Text style={{ color: c.ink }}>
            Mua bán an toàn · Xem kỹ sản phẩm, trao đổi trong ứng dụng và hẹn
            gặp ở nơi công cộng. Không cung cấp mật khẩu hoặc mã xác minh.
          </Text>
          <Text style={{ color: c.ink }}>
            Báo cáo tin · Mở sản phẩm, chọn ⋮ rồi chọn Báo cáo vi phạm. Bạn có
            thể đính kèm một ảnh minh chứng.
          </Text>
        </>
      )}
      {mode === "help" && (
        <>
          <Action label="Trợ giúp và hỗ trợ" onPress={() => go("support")} />
          <Action label="Điều khoản sử dụng" onPress={() => go("terms")} />
          <Action
            label="Chính sách quyền riêng tư"
            onPress={() => go("privacy")}
          />
          <Text style={{ color: c.ink }}>Giao diện</Text>
          <Preview dark={c.dark} />
          {(["system", "light", "dark"] as const).map((key) => (
            <Action
              key={key}
              label={
                (appearance.mode === key ? "✓ " : "") +
                { system: "Theo thiết bị", light: "Sáng", dark: "Tối" }[key]
              }
              onPress={() => appearance.choose(key)}
            />
          ))}
        </>
      )}
      {signed && (mode === "login" || mode === "help") && (
        <Action
          danger
          label="Yêu cầu xóa tài khoản"
          onPress={() => go("delete")}
        />
      )}
      {signed && mode === "delete" && (
        <>
          <Text style={{ color: c.ink }}>
            Bạn có thể khôi phục tài khoản trong 30 ngày. Bạn sẽ đăng xuất và
            mất ngay toàn bộ bản nháp trên máy. Sau 30 ngày, tài khoản không thể
            khôi phục.
          </Text>
          <Action
            label="Hủy yêu cầu xóa"
            disabled={busy}
            onPress={() => go("login")}
          />
          {field("password", "Xác nhận mật khẩu", true)}
          {submit("Xác nhận xóa", async () => {
            const id = services.session.getState().accountId;
            const deletion = await api.post("/me/deletion", {
              password: values.password,
            });
            try {
              if (id) await services.clearDrafts(id);
            } finally {
              await services.auth.clear();
            }
            go("login");
            return (
              "Có thể khôi phục trước " +
              new Date(deletion.data.data.deleteAt).toLocaleString("vi-VN") +
              "."
            );
          })}
        </>
      )}
      {!signed && mode === "login" && (
        <Action
          label="Khôi phục tài khoản chờ xóa"
          onPress={() => go("restore")}
        />
      )}
      {!signed && mode === "restore" && (
        <>
          {loginFields}
          <Text style={{ color: c.muted }}>
            Chỉ có thể khôi phục trước thời hạn đã thông báo.
          </Text>
          {submit("Khôi phục tài khoản", async () => {
            await api.post("/auth/restore-account", credentials);
            go("login");
            return "Đã khôi phục. Hãy đăng nhập.";
          })}
        </>
      )}
      {signed && mode === "login" && (
        <Action
          label="Đăng xuất"
          disabled={busy}
          onPress={() => askLogout(true)}
        />
      )}
      {signed && mode === "login" && logout && (
        <Confirm
          message="Đăng xuất khỏi thiết bị này? Bạn sẽ cần đăng nhập lại để nhắn tin."
          cancel={() => askLogout(false)}
          confirm={() => {
            askLogout(false);
            void run(async () => {
              try {
                await api.post("/auth/logout");
              } finally {
                await services.auth.clear();
                go("login");
              }
            });
          }}
        />
      )}
    </Frame>
  );
}
