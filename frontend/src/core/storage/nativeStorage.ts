// Metro resolves the .native.ts implementation on Android and iOS.
// Web refresh uses an HttpOnly cookie managed by the server.
type DeviceStorage = typeof import("./nativeStorage.native").nativeStorage;
export const nativeStorage: DeviceStorage | null = null;
