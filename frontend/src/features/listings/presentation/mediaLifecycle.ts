export async function releaseUpload(
  id: string,
  owned: Set<string>,
  remove: (id: string) => Promise<unknown>,
) {
  if (!owned.delete(id) || /^(data|blob|file):/i.test(id)) return;
  try {
    await remove(id);
  } catch {
    /* Server sweeps detached assets. Never retry against a new session. */
  }
}
export async function missingUpload(check: () => Promise<unknown>) {
  try {
    await check();
    return false;
  } catch (e) {
    if ((e as { status?: number }).status === 404) return true;
    throw e;
  }
}
export function rejectedMedia(e: unknown) {
  return (
    (e as { status?: number })?.status === 403 &&
    e instanceof Error &&
    e.message === "Ảnh không khả dụng."
  );
}
