-- case T006.01 create school and accounts
INSERT INTO "School"(id,name) VALUES ('00000000-0000-4000-8000-000000000001','VKU');
INSERT INTO "Account"(id,email,"passwordHash","publicName","schoolId") VALUES
('00000000-0000-4000-8000-000000000002','a@example.test','fixture','A','00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000003','b@example.test','fixture','B','00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000004','c@example.test','fixture','C',NULL);
-- case T006.01 reject 23505 duplicate email
UPDATE "Account" SET email='A@example.test' WHERE id='00000000-0000-4000-8000-000000000003';
-- case T006.01 reject 23503 unknown school
UPDATE "Account" SET "schoolId"='00000000-0000-4000-8000-000000000099' WHERE id='00000000-0000-4000-8000-000000000002';
