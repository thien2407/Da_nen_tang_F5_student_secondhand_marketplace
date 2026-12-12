-- Include after Prisma DDL in the initial T011 migration.
CREATE UNIQUE INDEX account_email_ci ON "Account" (lower(email));
ALTER TABLE "Session" ADD CHECK ("expiresAt" > "createdAt");
ALTER TABLE "Restriction" ADD CHECK (btrim(reason) <> '' AND "endsAt" > "createdAt" AND "restoredAt" >= "createdAt");
