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
    },
    select: { id: true },
  });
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
