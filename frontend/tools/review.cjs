// Prepare a local-only comparison page. Reference renders never enter the app bundle.
const fs = require("node:fs");
const path = require("node:path");
const geometry = require("../test/figma-frames.json");
const panelSizes = require("../src/overlaySizes.json");
const offsets = require("../src/overlayOffsets.json");

const root = path.resolve(__dirname, "..");
const input = path.resolve(process.argv[2] ?? path.join(root, ".expo", "refs"));
const out = path.join(root, "dist", "review");
if (!fs.existsSync(input)) {
  console.error("Export PNGs from Figma and run npm run review -- <folder>.");
  process.exit(1);
}

const layouts = fs.readFileSync(path.join(root, "src/layouts.ts"), "utf8");
const names = JSON.parse(
  layouts.match(/export const names:[^=]+=(\s*\{[\s\S]*?\n\})/)[1],
);
const canvasWidth = 390;
const canvasHeight = 844;
const photos = new Map();

function addFrame(id, png, source) {
  if (!Number.isInteger(id) || !Object.hasOwn(names, id))
    throw new Error("Unrecognized frame id in " + source + ": " + id);
  if (photos.has(id))
    throw new Error("Duplicate reference for frame " + id + " in " + source);
  if (
    png.length < 24 ||
    png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
    png.toString("ascii", 12, 16) !== "IHDR"
  )
    throw new Error("Expected PNG for frame " + id + " in " + source);

  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (!width || !height) throw new Error("Invalid PNG dimensions in " + source);

  const isFullFrame =
    Math.abs(width / height - canvasWidth / canvasHeight) < 0.005;
  const panel = panelSizes[id] ?? geometry[id];
  const [targetWidth, targetHeight] =
    !isFullFrame && panel ? panel : [canvasWidth, canvasHeight];
  const scale = Math.min(targetWidth / width, targetHeight / height);
  const drawWidth = width * scale;
  const drawHeight = height * scale;
  photos.set(id, {
    png,
    frame: {
      name: names[id],
      x: (canvasWidth - drawWidth) / 2,
      y:
        !isFullFrame && offsets[id] !== undefined
          ? offsets[id] + (targetHeight - drawHeight) / 2
          : (canvasHeight - drawHeight) / 2,
      width: drawWidth,
      height: drawHeight,
    },
  });
}

for (const file of fs.readdirSync(input, { withFileTypes: true })) {
  if (!file.isFile()) continue;
  const filename = path.join(input, file.name);
  if (file.name.endsWith(".json")) {
    for (const [id, base64] of JSON.parse(fs.readFileSync(filename, "utf8"))) {
      if (base64) addFrame(id, Buffer.from(base64, "base64"), file.name);
    }
    continue;
  }
  const match = file.name.match(/^(?:226[-_:])?(\d+)\.png$/i);
  if (match) addFrame(Number(match[1]), fs.readFileSync(filename), file.name);
}
if (!photos.size) throw new Error("No reference frames found in " + input);

fs.mkdirSync(out, { recursive: true });
const items = {};
for (const [id, { png, frame }] of photos) {
  fs.writeFileSync(path.join(out, id + ".png"), png);
  items[id] = frame;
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
console.log(photos.size + "/" + Object.keys(names).length + " Figma frames");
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
