export type Card = { id: string; title: string; priceVnd: number };
export type Product = Card & { description: string };
export interface Browse {
  search(query: string): Promise<readonly Card[]>;
  detail(id: string): Promise<Product>;
}
