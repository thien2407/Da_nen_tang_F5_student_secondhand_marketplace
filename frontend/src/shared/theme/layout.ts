export const space = { xs: 4, sm: 8, md: 12, gutter: 16, lg: 20, section: 24 };
export const radius = { control: 12, card: 18, hero: 22, pill: 999 };
export function surface(shadowColor: string) {
  return {
    shadowColor,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  };
}
export const widthLimit = 1180;
