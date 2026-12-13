-- check_attachment references both columns even when clearing avatarAssetId.
-- The existing owner policy still limits visibility to deleted accounts.
GRANT SELECT (id, purpose) ON "MediaAsset" TO vku_expiry;
