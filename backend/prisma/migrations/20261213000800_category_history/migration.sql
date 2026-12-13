BEGIN;
LOCK TABLE public."Listing" IN SHARE ROW EXCLUSIVE MODE;
CREATE TABLE public."CategoryUsage" (
  id uuid PRIMARY KEY REFERENCES public."Category"(id) ON DELETE RESTRICT ON UPDATE CASCADE
);
ALTER TABLE public."CategoryUsage" ENABLE ROW LEVEL SECURITY;
INSERT INTO public."CategoryUsage" SELECT DISTINCT "categoryId" FROM public."Listing" WHERE "categoryId" IS NOT NULL;
CREATE FUNCTION public.remember_category() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  INSERT INTO public."CategoryUsage" VALUES (NEW."categoryId") ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.remember_category() FROM PUBLIC;
CREATE TRIGGER remember_category AFTER INSERT OR UPDATE OF "categoryId" ON public."Listing"
FOR EACH ROW WHEN (NEW."categoryId" IS NOT NULL) EXECUTE FUNCTION public.remember_category();
COMMIT;
