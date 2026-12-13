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
const reportInput = z.strictObject({
  listingId: uuid,
  reason: reasons,
  description: z
    .string()
    .refine((v) => !v.includes("\0") && Array.from(v).length <= 500)
    .optional(),
  evidenceId: uuid.optional(),
});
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
  if (evidenceId) {
    await tx.$queryRaw`SELECT id FROM "MediaAsset" WHERE id=${evidenceId}::uuid FOR UPDATE`;
    const evidence = await tx.mediaAsset.findFirst({
      where: {
        id: evidenceId,
        ownerId: reporterId,
        purpose: "REPORT_EVIDENCE",
        status: "READY",
        deletedAt: null,
        sizeBytes: { lte: 5 * 1024 * 1024 },
        mimeType: { in: ["image/jpeg", "image/png", "image/webp"] },
      },
      select: { id: true },
    });
    check(evidence, 403, "FORBIDDEN", "Minh chứng không khả dụng.");
  }
  return tx.report.create({ data: { ...body, reporterId }, select: receipt });
}
