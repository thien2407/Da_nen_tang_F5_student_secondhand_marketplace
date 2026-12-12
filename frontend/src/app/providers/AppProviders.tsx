import { createContext, useContext, useState, type PropsWithChildren } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { QueryClientProvider } from "@tanstack/react-query";
import { createAppState } from "./state";

const StateContext = createContext<ReturnType<typeof createAppState> | null>(null);

export function useAppState() {
  const state = useContext(StateContext);
  if (!state) throw new Error("Missing AppProviders");
  return state;
}

export function AppProviders({ children }: PropsWithChildren) {
  const [state] = useState(createAppState);
  return (
    <SafeAreaProvider>
      <StateContext.Provider value={state}>
        <QueryClientProvider client={state.queryClient}>
          <NavigationContainer>{children}</NavigationContainer>
        </QueryClientProvider>
      </StateContext.Provider>
    </SafeAreaProvider>
  );
}
