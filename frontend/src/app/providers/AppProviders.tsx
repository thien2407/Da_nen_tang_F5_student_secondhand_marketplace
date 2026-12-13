import {
  useEffect,
  createContext,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { linking } from "../navigation/routes";
import { usePalette } from "../../shared/theme/usePalette";
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { QueryClientProvider } from "@tanstack/react-query";
import { createServices } from "../bootstrap/services";
import { Feedback } from "../../shared/ui/Feedback";

const StateContext = createContext<ReturnType<typeof createServices> | null>(
  null,
);

export function useAppState() {
  const state = useContext(StateContext);
  if (!state) throw new Error("Missing AppProviders");
  return state;
}

export function AppProviders({
  children,
  factory = createServices,
}: PropsWithChildren<{ factory?: typeof createServices }>) {
  const palette = usePalette();
  const base = palette.dark ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.primary,
      background: palette.paper,
      card: palette.card,
      text: palette.ink,
      border: palette.tint,
    },
  };
  const [state] = useState(factory);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let live = true;
    const stop = state.observe();
    state
      .initialize()
      .then(() => {
        if (live) setStatus("ready");
      })
      .catch(() => {
        if (live) setStatus("error");
      });
    return () => {
      live = false;
      stop();
    };
  }, [state, attempt]);
  if (status === "loading") return <Feedback status="loading" />;
  if (status === "error")
    return (
      <Feedback
        status="error"
        retry={() => {
          setStatus("loading");
          retry((n) => n + 1);
        }}
      />
    );
  return (
    <SafeAreaProvider>
      <StateContext.Provider value={state}>
        <QueryClientProvider client={state.queryClient}>
          <NavigationContainer theme={theme} linking={linking}>
            {children}
          </NavigationContainer>
        </QueryClientProvider>
      </StateContext.Provider>
    </SafeAreaProvider>
  );
}
