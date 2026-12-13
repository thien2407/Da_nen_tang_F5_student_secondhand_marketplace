import { Directory, File, Paths } from "expo-file-system";
import { randomUUID } from "expo-crypto";
function folder(...keys: string[]) {
  if (!keys.every((k) => /^[0-9a-f-]{36}$/i.test(k)))
    throw Error("Mã nháp không hợp lệ");
  return new Directory(Paths.document, "drafts", ...keys);
}
export const draftFiles = {
  copy(account: string, id: string, uri: string) {
    const dir = folder(account, id);
    dir.create({ intermediates: true, idempotent: true });
    const dest = new File(dir, randomUUID() + ".jpg");
    new File(uri).copy(dest);
    return dest.uri;
  },
  remove(account: string, id?: string) {
    const dir = id ? folder(account, id) : folder(account);
    if (dir.exists) dir.delete();
  },
  exists(account: string, id: string, path: string) {
    const file = new File(path);
    return file.parentDirectory.uri === folder(account, id).uri && file.exists;
  },
};
