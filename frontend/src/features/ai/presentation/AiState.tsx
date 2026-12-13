import { useEffect, useState, useRef } from "react";
import { Pressable, Text, ActivityIndicator } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
import { useAppState } from "../../../app/providers/AppProviders";
import { appConfig } from "../../../core/config/environment";
import { repository, type Result } from "../data/api";
import { mockAi } from "../data/mock";
export function Button({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const c = usePalette();
  return (
    <Pressable
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled }}
      accessibilityRole="button"
      onPress={onPress}
      style={{
        borderRadius: 12,
        minHeight: 46,
        padding: 12,
        justifyContent: "center",
        backgroundColor: c.tint,
        opacity: disabled ? 0.55 : 1,
        marginVertical: 3,
      }}
    >
      <Text style={{ fontWeight: "600", color: c.primary }}>{label}</Text>
    </Pressable>
  );
}
export function useAi() {
  const c = usePalette(),
    { api, session, network } = useAppState();
  const pending = useRef<AbortController | null>(null);
  const [busy, wait] = useState(false),
    [error, show] = useState("");
  useEffect(() => () => pending.current?.abort(), []);
  const reset = () => {
    pending.current?.abort();
    pending.current = null;
    wait(false);
    show("");
  };
  async function run<K extends keyof Result>(
    mode: K,
    body: unknown,
    done: (data: Result[K]) => void,
  ) {
    if (pending.current) return;
    if (network?.getState().online === false) {
      show("Đang ngoại tuyến. Hãy dùng dữ liệu đã lưu hoặc gợi ý trên máy.");
      return;
    }
    const task = new AbortController(),
      owner = session.getState().sessionId;
    pending.current = task;
    wait(true);
    show("");
    const active = () =>
      !task.signal.aborted && session.getState().sessionId === owner;
    try {
      const send = appConfig.source === "mock" ? mockAi() : repository(api);
      const data = await send(mode, body, task.signal);
      if (active()) done(data);
    } catch (e) {
      const status = (e as { status?: number })?.status;
      if (active())
        show(
          (
            {
              401: "Vui lòng đăng nhập lại.",
              403: "Tài khoản chưa có quyền này.",
              404: "Tin không còn bán. Hãy chọn lại.",
              429: "Đã hết lượt AI.",
              504: "AI phản hồi quá chậm.",
            } as Record<number, string>
          )[status ?? 0] ?? "AI chưa khả dụng. Kiểm tra kết nối.",
        );
    } finally {
      if (pending.current === task && !task.signal.aborted) {
        pending.current = null;
        wait(false);
      }
    }
  }
  return {
    c,
    run,
    busy,
    reset,
    state: busy ? (
      <>
        <ActivityIndicator />
        <Button label="Dừng chờ" onPress={reset} />
      </>
    ) : error ? (
      <Text accessibilityRole="alert" style={{ color: c.ink }}>
        {error} Bạn có thể tiếp tục thủ công.
      </Text>
    ) : null,
  };
}
