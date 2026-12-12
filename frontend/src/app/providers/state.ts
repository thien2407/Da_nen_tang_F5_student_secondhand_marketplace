import { QueryClient } from "@tanstack/react-query";
import { createStore } from "zustand/vanilla";

export function createAppState() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const session = createStore(() => ({ accountId: null as string | null }));
  const filters = createStore(() => ({ search: "", categoryId: null as string | null }));
  const selection = createStore(() => ({ listingId: null as string | null }));

  function changeAccount(accountId: string | null) {
    if (session.getState().accountId === accountId) return;
    queryClient.clear();
    filters.setState(filters.getInitialState(), true);
    selection.setState(selection.getInitialState(), true);
    session.setState({ accountId });
  }
  return { session, filters, selection, queryClient, changeAccount };
}
