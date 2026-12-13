export type Card = {
  id: string;
  title: string;
  priceVnd: number;
  coverId?: string;
  condition?: string;
  categoryId?: string;
};
export type Product = Card & {
  description: string;
  photoIds?: string[];
  seller?: { id: string; publicName: string };
};
export type Search = {
  q?: string;
  cursor?: string;
  categoryId?: string;
  school?: string;
  area?: string;
  condition?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
};
export interface Browse {
  search(query: string): Promise<readonly Card[]>;
  page(input: Search): Promise<{ items: Card[]; nextCursor: string | null }>;
  detail(id: string): Promise<Product>;
}
