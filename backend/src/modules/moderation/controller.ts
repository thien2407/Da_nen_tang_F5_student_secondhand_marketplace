import { Router, type Request } from "express";

import { actor, route, check, type Tx } from "../auth/service";
import { assertActor, uuid } from "./shared";
import { scope, change, type Context, type Publish } from "./events";
import * as reports from "./service";

import * as accounts from "./restrictions";
import * as catalog from "./catalog";
import * as audit from "./audit";

const id = (req: Request) => uuid.parse(req.params.id);
export function moderationRouter(
  db: Parameters<typeof actor>[0],
  secret: string,
  publish?: Publish,
) {
  const router = Router();
  const read = (
    load: (tx: Tx, req: Request, actorId: string) => Promise<unknown>,
    admin = true,
  ) =>
    route(async (req, res) => {
      const { accountId, account } = await actor(db, secret, req);
      check(
        !admin || account.role === "ADMIN",
        403,
        "FORBIDDEN",
        "Chỉ dành cho quản trị viên.",
      );
      res.set("Cache-Control", "private, no-store");
      const result = await db.$transaction(async (tx) => {
        await scope(tx, accountId, admin);
        await assertActor(tx, accountId, admin);
        return load(tx, req, accountId);
      }, {
        isolationLevel: "RepeatableRead",
      });
      if (
        result &&
        typeof result === "object" &&
        "nextCursor" in result &&
        "items" in result
      ) {
        res.json({
          data: { items: result.items },
          meta: { nextCursor: result.nextCursor },
          requestId: res.locals.requestId,
        });
      }
      return result;
    });
  const write = (
    save: (ctx: Context, req: Request) => Promise<unknown>,
    admin = true,
  ) =>
    route(async (req, res) => {
      const { accountId } = await actor(db, secret, req);
      res.set("Cache-Control", "private, no-store");
      return change(
        db,
        accountId,
        async (ctx) => {
          await assertActor(ctx.tx, accountId, admin);
          return save(ctx, req);
        },
        publish,
        admin,
      );
    });
  router.post(
    "/reports",
    write((ctx, req) => reports.submit(ctx, req.body), false),
  );
  router.get(
    "/me/reports/:id",
    read((tx, req, me) => reports.outcome(tx, id(req), me), false),
  );
  router.get(
    "/admin/reports",
    read((tx, req) => reports.reports(tx, req.query)),
  );
  router.get(
    "/admin/reports/:id",
    read((tx, req, me) => reports.report(tx, id(req), me)),
  );
  router.patch(
    "/admin/reports/:id/review",
    write((ctx, req) => reports.review(ctx, id(req))),
  );
  router.patch(
    "/admin/reports/:id/resolution",
    write((ctx, req) => reports.resolve(ctx, id(req), req.body)),
  );
  router.get(
    "/admin/dashboard",
    read((tx, req) => accounts.dashboard(tx, req.query)),
  );
  router.get(
    "/admin/users",
    read((tx, req) => accounts.users(tx, req.query)),
  );
  router.get(
    "/admin/users/:id",
    read((tx, req) => accounts.account(tx, id(req))),
  );
  router.post(
    "/admin/users/:id/restrictions",
    write((ctx, req) => accounts.restrict(ctx, id(req), req.body)),
  );
  router.delete(
    "/admin/users/:id/restrictions/current",
    write((ctx, req) => accounts.restore(ctx, id(req), req.body)),
  );
  router.patch(
    "/admin/users/:id/status",
    write((ctx, req) => accounts.setStatus(ctx, id(req), req.body)),
  );
  router.get(
    "/admin/listings",
    read((tx, req) => catalog.listings(tx, req.query)),
  );
  router.get(
    "/admin/listings/:id",
    read((tx, req) => catalog.listing(tx, id(req))),
  );
  router.post(
    "/admin/listings/:id/moderation",
    write((ctx, req) => catalog.moderate(ctx, id(req), req.body)),
  );
  router.get(
    "/admin/categories",
    read((tx, req) => catalog.categories(tx, req.query)),
  );
  router.post(
    "/admin/categories",
    write((ctx, req) => catalog.createCategory(ctx, req.body)),
  );
  router.patch(
    "/admin/categories/:id",
    write((ctx, req) => catalog.editCategory(ctx, id(req), req.body)),
  );
  router.delete(
    "/admin/categories/:id",
    write((ctx, req) => catalog.editCategory(ctx, id(req), req.body, true)),
  );
  router.get(
    "/admin/audit-logs",
    read((tx, req) => audit.logs(tx, req.query)),
  );
  router.get(
    "/admin/audit-logs/:id",
    read((tx, req) => audit.logDetail(tx, id(req))),
  );
  return router;
}
