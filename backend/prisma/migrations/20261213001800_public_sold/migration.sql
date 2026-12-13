-- Only the sold marker is visible through an old link. Keep catalog RLS unchanged.
CREATE FUNCTION public.vku_public_sold(listing_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
 SELECT EXISTS (
   SELECT 1 FROM public."Listing" l
   WHERE l.id = listing_id AND l.status = 'SOLD' AND public.vku_active(l."sellerId")
 )
$$;
REVOKE ALL ON FUNCTION public.vku_public_sold(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.vku_public_sold(uuid) TO vku_catalog;
