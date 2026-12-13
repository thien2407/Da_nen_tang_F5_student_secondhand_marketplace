import { check, type Tx } from "../auth/service";
import { chatAllowed, lockListing } from "./policy";
// Invoke with the authenticated actor inside the same transaction as the write.
export async function withChatAccess<T>(
  tx: Tx,
  actorId: string,
  input:
    | { operation: "create"; listingId: string }
    | { operation: "send" | "read"; chatId: string },
  perform: (listingId: string, canSend: boolean) => Promise<T>,
) {
  const chat =
    input.operation === "create"
      ? null
      : await tx.chat.findUnique({ where: { id: input.chatId } });
  const id = input.operation === "create" ? input.listingId : chat?.listingId;
  check(id, 404, "NOT_FOUND", "Không tìm thấy hội thoại.");
  if (input.operation !== "read") await lockListing(tx, id);
  const listing = await tx.listing.findUnique({ where: { id } });
  check(listing, 404, "NOT_FOUND", "Không tìm thấy tin.");
  const member = chat
    ? chat.buyerId === actorId || chat.sellerId === actorId
    : listing.sellerId !== actorId;
  const account = await tx.account.findUnique({
    where: { id: actorId },
    select: { status: true },
  });
  const restricted = await tx.restriction.findFirst({
    where: {
      accountId: actorId,
      restoredAt: null,
      OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }],
    },
  });
  check(
    member &&
      account?.status === "ACTIVE" &&
      (input.operation === "read" || !restricted),
    403,
    "FORBIDDEN",
    "Không có quyền hội thoại.",
  );
  check(
    chatAllowed(listing.status, input.operation, member, !!restricted),
    409,
    "CONFLICT",
    "Tin không còn cho phép liên hệ.",
  );
  return perform(id,chatAllowed(listing.status,"send",member,!!restricted));
}
