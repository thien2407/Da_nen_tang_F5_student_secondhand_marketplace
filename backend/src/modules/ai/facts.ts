// Keep derived facts internal. JSON cards retain their existing public shape.
export const sellerFacts = Symbol("sellerFacts");
export type Facts = { [sellerFacts]?: string[] };

export function extractFacts(description: string) {
  const values = new Map<string, Set<string>>();
  for (const part of description.normalize("NFC").split(/[,;\n]|\.(?=\s|$)/)) {
    const match = /^(RAM|SSD|HDD)\s*:?\s*([1-9]\d{0,3})\s*(GB|TB)$/i.exec(part.trim());
    if (!match) continue;
    const label = match[1]!.toUpperCase();
    const options = values.get(label) ?? new Set<string>();
    options.add(label + " " + match[2] + " " + match[3]!.toUpperCase());
    values.set(label, options);
  }
  return [...values.values()].flatMap((v) => v.size === 1 ? [...v] : []);
}

export function sellerNote(item: Facts) {
  const facts = item[sellerFacts];
  return facts?.length ? "Theo người bán: " + facts.join(", ") + "." : "";
}
