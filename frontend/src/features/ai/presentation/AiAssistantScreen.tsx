import {
  composerSpace,
  narrowControls,
  useAndroidKeyboard,
} from "../../../shared/ui/mobileLayout";
import {
  Platform,
  useWindowDimensions,
  ScrollView,
  Text,
  TextInput,
  View,
  Pressable,
} from "react-native";
import { useRef, useState } from "react";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParams } from "../../../app/navigation/routes";
import { useAi, Button } from "./AiState";
import { useConversation } from "./useConversation";
import { useAppState } from "../../../app/providers/AppProviders";
import { marketQuery } from "../../catalog/domain/marketQuery";
import { suggestionsFor } from "./suggestions";
import { useCatalogResults, marketValues } from "./useCatalogResults";
import { SelectProducts } from "./SelectProducts";

const empty = { items: [], recommendations: [], answer: "" };
type Props = NativeStackScreenProps<RootStackParams, "Assistant">;
export function AiAssistantScreen({ navigation, route }: Props) {
  const { width, height, fontScale } = useWindowDimensions();
  const keyboard = useAndroidKeyboard();
  const { tight, tiny, limit } = composerSpace(keyboard, height);
  const compact =
    Platform.OS === "android"
      ? narrowControls(width, fontScale) || tight
      : width < 380 || height < 480;
  const { filters } = useAppState();
  const ai = useAi(),
    chat = useConversation(),
    c = ai.c;
  const [question, set] = useState("");
  const [selected, select] = useState<string[]>([]);
  const [follow, scope] = useState(true);
  const [focus, choose] = useState(route.params?.id);
  const last = chat.turns.at(-1);
  const pages = useCatalogResults(last ?? empty);
  const group = pages.visible.length ? pages.visible.slice(-5) : undefined;
  const ids = focus
    ? [focus]
    : follow
      ? group?.map((item) => item.id)
      : undefined;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const newAnswer = useRef(false);
  const suggestions =
    focus && !group
      ? ["Món này giá bao nhiêu?", "Nhận hàng ở đâu?"]
      : suggestionsFor(ids && group ? group : []);
  const reset = () => {
    ai.reset();
    chat.clear();
    scope(true);
    choose(undefined);
    select([]);
    set("");
    scroll.current?.scrollTo({ y: 0 });
  };
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={{ flex: 1, backgroundColor: c.paper }}
        contentContainerStyle={{
          padding: 16,
          gap: 16,
          width: "100%",
          maxWidth: 1140,
          alignSelf: "center",
        }}
      >
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 23, fontWeight: "700", color: c.ink }}>
            Bạn muốn tìm món gì?
          </Text>
          <Text style={{ color: c.muted, lineHeight: 21 }}>
            Gợi ý từ các tin đang bán. Đừng nhập thông tin cá nhân. Hãy xác nhận
            lại với người bán trước khi mua.
          </Text>
        </View>
        {chat.turns.map((turn, i) => (
          <View
            key={i}
            style={{ gap: 10 }}
            onLayout={(event) => {
              if (newAnswer.current && turn === last) {
                newAnswer.current = false;
                scroll.current?.scrollTo({
                  y: Math.max(0, event.nativeEvent.layout.y - 12),
                });
              }
            }}
          >
            <View
              style={{
                alignSelf: "flex-end",
                backgroundColor: c.primary,
                padding: 13,
                borderRadius: 16,
                borderBottomRightRadius: 4,
                maxWidth: "90%",
              }}
            >
              <Text style={{ color: c.onPrimary, lineHeight: 22 }}>
                {turn.question}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: c.card,
                borderRadius: 16,
                padding: 15,
                gap: 6,
                borderTopLeftRadius: 4,
              }}
            >
              <Text style={{ color: c.primary, fontWeight: "700" }}>
                Trợ lý mua sắm
              </Text>
              <Text selectable style={{ color: c.ink, lineHeight: 23 }}>
                {turn.answer}
              </Text>
            </View>
          </View>
        ))}
        {last && (
          <SelectProducts
            result={last}
            pages={pages}
            showAll={(criteria) => {
              const values = marketValues(criteria);
              filters.setState(values, true);
              navigation.navigate("Results", marketQuery(values));
            }}
            selected={selected}
            select={select}
            open={(id) => navigation.navigate("Detail", { id })}
            compare={() => navigation.navigate("Compare", { ids: selected })}
          />
        )}
        <View
          style={{
            padding: 14,
            gap: 12,
            borderRadius: 18,
            backgroundColor: c.card,
            borderWidth: 1,
            borderColor: c.line,
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: "700", color: c.ink }}>
            {last ? "Hỏi tiếp" : "Câu hỏi của bạn"}
          </Text>
          {(focus || group) && (
            <>
              <View
                style={{
                  flexDirection: "row",
                  backgroundColor: c.paper,
                  padding: 4,
                  borderRadius: 14,
                  gap: 4,
                }}
              >
                {[true, false].map((limited) => {
                  const active = limited === !!ids;
                  return (
                    <Pressable
                      key={String(limited)}
                      accessibilityRole="radio"
                      accessibilityState={{
                        checked: active,
                        disabled: ai.busy,
                      }}
                      disabled={ai.busy}
                      onPress={() => {
                        scope(limited);
                        if (!limited) choose(undefined);
                      }}
                      style={{
                        flex: 1,
                        minHeight: 48,
                        padding: 7,
                        justifyContent: "center",
                        borderRadius: 11,
                        backgroundColor: active ? c.primary : c.paper,
                      }}
                    >
                      <Text
                        style={{
                          textAlign: "center",
                          fontWeight: "600",
                          color: active ? c.onPrimary : c.muted,
                        }}
                      >
                        {limited
                          ? focus
                            ? "Tin vừa xem"
                            : "Các món vừa gợi ý"
                          : "Toàn bộ chợ"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={{ color: c.muted, lineHeight: 20 }}>
                {focus
                  ? "Chỉ hỏi về tin bạn vừa mở."
                  : ids
                    ? "Chỉ hỏi về " +
                      ids.length +
                      " món: " +
                      group?.map((item) => item.title).join(" · ")
                    : "Tìm trong tất cả tin đang bán, kể cả những món chưa được gợi ý."}
              </Text>
            </>
          )}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {suggestions.map((label) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                disabled={ai.busy}
                onPress={() => {
                  set(label);
                  input.current?.focus();
                }}
                style={{
                  borderRadius: 20,
                  paddingHorizontal: 13,
                  minHeight: 48,
                  justifyContent: "center",
                  backgroundColor: c.tint,
                  maxWidth: "100%",
                }}
              >
                <Text style={{ color: c.primary, fontWeight: "600" }}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 6,
          }}
        >
          <Button label="Bắt đầu lại" onPress={reset} />
          <Button
            label="Tìm thủ công"
            onPress={() => navigation.navigate("Home")}
          />
        </View>
        {tight && ai.state}
      </ScrollView>
      <View
        style={{
          backgroundColor: c.card,
          borderTopWidth: 1,
          borderColor: c.line,
        }}
      >
        <View
          style={{
            alignSelf: "center",
            maxWidth: 1140,
            width: "100%",
            padding: compact ? 8 : 12,
            gap: 5,
          }}
        >
          {!tight && ai.state}
          {ids && !tiny && (
            <Text
              numberOfLines={1}
              style={{ color: c.primary, fontWeight: "600" }}
            >
              {tight
                ? focus
                  ? "Tin đang xem"
                  : `Hỏi về ${ids.length} món`
                : focus
                  ? "Đang hỏi về tin vừa xem"
                  : "Đang hỏi về " +
                    ids.length +
                    (pages.visible.length > 5
                      ? " món cuối danh sách"
                      : " món vừa gợi ý")}
            </Text>
          )}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TextInput
              ref={input}
              multiline
              maxLength={500}
              accessibilityLabel="Câu hỏi cho trợ lý"
              onFocus={() => {
                if (!last) scroll.current?.scrollToEnd({ animated: false });
              }}
              placeholder={
                ids
                  ? "Bạn muốn biết thêm điều gì?"
                  : "Nhập nhu cầu, ngân sách hoặc khu vực…"
              }
              placeholderTextColor={c.muted}
              value={question}
              editable={!ai.busy}
              onChangeText={set}
              style={{
                paddingHorizontal: 10,
                paddingVertical: tight ? 5 : 10,
                borderRadius: 12,
                color: c.ink,
                borderWidth: 1,
                borderColor: c.line,
                minHeight: 48,
                maxHeight: limit,
                flex: 1,
                minWidth: 0,
                textAlignVertical: "top",
              }}
            />

            <View
              style={{
                flexDirection: "column-reverse",
                minWidth: 48,
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Text style={{ color: c.muted }}>{question.length}/500</Text>
              <Pressable
                accessibilityLabel="Gửi câu hỏi"
                accessibilityRole="button"
                disabled={ai.busy || !question.trim()}
                accessibilityState={{ disabled: ai.busy || !question.trim() }}
                style={{
                  minHeight: 48,
                  paddingHorizontal: 12,
                  justifyContent: "center",
                  borderRadius: 12,
                  backgroundColor:
                    ai.busy || !question.trim() ? c.search : c.primary,
                }}
                onPress={() =>
                  void ai.run(
                    "advice",
                    {
                      question: question.trim(),
                      context: chat.context,
                      selectedListingIds: ids,
                    },
                    (result) => {
                      newAnswer.current = true;
                      chat.add(question.trim(), result);
                      set("");
                      select([]);
                    },
                  )
                }
              >
                <Text
                  style={{
                    fontWeight: "700",
                    color: ai.busy || !question.trim() ? c.muted : c.onPrimary,
                  }}
                >
                  {compact ? "Gửi" : "Gửi câu hỏi"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
