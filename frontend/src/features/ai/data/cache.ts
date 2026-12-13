import type { Category } from "../../catalog/domain/CatalogRepository";
export async function cached(): Promise<readonly Category[]> {
  return [];
}
export async function remember(rows: readonly Category[]) {
  void rows;
}
