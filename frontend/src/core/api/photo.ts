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
