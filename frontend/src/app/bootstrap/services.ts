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
    draftWriter: writes.writer,
    auth,
    async clearDrafts(id: string) {
      if (drafts)
        await writes.clear(id, async () => {
          await (await drafts()).clearForDeletion(id);
        });
    },
    api,
    browse: browse(api, appConfig.source),
    catalog: categories(api, appConfig.source),
    initialize() {
      return (opening ??= initialize(
        nativeStorage,
        draftSchema,
        migrateDraftPrice,
      )
        .then(async (db) => {
          await auth.restore();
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
        if (online && state.session.getState().localOwner)
          void auth.restore().catch(() => {});
      });
    },
  };
}
