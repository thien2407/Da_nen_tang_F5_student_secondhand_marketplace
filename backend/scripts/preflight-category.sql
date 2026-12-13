-- Execute as migration owner on PostgreSQL 17. Do not continue if visibility is limited.
WITH duplicates AS (
  SELECT 1 FROM public."Category"
  GROUP BY lower(btrim(regexp_replace(normalize(name, NFC) COLLATE "pg_c_utf8",
  U&'[\0009-\000D\0020\00A0\1680\2000-\200A\2028\2029\202F\205F\3000\FEFF]+', ' ', 'g')))
  HAVING count(*) > 1
)
SELECT NOT row_security_active('public."Category"') AND count(*) = 0 AS safe_to_continue,
       count(*) AS duplicate_groups
FROM duplicates;
