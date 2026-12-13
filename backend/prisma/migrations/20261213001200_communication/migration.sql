BEGIN;
CREATE ROLE vku_communication NOLOGIN NOBYPASSRLS;
CREATE ROLE vku_devices NOLOGIN NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO vku_communication,vku_devices;
GRANT EXECUTE ON FUNCTION vku_active(uuid) TO vku_communication;
GRANT SELECT (id,status,"favoriteRevision"), UPDATE ("favoriteRevision") ON "Account" TO vku_communication;
CREATE POLICY communication_self ON "Account" TO vku_communication USING (id=vku_actor() AND status='ACTIVE');
GRANT SELECT ON "Restriction","Listing","MediaAsset","Chat","Membership","Message","Favorite","Operation","Notification" TO vku_communication;
CREATE POLICY communication_restriction ON "Restriction" FOR SELECT TO vku_communication USING ("accountId"=vku_actor());
CREATE POLICY communication_asset ON "MediaAsset" FOR SELECT TO vku_communication USING ("ownerId"=vku_actor() AND purpose='CHAT');
CREATE POLICY communication_chat ON "Chat" FOR SELECT TO vku_communication USING (vku_active(vku_actor()) AND vku_actor() IN ("buyerId","sellerId"));
-- FOR UPDATE needs an update privilege and visible rows. Never permit changed listing values.
GRANT UPDATE(id) ON "Listing" TO vku_communication;
CREATE POLICY communication_listing ON "Listing" TO vku_communication USING (
 vku_active(vku_actor()) AND ((status='ACTIVE' AND vku_active("sellerId")) OR EXISTS (SELECT 1 FROM "Chat" c WHERE c."listingId"="Listing".id))
) WITH CHECK(false);
GRANT INSERT ON "Favorite","Operation","Chat","Membership","Message","Notification" TO vku_communication;
GRANT UPDATE(present,"deletedAt") ON "Favorite" TO vku_communication;
CREATE POLICY own_favorite ON "Favorite" TO vku_communication USING ("accountId"=vku_actor() AND vku_active(vku_actor()));
CREATE POLICY own_operation ON "Operation" TO vku_communication USING ("accountId"=vku_actor() AND vku_active(vku_actor()));
CREATE POLICY start_chat ON "Chat" FOR INSERT TO vku_communication WITH CHECK (
 "buyerId"=vku_actor() AND EXISTS (SELECT 1 FROM "Listing" l WHERE l.id="listingId" AND l."sellerId"="Chat"."sellerId" AND l.status='ACTIVE'));
CREATE POLICY participants ON "Membership" FOR SELECT TO vku_communication USING (EXISTS(SELECT 1 FROM "Chat" c WHERE c.id="chatId"));
CREATE POLICY add_members ON "Membership" FOR INSERT TO vku_communication WITH CHECK (EXISTS(SELECT 1 FROM "Chat" c WHERE c.id="chatId" AND c."buyerId"=vku_actor()));
GRANT UPDATE("lastReadMessageId","hiddenAt") ON "Membership" TO vku_communication;
CREATE POLICY own_membership ON "Membership" FOR UPDATE TO vku_communication USING ("accountId"=vku_actor());
CREATE POLICY participant_messages ON "Message" FOR SELECT TO vku_communication USING (EXISTS(SELECT 1 FROM "Chat" c WHERE c.id="chatId"));
CREATE POLICY send_message ON "Message" FOR INSERT TO vku_communication WITH CHECK ("senderId"=vku_actor() AND EXISTS(SELECT 1 FROM "Chat" c WHERE c.id="chatId"));
GRANT UPDATE("readAt") ON "Notification" TO vku_communication;
CREATE POLICY own_notices ON "Notification" TO vku_communication USING ("recipientId"=vku_actor() AND vku_active(vku_actor()));
CREATE POLICY outgoing_notice ON "Notification" FOR INSERT TO vku_communication WITH CHECK (
 type='MESSAGE_CREATED' AND EXISTS (SELECT 1 FROM "Message" m JOIN "Chat" c ON c.id=m."chatId"
 WHERE m.id="eventId" AND m."senderId"=vku_actor() AND c.id="targetId" AND "recipientId"<>vku_actor() AND "recipientId" IN (c."buyerId",c."sellerId")));
CREATE POLICY outgoing_receipt ON "Notification" FOR SELECT TO vku_communication USING (
 type='MESSAGE_CREATED' AND EXISTS (SELECT 1 FROM "Message" m WHERE m.id="eventId" AND m."senderId"=vku_actor()));
GRANT SELECT (id,"accountId","createdAt","expiresAt","revokedAt"), UPDATE(id) ON "Session" TO vku_devices;
CREATE POLICY device_session ON "Session" TO vku_devices USING(true) WITH CHECK(false);
GRANT SELECT,INSERT,UPDATE ON "PushDevice" TO vku_devices;
CREATE POLICY device_binding ON "PushDevice" TO vku_devices USING(true) WITH CHECK(true);
GRANT SELECT ("chatId","assetId") ON "Message" TO vku_media;
GRANT SELECT (id,"buyerId","sellerId") ON "Chat" TO vku_media;
CREATE POLICY media_chat ON "Chat" FOR SELECT TO vku_media USING(true);
COMMIT;
