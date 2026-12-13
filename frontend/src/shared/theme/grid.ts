export function marketColumns(width: number, fontScale: number) {
  const room = width / Math.max(1, fontScale);
  return room < 330 ? 1 : room < 600 ? 2 : room < 820 ? 3 : room < 1100 ? 4 : 5;
}
