import { ModalFrame } from "../../../shared/ui/ModalFrame";
import { View, ScrollView, Text, Modal, Image } from "react-native";
import { useState } from "react";
import { Button, useAi } from "./AiState";
import { DescriptionPreview } from "./DescriptionPreview";
import type { Result } from "../data/api";
export function ImageConsent({
  uri,
  apply,
  categories,
}: {
  uri: string;
  apply: (
    fields: Partial<
      Pick<Result["describe"], "title" | "description" | "categoryId">
    >,
  ) => void;
  categories: readonly { id: string; name: string }[];
}) {
  const [open, ask] = useState(false),
    [draft, set] = useState<Result["describe"]>();
  const ai = useAi();
  return (
    <View>
      <Button
        label="Gợi ý nội dung từ ảnh bìa"
        disabled={ai.busy || !!draft}
        onPress={() => ask(true)}
      />
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => ask(false)}
      >
        <ModalFrame>
          <View
            style={{
              flex: 1,
              backgroundColor: "#0008",
              justifyContent: "center",
              padding: 24,
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0 }}
              contentContainerStyle={{
                gap: 12,
                padding: 20,
                backgroundColor: ai.c.card,
                borderRadius: 18,
              }}
            >
              <Image
                source={{ uri }}
                style={{ height: 160 }}
                resizeMode="contain"
              />
              <Text style={{ color: ai.c.ink }}>
                Gửi riêng ảnh này tới Google Gemini để gợi ý nội dung? Không gửi
                ảnh chứa thông tin cá nhân.
              </Text>
              <Button
                label="Đồng ý gửi lần này"
                onPress={() => {
                  ask(false);
                  void ai.run("describe", { uri, consent: true }, set);
                }}
              />
              <Button label="Không gửi" onPress={() => ask(false)} />
            </ScrollView>
          </View>
        </ModalFrame>
      </Modal>
      {ai.state}
      {draft && (
        <DescriptionPreview
          draft={draft}
          categories={categories}
          cancel={() => set(undefined)}
          apply={(fields) => {
            apply(fields);
            set(undefined);
          }}
        />
      )}
    </View>
  );
}
