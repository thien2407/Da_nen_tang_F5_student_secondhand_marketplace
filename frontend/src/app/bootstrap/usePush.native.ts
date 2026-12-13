import { AndroidImportance } from "expo-notifications";
import { useEffect } from "react";
import { onlineManager } from "@tanstack/react-query";
import { Platform, AppState } from "react-native";
import * as Notifications from "expo-notifications";
import { getRandomBytesAsync } from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { useNavigation, StackActions } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useStore } from "zustand";
import { expo } from "../../../app.json";
import { useAppState } from "../providers/AppProviders";
import type { RootStackParams } from "../navigation/routes";
import { notificationsApi } from "../../features/notifications/data/api";
import {
  openPushTarget,
  pushOpener,
  registerPushForSession,
  registrationLoop,
} from "../../features/notifications/data/push";
import { noticeDestination } from "../../features/notifications/domain/useCases";

async function registration() {
  const key = "vku.push.installation";
  let id = await SecureStore.getItemAsync(key);
  if (!id) {
    id = Array.from(await getRandomBytesAsync(32), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    await SecureStore.setItemAsync(key, id);
  }
  const token = await Notifications.getExpoPushTokenAsync({
    projectId: expo.extra.eas.projectId,
  });
  return {
    installationId: id,
    expoPushToken: token.data,
    platform: Platform.OS === "ios" ? ("IOS" as const) : ("ANDROID" as const),
  };
}
export function usePush() {
  const { session, api, queryClient } = useAppState();
  const { accountId, sessionId } = useStore(session);
  const nav = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  useEffect(() => {
    if (!accountId || !sessionId) return;
    const controller = new AbortController(),
      signal = controller.signal;
    const client = notificationsApi(api);
    const deviceKey = "vku.push.device." + accountId + "." + sessionId;
    let asked = false;
    const register = async () => {
      if (Platform.OS === "android")
        await Notifications.setNotificationChannelAsync("market", {
          name: "Chợ Sinh Viên",
          importance: AndroidImportance.DEFAULT,
        });
      await registerPushForSession(
        {
          permission: async () =>
            (await Notifications.getPermissionsAsync()).status,
          ask: async () => {
            if (asked) return false;
            asked = true;
            return (await Notifications.requestPermissionsAsync()).granted;
          },
          registration,
        },
        async (input, scope) => {
          const { deviceId } = await client.registerDevice(input, scope);
          if (!scope.aborted)
            await SecureStore.setItemAsync(deviceKey, deviceId);
        },
        signal,
        async () => {
          const id = await SecureStore.getItemAsync(deviceKey);
          if (!id || signal.aborted) return;
          try {
            await client.revokeDevice(id, signal);
          } catch (e) {
            if ((e as { status?: number })?.status !== 404) throw e;
          }
          await SecureStore.deleteItemAsync(deviceKey);
        },
      );
    };
    const schedule = registrationLoop(signal, register, () =>
      onlineManager.isOnline(),
    );
    schedule();
    const changed = Notifications.addPushTokenListener(schedule);
    const foreground = AppState.addEventListener("change", (state) => {
      if (state === "active") schedule();
    });
    const online = onlineManager.subscribe((up) => {
      if (up) schedule();
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const incoming = Notifications.addNotificationReceivedListener((event) => {
      const data = event.request.content.data;
      if (
        data?.accountId !== accountId ||
        data?.sessionId !== sessionId ||
        signal.aborted ||
        timer
      )
        return;
      timer = setTimeout(() => {
        timer = undefined;
        if (signal.aborted) return;
        for (const group of ["notifications", "chat"])
          void queryClient.invalidateQueries({
            queryKey: ["tv2", group, accountId, sessionId],
          });
      }, 200);
    });
    const openOnce = pushOpener();
    const handle = (response: Notifications.NotificationResponse | null) => {
      const data = response?.notification.request.content.data;
      if (
        !data ||
        data.accountId !== accountId ||
        data.sessionId !== sessionId ||
        typeof data.notificationId !== "string"
      )
        return;
      const notificationId = data.notificationId;
      void openOnce(notificationId, () =>
        openPushTarget<NonNullable<ReturnType<typeof noticeDestination>>>(
          { accountId, sessionId, signal },
          notificationId,
          { accountId, sessionId },
          async (id, scope) => {
            let cursor: string | undefined;
            do {
              const page = await client.list(
                { unreadOnly: false, cursor },
                scope,
              );
              const item = page.items.find((row) => row.notificationId === id);
              if (item) {
                await client.read(id, scope);
                void queryClient.invalidateQueries({
                  queryKey: ["tv2", "notifications", accountId, sessionId],
                });
                return noticeDestination(item);
              }
              cursor = page.nextCursor ?? undefined;
            } while (cursor && !scope.aborted);
            return null;
          },
          (d) => {
            if (d.screen === "conversation")
              nav.dispatch(StackActions.push("Chat", { id: d.id }));
            else if (d.screen === "report")
              nav.navigate("Moderation", { page: "H03", id: d.id });
            else if (d.screen === "sellerListing")
              nav.navigate("Sell", { listingId: d.id });
            else nav.navigate("Account");
          },
        ),
      )
        .then((ok) => {
          if (signal.aborted) return;
          if (ok === false) nav.navigate("Notices");
          if (
            ok &&
            Notifications.getLastNotificationResponse()?.notification.request
              .content.data?.notificationId === notificationId
          )
            Notifications.clearLastNotificationResponse();
        })
        .catch(() => {
          if (!signal.aborted) nav.navigate("Notices");
        });
    };
    const taps = Notifications.addNotificationResponseReceivedListener(handle);
    handle(Notifications.getLastNotificationResponse());
    return () => {
      controller.abort();
      foreground.remove();
      online();
      changed.remove();
      clearTimeout(timer);
      incoming.remove();
      taps.remove();
    };
  }, [sessionId, accountId, api, queryClient, nav]);
}
