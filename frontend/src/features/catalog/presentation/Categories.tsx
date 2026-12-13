import { useQuery } from "@tanstack/react-query";
import { Platform, ScrollView } from "react-native";
import { marketQuery } from "../domain/marketQuery";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParams } from "../../../app/navigation/routes";
import { useAppState } from "../../../app/providers/AppProviders";
import { usePalette } from "../../../shared/theme/usePalette";
import { Feedback } from "../../../shared/ui/Feedback";
import { CategoryGrid } from "./CategoryGrid";
import { BrowseTitle } from "./BrowseUI";
export function Categories({
  navigation,
}: NativeStackScreenProps<RootStackParams, "Categories">) {
  const { catalog, filters } = useAppState(),
    c = usePalette();
  const q = useQuery({
    queryKey: ["categories"],
    queryFn: () => catalog.categories(),
  });
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <BrowseTitle title="Danh mục sản phẩm" />
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          width: "100%",
          maxWidth: 960,
          alignSelf: "center",
        }}
      >
        {q.data?.length ? (
          <CategoryGrid
            full
            items={q.data}
            select={(categoryId) => {
              filters.setState(
                { ...filters.getInitialState(), categoryId },
                true,
              );
              navigation.navigate("Results", Platform.OS === "web" ? marketQuery(filters.getState()) : undefined);
            }}
          />
        ) : (
          <Feedback
            status={q.isError ? "error" : q.isPending ? "loading" : "empty"}
            retry={() => q.refetch()}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
