CREATE TABLE "PushOutbox" (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 "notificationId" uuid NOT NULL REFERENCES "Notification"(id) ON DELETE CASCADE,
 "deviceId" uuid NOT NULL REFERENCES "PushDevice"(id) ON DELETE CASCADE,
 "sessionId" uuid NOT NULL, "accountId" uuid NOT NULL,
 fingerprint bytea NOT NULL,
 status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PROCESSING','ACCEPTED','DELIVERED','RETRY_WAIT','FAILED','INVALID_DEVICE')),
 ticket text, attempts integer NOT NULL DEFAULT 0,
 "dueAt" timestamptz(3) NOT NULL DEFAULT now(), "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
 UNIQUE ("notificationId","deviceId")
);
CREATE INDEX "PushOutbox_dueAt_idx" ON "PushOutbox"("dueAt");
ALTER TABLE "PushOutbox" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, UPDATE ON "PushOutbox" TO vku_devices;
CREATE POLICY delivery_jobs ON "PushOutbox" TO vku_devices USING (true) WITH CHECK (true);
CREATE FUNCTION public.vku_queue_notice() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF current_setting('vku.push_enabled',true)='true' THEN
 INSERT INTO public."PushOutbox" ("notificationId","deviceId","sessionId","accountId",fingerprint)
 SELECT NEW.id,d.id,d."sessionId",d."accountId",sha256(convert_to(d."expoPushToken",'UTF8'))
 FROM public."PushDevice" d JOIN public."Session" s ON s.id=d."sessionId" AND s."accountId"=d."accountId"
 WHERE d."accountId"=NEW."recipientId" AND d.enabled AND d."revokedAt" IS NULL
 AND s."revokedAt" IS NULL AND s."expiresAt">now() ON CONFLICT DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.vku_queue_notice() FROM PUBLIC;
CREATE TRIGGER queue_notice AFTER INSERT ON "Notification" FOR EACH ROW EXECUTE FUNCTION public.vku_queue_notice();
