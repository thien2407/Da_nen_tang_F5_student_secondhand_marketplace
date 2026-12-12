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
