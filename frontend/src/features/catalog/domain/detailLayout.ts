export function detailLayout(width: number, height: number, fontScale: number) {
  const room = width / Math.max(1, fontScale);
  return {
    wide: room >= 900 || (room >= 740 && height < 500),
    dock: height / Math.max(fontScale, 1) >= 490,
    limit: room >= 900 ? 1120 : height < 500 ? 900 : 700,
    photoHeight: Math.max(190, Math.min(500, width - 32, height * 0.55)),
  };
}
