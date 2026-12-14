import { coverFor } from "../../features/catalog/domain/Browse";
import { webDrafts } from "../../features/drafts/data/webDrafts";
import { AppState, Platform } from "react-native";
import {
  favoritesSchema,
  sqliteFavorites,
} from "../../features/favorites/data/sqlite";
import { cacheCover } from "../../features/favorites/data/covers";
import {
  savedAvailability,
  favoritesRemote,
} from "../../features/favorites/data/api";
import { favoriteSync } from "../../features/favorites/domain/useCases";
import { createFavoriteLifecycle } from "../../features/favorites/data/lifecycle";
import { sessionManager } from "../../features/auth/data/session";
import * as Network from "expo-network";
import { onlineManager } from "@tanstack/react-query";
import { appConfig } from "../../core/config/environment";
import { createApiClient } from "../../core/api/client";
import { browse } from "../../features/catalog/data/browse";
import { categories } from "../../features/catalog/data/categories";
import { createWriteBarrier } from "../../features/drafts/data/writeBarrier";
import { sqliteDrafts } from "../../features/drafts/data/sqliteDrafts";
import { checkDraft } from "../../features/drafts/domain/DraftRepository";
import { draftFiles } from "../../features/drafts/data/draftFiles";
import {
  draftSchema,
  migrateDraftPrice,
} from "../../features/drafts/data/draftSchema";
import { nativeStorage } from "../../core/storage/nativeStorage";
import { initialize } from "../../core/database/initialize";
import { monitor } from "../../core/network/monitor";
import { createAppState } from "../providers/state";

export function createServices() {
  const state = createAppState();
  const writes = createWriteBarrier();
  state.session.subscribe((current, previous) => {
    if (current.accountId && current.accountId !== previous.accountId)
      writes.authenticated(current.accountId);
  });
  const api = createApiClient(appConfig.apiOrigin, state.token);
  const catalogReader = browse(api, appConfig.source);
  const remote = favoritesRemote((id) =>
    state.session.getState().accountId === id ? api : null,
  );
  function favorites(
    db: Awaited<ReturnType<NonNullable<typeof nativeStorage>["openDatabase"]>>,
  ) {
    const store = sqliteFavorites(db);
    const sync = favoriteSync(store, remote);
    const coordinator = createFavoriteLifecycle({
      run: async (id, signal) => {
        await sync(id, signal);
        if (!signal.aborted)
          await store.refreshAvailability(
            id,
            await savedAvailability(
              api,
              signal,
              (await store.viewed(id)).map((r) => r.id),
            ),
            signal,
          );
        if (!signal.aborted)
          await store.hydrate(
            id,
            async (key) => {
              const product = await catalogReader.detail(key);
              return {
                ...product,
                cachedUri: await cacheCover(store, id, coverFor(product)).catch(
                  () => undefined,
                ),
              };
            },
            signal,
          );
      },
      changed: (id) => {
        void state.queryClient.invalidateQueries({
          queryKey: ["tv2", "favorites", id],
        });
        void state.queryClient.invalidateQueries({
          queryKey: ["tv2", "viewed", id],
        });
      },
      nextRetryAt: store.nextRetryAt,
      failed: () => {
        void state.queryClient.invalidateQueries({
          queryKey: ["tv2", "favorites"],
        });
      },
    });
    return { store, remote, coordinator };
  }
  let local: ReturnType<typeof favorites> | undefined;
  const update = () =>
    local?.coordinator.update(
      state.session.getState().accountId,
      state.network.getState().online !== false,
    );
  const auth = sessionManager(api, state, nativeStorage);
  const drafts =
    nativeStorage && draftFiles
      ? async () =>
          sqliteDrafts(
            await nativeStorage!.openDatabase(),
            checkDraft,
            draftFiles!.remove,
          )
      : Platform.OS === "web" && draftFiles
        ? async () => webDrafts(checkDraft)
        : null;
  let opening: ReturnType<typeof initialize> | undefined;
  return {
    ...state,
    get favorites() {
      return local;
    },
    drafts,
    draftWriter: writes.writer,
    auth,
    async clearDrafts(id: string) {
      if (drafts)
        await writes.clear(id, async () => {
          await (await drafts()).clearForDeletion(id);
        });
    },
    api,
    browse: catalogReader,
    catalog: categories(api, appConfig.source),
    initialize() {
      return (opening ??= initialize(
        nativeStorage,
        draftSchema + "\n" + favoritesSchema,
        migrateDraftPrice,
      )
        .then(async (db) => {
          if (db && appConfig.source === "http")
            local = favorites(
              db as Awaited<
                ReturnType<NonNullable<typeof nativeStorage>["openDatabase"]>
              >,
            );
          await auth.restore();
          update();
          return db;
        })
        .catch((error) => {
          opening = undefined;
          throw error;
        }));
    },
    observe() {
      const unsubscribe = state.session.subscribe(update);
      const resume = AppState.addEventListener("change", (mode) => {
        if (mode === "active") local?.coordinator.resume();
      });
      const stop = monitor(Network, (online) => {
        state.network.setState({ online });
        update();
        onlineManager.setOnline(online !== false);
        if (online && state.session.getState().localOwner)
          void auth.restore().catch(() => {});
      });
      return () => {
        stop();
        unsubscribe();
        resume.remove();
        local?.coordinator.dispose();
      };
    },
  };
}
