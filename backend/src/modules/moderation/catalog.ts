import { randomUUID } from "node:crypto";
import { CategoryStatus, ListingStatus, type Prisma } from "@prisma/client";
import { z } from "zod";
import { check, type Tx } from "../auth/service";
import { canRestore, lockListing } from "../availability/policy";
import { record } from "./audit";
import { sellerNotice, type Context } from "./events";
import {
  uuid,
  reason,
  conflict,
  found,
  paging,
  dates,
  page,
  newest,
  windowOf,
  range,
  text,
} from "./shared";
export function listingCount(tx: Tx, createdAt: Prisma.DateTimeFilter) {
  return tx.listing.count({ where: { createdAt } });
}
