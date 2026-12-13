import { validatePhoto } from "./photoRules";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Platform } from "react-native";
import type { AxiosInstance } from "axios";
import * as Picker from "expo-image-picker";
export async function capture() {
  const permission = await Picker.requestCameraPermissionsAsync();
  if (!permission.granted)
    throw Error("Hãy cấp quyền camera trong cài đặt thiết bị.");
  const result = await Picker.launchCameraAsync({
    mediaTypes: ["images"],
    quality: 1,
  });
  return result.assets?.[0];
}

export async function library() {
  const result = await Picker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 1,
  });
  return result.assets?.[0];
}

export async function choose(camera: boolean) {
  const photo = await (camera ? capture() : library());
  if (photo)
    validatePhoto(
      photo.mimeType ?? photo.file?.type,
      photo.fileSize ?? photo.file?.size,
    );
  return photo;
}

export async function upload(
  api: AxiosInstance,
  camera: boolean,
  purpose: "AVATAR" | "LISTING",
) {
  const uri = await preparePhoto(camera);
  if (uri) return uploadUri(api, uri, purpose);
}
export async function preparePhoto(camera: boolean) {
  const photo = await choose(camera);
  if (!photo) return;
  const ctx = ImageManipulator.manipulate(photo.uri);
  if (Math.max(photo.width, photo.height) > 1600)
    ctx.resize(photo.width > photo.height ? { width: 1600 } : { height: 1600 });
  const image = await ctx.renderAsync();
  const { uri } = await image.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.8,
  });
  return uri;
}
export async function uploadUri(
  api: AxiosInstance,
  uri: string,
  purpose: "LISTING" | "AVATAR" | "REPORT_EVIDENCE" | "CHAT",
) {
  const data = new FormData();
  data.append("purpose", purpose);
  if (Platform.OS === "web")
    data.append("file", await (await fetch(uri)).blob(), "photo.jpg");
  else
    data.append("file", {
      uri,
      type: "image/jpeg",
      name: "photo.jpg",
    } as unknown as Blob);
  const response = await api.post("/media/images", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return { id: response.data.data.assetId as string, uri };
}
