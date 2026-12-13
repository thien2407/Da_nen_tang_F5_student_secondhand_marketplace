import { ScrollView, Text, TextInput } from "react-native";
import { useState } from "react";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParams } from "../../../app/navigation/routes";
import { useAi, Button } from "./AiState";
import { useConversation } from "./useConversation";
import { RecommendationCard } from "./RecommendationCard";
import { SelectProducts } from "./SelectProducts";
type Props = NativeStackScreenProps<RootStackParams, "Assistant">;
export function AiAssistantScreen({ navigation, route }: Props) {
  const ai = useAi(),
    chat = useConversation();
  const [question, set] = useState("");
  const [selected, select] = useState<string[]>([]);
  const [follow, scope] = useState(false);
  const [focus, choose] = useState(route.params?.id);
  const last = chat.turns.at(-1);
  const c = ai.c;
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        padding: 18,
        gap: 12,
        backgroundColor: c.card,
        flexGrow: 1,
      }}
    >
      <Text style={{ fontSize: 22, fontWeight: "700", color: c.ink }}>
        Bạn muốn tìm món gì?
      </Text>
      <Text style={{ color: c.muted }}>
        Trợ lý dùng tin đang bán. Không nhập thông tin cá nhân. Kiểm tra lại với
        người bán trước khi mua.
      </Text>
      {focus && (
        <Button
          label="Đang hỏi về tin vừa xem · Bỏ chọn"
          onPress={() => choose(undefined)}
        />
      )}
      {chat.turns.map((t, i) => (
        <Text
          key={i}
          style={{
            color: c.ink,
            backgroundColor: c.tint,
            padding: 12,
            borderRadius: 12,
          }}
        >
          {t.question + "\n" + t.answer}
        </Text>
      ))}
      {last?.items.map((item) => (
        <RecommendationCard
          key={item.id}
          item={item}
          reason={last.recommendations.find((r) => r.listingId === item.id)}
          open={() => navigation.navigate("Detail", { id: item.id })}
        />
      ))}
      {!!last?.items.length && !focus && (
        <Button
          label={
            follow ? "✓ Chỉ hỏi về các tin trên" : "Hỏi tiếp về các tin trên"
          }
          onPress={() => scope(!follow)}
        />
      )}
      {last && (
        <SelectProducts
          items={last.items}
          selected={selected}
          select={select}
          compare={() => navigation.navigate("Compare", { ids: selected })}
        />
      )}
      <TextInput
        multiline
        maxLength={500}
        accessibilityLabel="Câu hỏi cho trợ lý"
        placeholder="Ví dụ, tìm laptop dưới 7 triệu"
        placeholderTextColor={c.muted}
        value={question}
        editable={!ai.busy}
        onChangeText={set}
        style={{
          padding: 14,
          borderRadius: 12,
          color: c.ink,
          borderWidth: 1,
          borderColor: c.muted,
        }}
      />
      {ai.state}
      <Button
        label="Gửi câu hỏi"
        disabled={ai.busy || !question.trim()}
        onPress={() =>
          void ai.run(
            "advice",
            {
              question,
              context: chat.context,
              selectedListingIds: focus
                ? [focus]
                : follow
                  ? last?.items.map((i) => i.id)
                  : undefined,
            },
            (result) => {
              chat.add(question, result);
              scope(false);
              set("");
              select([]);
            },
          )
        }
      />
      <Button
        label="Bắt đầu lại"
        onPress={() => {
          ai.reset();
          chat.clear();
          scope(false);
          choose(undefined);
          select([]);
          set("");
        }}
      />
      <Button
        label="Tìm thủ công"
        onPress={() => navigation.navigate("Home")}
      />
    </ScrollView>
  );
}
