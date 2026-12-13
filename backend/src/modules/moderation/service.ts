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
export async function review(ctx: Context, id: string) {
  return transition(ctx, id, "IN_REVIEW", "Bắt đầu xem xét");
}
async function transition(
  ctx: Context,
  id: string,
  status: "IN_REVIEW" | "RESOLVED" | "REJECTED",
  why: string,
) {
  const { tx, actorId } = ctx;
  const reviewing = status === "IN_REVIEW";
  const previous = reviewing ? "PENDING" : "IN_REVIEW";
  const row = found(
    await tx.report.findUnique({
      where: { id },
      select: { reporterId: true, listing: { select: { sellerId: true } } },
    }),
  );
  check(
    row.reporterId !== actorId && row.listing.sellerId !== actorId,
    403,
    "FORBIDDEN",
    "Không thể xử lý báo cáo của chính mình.",
  );
  const updated = await tx.report.updateMany({
    where: { id, status: previous },
    data: {
      status,
      reviewerId: actorId,
      decisionReason: reviewing ? null : why,
    },
  });
  conflict(updated.count === 1);
  const action = reviewing
    ? "REPORT_REVIEW_STARTED"
    : status === "RESOLVED"
      ? "REPORT_RESOLVED"
      : "REPORT_REJECTED";
  await record(tx, actorId, action, id, why, { status: previous }, { status });
  if (!reviewing) await notify(ctx, row.reporterId, action, id);
  return tx.report.findUniqueOrThrow({ where: { id }, select: receipt });
}
const decision = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("REJECTED"), reason }),
  z.strictObject({
    status: z.literal("RESOLVED"),
    reason,
    moderation: z
      .strictObject({
        action: z.enum(["WARN", "REMOVE"]),
        version: z.number().int().positive(),
        reason,
      })
      .optional(),
  }),
]);
export async function resolve(ctx: Context, id: string, input: unknown) {
  const body = decision.parse(input);
  if (body.status === "RESOLVED") {
    const report = await transition(ctx, id, "RESOLVED", body.reason);
    // The client cannot supply a different listing ID. A stale listing rolls
    // back the whole decision including both recipients and the audit entries.
    if (body.moderation) await moderate(ctx, report.listingId, body.moderation);
    return report;
  }
  return transition(ctx, id, "REJECTED", body.reason);
}
