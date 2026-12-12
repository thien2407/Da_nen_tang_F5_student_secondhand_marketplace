export type DraftInput = Readonly<{
  id: string;
  accountId: string;
  title?: string;
  description?: string;
  priceVnd?: number;
  categoryId?: string;
  condition?: "NEW" | "LIKE_NEW" | "GOOD" | "FAIR" | "POOR";
  area?: string;
  photoPaths: readonly string[];
  coverIndex: number | null;
  schemaVersion: 1;
}>;

export type Draft = DraftInput & Readonly<{ createdAt: string; updatedAt: string }>;

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function checkDraft(input: DraftInput) {
  if (!uuid.test(input.id) || !uuid.test(input.accountId)) throw new Error("Invalid draft key");
  if (input.schemaVersion !== 1) throw new Error("Unknown draft format");
  const { photoPaths, coverIndex } = input;
  if (photoPaths.length > 5 || photoPaths.some(p => !p.trim())) throw new Error("Invalid photos");
  if (coverIndex !== null &&
      (!Number.isInteger(coverIndex) || coverIndex < 0 || coverIndex >= photoPaths.length)) {
    throw new Error("Invalid cover index");
  }
}
