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
          ] as const)
            socket.on(name, (payload) => receive({ name, payload }));
          let renewed = false;
          socket.on("connect_error", (e) => {
            if (e.message === "UNAUTHENTICATED" && !renewed) {
              renewed = true;
              void auth
                .renew()
                .then(() => {
                  if (!scope.signal.aborted) socket.connect();
                })
                .catch(() => {});
            }
          });
          socket.on("connect", () => {
            renewed = false;
          });
          socket.connect();
          return () => {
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
