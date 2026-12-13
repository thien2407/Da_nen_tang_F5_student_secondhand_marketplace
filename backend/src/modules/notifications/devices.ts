import type {
  DevicePlatform,
  Prisma,
  PrismaClient,
  PushDevice,
} from "@prisma/client";
import { z } from "zod";
import { actor, check, route } from "../auth/service";

type Binding = { accountId: string; sessionId: string };
type Registration = {
  installationId: string;
  expoPushToken: string;
  platform: DevicePlatform;
};
type DeviceTransaction = <T>(
  work: (tx: Prisma.TransactionClient) => Promise<T>,
) => Promise<T>;
export type DeviceIntegration = {
  transaction: DeviceTransaction;
  verifyInstallation: (
    binding: Binding,
    input: Registration,
  ) => Promise<boolean>;
};

const registration = z.strictObject({
  installationId: z.string().trim().min(1).max(200),
  expoPushToken: z
    .string()
    .regex(/^(ExpoPushToken|ExponentPushToken)\[[A-Za-z0-9_-]+\]$/)
    .max(512),
  platform: z.enum(["ANDROID", "IOS"]),
});

function publicDevice(device: PushDevice) {
  return {
    deviceId: device.id,
    installationId: device.installationId,
    platform: device.platform,
    enabled: device.enabled,
    lastSeenAt: device.lastSeenAt.toISOString(),
    revokedAt: device.revokedAt?.toISOString() ?? null,
  };
}

export async function registerDevice(
  tx: Prisma.TransactionClient,
  binding: Binding,
  input: Registration,
  now: Date,
) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${input.installationId}, 5))`;
  const session = await tx.session.findFirst({
    where: {
      id: binding.sessionId,
      accountId: binding.accountId,
      revokedAt: null,
      expiresAt: { gt: now },
    },
    select: { createdAt: true },
  });
  check(session, 403, "FORBIDDEN", "Phiên đã hết hiệu lực.");
  const same = { ...binding, installationId: input.installationId };
  const other = {
    installationId: input.installationId,
    revokedAt: null,
    OR: [
      { accountId: { not: binding.accountId } },
      { sessionId: { not: binding.sessionId } },
    ],
  };
  const newer = await tx.pushDevice.findFirst({
    where: {
      ...other,
      enabled: true,
      session: { revokedAt: null, createdAt: { gt: session.createdAt } },
    },
    select: { id: true },
  });
  check(!newer, 409, "CONFLICT", "Cài đặt đã liên kết với phiên mới hơn.");
  await tx.pushDevice.updateMany({
    where: other,
    data: { enabled: false, revokedAt: now },
  });
  const existing = await tx.pushDevice.findFirst({
    where: { ...same, revokedAt: null },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  const data = {
    ...same,
    ...input,
    lastSeenAt: now,
    enabled: true,
    revokedAt: null,
  };
  if (!existing) return publicDevice(await tx.pushDevice.create({ data }));
  await tx.pushDevice.updateMany({
    where: { ...same, id: { not: existing.id }, revokedAt: null },
    data: { enabled: false, revokedAt: now },
  });
  return publicDevice(
    await tx.pushDevice.update({ where: { id: existing.id }, data }),
  );
}

export async function revokeDevice(
  tx: Prisma.TransactionClient,
  binding: Binding,
  id: string,
  now: Date,
) {
  const where = { id, ...binding };
  const device = await tx.pushDevice.findFirst({ where });
  check(device, 404, "NOT_FOUND", "Không tìm thấy thiết bị.");
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${device.installationId}, 5))`;
  await tx.pushDevice.updateMany({
    where: { ...where, revokedAt: null },
    data: { enabled: false, revokedAt: now },
  });
  const current = await tx.pushDevice.findFirstOrThrow({ where });
  return {
    deviceId: current.id,
    enabled: current.enabled,
    revokedAt: current.revokedAt!.toISOString(),
  };
}

export function disableInvalidToken(
  tx: Prisma.TransactionClient,
  device: { id: string; expoPushToken: string },
  now: Date,
) {
  return tx.pushDevice.updateMany({
    where: { ...device, revokedAt: null, enabled: true },
    data: { enabled: false, revokedAt: now },
  });
}

// The transaction opener is supplied by bootstrap with the dedicated device role.
export function deviceHandlers(
  db: PrismaClient,
  secret: string,
  integration: DeviceIntegration,
) {
  return {
    register: route(async (req) => {
      const session = await actor(db, secret, req);
      const input = registration.parse(req.body);
      const binding = { accountId: session.accountId, sessionId: session.id };
      check(
        await integration.verifyInstallation(binding, input),
        403,
        "FORBIDDEN",
        "Không xác nhận được cài đặt.",
      );
      return integration.transaction((tx) =>
        registerDevice(tx, binding, input, new Date()),
      );
    }),
    revoke: route(async (req) => {
      const session = await actor(db, secret, req);
      const id = z.uuid().parse(req.params.id);
      return integration.transaction((tx) =>
        revokeDevice(
          tx,
          {
            accountId: session.accountId,
            sessionId: session.id,
          },
          id,
          new Date(),
        ),
      );
    }),
  };
}
