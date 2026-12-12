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
