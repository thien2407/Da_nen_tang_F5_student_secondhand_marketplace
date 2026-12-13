import { z } from "zod";
import { moderate } from "./catalog";
export { reports, report, outcome } from "./repository";
import { receipt } from "./repository";
import { check } from "../auth/service";
import { lockListing } from "../availability/policy";
import { record } from "./audit";
import { type Context, notify } from "./events";
import { uuid, reason, conflict, found } from "./shared";

export const reasons = z.enum([
  "R01",
  "R02",
  "R03",
  "R04",
  "R05",
  "R06",
  "R07",
]);
export async function submit(
  { tx, actorId: reporterId }: Context,
  input: unknown,
) {
  const body = reportInput.parse(input);
  const { listingId, evidenceId } = body;
  await lockListing(tx, listingId);
  const listing = found(
    await tx.listing.findFirst({
      where: { id: listingId, status: "ACTIVE", seller: { status: "ACTIVE" } },
      select: { sellerId: true },
    }),
  );
  check(
    listing.sellerId !== reporterId,
    403,
    "FORBIDDEN",
    "Bạn không thể báo cáo tin của mình.",
  );
  const duplicate = await tx.report.findFirst({
    where: { reporterId, listingId, status: { in: ["PENDING", "IN_REVIEW"] } },
    select: { id: true },
  });
  conflict(!duplicate, "Bạn đã có báo cáo đang chờ xử lý cho tin này.");
  return tx.report.create({ data: { ...body, reporterId }, select: receipt });
}
