import { ScrollView, Text, TextInput } from "react-native";
import { useAppState } from "../../../app/providers/AppProviders";
import { checkComparison } from "../data/availability";

import { useState, useEffect, useRef } from "react";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParams } from "../../../app/navigation/routes";
import type { Result } from "../data/api";
import { useAi, Button } from "./AiState";
export function AiCompareScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParams, "Compare">) {
  const { browse, session, network } = useAppState();
  const [checking, check] = useState(false),
    [notice, notify] = useState("");
  const generation = useRef(0);
  useEffect(
    () =>
      navigation.addListener("blur", () => {
        generation.current++;
        check(false);
      }),
    [navigation],
  );
  const ai = useAi(),
    c = ai.c;
  const [purpose, set] = useState(""),
    [result, show] = useState<Result["compare"]>();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{ padding: 16, gap: 12 }}
    >
      <TextInput
        value={purpose}
        onChangeText={set}
        editable={!ai.busy}
        placeholder="Bạn ưu tiên điều gì?"
        accessibilityLabel="Mục đích sử dụng"
        placeholderTextColor={c.muted}
        maxLength={500}
        style={{ color: c.ink, padding: 12, backgroundColor: c.card }}
      />
      <Button
        label={"So sánh " + route.params.ids.length + " sản phẩm"}
        disabled={ai.busy || checking}
        onPress={async () => {
          const version = ++generation.current,
            owner = session.getState().sessionId;
          ai.reset();
          show(undefined);
          notify("");
          check(true);
          const state =
            network.getState().online === false
              ? "unknown"
              : await checkComparison(route.params.ids, (id) =>
                  browse.detail(id),
                );
          if (version !== generation.current || !navigation.isFocused()) return;
          check(false);
          if (owner !== session.getState().sessionId) return;
          if (state !== "active") {
            notify(
              state === "unavailable"
                ? "Tin không còn khả dụng. Hãy chọn lại sản phẩm."
                : "Chưa kiểm tra được tin. Vui lòng thử lại.",
            );
            return;
          }
          void ai.run(
            "compare",
            {
              listingIds: route.params.ids,
              purpose: purpose.trim() || undefined,
            },
            show,
          );
        }}
      />
      {checking && <Text style={{ color: c.ink }}>Đang kiểm tra tin…</Text>}
      {!!notice && (
        <Text accessibilityRole="alert" style={{ color: c.ink }}>
          {notice}
        </Text>
      )}
      {ai.state}
      {result?.items.map((item) => (
        <Button
          key={item.id}
          label={"Xem tin · " + item.title}
          onPress={() => navigation.navigate("Detail", { id: item.id })}
        />
      ))}
      {result?.criteria.map((row) => (
        <Text
          key={row.name}
          style={{
            color: c.ink,
            padding: 14,
            backgroundColor: c.card,
            borderRadius: 12,
          }}
        >
          {[
            row.name,
            ...row.values.map(
              (v) =>
                result.items.find((i) => i.id === v.listingId)?.title +
                " · " +
                v.value,
            ),
          ].join("\n")}
        </Text>
      ))}
      {result && (
        <Text style={{ color: c.ink }}>
          {[...result.differences, result.recommendation].join("\n")}
        </Text>
      )}
      <Button label="Chọn lại sản phẩm" onPress={() => navigation.goBack()} />
    </ScrollView>
  );
}
