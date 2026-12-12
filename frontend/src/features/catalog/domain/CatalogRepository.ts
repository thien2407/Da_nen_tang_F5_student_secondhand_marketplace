export type Category = Readonly<{ id: string; name: string }>;
export interface CatalogRepository {
  categories(): Promise<readonly Category[]>;
}
