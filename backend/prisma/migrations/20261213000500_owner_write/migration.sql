BEGIN;
GRANT INSERT, UPDATE ON "Listing" TO vku_runtime;
GRANT INSERT, DELETE ON "Photo" TO vku_runtime;

CREATE POLICY insert_own_listing ON "Listing" FOR INSERT TO vku_runtime
WITH CHECK ("sellerId"=vku_actor() AND vku_active(vku_actor()) AND status='ACTIVE');
CREATE POLICY update_own_listing ON "Listing" FOR UPDATE TO vku_runtime
USING ("sellerId"=vku_actor() AND vku_active(vku_actor()) AND status IN ('ACTIVE','HIDDEN','SOLD'))
WITH CHECK ("sellerId"=vku_actor() AND status IN ('ACTIVE','HIDDEN','SOLD','DELETED'));
CREATE POLICY add_own_photo ON "Photo" FOR INSERT TO vku_runtime
WITH CHECK (EXISTS (SELECT FROM "Listing" l WHERE l.id="listingId" AND l."sellerId"=vku_actor() AND l.status IN ('ACTIVE','HIDDEN'))
  AND EXISTS (SELECT FROM "MediaAsset" a WHERE a.id="assetId" AND a."ownerId"=vku_actor() AND a.purpose='LISTING' AND a.status='READY'));
CREATE POLICY remove_own_photo ON "Photo" FOR DELETE TO vku_runtime
USING (EXISTS (SELECT FROM "Listing" l WHERE l.id="listingId" AND l."sellerId"=vku_actor() AND l.status IN ('ACTIVE','HIDDEN')));
COMMIT;
