BEGIN;
LOCK TABLE public."Category" IN SHARE ROW EXCLUSIVE MODE;

-- PostgreSQL 17. Match the API's NFC, trim and whitespace folding even on a C locale.
CREATE FUNCTION public.vku_category_key(value text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE SET search_path = pg_catalog
RETURN lower(btrim(regexp_replace(normalize(value, NFC) COLLATE "pg_c_utf8",
  U&'[\0009-\000D\0020\00A0\1680\2000-\200A\2028\2029\202F\205F\3000\FEFF]+', ' ', 'g')));

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public."Category"
             GROUP BY public.vku_category_key(name) HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'Duplicate normalized category names. Review and rename conflicting categories before retrying.'
      USING ERRCODE = '23505';
  END IF;
END $$;

-- Retain the original unique name key for Prisma lookups.
CREATE UNIQUE INDEX "Category_normalized_name_key"
  ON public."Category" (public.vku_category_key(name));
COMMIT;
