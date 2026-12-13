import { QueryClient } from "@tanstack/react-query";
import { createStore } from "zustand/vanilla";

export function createAppState() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const session = createStore(() => ({
    accountId: null as string | null,
    localOwner: null as string | null,
    sessionId: null as string | null,
  }));
  const filters = createStore(() => ({
    search: "",
    sort: "newest",
    school: "",
    area: "",
    minPrice: "",
    maxPrice: "",
    condition: "",
    categoryId: null as string | null,
  }));
  const scroll = {
    key: "",
    offset: 0,
    save(key: string, offset: number) {
      this.key = key;
      this.offset = offset;
    },
  };
  const selection = createStore(() => ({ listingId: null as string | null }));

  const network = createStore(() => ({ online: null as boolean | null }));
  let access: string | null = null;
  function setSession(accountId: string, token: string, sessionId?: string) {
    changeAccount(accountId);
    access = token;
    session.setState({ sessionId: sessionId ?? null });
  }

  function changeAccount(accountId: string | null) {
    if (
      session.getState().accountId === accountId &&
      !session.getState().localOwner
    )
      return;
    access = null;
    queryClient.clear();
    filters.setState(filters.getInitialState(), true);
    scroll.key = "";
    scroll.offset = 0;
    selection.setState(selection.getInitialState(), true);
    session.setState({ accountId, localOwner: null, sessionId: null });
  }
  return {
    network,
    token: () => access,
    setSession,
    session,
    filters,
    selection,
    scroll,
    queryClient,
    changeAccount,
  };
}
