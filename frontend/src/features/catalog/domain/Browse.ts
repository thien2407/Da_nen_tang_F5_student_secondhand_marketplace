export type Card = {
  id: string;
  title: string;
  priceVnd: number;
  coverId?: string;
  condition?: string;
  areaId?: string;
  area?: string;
  createdAt?: string;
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

export function coverFor({
  coverId,
  photoIds,
}: Card & { photoIds?: readonly string[] }) {
  return coverId && (!photoIds?.length || photoIds.includes(coverId))
    ? coverId
    : photoIds?.[0];
}
export function galleryFor(product: Product) {
  const cover = coverFor(product);
  return cover
    ? [cover, ...(product.photoIds ?? []).filter((id) => id !== cover)]
    : [];
}

// Keep pagination on the general feed. Re-read active listings on each refresh.
export async function rankedPage(
  browse: Pick<Browse, "page">,
  input: Search,
  preferred?: string,
) {
  if (!preferred || input.cursor || input.area) return browse.page(input);
  const [page, local] = await Promise.all([
    browse.page(input),
    browse.page({ ...input, area: preferred }),
  ]);
  const items = new Map(
    [...local.items.slice(0, 5), ...page.items].map((item) => [item.id, item]),
  );
  return { ...page, items: [...items.values()] };
}
