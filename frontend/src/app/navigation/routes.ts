export type RootStackParams = {
  Launch: undefined;
  Home: undefined;
  Detail: { id: string };
};

export const linking = {
  prefixes: ["vkumarket://"],
  config: {
    initialRouteName: "Home" as const,
    screens: { Launch: "", Home: "market", Detail: "listings/:id" },
  },
};
