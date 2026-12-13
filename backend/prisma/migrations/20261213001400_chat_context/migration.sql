CREATE VIEW public.vku_chat_context WITH (security_barrier=true) AS
SELECT c.id, jsonb_build_object(
 'name',CASE WHEN a.status='ACTIVE' THEN a."publicName" ELSE 'Người dùng' END,
 'avatarId',CASE WHEN a.status='ACTIVE' THEN a."avatarAssetId" END,
 'buying',c."buyerId"=public.vku_actor(),
 'status',l.status,
 'title',CASE WHEN l.status IN ('ACTIVE','SOLD') THEN l.title END,
 'price',CASE WHEN l.status IN ('ACTIVE','SOLD') THEN l."priceVnd"::text END,
 'coverId',CASE WHEN l.status IN ('ACTIVE','SOLD') THEN
 (SELECT "assetId" FROM public."Photo" WHERE "listingId"=l.id ORDER BY "isCover" DESC,position LIMIT 1) END
) AS context
FROM public."Chat" c JOIN public."Listing" l ON l.id=c."listingId"
JOIN public."Account" a ON a.id=CASE WHEN c."buyerId"=public.vku_actor() THEN c."sellerId" ELSE c."buyerId" END
WHERE public.vku_actor() IN (c."buyerId",c."sellerId") AND public.vku_active(public.vku_actor());
REVOKE ALL ON public.vku_chat_context FROM PUBLIC;
GRANT SELECT ON public.vku_chat_context TO vku_communication;
