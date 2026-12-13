CREATE TABLE public."AiDailyUsage" (
  "accountId" uuid NOT NULL REFERENCES public."Account"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  "usageDate" date NOT NULL,
  "requestCount" integer NOT NULL DEFAULT 0 CHECK ("requestCount" BETWEEN 0 AND 20),
  "providerCallCount" integer NOT NULL DEFAULT 0 CHECK ("providerCallCount" >= 0),
  "updatedAt" timestamptz(6) NOT NULL DEFAULT now(),
  PRIMARY KEY ("accountId","usageDate")
);
CREATE INDEX "AiDailyUsage_usageDate_idx" ON public."AiDailyUsage" ("usageDate");
ALTER TABLE public."AiDailyUsage" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."AiDailyUsage" FROM PUBLIC, vku_runtime;
GRANT SELECT ON public."AiDailyUsage" TO vku_runtime;
CREATE POLICY ai_own ON public."AiDailyUsage" FOR SELECT TO vku_runtime
 USING ("accountId"=public.vku_actor());

-- Serialize the aggregate across accounts. No network calls during this transaction.
CREATE FUNCTION public.vku_ai_reserve(day_key date, cap integer, first_call boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE actor uuid := public.vku_actor();
BEGIN
  IF actor IS NULL OR NOT public.vku_active(actor) OR cap IS NULL OR cap<1
     OR first_call IS NULL OR day_key IS DISTINCT FROM (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
     THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(17061,day_key-date '2000-01-01');
  IF (SELECT coalesce(sum("providerCallCount"),0) FROM public."AiDailyUsage" WHERE "usageDate"=day_key)>=cap
    THEN RETURN false; END IF;
  IF first_call THEN
    INSERT INTO public."AiDailyUsage" AS u ("accountId","usageDate","requestCount","providerCallCount")
    VALUES (actor,day_key,1,1)
    ON CONFLICT ("accountId","usageDate") DO UPDATE SET
      "requestCount"=u."requestCount"+1,"providerCallCount"=u."providerCallCount"+1,"updatedAt"=now()
    WHERE u."requestCount"<20;
  ELSE
    UPDATE public."AiDailyUsage" SET "providerCallCount"="providerCallCount"+1,"updatedAt"=now()
    WHERE "accountId"=actor AND "usageDate"=day_key AND "requestCount">0;
  END IF;
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.vku_ai_reserve(date,integer,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.vku_ai_reserve(date,integer,boolean) TO vku_runtime;
