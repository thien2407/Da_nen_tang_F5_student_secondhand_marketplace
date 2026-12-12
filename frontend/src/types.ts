export type Action = { name: string; label: string; link?: number };
export type Layout = {
  type: "box" | "text" | "image" | "scroll" | "rail";
  style: number;
  asset?: string;
  fit?: "cover" | "contain";
  singleLine?: boolean;
  text?: string;
  action?: Action;
  children?: Layout[];
};
