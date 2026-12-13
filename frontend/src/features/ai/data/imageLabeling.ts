import { requireOptionalNativeModule } from "expo";

// preparePhoto produces a JPEG with the longest side <=1600 before the cover enters the form.
export function localCover(uri: string) {
  return /^file:\/\/\/.+\.jpe?g$/i.test(uri) ? uri : null;
}

type Label = { text: string; confidence: number };
export type LabelResult = {
  status: "invalid-image" | "unavailable" | "failed" | "empty" | "ok";
  labels: Label[];
};
export async function classify(uri: string): Promise<LabelResult> {
  const path = localCover(uri);
  if (!path) return { status: "invalid-image", labels: [] };
  try {
    const model = requireOptionalNativeModule<{
      labels(path: string): Promise<Label[]>;
    }>("VkuLabeler");
    if (!model) return { status: "unavailable", labels: [] };
    const labels = await model.labels(path);
    if (
      !Array.isArray(labels) ||
      !labels.every(
        (label) =>
          typeof label?.text === "string" && Number.isFinite(label.confidence),
      )
    )
      throw Error("Invalid label response");
    return { status: labels.length ? "ok" : "empty", labels };
  } catch {
    return { status: "failed", labels: [] };
  }
}
