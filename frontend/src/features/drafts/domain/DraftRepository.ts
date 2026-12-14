export type DraftInput = Readonly<{
  id: string;
  accountId: string;
  title?: string;
  description?: string;
  priceVnd?: number;
  priceText?: string;
  categoryId?: string;
  condition?: "NEW" | "LIKE_NEW" | "GOOD" | "FAIR" | "POOR";
  area?: string;
  photoPaths: readonly string[];
  coverIndex: number | null;
  schemaVersion: 1;
}>;

export type Draft = DraftInput &
  Readonly<{ revision?: number; createdAt: string; updatedAt: string }>;

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function checkDraft(input: DraftInput) {
  if (!uuid.test(input.id) || !uuid.test(input.accountId))
    throw new Error("Invalid draft key");
  if (input.schemaVersion !== 1) throw new Error("Unknown draft format");
  const { photoPaths, coverIndex } = input;
  if (photoPaths.length > 5 || photoPaths.some((p) => !p.trim()))
    throw new Error("Invalid photos");
  if (
    coverIndex !== null &&
    (!Number.isInteger(coverIndex) ||
      coverIndex < 0 ||
      coverIndex >= photoPaths.length)
  ) {
    throw new Error("Invalid cover index");
  }
}

export interface DraftRepository {
  preparePublish(
    accountId: string,
    id: string,
    source: string,
    key: string,
    expected?: number,
  ): Promise<{ key: string; uploads: Record<string, string> }>;
  rememberUpload(
    accountId: string,
    id: string,
    key: string,
    path: string,
    assetId: string,
  ): Promise<void>;
  list(accountId: string): Promise<readonly Draft[]>;
  find(accountId: string, draftId: string): Promise<Draft | null>;
  save(input: DraftInput, expected?: number): Promise<Draft>;
  remove(accountId: string, draftId: string, expected?: number): Promise<void>;
  clearForDeletion(accountId: string): Promise<void>;
}

export function draftsFor(accountId: string, repository: DraftRepository) {
  if (!uuid.test(accountId)) throw new Error("Invalid account");
  return {
    list: () => repository.list(accountId),
    find: (id: string) => repository.find(accountId, id),
    remove: (id: string, expected?: number) =>
      expected === undefined
        ? repository.remove(accountId, id)
        : repository.remove(accountId, id, expected),
    async save(input: Omit<DraftInput, "accountId">, expected?: number) {
      const scoped = { ...input, accountId };
      checkDraft(scoped);
      return repository.save(scoped, expected);
    },
  };
}
