export const colors = {
  primary: "#007560",
  ink: "#142e35",
  muted: "#48616a",
  paper: "#f4f8f7",
  tint: "#dff5ef",
  white: "#fff",
} as const;

const light = {
  ...colors,
  card: colors.white,
  onPrimary: colors.white,
  dark: false,
};
const dark = {
  ...colors,
  primary: "#68dfc2",
  ink: "#effaf8",
  muted: "#b0c8c6",
  paper: "#101c20",
  card: "#192d31",
  tint: "#23433f",
  onPrimary: "#08332b",
  dark: true,
};
export function palette(scheme?: string | null) {
  return scheme === "dark" ? dark : light;
}
