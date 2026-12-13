BEGIN;
CREATE ROLE vku_runtime NOLOGIN NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO vku_runtime;
CREATE FUNCTION public.vku_actor() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('vku.account_id',true),'')::uuid
$$;
CREATE FUNCTION public.vku_active(id_to_check uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
  SELECT EXISTS (SELECT FROM public."Account" WHERE id=id_to_check AND status='ACTIVE')
$$;
REVOKE ALL ON FUNCTION public.vku_active(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.vku_active(uuid) TO vku_runtime;

ALTER TABLE "School" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Restriction" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AccountVerification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Area" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Listing" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MediaAsset" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Photo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Favorite" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Operation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Chat" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Membership" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Message" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Report" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Audit" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PushDevice" ENABLE ROW LEVEL SECURITY;

-- Read policies only. Add write privileges alongside reviewed service operations.
GRANT SELECT ON "School" TO vku_runtime;
CREATE POLICY read_school ON "School" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND (active));
GRANT SELECT ON "Area" TO vku_runtime;
CREATE POLICY read_area ON "Area" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND (active));
GRANT SELECT ON "Category" TO vku_runtime;
CREATE POLICY read_category ON "Category" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND (status='ACTIVE'));
GRANT SELECT ON "Listing" TO vku_runtime;
CREATE POLICY read_listing ON "Listing" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND ((status='ACTIVE' AND vku_active("sellerId")) OR "sellerId"=vku_actor()));
GRANT SELECT ON "Photo" TO vku_runtime;
CREATE POLICY read_photo ON "Photo" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND (EXISTS (SELECT FROM "Listing" l WHERE l.id="listingId")));
GRANT SELECT (id,"publicName","schoolId","avatarAssetId",status) ON "Account" TO vku_runtime;
CREATE POLICY read_account ON "Account" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND (id=vku_actor()));
GRANT SELECT ON "Favorite" TO vku_runtime;
CREATE POLICY read_favorite ON "Favorite" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND ("accountId"=vku_actor()));
GRANT SELECT ON "Operation" TO vku_runtime;
CREATE POLICY read_operation ON "Operation" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND ("accountId"=vku_actor()));
GRANT SELECT ON "Restriction" TO vku_runtime;
CREATE POLICY read_restriction ON "Restriction" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND ("accountId"=vku_actor()));
GRANT SELECT ON "Chat" TO vku_runtime;
CREATE POLICY read_chat ON "Chat" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND (vku_actor() IN ("buyerId","sellerId")));
GRANT SELECT ON "Message" TO vku_runtime;
CREATE POLICY read_message ON "Message" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND (EXISTS (SELECT FROM "Chat" c WHERE c.id="chatId")));
GRANT SELECT ON "Membership" TO vku_runtime;
CREATE POLICY read_membership ON "Membership" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND ("accountId"=vku_actor() AND EXISTS (SELECT FROM "Chat" c WHERE c.id="chatId")));
GRANT SELECT ON "Report" TO vku_runtime;
CREATE POLICY read_report ON "Report" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND ("reporterId"=vku_actor()));
GRANT SELECT ON "Notification" TO vku_runtime;
CREATE POLICY read_notification ON "Notification" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND ("recipientId"=vku_actor()));
GRANT SELECT ON "MediaAsset" TO vku_runtime;
CREATE POLICY read_mediaasset ON "MediaAsset" FOR SELECT TO vku_runtime
  USING ((vku_actor() IS NULL OR vku_active(vku_actor())) AND ("ownerId"=vku_actor()));
COMMIT;
