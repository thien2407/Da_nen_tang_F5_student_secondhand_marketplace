-- case T006.01 create school and accounts
INSERT INTO "School"(id,name) VALUES ('00000000-0000-4000-8000-000000000001','VKU');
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
