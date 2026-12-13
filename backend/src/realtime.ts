import { Server } from "socket.io";
import type { PrismaClient } from "@prisma/client";
import type { Request } from "express";
import { actor } from "./modules/auth/service";
import { accountConnections } from "./modules/chat/connections";
import { serviceQuery } from "./db/service";

export function realtime(db: PrismaClient, secret: string, origin: string) {
  const io = new Server({ cors: { origin }, maxHttpBufferSize: 65536 });
  const hub = accountConnections(
    async (token) => {
      const session = await actor(db, secret, {
        get: () => "Bearer " + token,
      } as unknown as Request);
      return { accountId: session.accountId, sessionId: session.id };
    },
    async ({ accountId, sessionId }) =>
      !!(await serviceQuery(db, "auth", (tx) =>
        tx.session.findFirst({
          where: {
            accountId,
            id: sessionId,
            revokedAt: null,
            expiresAt: { gt: new Date() },
            account: { status: "ACTIVE", verifiedAt: { not: null } },
          },
          select: { id: true },
        }),
      )),
  );
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (typeof token !== "string") throw Error();
      const detach = await hub.attach(token, {
        send: (name, data) => socket.emit(name, data),
        close: () => socket.disconnect(true),
      });
      socket.conn.once("close", detach);
      if (socket.conn.readyState !== "open") {
        detach();
        return;
      }
      socket.once("disconnect", detach);
      next();
    } catch {
      next(new Error("UNAUTHENTICATED"));
    }
  });
  return { io, publish: hub.publish };
}
