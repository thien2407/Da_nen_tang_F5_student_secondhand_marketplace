import { onlineManager } from "@tanstack/react-query";
import { recoverSocket } from "../../features/chat/data/realtime";
import { clearChatDrafts } from "../../features/chat/domain/useCases";
import { usePush } from "./usePush";
import { useEffect } from "react";
import { io } from "socket.io-client";
import { useStore } from "zustand";
import { useAppState } from "../providers/AppProviders";
import { appConfig } from "../../core/config/environment";
import { bindCommunicationQueries } from "../../features/chat/data/communicationQueries";

export function Live() {
  usePush();
  const { session, token, queryClient, auth } = useAppState();
  const { accountId, sessionId } = useStore(session);
  useEffect(() => {
    if (!accountId || !sessionId || appConfig.source === "mock") return;
    const scope = new AbortController();
    const socket = io(appConfig.apiOrigin, {
      autoConnect: false,
      auth: (cb) => cb({ token: token() }),
    });
    const stop = bindCommunicationQueries(
      queryClient,
      { accountId, sessionId, signal: scope.signal },
      {
        subscribe: (receive, refresh) => {
          socket.on("connect", refresh);
          for (const name of [
            "message.created",
            "conversation.unread.changed",
            "notification.created",
            "notification.read.changed",
          ] as const)
            socket.on(name, (payload) => receive({ name, payload }));
          const recovery = recoverSocket(
            scope.signal,
            auth.renew,
            () => socket.connect(),
            () => onlineManager.isOnline(),
          );
          const unsubscribe = onlineManager.subscribe((online) => {
            if (online) recovery.resume();
          });
          socket.on("connect_error", (e) => {
            if (e.message === "UNAUTHENTICATED") recovery.rejected();
          });
          socket.on("connect", recovery.reset);
          socket.connect();
          return () => {
            unsubscribe();
            socket.removeAllListeners();
            socket.disconnect();
          };
        },
      },
    );
    return () => {
      clearChatDrafts(accountId, sessionId);
      scope.abort();
      stop();
    };
  }, [accountId, sessionId, token, queryClient, auth]);
  return null;
}
