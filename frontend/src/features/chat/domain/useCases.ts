export type ChatContext = {
  name: string;
  buying: boolean;
  status: string;
  title: string | null;
  price: string | null;
  avatarId: string | null;
  coverId: string | null;
};
export type ChatSummary = {
  context?: ChatContext;
  preview?: string | null;
  activityAt?: string;
  conversationId: string;
  listingId: string;
  otherAccountId: string;
  listingStatus: string;
  canSend: boolean;
  unreadCount: number;
};

export type ChatMessage = {
  messageId: string;
  clientMessageId: string;
  senderId: string;
  createdAt: string;
  conversationId: string;
} & ({ type: "TEXT"; text: string } | { type: "IMAGE"; assetId: string });

export type PhotoDraft = Readonly<{
  uri: string;
  mimeType: string;
  sizeBytes: number;
}>;
export type DraftContent = Readonly<{ text: string; photo: PhotoDraft | null }>;

export type SendData = { clientMessageId: string } & (
  { text: string } | { assetId: string }
);

export type DraftState = DraftContent & {
  phase: "idle" | "sending" | "failed";
  error?: string;
  refreshAccess?: boolean;
  attempt?: { id: string; assetId?: string };
};

export function validateChatPhoto(photo: PhotoDraft) {
  if (
    !photo.uri.trim() ||
    !["image/jpeg", "image/png", "image/webp"].includes(photo.mimeType)
  )
    throw new Error("Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.");
  if (
    !Number.isSafeInteger(photo.sizeBytes) ||
    photo.sizeBytes <= 0 ||
    photo.sizeBytes > 5 * 1024 * 1024
  )
    throw new Error("Ảnh phải nhỏ hơn hoặc bằng 5 MB trước khi nén.");
}

const sessions = new Map<string, Map<string, DraftState>>();
export function clearChatDrafts(account: string, session: string) {
  sessions.delete(JSON.stringify([account, session]));
}
export function chatDrafts(
  accountId: string,
  makeId: () => string,
  send: (
    accountId: string,
    conversationId: string,
    data: SendData,
    signal: AbortSignal,
  ) => Promise<void>,
  upload: (
    accountId: string,
    conversationId: string,
    photo: PhotoDraft,
    signal: AbortSignal,
  ) => Promise<string>,
  sessionId?: string,
) {
  const key = JSON.stringify([accountId, sessionId]);
  const entries = sessions.get(key) ?? new Map<string, DraftState>();
  if (sessionId) sessions.set(key, entries);
  const idle = (): DraftState => ({ text: "", photo: null, phase: "idle" });
  const get = (id: string) => entries.get(id) ?? idle();
  return {
    get,
    edit(id: string, draft: DraftContent) {
      if (get(id).phase === "sending") return get(id);
      if (draft.photo) validateChatPhoto(draft.photo);
      const prior = get(id);
      const same = draft.photo
        ? draft.photo.uri === prior.photo?.uri &&
          draft.photo.sizeBytes === prior.photo.sizeBytes &&
          draft.photo.mimeType === prior.photo.mimeType
        : !prior.photo && prior.text.trim() === draft.text.trim();
      const next: DraftState = {
        text: draft.text,
        photo: draft.photo,
        phase: "idle",
        ...(same && prior.attempt ? { attempt: prior.attempt } : {}),
      };
      entries.set(id, next);
      return next;
    },
    async submit(id: string, canSend: boolean, signal: AbortSignal) {
      if (signal.aborted) throw new Error("Phiên đã thay đổi.");
      const current = get(id);
      if (!canSend) throw new Error("Hội thoại chỉ đọc.");
      if (
        current.phase === "sending" ||
        (!current.photo && !current.text.trim())
      )
        return current;
      const attempt = current.attempt ?? { id: makeId() };
      entries.set(id, { ...current, attempt, phase: "sending" });
      try {
        if (current.photo && !attempt.assetId)
          attempt.assetId = await upload(accountId, id, current.photo, signal);
        if (signal.aborted) throw new Error("Phiên đã thay đổi.");
        const data = attempt.assetId
          ? { clientMessageId: attempt.id, assetId: attempt.assetId }
          : { clientMessageId: attempt.id, text: current.text.trim() };
        await send(accountId, id, data, signal);
        const retained = current.photo
          ? { ...idle(), text: current.text }
          : idle();
        entries.set(id, retained);
        return retained;
      } catch (error) {
        const reason = error as { status?: number; code?: string } | null;
        const failed: DraftState = {
          ...current,
          attempt,
          phase: "failed",
          refreshAccess:
            reason?.status === 403 ||
            (reason?.status === 409 && reason.code === "CONFLICT"),
          error:
            reason?.status === 503 || reason?.status === 500
              ? "Chưa xác nhận được tin đã gửi. Hãy thử lại để kiểm tra cùng tin này."
              : error instanceof Error ? error.message : "Gửi tin nhắn thất bại.",
        };
        entries.set(id, failed);
        return failed;
      }
    },
  };
}
