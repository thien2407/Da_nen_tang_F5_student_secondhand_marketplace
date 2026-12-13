import type { Destination } from "../../features/moderation/domain/useCases";

export type RootStackParams = {
  Moderation: Destination;
  Account: { mode?: string; token?: string } | undefined;
  Launch: undefined;
  Home: undefined;
  Seller: { id: string };
  Sell: undefined;
  Detail: { id: string };
};

export const linking = {
  prefixes: ["vkumarket://"],
  config: {
    initialRouteName: "Home" as const,
    screens: {
      Account: "account/:mode?",
      Launch: "",
      Home: "market",
      Seller: "users/:id",
      Sell: "sell",
      Moderation: "moderation/:page/:id?",
      Detail: "listings/:id",
    },
  },
};
