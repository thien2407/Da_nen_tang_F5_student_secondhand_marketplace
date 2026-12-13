-- Return only public availability for at most one viewed batch.
CREATE FUNCTION public.vku_viewed_availability(ids uuid[])
RETURNS TABLE(id uuid, availability text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
 SELECT l.id, l.status::text FROM public."Listing" l
 WHERE cardinality(ids) BETWEEN 1 AND 50 AND l.id = ANY(ids)
 AND l.status IN ('ACTIVE','SOLD') AND public.vku_active(l."sellerId")
 AND public.vku_active(public.vku_actor())
$$;
REVOKE ALL ON FUNCTION public.vku_viewed_availability(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.vku_viewed_availability(uuid[]) TO vku_communication;
