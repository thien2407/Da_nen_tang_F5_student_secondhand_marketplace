import { ScrollView, Text, TextInput } from "react-native";
import { useState } from "react";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParams } from "../../../app/navigation/routes";
import type { Result } from "../data/api";
import { useAi, Button } from "./AiState";
export function AiCompareScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParams, "Compare">) {
  const ai = useAi(),
    c = ai.c;
  const [purpose, set] = useState(""),
    [result, show] = useState<Result["compare"]>();
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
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
        disabled={ai.busy}
        onPress={() => {
          show(undefined);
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
