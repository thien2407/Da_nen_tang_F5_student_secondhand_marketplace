BEGIN;
CREATE ROLE vku_report NOLOGIN NOBYPASSRLS;
CREATE ROLE vku_moderation NOLOGIN NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO vku_report, vku_moderation;
GRANT SELECT (id,status,"verifiedAt",role) ON "Account" TO vku_report;
CREATE POLICY reporter_account ON "Account" FOR SELECT TO vku_report USING (status='ACTIVE');
GRANT SELECT (id,status,"sellerId"), UPDATE(id) ON "Listing" TO vku_report;
GRANT SELECT (id,"ownerId",purpose,status,"deletedAt","sizeBytes","mimeType"), UPDATE(id) ON "MediaAsset" TO vku_report;
-- FOR UPDATE locks require an UPDATE grant. No changed row can pass WITH CHECK.
CREATE POLICY reporter_listing ON "Listing" TO vku_report USING (status='ACTIVE') WITH CHECK(false);
CREATE POLICY reporter_asset ON "MediaAsset" TO vku_report USING ("ownerId"=vku_actor() AND purpose='REPORT_EVIDENCE') WITH CHECK(false);
GRANT SELECT, INSERT ON "Report" TO vku_report;
CREATE POLICY own_receipt ON "Report" FOR SELECT TO vku_report USING ("reporterId"=vku_actor());
CREATE POLICY submit_report ON "Report" FOR INSERT TO vku_report WITH CHECK (
  "reporterId"=vku_actor() AND status='PENDING' AND "reviewerId" IS NULL AND "decisionReason" IS NULL AND EXISTS (SELECT FROM "Account" WHERE id=vku_actor() AND "verifiedAt" IS NOT NULL)
);
-- Internal service transactions only. HTTP handlers recheck admin status in the transaction.
GRANT SELECT (id,"verifiedAt",role,status,"publicName",email,"createdAt"), UPDATE(status) ON "Account" TO vku_moderation;
GRANT SELECT (id,"accountId","revokedAt"), UPDATE ("revokedAt") ON "Session" TO vku_moderation;
GRANT SELECT ("accountId","sessionId","revokedAt",id), UPDATE ("revokedAt",enabled,"updatedAt") ON "PushDevice" TO vku_moderation;
GRANT SELECT, UPDATE(status,"previousStatus",version,"moderationReason") ON "Listing" TO vku_moderation;
GRANT SELECT ON "Photo","CategoryUsage" TO vku_moderation;
GRANT SELECT, INSERT, UPDATE, DELETE ON "Category" TO vku_moderation;
GRANT SELECT, INSERT, UPDATE ("restoredAt") ON "Restriction" TO vku_moderation;
GRANT SELECT, UPDATE(status,"reviewerId","decisionReason") ON "Report" TO vku_moderation;
GRANT SELECT, INSERT ON "Audit","Notification" TO vku_moderation;
CREATE POLICY moderator_service ON "Account" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "Session" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "PushDevice" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "Listing" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "Photo" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "CategoryUsage" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "Category" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "Restriction" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "Report" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "Audit" TO vku_moderation USING (true) WITH CHECK (true);
CREATE POLICY moderator_service ON "Notification" TO vku_moderation USING (true) WITH CHECK (true);
COMMIT;
