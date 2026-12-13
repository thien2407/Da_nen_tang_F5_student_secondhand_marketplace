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
    },
    select: { id: true },
  });
}
