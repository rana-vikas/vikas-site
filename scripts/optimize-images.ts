// Resizes originals from images-src/ into web-ready WebP files in public/images/.
//
//   npm run images            convert new or changed originals
//   npm run images -- --force re-convert everything
//
// images-src/travel/ladakh-2026/cover.jpg  ->  public/images/travel/ladakh-2026/cover.webp
//
// images-src/ is gitignored — keep your originals in your photo library
// (e.g. Immich) and treat this folder as a scratch inbox. Only the resized
// output in public/images/ is committed. Metadata (EXIF, including GPS
// location) is stripped from the output; camera details for the lightbox go
// in content/photography.json by hand.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

export const MAX_EDGE = 2000; // px, longest side
export const QUALITY = 80;
export const INPUT_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"]);

export type Converted = {
  src: string; // path to use in content files, e.g. "/images/travel/x/cover.webp"
  width: number;
  height: number;
  bytes: number;
  skipped: boolean;
};

// "travel/ladakh/Cover Shot.JPG" -> "travel/ladakh/cover-shot.webp"
export function outputRelativePath(inputRelative: string): string {
  const parsed = path.posix.parse(inputRelative.split(path.sep).join("/"));
  const name = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!name) throw new Error(`Can't derive a file name from "${inputRelative}"`);
  return path.posix.join(parsed.dir, `${name}.webp`);
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return INPUT_EXTENSIONS.has(path.extname(entry.name).toLowerCase()) ? [full] : [];
  });
}

export async function optimizeImages({
  inputDir,
  outputDir,
  force = false,
}: {
  inputDir: string;
  outputDir: string;
  force?: boolean;
}): Promise<Converted[]> {
  const results: Converted[] = [];
  const seen = new Map<string, string>();

  for (const input of walk(inputDir).sort()) {
    const rel = outputRelativePath(path.relative(inputDir, input));
    const clash = seen.get(rel);
    if (clash) {
      throw new Error(`Both "${clash}" and "${input}" would become ${rel} — rename one.`);
    }
    seen.set(rel, input);

    const output = path.join(outputDir, rel);
    const upToDate =
      !force && fs.existsSync(output) && fs.statSync(output).mtimeMs >= fs.statSync(input).mtimeMs;

    let width: number;
    let height: number;
    if (upToDate) {
      // Read from a buffer, not the path, so no file handle is left open (Windows locks).
      ({ width = 0, height = 0 } = await sharp(fs.readFileSync(output)).metadata());
    } else {
      fs.mkdirSync(path.dirname(output), { recursive: true });
      const webp = await sharp(fs.readFileSync(input))
        .rotate() // apply the camera's orientation before metadata is dropped
        .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toBuffer({ resolveWithObject: true });
      fs.writeFileSync(output, webp.data);
      ({ width, height } = webp.info);
    }

    results.push({
      src: `/images/${rel}`,
      width,
      height,
      bytes: fs.statSync(output).size,
      skipped: upToDate,
    });
  }

  return results;
}

async function main() {
  const root = process.cwd();
  const inputDir = path.join(root, "images-src");
  const outputDir = path.join(root, "public", "images");
  const force = process.argv.includes("--force");

  if (!fs.existsSync(inputDir)) {
    console.log(`Nothing to do: put originals in ${path.relative(root, inputDir)}/<section>/... first.`);
    return;
  }

  const results = await optimizeImages({ inputDir, outputDir, force });
  if (results.length === 0) {
    console.log("No images found in images-src/.");
    return;
  }

  for (const r of results) {
    const status = r.skipped ? "up to date" : `${Math.round(r.bytes / 1024)} KB`;
    console.log(`${r.skipped ? " " : "✓"} ${r.src}  ${r.width}x${r.height}  ${status}`);
  }

  const fresh = results.filter((r) => !r.skipped);
  if (fresh.length > 0) {
    console.log("\nPaste into content/*.json (add an alt text):");
    for (const r of fresh) {
      console.log(`  { "src": "${r.src}", "width": ${r.width}, "height": ${r.height}, "alt": "" }`);
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
