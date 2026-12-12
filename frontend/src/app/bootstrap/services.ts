import { sessionManager } from "../../features/auth/data/session";
import * as Network from "expo-network";
import { onlineManager } from "@tanstack/react-query";
import { appConfig } from "../../core/config/environment";
import { createApiClient } from "../../core/api/client";
import { browse } from "../../features/catalog/data/browse";
import { categories } from "../../features/catalog/data/categories";
import { sqliteDrafts } from "../../features/drafts/data/sqliteDrafts";
import { checkDraft } from "../../features/drafts/domain/DraftRepository";
import { draftFiles } from "../../features/drafts/data/draftFiles";
import { draftSchema } from "../../features/drafts/data/draftSchema";
import { nativeStorage } from "../../core/storage/nativeStorage";
import { initialize } from "../../core/database/initialize";
import { monitor } from "../../core/network/monitor";
import { createAppState } from "../providers/state";

export function createServices() {
  const state = createAppState();
  const api = createApiClient(appConfig.apiOrigin, state.token);
  const auth = sessionManager(api, state, nativeStorage);
  const drafts =
    nativeStorage && draftFiles
      ? async () =>
          sqliteDrafts(
            await nativeStorage!.openDatabase(),
            checkDraft,
            draftFiles!.remove,
          )
      : null;
  let opening: ReturnType<typeof initialize> | undefined;
  return {
    ...state,
    drafts,
    auth,
    async clearDrafts(id: string) {
      if (!nativeStorage) return;
      const db = await nativeStorage.openDatabase();
      await db.runAsync("DELETE FROM drafts WHERE account_id=?", id);
    },
    api,
    browse: browse(api, appConfig.source),
    catalog: categories(api, appConfig.source),
    initialize() {
      return (opening ??= initialize(nativeStorage, draftSchema)
        .then(async (db) => {
          if (!nativeStorage || (await nativeStorage.readRefresh())) {
            try {
              await auth.renew();
            } catch (error) {
              if ((error as { status?: number }).status === 401)
                await auth.clear();
            }
          }
          return db;
        })
        .catch((error) => {
          opening = undefined;
          throw error;
        }));
    },
    observe() {
      return monitor(Network, (online) => {
        state.network.setState({ online });
        onlineManager.setOnline(online !== false);
      });
    },
  };
}
