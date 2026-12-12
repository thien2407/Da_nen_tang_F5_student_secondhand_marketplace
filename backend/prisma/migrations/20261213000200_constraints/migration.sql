-- Include after Prisma DDL in the initial T011 migration.
CREATE UNIQUE INDEX account_email_ci ON "Account" (lower(email));
ALTER TABLE "Session" ADD CHECK ("expiresAt" > "createdAt");
ALTER TABLE "Restriction" ADD CHECK (btrim(reason) <> '' AND "endsAt" > "createdAt" AND "restoredAt" >= "createdAt");
ALTER TABLE "AccountVerification" ADD CHECK (
  "expiresAt" = "createdAt" + CASE purpose WHEN 'EMAIL_VERIFICATION' THEN interval '24 hours' ELSE interval '15 minutes' END
  AND ("usedAt" IS NULL OR ("revokedAt" IS NULL AND "usedAt" >= "createdAt" AND "usedAt" < "expiresAt"))
);
-- Revoke the previous outstanding request in the same transaction as a resend.
CREATE UNIQUE INDEX verification_pending ON "AccountVerification" ("accountId",purpose)
WHERE "usedAt" IS NULL AND "revokedAt" IS NULL;
CREATE FUNCTION guard_redemption() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."usedAt" IS NOT NULL OR OLD."revokedAt" IS NOT NULL THEN
    RAISE EXCEPTION 'Verification already closed' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER verification_once BEFORE UPDATE ON "AccountVerification"
FOR EACH ROW EXECUTE FUNCTION guard_redemption();
ALTER TABLE "Listing" ADD CHECK ("priceVnd" >= 0 AND version > 0);
ALTER TABLE "MediaAsset" ADD CHECK (width > 0 AND height > 0 AND "sizeBytes" > 0);
ALTER TABLE "Photo" ADD CHECK (position BETWEEN 0 AND 4);
CREATE UNIQUE INDEX one_cover ON "Photo" ("listingId") WHERE "isCover";

CREATE FUNCTION check_attachment() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  asset uuid := (to_jsonb(NEW)->>TG_ARGV[0])::uuid;
  owner_id uuid := (to_jsonb(NEW)->>TG_ARGV[1])::uuid;
BEGIN
  IF TG_TABLE_NAME='Photo' THEN
    SELECT "sellerId" INTO owner_id FROM "Listing" WHERE id=NEW."listingId";
  END IF;
  IF asset IS NOT NULL AND NOT EXISTS (
    SELECT FROM "MediaAsset" WHERE id=asset AND "ownerId"=owner_id
      AND purpose::text=TG_ARGV[2] AND "deletedAt" IS NULL
  ) THEN
    RAISE EXCEPTION 'Invalid attachment' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER check_avatar BEFORE INSERT OR UPDATE OF "avatarAssetId" ON "Account"
FOR EACH ROW EXECUTE FUNCTION check_attachment('avatarAssetId','id','AVATAR');
CREATE TRIGGER check_photo BEFORE INSERT OR UPDATE ON "Photo"
FOR EACH ROW EXECUTE FUNCTION check_attachment('assetId','listingId','LISTING');

-- Validate at commit so an atomic cover replacement can temporarily have no cover.
CREATE FUNCTION check_publication() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target uuid;
BEGIN
  IF TG_TABLE_NAME='Listing' THEN target := NEW.id;
  ELSE target := OLD."listingId";
  END IF;
  IF EXISTS (SELECT FROM "Listing" WHERE id=target AND status='ACTIVE')
     AND NOT EXISTS (SELECT FROM "Photo" WHERE "listingId"=target AND "isCover") THEN
    RAISE EXCEPTION 'Missing cover' USING ERRCODE='23514';
  END IF;
  RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER publish_listing AFTER INSERT OR UPDATE ON "Listing"
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_publication();
CREATE CONSTRAINT TRIGGER retain_cover AFTER DELETE OR UPDATE ON "Photo"
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_publication();
ALTER TABLE "Favorite" ADD CHECK (present = ("deletedAt" IS NULL) AND version > 0 AND revision > 0);
CREATE FUNCTION advance_favorite() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='UPDATE' THEN NEW.version := OLD.version + 1; END IF;
  UPDATE "Account" SET "favoriteRevision"="favoriteRevision"+1
    WHERE id=NEW."accountId" RETURNING "favoriteRevision" INTO NEW.revision;
  RETURN NEW;
END $$;
CREATE TRIGGER favorite_revision BEFORE INSERT OR UPDATE ON "Favorite"
FOR EACH ROW EXECUTE FUNCTION advance_favorite();
ALTER TABLE "Operation" ADD CHECK (sequence >= 0 AND "baseVersion" >= 0 AND revision > 0);
ALTER TABLE "Chat" ADD CHECK ("buyerId" <> "sellerId");
CREATE FUNCTION check_member() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT FROM "Chat" WHERE id=NEW."chatId" AND NEW."accountId" IN ("buyerId","sellerId")) THEN
    RAISE EXCEPTION 'Not a participant' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER participant BEFORE INSERT OR UPDATE ON "Membership"
FOR EACH ROW EXECUTE FUNCTION check_member();
ALTER TABLE "Message" ADD CHECK (
  (type='TEXT' AND text IS NOT NULL AND btrim(text)<>'' AND "assetId" IS NULL)
  OR (type='IMAGE' AND text IS NULL AND "assetId" IS NOT NULL)
);
CREATE TRIGGER check_message BEFORE INSERT OR UPDATE OF "senderId","assetId" ON "Message"
FOR EACH ROW EXECUTE FUNCTION check_attachment('assetId','senderId','CHAT');
CREATE UNIQUE INDEX open_report ON "Report" ("reporterId","listingId") WHERE status IN ('PENDING','IN_REVIEW');
ALTER TABLE "Report" ADD CHECK (status IN ('PENDING','IN_REVIEW') OR
  ("reviewerId" IS NOT NULL AND coalesce(btrim("decisionReason"),'') <> ''));
CREATE TRIGGER check_evidence BEFORE INSERT OR UPDATE OF "reporterId","evidenceId" ON "Report"
FOR EACH ROW EXECUTE FUNCTION check_attachment('evidenceId','reporterId','REPORT_EVIDENCE');
CREATE FUNCTION check_report() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT FROM "Listing" WHERE id=NEW."listingId" AND "sellerId"=NEW."reporterId") THEN
    RAISE EXCEPTION 'Own listing' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER not_owner BEFORE INSERT OR UPDATE ON "Report"
FOR EACH ROW EXECUTE FUNCTION check_report();
ALTER TABLE "Audit" ADD CHECK (btrim(reason)<>'' AND btrim(action)<>'');
ALTER TABLE "PushDevice" ADD CHECK ("revokedAt" IS NULL OR NOT enabled);
CREATE UNIQUE INDEX live_installation ON "PushDevice" ("installationId") WHERE "revokedAt" IS NULL;
CREATE UNIQUE INDEX live_token ON "PushDevice" ("expoPushToken") WHERE "revokedAt" IS NULL;
CREATE FUNCTION bind_session() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='UPDATE' AND (OLD."sessionId"<>NEW."sessionId" OR OLD."accountId"<>NEW."accountId"
     OR (OLD."revokedAt" IS NOT NULL AND NEW."revokedAt" IS NULL)) THEN
    RAISE EXCEPTION 'Cannot transfer device binding' USING ERRCODE='23514';
  END IF;
  IF NEW."revokedAt" IS NULL THEN
    PERFORM FROM "Session" WHERE id=NEW."sessionId" AND "accountId"=NEW."accountId"
      AND "revokedAt" IS NULL AND "expiresAt">now() FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Inactive session' USING ERRCODE='23514'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER valid_session BEFORE INSERT OR UPDATE ON "PushDevice"
FOR EACH ROW EXECUTE FUNCTION bind_session();
CREATE FUNCTION detach_session() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE "PushDevice" SET enabled=false,"revokedAt"=NEW."revokedAt","updatedAt"=now()
    WHERE "sessionId"=NEW.id AND "revokedAt" IS NULL;
  RETURN NEW;
END $$;
CREATE TRIGGER logout AFTER UPDATE OF "revokedAt" ON "Session"
FOR EACH ROW WHEN (NEW."revokedAt" IS NOT NULL) EXECUTE FUNCTION detach_session();
