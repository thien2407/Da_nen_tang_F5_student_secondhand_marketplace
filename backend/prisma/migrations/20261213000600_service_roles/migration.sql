BEGIN;
CREATE ROLE vku_auth NOLOGIN NOBYPASSRLS;
CREATE ROLE vku_catalog NOLOGIN NOBYPASSRLS;
CREATE ROLE vku_media NOLOGIN NOBYPASSRLS;
CREATE ROLE vku_expiry NOLOGIN NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO vku_auth, vku_catalog, vku_media, vku_expiry;

-- Login membership is provisioned separately. No grants to public or vku_runtime.
GRANT SELECT, INSERT ("favoriteRevision",role,status,"createdAt",email, "publicName", "passwordHash"),
  UPDATE ("publicName", "passwordHash", "verifiedAt", "schoolId", "avatarAssetId", status, "deleteAt")
  ON "Account" TO vku_auth;
CREATE POLICY auth_read ON "Account" FOR SELECT TO vku_auth USING (true);
CREATE POLICY auth_register ON "Account" FOR INSERT TO vku_auth
  WITH CHECK (role='USER' AND "favoriteRevision"=0 AND status='ACTIVE' AND "verifiedAt" IS NULL);
CREATE POLICY auth_change ON "Account" FOR UPDATE TO vku_auth
  USING (status IN ('ACTIVE','PENDING_DELETE')) WITH CHECK (status IN ('ACTIVE','PENDING_DELETE'));
GRANT SELECT, INSERT, UPDATE ("refreshHash","revokedAt") ON "Session" TO vku_auth;
GRANT SELECT, INSERT, UPDATE ("usedAt","revokedAt") ON "AccountVerification" TO vku_auth;
CREATE POLICY auth_sessions ON "Session" TO vku_auth USING (true) WITH CHECK (true);
CREATE POLICY auth_tokens ON "AccountVerification" TO vku_auth USING (true) WITH CHECK (true);
-- detach_session trigger revokes linked devices.
GRANT SELECT ("sessionId","revokedAt"), UPDATE (enabled,"revokedAt","updatedAt") ON "PushDevice" TO vku_auth;
CREATE POLICY auth_device_read ON "PushDevice" FOR SELECT TO vku_auth USING (true);
CREATE POLICY auth_device_revoke ON "PushDevice" FOR UPDATE TO vku_auth
  USING ("revokedAt" IS NULL) WITH CHECK (NOT enabled AND "revokedAt" IS NOT NULL);
GRANT SELECT ON "School", "MediaAsset" TO vku_auth;
CREATE POLICY auth_school ON "School" FOR SELECT TO vku_auth USING (active);
CREATE POLICY auth_avatar ON "MediaAsset" FOR SELECT TO vku_auth USING (purpose='AVATAR' AND "deletedAt" IS NULL);

GRANT SELECT (id,"publicName","schoolId",status) ON "Account" TO vku_catalog;
GRANT SELECT ON "Category","Area","Photo" TO vku_catalog;
GRANT SELECT (id,"sellerId","categoryId","areaId",condition,title,description,"priceVnd",status,version,"createdAt")
  ON "Listing" TO vku_catalog;
CREATE POLICY catalog_seller ON "Account" FOR SELECT TO vku_catalog USING (status='ACTIVE');
CREATE POLICY catalog_category ON "Category" FOR SELECT TO vku_catalog USING (status='ACTIVE');
CREATE POLICY catalog_area ON "Area" FOR SELECT TO vku_catalog USING (active);
CREATE POLICY catalog_listing ON "Listing" FOR SELECT TO vku_catalog
  USING (status='ACTIVE' AND EXISTS (SELECT FROM "Account" a WHERE a.id="sellerId"));
CREATE POLICY catalog_photo ON "Photo" FOR SELECT TO vku_catalog
  USING (EXISTS (SELECT FROM "Listing" l WHERE l.id="listingId"));

-- Check attachment references without reading private message or report content.
GRANT SELECT (id,"avatarAssetId",status) ON "Account" TO vku_media;
GRANT SELECT (id,status,"sellerId") ON "Listing" TO vku_media;
GRANT SELECT ON "Photo" TO vku_media;
GRANT SELECT ("assetId") ON "Message" TO vku_media;
GRANT SELECT ("evidenceId") ON "Report" TO vku_media;
GRANT SELECT, INSERT, UPDATE (status,"deletedAt") ON "MediaAsset" TO vku_media;
CREATE POLICY media_avatar ON "Account" FOR SELECT TO vku_media USING (true);
CREATE POLICY media_listing ON "Listing" FOR SELECT TO vku_media USING (true);
CREATE POLICY media_photo ON "Photo" FOR SELECT TO vku_media USING (true);
CREATE POLICY media_message ON "Message" FOR SELECT TO vku_media USING (true);
CREATE POLICY media_report ON "Report" FOR SELECT TO vku_media USING (true);
CREATE POLICY media_read ON "MediaAsset" FOR SELECT TO vku_media USING (true);
CREATE POLICY media_upload ON "MediaAsset" FOR INSERT TO vku_media WITH CHECK (status='READY' AND "deletedAt" IS NULL);
CREATE POLICY media_cleanup ON "MediaAsset" FOR UPDATE TO vku_media
  USING ("deletedAt" IS NULL) WITH CHECK (status IN ('PENDING_DELETE','DELETED'));

-- Expiry may only anonymise due accounts and clean up their dependent rows.
GRANT SELECT (id,status,"deleteAt"), UPDATE (status,email,"publicName","schoolId","avatarAssetId","passwordHash","verifiedAt")
  ON "Account" TO vku_expiry;
CREATE POLICY expiry_read ON "Account" FOR SELECT TO vku_expiry
  USING (status='DELETED' OR (status='PENDING_DELETE' AND "deleteAt" <= now()));
CREATE POLICY expiry_claim ON "Account" FOR UPDATE TO vku_expiry
  USING (status='PENDING_DELETE' AND "deleteAt" <= now()) WITH CHECK (status='DELETED');
GRANT SELECT (id,"sellerId",status,version), UPDATE (status,title,description,version) ON "Listing" TO vku_expiry;
CREATE POLICY expiry_listing ON "Listing" TO vku_expiry
  USING (EXISTS (SELECT FROM "Account" a WHERE a.id="sellerId" AND a.status='DELETED'))
  WITH CHECK (status='DELETED');
GRANT SELECT ("listingId","isCover"), DELETE ON "Photo" TO vku_expiry;
CREATE POLICY expiry_photo ON "Photo" TO vku_expiry
  USING (EXISTS (SELECT FROM "Listing" l WHERE l.id="listingId" AND l.status='DELETED'));
GRANT SELECT ("ownerId","deletedAt"), UPDATE (status) ON "MediaAsset" TO vku_expiry;
CREATE POLICY expiry_asset ON "MediaAsset" TO vku_expiry
  USING (EXISTS (SELECT FROM "Account" a WHERE a.id="ownerId" AND a.status='DELETED'))
  WITH CHECK (status='PENDING_DELETE');
GRANT SELECT ("accountId"), DELETE ON "Favorite" TO vku_expiry;
CREATE POLICY expiry_favorite ON "Favorite" TO vku_expiry
  USING (EXISTS (SELECT FROM "Account" a WHERE a.id="accountId" AND a.status='DELETED'));
GRANT SELECT ("accountId"), DELETE ON "Operation" TO vku_expiry;
CREATE POLICY expiry_operation ON "Operation" TO vku_expiry
  USING (EXISTS (SELECT FROM "Account" a WHERE a.id="accountId" AND a.status='DELETED'));
GRANT SELECT ("accountId"), DELETE ON "PushDevice" TO vku_expiry;
CREATE POLICY expiry_pushdevice ON "PushDevice" TO vku_expiry
  USING (EXISTS (SELECT FROM "Account" a WHERE a.id="accountId" AND a.status='DELETED'));
GRANT SELECT ("accountId"), DELETE ON "Session" TO vku_expiry;
CREATE POLICY expiry_session ON "Session" TO vku_expiry
  USING (EXISTS (SELECT FROM "Account" a WHERE a.id="accountId" AND a.status='DELETED'));
GRANT SELECT ("accountId"), DELETE ON "AccountVerification" TO vku_expiry;
CREATE POLICY expiry_accountverification ON "AccountVerification" TO vku_expiry
  USING (EXISTS (SELECT FROM "Account" a WHERE a.id="accountId" AND a.status='DELETED'));
GRANT SELECT ("recipientId"), DELETE ON "Notification" TO vku_expiry;
CREATE POLICY expiry_notification ON "Notification" TO vku_expiry
  USING (EXISTS (SELECT FROM "Account" a WHERE a.id="recipientId" AND a.status='DELETED'));
COMMIT;
