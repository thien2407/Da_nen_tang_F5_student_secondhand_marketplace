-- Disposable cluster only. Simulate reversing T011 without committing any drops.
BEGIN;
SET LOCAL lock_timeout = '3s';
DO $$
BEGIN
  IF (SELECT count(*) FROM "_prisma_migrations" WHERE finished_at IS NOT NULL) <> 4
    OR NOT EXISTS (SELECT FROM "_prisma_migrations" WHERE migration_name='20261213000300_rls') THEN
    RAISE EXCEPTION 'Unexpected migration history';
  END IF;
END $$;

DROP TABLE "School",
  "Account",
  "Session",
  "Restriction",
  "AccountVerification",
  "Category",
  "Area",
  "Listing",
  "MediaAsset",
  "Photo",
  "Favorite",
  "Operation",
  "Chat",
  "Membership",
  "Message",
  "Report",
  "Audit",
  "Notification",
  "PushDevice";
DROP FUNCTION vku_actor(), vku_active(uuid), guard_redemption(), check_attachment(),
  check_publication(), advance_favorite(), check_member(), check_report(), bind_session(), detach_session();
DROP TYPE "UserRole",
  "AccountStatus",
  "ListingStatus",
  "ProductCondition",
  "ReportStatus",
  "ReportReason",
  "CategoryStatus",
  "MessageType",
  "MediaPurpose",
  "VerificationPurpose",
  "DevicePlatform";
REVOKE USAGE ON SCHEMA public FROM vku_runtime;
DROP ROLE vku_runtime;

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname='public' AND tablename <> '_prisma_migrations')
    OR EXISTS (SELECT FROM pg_roles WHERE rolname='vku_runtime') THEN
    RAISE EXCEPTION 'Incomplete reversal';
  END IF;
END $$;
ROLLBACK;

DO $$
BEGIN
  IF (SELECT count(*) FROM pg_tables WHERE schemaname='public' AND rowsecurity) <> 19
    OR NOT EXISTS (SELECT FROM pg_roles WHERE rolname='vku_runtime') THEN
    RAISE EXCEPTION 'Failed to restore schema and role';
  END IF;
END $$;
