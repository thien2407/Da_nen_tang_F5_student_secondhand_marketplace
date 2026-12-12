// Prepare a local-only comparison page. Reference renders never enter the app bundle.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const input = path.join(root, ".expo", "refs");
const out = path.join(root, "dist", "review");
if (!fs.existsSync(input))
  throw new Error("Missing local Figma exports in .expo/refs");
fs.mkdirSync(out, { recursive: true });
const layouts = fs.readFileSync(path.join(root, "src/layouts.ts"), "utf8");
const names = JSON.parse(
  layouts.match(/export const names:[^=]+=(\s*\{[\s\S]*?\n\})/)[1],
);
const items = {};
for (const file of fs.readdirSync(input)) {
  if (!file.endsWith(".json")) continue;
  for (const [id, base64] of JSON.parse(
    fs.readFileSync(path.join(input, file), "utf8"),
  )) {
    if (!Number.isInteger(id) || !Object.hasOwn(names, id))
      throw new Error("Unrecognized frame id");
    if (
      !base64 ||
      !fs.existsSync(path.join(root, "src", "screens", id + ".json"))
    )
      continue;
    const png = Buffer.from(base64, "base64");
    if (png.toString("ascii", 1, 4) !== "PNG")
      throw new Error("Expected PNG for " + id);
    fs.writeFileSync(path.join(out, id + ".png"), png);
    items[id] = {
      name: names[id],
      width: png.readUInt32BE(16),
      height: png.readUInt32BE(20),
    };
  }
}
const data = JSON.stringify(items).replaceAll("<", "\\u003c");
for (const [template, target, marker] of [
  ["review.html", "index.html", "/*FRAMES*/"],
  ["audit.html", "audit.html", "__FRAMES__"],
]) {
  const html = fs.readFileSync(path.join(__dirname, template), "utf8");
  fs.writeFileSync(
    path.join(out, target),
    html.replace(marker, () => data),
  );
}
console.log(Object.keys(items).length, "reference frames");

const refs = path.join(root, ".expo", "storyRefs.json");
if (fs.existsSync(refs)) {
  for (const [id, png] of JSON.parse(fs.readFileSync(refs, "utf8"))) {
    if (Number.isInteger(id) && Object.hasOwn(names, id))
      fs.writeFileSync(
        path.join(out, "latest-" + id + ".png"),
        Buffer.from(png, "base64"),
      );
  }
}
fs.copyFileSync(
  path.join(__dirname, "story-review.html"),
  path.join(out, "stories.html"),
);
