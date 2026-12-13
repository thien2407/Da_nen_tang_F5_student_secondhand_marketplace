import { requireOptionalNativeModule } from "expo";

// preparePhoto produces a JPEG with the longest side <=1600 before the cover enters the form.
export function localCover(uri: string) {
  return /^file:\/\/\/.+\.jpe?g$/i.test(uri) ? uri : null;
}

type Label = { text: string; confidence: number };
export async function classify(uri: string): Promise<Label[]> {
  const path = localCover(uri);
  if (!path) return [];
  try {
    const model = requireOptionalNativeModule<{
      labels(path: string): Promise<Label[]>;
    }>("VkuLabeler");
    return model ? await model.labels(path) : [];
  } catch {
    return [];
  }
}
