ALTER TABLE "Listing" ADD COLUMN "moderationReason" text;
GRANT UPDATE ("moderationReason") ON "Listing" TO vku_expiry;
REVOKE INSERT, UPDATE ON "Listing" FROM vku_runtime;
DO $$
DECLARE cols text;
BEGIN
  SELECT string_agg(quote_ident(attname), ',') INTO cols FROM pg_attribute
  WHERE attrelid='public."Listing"'::regclass AND attnum>0 AND NOT attisdropped AND attname <> 'moderationReason';
  EXECUTE format('GRANT INSERT (%1$s), UPDATE (%1$s) ON "Listing" TO vku_runtime', cols);
END $$;
