-- case T006.01 create school and accounts
INSERT INTO "School"(id,name,"shortName",city) VALUES ('00000000-0000-4000-8000-000000000001','VKU','VKU','Da Nang');
INSERT INTO "Account"(id,email,"passwordHash","publicName","schoolId") VALUES
('00000000-0000-4000-8000-000000000002','a@example.test','fixture','A','00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000003','b@example.test','fixture','B','00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000004','c@example.test','fixture','C',NULL);
-- case T006.01 reject 23505 duplicate email
UPDATE "Account" SET email='A@example.test' WHERE id='00000000-0000-4000-8000-000000000003';
-- case T006.01 reject 23503 unknown school
UPDATE "Account" SET "schoolId"='00000000-0000-4000-8000-000000000099' WHERE id='00000000-0000-4000-8000-000000000002';
-- case T006.02 independent sessions
INSERT INTO "Session"(id,"accountId","refreshHash","expiresAt") VALUES
('00000000-0000-4000-8000-000000000005','00000000-0000-4000-8000-000000000002','a',now()+interval '1 day'),('00000000-0000-4000-8000-000000000006','00000000-0000-4000-8000-000000000003','b',now()+interval '1 day'),('00000000-0000-4000-8000-000000000007','00000000-0000-4000-8000-000000000002','c',now()+interval '1 day');
-- case T006.02 reject 23514 invalid lifetime
UPDATE "Session" SET "expiresAt"="createdAt";
-- case T006.03 record restriction
INSERT INTO "Restriction"("accountId","violationType",severity,reason) VALUES ('00000000-0000-4000-8000-000000000004','spam','low','fixture');
-- case T006.03 reject 23514 invalid restoration
UPDATE "Restriction" SET "restoredAt"="createdAt"-interval '1 day';
-- case T006.04 two purposes coexist
INSERT INTO "AccountVerification"("accountId",purpose,"tokenHash","expiresAt") VALUES
('00000000-0000-4000-8000-000000000002','EMAIL_VERIFICATION','email',now()+interval '24 hours'),('00000000-0000-4000-8000-000000000002','PASSWORD_RESET','reset',now()+interval '15 minutes');
-- case T006.04 reject 23514 wrong reset lifetime
UPDATE "AccountVerification" SET "expiresAt"="createdAt"+interval '24 hours' WHERE purpose='PASSWORD_RESET';
-- case T006.04 reject 23505 duplicate outstanding request
INSERT INTO "AccountVerification"("accountId",purpose,"tokenHash","expiresAt") VALUES ('00000000-0000-4000-8000-000000000002','PASSWORD_RESET','again',now()+interval '15 minutes');
-- case T006.04 resend reset and consume email independently
UPDATE "AccountVerification" SET "revokedAt"=now() WHERE "accountId"='00000000-0000-4000-8000-000000000002' AND purpose='PASSWORD_RESET';
INSERT INTO "AccountVerification"("accountId",purpose,"tokenHash","expiresAt") VALUES ('00000000-0000-4000-8000-000000000002','PASSWORD_RESET','again',now()+interval '15 minutes');
UPDATE "AccountVerification" SET "usedAt"=now() WHERE purpose='EMAIL_VERIFICATION';
-- case T006.04 reject 23514 reuse
UPDATE "AccountVerification" SET "usedAt"=now() WHERE purpose='EMAIL_VERIFICATION';
-- case T006.04 reject 23514 expired
UPDATE "AccountVerification" SET "usedAt"="expiresAt" WHERE "tokenHash"='again';
-- case T007.01 category
INSERT INTO "Category"(id,name) VALUES ('00000000-0000-4000-8000-000000000008','Books');
-- case T007.01 reject 23505 duplicate category
INSERT INTO "Category"(name) VALUES ('Books');
-- case H12.12 reject 23505 normalized category
INSERT INTO "Category"(name) VALUES ('  bOoKs  ');
-- case H12.12 Vietnamese category
INSERT INTO "Category"(name) VALUES ('Đồ điện');
-- case H12.12 reject 23505 decomposed uppercase Vietnamese category
INSERT INTO "Category"(name) VALUES (normalize('ĐỒ   ĐIỆN', NFD));
-- case T007.02 free listing
INSERT INTO "Area"(id,name,city) VALUES ('00000000-0000-4000-8000-000000000009','Campus','Da Nang');
INSERT INTO "Listing"(id,"sellerId","categoryId","areaId",condition,title,description,"priceVnd",status)
VALUES ('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000008','00000000-0000-4000-8000-000000000009','GOOD','Book','Used',0,'HIDDEN');
-- case T007.02 reject 23514 negative price
UPDATE "Listing" SET "priceVnd"=-1;
-- case T007.03 reject 23514 no cover
UPDATE "Listing" SET status='ACTIVE';
-- case T007.03 publish with owned photo
INSERT INTO "MediaAsset"(id,"ownerId",purpose,"providerAssetId","mimeType","sizeBytes",width,height,status)
VALUES ('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000002','LISTING','img','image/png',20,2,2,'READY'),('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000002','LISTING','img2','image/png',20,2,2,'READY');
UPDATE "Listing" SET status='ACTIVE';
INSERT INTO "Photo"("listingId","assetId",position,"isCover") VALUES ('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000011',0,true);
-- case T007.03 reject 23505 duplicate cover
INSERT INTO "Photo"("listingId","assetId",position,"isCover") VALUES ('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000012',1,true);
-- case T007.03 reject 23514 sixth position
INSERT INTO "Photo"("listingId","assetId",position) VALUES ('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000012',5);
-- case T007.03 reject 23514 remove only cover
DELETE FROM "Photo";
-- case T007.03 reject 23514 wrong avatar purpose
UPDATE "Account" SET "avatarAssetId"='00000000-0000-4000-8000-000000000011' WHERE id='00000000-0000-4000-8000-000000000002';
-- case T008.01 favorite deletion advances both counters
INSERT INTO "Favorite"("accountId","listingId",present) VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000010',true);
UPDATE "Favorite" SET present=false,"deletedAt"=now();
DO $$ BEGIN ASSERT EXISTS (SELECT FROM "Favorite" WHERE version=2 AND revision=2); END $$;
-- case T008.01 reject 23514 inconsistent tombstone
UPDATE "Favorite" SET present=true;
-- case T008.02 same sequence on different devices
INSERT INTO "Operation"("accountId","operationId","deviceId",sequence,"listingId",present,"baseVersion",revision,result)
VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000013','a',1,'00000000-0000-4000-8000-000000000010',true,0,1,'{}'),('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000014','b',1,'00000000-0000-4000-8000-000000000010',false,1,2,'{}');
-- case T008.02 reject 23505 operation replay
UPDATE "Operation" SET "operationId"='00000000-0000-4000-8000-000000000013' WHERE "deviceId"='b';
-- case T008.02 reject 23505 repeated sequence
UPDATE "Operation" SET "deviceId"='a' WHERE "deviceId"='b';
-- case T009.01 conversation
INSERT INTO "Chat"(id,"listingId","sellerId","buyerId") VALUES ('00000000-0000-4000-8000-000000000015','00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003');
-- case T009.01 reject 23514 self chat
UPDATE "Chat" SET "buyerId"='00000000-0000-4000-8000-000000000002';
-- case T009.01 reject 23503 wrong seller
UPDATE "Chat" SET "sellerId"='00000000-0000-4000-8000-000000000004';
-- case T009.01 reject 23505 duplicate conversation
INSERT INTO "Chat"("listingId","sellerId","buyerId") VALUES ('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003');
-- case T009.02 buyer hides chat independently
INSERT INTO "Membership"("chatId","accountId","hiddenAt") VALUES ('00000000-0000-4000-8000-000000000015','00000000-0000-4000-8000-000000000002',NULL),('00000000-0000-4000-8000-000000000015','00000000-0000-4000-8000-000000000003',now());
-- case T009.02 reject 23514 outsider
INSERT INTO "Membership"("chatId","accountId") VALUES ('00000000-0000-4000-8000-000000000015','00000000-0000-4000-8000-000000000004');
-- case T009.03 send and read
INSERT INTO "Message"(id,"chatId","senderId","clientMessageId",type,text) VALUES ('00000000-0000-4000-8000-000000000016','00000000-0000-4000-8000-000000000015','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000017','TEXT','Hello');
UPDATE "Membership" SET "lastReadMessageId"='00000000-0000-4000-8000-000000000016' WHERE "accountId"='00000000-0000-4000-8000-000000000003';
-- case T009.03 reject 23505 duplicate send
INSERT INTO "Message"("chatId","senderId","clientMessageId",type,text) VALUES ('00000000-0000-4000-8000-000000000015','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000017','TEXT','Hello');
-- case T009.03 reject 23514 missing image
UPDATE "Message" SET type='IMAGE',text=NULL;
-- case T009.03 reject 23503 outsider message
UPDATE "Message" SET "senderId"='00000000-0000-4000-8000-000000000004';
-- case T010.01 open report
INSERT INTO "Report"(id,"reporterId","listingId",reason) VALUES ('00000000-0000-4000-8000-000000000018','00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000010','R01');
-- case T010.01 reject 23505 second open report
INSERT INTO "Report"("reporterId","listingId",reason,status) VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000010','R02','IN_REVIEW');
-- case T010.01 reject 23514 own listing
UPDATE "Report" SET "reporterId"='00000000-0000-4000-8000-000000000002';
-- case T010.01 reject 23514 decision without reason
UPDATE "Report" SET status='RESOLVED';
-- case T010.01 reject 22001 long description
UPDATE "Report" SET description=repeat('a',501);
-- case T010.01 new report after review
UPDATE "Account" SET role='ADMIN' WHERE id='00000000-0000-4000-8000-000000000004';
UPDATE "Report" SET status='IN_REVIEW',"reviewerId"='00000000-0000-4000-8000-000000000004';
UPDATE "Report" SET status='REJECTED',"decisionReason"='fixture';
INSERT INTO "Report"("reporterId","listingId",reason) VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000010','R02');
-- case T010.02 record moderation
INSERT INTO "Audit"("actorId",action,"targetId",reason,before,after)
VALUES ('00000000-0000-4000-8000-000000000004','REVIEW','00000000-0000-4000-8000-000000000018','fixture','{"status":"IN_REVIEW"}','{"status":"REJECTED"}');
-- case T010.02 reject 23514 missing audit reason
INSERT INTO "Audit"("actorId",action,"targetId",reason) VALUES ('00000000-0000-4000-8000-000000000004','REVIEW','00000000-0000-4000-8000-000000000018',' ');
-- case T010.03 multiple recipients
INSERT INTO "Notification"("recipientId","eventId",type,"targetId") VALUES
('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000019','CHAT','00000000-0000-4000-8000-000000000015'),('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000019','CHAT','00000000-0000-4000-8000-000000000015');
-- case T010.03 reject 23505 duplicate delivery
INSERT INTO "Notification"("recipientId","eventId",type,"targetId") VALUES ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000019','CHAT','00000000-0000-4000-8000-000000000015');
-- case T010.04 multiple devices per account
INSERT INTO "PushDevice"("accountId","sessionId","installationId","expoPushToken",platform)
VALUES ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000005','phone','one','ANDROID'),('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000007','tablet','two','IOS');
-- case T010.04 reject 23514 mismatched session
INSERT INTO "PushDevice"("accountId","sessionId","installationId","expoPushToken",platform)
VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000005','other','three','ANDROID');
-- case T010.04 reject 23505 installation still linked
INSERT INTO "PushDevice"("accountId","sessionId","installationId","expoPushToken",platform)
VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000006','phone','three','ANDROID');
-- case T010.04 logout only phone then bind new account
UPDATE "Session" SET "revokedAt"=now() WHERE id='00000000-0000-4000-8000-000000000005';
INSERT INTO "PushDevice"("accountId","sessionId","installationId","expoPushToken",platform)
VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000006','phone','one','ANDROID');
DO $$ BEGIN
  ASSERT EXISTS (SELECT FROM "PushDevice" WHERE "sessionId"='00000000-0000-4000-8000-000000000007' AND enabled);
  ASSERT EXISTS (SELECT FROM "PushDevice" WHERE "sessionId"='00000000-0000-4000-8000-000000000005' AND NOT enabled AND "revokedAt" IS NOT NULL);
END $$;
-- case T010.04 reject 23514 revoked session
INSERT INTO "PushDevice"("accountId","sessionId","installationId","expoPushToken",platform)
VALUES ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000005','other','three','ANDROID');
