import { z } from "zod";
import { check, type Tx } from "../auth/service";

export const uuid = z.uuid();
export const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .refine((v) => !v.includes("\0") && Array.from(v).length <= max);
export const reason = text(500);
export const dates = {
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional(),
};
export const paging = {
  cursor: uuid.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};
export function range({ from, to }: { from?: string; to?: string }) {
  check(!from || !to || Date.parse(from) < Date.parse(to));
  return { gte: from, lt: to };
}
export function windowOf({
  cursor,
  limit,
}: {
  cursor?: string;
  limit: number;
}) {
  return {
    take: limit + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  };
}
export const newest = [{ createdAt: "desc" as const }, { id: "desc" as const }];
export function page<T extends { id: string }>(rows: T[], limit: number) {
  const items = rows.slice(0, limit);
  return { items, nextCursor: rows.length > limit ? items.at(-1)!.id : null };
}
export function found<T>(v: T | null): T {
  check(v, 404, "NOT_FOUND", "Không tìm thấy dữ liệu.");
  return v;
}
export function conflict(
  ok: unknown,
  message = "Dữ liệu vừa thay đổi. Vui lòng tải lại.",
): asserts ok {
  check(ok, 409, "CONFLICT", message);
}
export async function assertActor(tx: Tx, id: string, admin: boolean) {
  const account = await tx.account.findFirst({
    where: { id, verifiedAt: { not: null }, status: "ACTIVE" },
    select: { role: true },
  });
  check(
    account && (!admin || account.role === "ADMIN"),
    403,
    "FORBIDDEN",
    "Bạn không có quyền truy cập.",
  );
}
