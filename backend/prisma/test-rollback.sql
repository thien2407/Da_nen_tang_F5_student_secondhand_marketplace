-- Disposable cluster only. Simulate reversing T011 without committing any drops.
BEGIN;
SET LOCAL lock_timeout = '3s';
DO $$
BEGIN
  IF ARRAY(SELECT migration_name::text FROM "_prisma_migrations"
           WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL
           ORDER BY migration_name) <> ARRAY[
      '20261213000100_initial',
      '20261213000200_constraints',
      '20261213000300_rls',
      '20261213000400_listing_retry',
      '20261213000500_owner_write',
      '20261213000600_service_roles',
      '20261213000700_expiry_attachment',
      '20261213000800_category_history',
      '20261213000900_moderation_reason',
      '20261213001000_moderation_roles',
      '20261213001100_category_name_unique',
      '20261213001200_communication',
      '20261213001300_saved_availability',
      '20261213001400_chat_context',
      '20261213001500_push_outbox',
      '20261213001600_viewed_availability',
      '20261213001700_ai_daily_usage',
      '20261213001800_public_sold'
    ] OR EXISTS (SELECT FROM "_prisma_migrations"
                 WHERE finished_at IS NULL AND rolled_back_at IS NULL) THEN
    RAISE EXCEPTION 'Unexpected migration history';
  END IF;
END $$;

DROP FUNCTION public.vku_public_sold(uuid);
DROP FUNCTION public.vku_ai_reserve(date,integer,boolean);
DROP TABLE public."AiDailyUsage";
DROP FUNCTION public.vku_viewed_availability(uuid[]);
DROP TABLE "PushOutbox";
DROP TRIGGER queue_notice ON "Notification";
DROP FUNCTION vku_queue_notice();
DROP VIEW public.vku_chat_context;
DROP VIEW public.vku_saved_availability;
DROP TABLE "School",
  "Account",
  "Session",
  "Restriction",
  "AccountVerification",
  "CategoryUsage",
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
DROP FUNCTION vku_category_key(text), remember_category(), vku_actor(), vku_active(uuid), guard_redemption(), check_attachment(),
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
REVOKE USAGE ON SCHEMA public FROM vku_runtime, vku_auth, vku_catalog, vku_media, vku_expiry, vku_moderation, vku_report, vku_communication, vku_devices;
DROP ROLE vku_runtime, vku_auth, vku_catalog, vku_media, vku_expiry, vku_moderation, vku_report, vku_communication, vku_devices;

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname='public' AND tablename <> '_prisma_migrations')
    OR EXISTS (SELECT FROM pg_roles WHERE rolname IN
               ('vku_runtime','vku_auth','vku_catalog','vku_media','vku_expiry','vku_moderation','vku_report','vku_communication','vku_devices')) THEN
    RAISE EXCEPTION 'Incomplete reversal';
  END IF;
END $$;
ROLLBACK;

DO $$
BEGIN
  IF (SELECT count(*) FROM pg_tables WHERE schemaname='public' AND rowsecurity) <> 22
    OR (SELECT count(*) FROM pg_roles WHERE rolname IN
        ('vku_runtime','vku_auth','vku_catalog','vku_media','vku_expiry','vku_moderation','vku_report','vku_communication','vku_devices')
        AND NOT rolcanlogin AND NOT rolbypassrls) <> 9 THEN
    RAISE EXCEPTION 'Failed to restore schema and role';
  END IF;
END $$;
