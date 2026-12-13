import type { noticeView } from "./repository";
import { noticeDelivery, type Publisher } from "../chat/delivery";

type Signal = { eventId: string; targetId: string; recipientId: string };
type Lookup = (
  recipientId: string,
  eventId: string,
) => Promise<ReturnType<typeof noticeView> | null>;

export function moderationNoticeBridge(
  lookupCommitted: Lookup,
  publish: Publisher,
) {
  return async ({ recipientId, eventId, targetId }: Signal) => {
    const notice = await lookupCommitted(recipientId, eventId);
    if (notice?.eventId === eventId && notice.targetId === targetId)
      await publish(noticeDelivery(recipientId, notice));
  };
}
