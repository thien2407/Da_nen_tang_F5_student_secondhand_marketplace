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
