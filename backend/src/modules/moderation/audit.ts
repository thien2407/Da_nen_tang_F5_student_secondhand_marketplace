import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { type Tx } from "../auth/service";
import {
  dates,
  found,
  range,
  paging,
  page,
  windowOf,
  newest,
  uuid,
  reason,
  text,
} from "./shared";

type Snapshot = Record<string, unknown>;
export async function record(
  tx: Tx,
  actorId: string,
  action: Action,
  targetId: string,
  why: string,
  before: Snapshot | null,
  after: Snapshot | null,
) {
  return tx.audit.create({
    data: {
      actorId: uuid.parse(actorId),
      action,
      targetId: uuid.parse(targetId),
      reason: redact(reason.parse(why)),
      createdAt: new Date(),
      before: safe(before),
      after: safe(after),
    },
    select: { id: true },
  });
}
const allowed = new Set([
  "status",
  "previousStatus",
  "version",
  "name",
  "restrictionId",
  "violationType",
  "severity",
  "endsAt",
  "restoredAt",
]);
function safe(value: unknown): Prisma.InputJsonObject | undefined {
  if (!value || typeof value !== "object") return;
  const out: Record<string, string | number | null> = {};
  for (const [key, v] of Object.entries(value)) {
    if (!allowed.has(key)) continue;
    if (v === null || typeof v === "number") out[key] = v;
    if (v instanceof Date) out[key] = v.toISOString();
    if (typeof v === "string") out[key] = redact(v);
  }
  return out;
}
type Action =
  | "REPORT_REVIEW_STARTED"
  | "REPORT_RESOLVED"
  | "REPORT_REJECTED"
  | "USER_RESTRICTED"
  | "USER_RESTORED"
  | "USER_DISABLED"
  | "USER_ENABLED"
  | "LISTING_WARNED"
  | "LISTING_REMOVED"
  | "LISTING_RESTORED"
  | "CATEGORY_CREATED"
  | "CATEGORY_UPDATED"
  | "CATEGORY_ENABLED"
  | "CATEGORY_DISABLED"
  | "CATEGORY_DELETED";
const header = {
  id: true,
  actorId: true,
  action: true,
  targetId: true,
  createdAt: true,
  reason: true,
} as const;
export async function logs(tx: Tx, input: unknown) {
  const q = logQuery.parse(input);
  const rows = await tx.audit.findMany({
    where: { action: q.action, targetId: q.targetId, createdAt: range(q) },
    orderBy: newest,
    select: header,
    ...windowOf(q),
  });
  return page(
    rows.map((r) => ({ ...r, reason: redact(r.reason) })),
    q.limit,
  );
}
const logQuery = z.strictObject({
  ...dates,
  ...paging,
  action: text(80).optional(),
  targetId: uuid.optional(),
});
export async function logDetail(tx: Tx, id: string) {
  const row = found(
    await tx.audit.findUnique({
      where: { id },
      select: { ...header, before: true, after: true },
    }),
  );
  return {
    ...row,
    reason: redact(row.reason),
    before: safe(row.before) ?? null,
    after: safe(row.after) ?? null,
  };
}
function redact(s: string) {
  return s
    .replace(/[^\s@]+@[^\s@]+/gu, "[email]")
    .replace(
      /(?:bearer\s+|(?:password|token|secret|mật khẩu)\s*[:=]\s*)\S+/giu,
      "[ẩn]",
    )
    .replace(/\b(?:0|84)\d{9,10}\b/g, "[điện thoại]");
}
