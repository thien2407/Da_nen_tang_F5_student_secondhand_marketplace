CREATE VIEW public.vku_saved_availability WITH (security_barrier=true) AS
SELECT f."listingId", CASE WHEN l.status='DELETED' THEN 'DELETED'
 WHEN l.status IN ('ACTIVE','SOLD') AND public.vku_active(l."sellerId") THEN l.status::text
 ELSE 'UNAVAILABLE' END AS availability
FROM public."Favorite" f JOIN public."Listing" l ON l.id=f."listingId"
WHERE f.present AND f."accountId"=public.vku_actor() AND public.vku_active(public.vku_actor());
REVOKE ALL ON public.vku_saved_availability FROM PUBLIC;
GRANT SELECT ON public.vku_saved_availability TO vku_communication;
