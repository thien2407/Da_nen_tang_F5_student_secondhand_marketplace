import * as Network from "expo-network";
import { onlineManager } from "@tanstack/react-query";
import { appConfig } from "../../core/config/environment";
import { createApiClient } from "../../core/api/client";
import { browse } from "../../features/catalog/data/browse";
import { categories } from "../../features/catalog/data/categories";
import { draftSchema } from "../../features/drafts/data/draftSchema";
import { nativeStorage } from "../../core/storage/nativeStorage";
import { initialize } from "../../core/database/initialize";
import { monitor } from "../../core/network/monitor";
import { createAppState } from "../providers/state";

export function createServices() {
  const state = createAppState();
  const api = createApiClient(appConfig.apiOrigin, state.token);
  let opening: ReturnType<typeof initialize> | undefined;
  return {
    ...state,
    api,
    browse: browse(api, appConfig.source),
    catalog: categories(api, appConfig.source),
    initialize() {
      return (opening ??= initialize(nativeStorage, draftSchema).catch(
        (error) => {
          opening = undefined;
          throw error;
        },
      ));
    },
    observe() {
      return monitor(Network, (online) => {
        state.network.setState({ online });
        onlineManager.setOnline(online !== false);
      });
    },
  };
}
