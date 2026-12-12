import type { AxiosInstance } from "axios";
import type { Browse, Product } from "../domain/Browse";

const sample: Product = {
  id: "b11da9f1-79ba-453d-8417-ccae3a3dfe60",
  title: "Bàn học",
  priceVnd: 150000,
  description: "Bàn gỗ",
};
export function browse(api: AxiosInstance, source: string): Browse {
  return {
    async page(input) {
      if (source === "mock")
        return {
          items: [...(await this.search(input.q ?? ""))],
          nextCursor: null,
        };
      const { data } = await api.get("/listings", { params: input });
      return { items: data.data.items, nextCursor: data.meta.nextCursor };
    },
    async search(query) {
      const q = query.trim();
      if (source === "mock")
        return [sample].filter((row) =>
          row.title.toLowerCase().includes(q.toLowerCase()),
        );
      const { data } = await api.get("/listings", {
        params: { q: q || undefined },
      });
      return data.data.items;
    },
    async detail(id) {
      if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))
        throw Error("Invalid listing");
      if (source === "mock") {
        if (sample.id !== id) throw Error("Unknown listing");
        return sample;
      }
      return (await api.get("/listings/" + id)).data.data;
    },
  };
}
