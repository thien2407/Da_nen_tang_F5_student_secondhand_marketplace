// No report ID, reporter, evidence or decision text is sent to the seller.
export function sellerNotice(
  ctx: Context,
  sellerId: string,
  action: "LISTING_WARNED" | "LISTING_REMOVED" | "LISTING_RESTORED",
  listingId: string,
) {
  return notify(ctx, sellerId, action, listingId);
}
