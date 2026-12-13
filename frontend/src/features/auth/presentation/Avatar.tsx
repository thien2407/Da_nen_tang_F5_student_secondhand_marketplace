import { useState } from "react";
import { Platform, Text, Image, Linking } from "react-native";
import { Action } from "./AccountUI";
import { Sheet } from "../../catalog/presentation/Sheet";
import { useAppState } from "../../../app/providers/AppProviders";
import { usePalette } from "../../../shared/theme/usePalette";
import { preparePhoto, uploadUri } from "../../../core/api/photo";
export function Avatar({
  busy,
  run,
  changed,
}: {
  busy: boolean;
  run: (fn: () => Promise<string | void>) => Promise<void>;
  changed: (id: string) => void;
}) {
  const { api } = useAppState(),
    c = usePalette(),
    [step, set] = useState(""),
    [uri, preview] = useState("");
  function pick(camera: boolean) {
    set("");
    void run(async () => {
      const photo = await preparePhoto(camera);
      if (photo) {
        preview(photo);
        set("preview");
      }
    });
  }
  return (
    <>
      <Action
        label="Đổi ảnh đại diện"
        disabled={busy}
        onPress={() => set("source")}
      />
      {step === "source" && (
        <Sheet title="Ảnh đại diện" close={() => set("")}>
          {Platform.OS !== "web" && (
            <Action label="Chụp ảnh" onPress={() => set("camera")} />
          )}
          <Action
            label="Chọn từ thư viện"
            onPress={() =>
              Platform.OS === "web" ? pick(false) : set("library")
            }
          />
        </Sheet>
      )}
      {(step === "camera" || step === "library") && (
        <Sheet
          title={step === "camera" ? "Quyền máy ảnh" : "Quyền thư viện"}
          close={() => set("")}
        >
          <Text style={{ color: c.ink }}>
            Chỉ sử dụng ảnh bạn chọn làm ảnh đại diện. Nếu đã từ chối, bạn có
            thể đổi quyền trong cài đặt.
          </Text>
          <Action
            label="Tiếp tục"
            primary
            onPress={() => pick(step === "camera")}
          />
          <Action
            label="Mở cài đặt"
            onPress={() => void run(() => Linking.openSettings())}
          />
        </Sheet>
      )}
      {step === "preview" && (
        <Sheet title="Xem trước" close={() => set("")}>
          <Image
            source={{ uri }}
            style={{
              width: 172,
              height: 172,
              borderRadius: 86,
              alignSelf: "center",
            }}
          />
          <Action
            primary
            label="Dùng ảnh này"
            disabled={busy}
            onPress={() =>
              void run(async () => {
                const asset = await uploadUri(api, uri, "AVATAR");
                await api.put("/me/avatar", { assetId: asset.id });
                changed(asset.id);
                set("");
                return "Đã đổi ảnh đại diện.";
              })
            }
          />
        </Sheet>
      )}
    </>
  );
}
