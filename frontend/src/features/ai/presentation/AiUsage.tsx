import { Text } from "react-native";
import { useState } from "react";
import { Button, useAi } from "./AiState";
import type { Result } from "../data/api";
export function AiUsage() {
  const [value, set] = useState<Result["usage"]>();
  const ai = useAi();
  return (
    <>
      <Button
        label="Kiểm tra lượt AI hôm nay"
        disabled={ai.busy}
        onPress={() => {
          set(undefined);
          void ai.run("usage", undefined, set);
        }}
      />
      {ai.state}
      {value && (
        <Text style={{ color: ai.c.ink }}>
          Còn {value.remaining}/{value.limit} lượt · Đặt lại{" "}
          {new Date(value.resetAt).toLocaleString("vi-VN")}
        </Text>
      )}
    </>
  );
}
