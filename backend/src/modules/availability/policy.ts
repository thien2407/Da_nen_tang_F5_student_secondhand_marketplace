import type { ListingStatus, AccountStatus, UserRole } from "@prisma/client";
const next: Record<ListingStatus, ListingStatus[]> = {
  ACTIVE: ["HIDDEN", "SOLD", "DELETED"],
  HIDDEN: ["ACTIVE", "DELETED"],
  SOLD: ["ACTIVE", "DELETED"],
  REMOVED: [],
  DELETED: [],
};
export function ownerCanChange(from: ListingStatus, to: ListingStatus) {
  return next[from].includes(to);
}

export function chatAllowed(
  status: ListingStatus,
  operation: "create" | "send" | "read",
  participant: boolean,
  restricted: boolean,
) {
  return (
    participant &&
    (operation === "read" ||
      (!restricted &&
        (status === "ACTIVE" ||
          (operation === "send" && ["HIDDEN", "SOLD"].includes(status)))))
  );
}

export function editable(status: ListingStatus) {
  return status === "ACTIVE" || status === "HIDDEN";
}

export function currentVersion(actual: number, expected: number) {
  return expected > 0 && Number.isInteger(expected) && actual === expected;
}

export function accountCanWrite(status: AccountStatus, restricted: boolean) {
  return status === "ACTIVE" && !restricted;
}

import type { Tx } from "../auth/service";
export async function lockListing(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT id FROM "Listing" WHERE id=${id}::uuid FOR UPDATE`;
}

export function canRestore(
  role: UserRole,
  current: ListingStatus,
  previous: ListingStatus | null,
  target: ListingStatus,
) {
  return (
    role === "ADMIN" &&
    current === "REMOVED" &&
    previous === target &&
    ["ACTIVE", "HIDDEN", "SOLD"].includes(target)
  );
}
