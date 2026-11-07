import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, describe, expect, it } from "vitest";
import { MAX_EDGE, optimizeImages, outputRelativePath } from "./optimize-images";

describe("outputRelativePath", () => {
  it("keeps the folder, slugifies the name and switches to .webp", () => {
    expect(outputRelativePath(path.join("travel", "ladakh", "Cover Shot.JPG"))).toBe(
      "travel/ladakh/cover-shot.webp",
    );
    expect(outputRelativePath("hero.png")).toBe("hero.webp");
  });
});

describe("optimizeImages", () => {
  let tmp: string;
  afterEach(() => tmp && fs.rmSync(tmp, { recursive: true, force: true }));

  async function original(rel: string, width: number, height: number) {
    const file = path.join(tmp, "src", rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await sharp({ create: { width, height, channels: 3, background: "#336699" } })
      .jpeg()
      .toFile(file);
    return file;
  }

  it("shrinks large images, keeps small ones, and skips unchanged files", async () => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "images-"));
    await original("travel/trip/Big.jpg", 4000, 3000);
    await original("small.jpg", 800, 600);
    const opts = { inputDir: path.join(tmp, "src"), outputDir: path.join(tmp, "out") };

    const first = await optimizeImages(opts);
    expect(first.map((r) => [r.src, r.width, r.height, r.skipped])).toEqual([
      ["/images/small.webp", 800, 600, false],
      ["/images/travel/trip/big.webp", MAX_EDGE, 1500, false],
    ]);
    expect(fs.existsSync(path.join(tmp, "out", "travel", "trip", "big.webp"))).toBe(true);

    const second = await optimizeImages(opts);
    expect(second.every((r) => r.skipped)).toBe(true);
  });

  it("refuses two originals that map to the same output", async () => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "images-"));
    await original("a.jpg", 10, 10);
    await original("A.png", 10, 10);
    await expect(
      optimizeImages({ inputDir: path.join(tmp, "src"), outputDir: path.join(tmp, "out") }),
    ).rejects.toThrow(/would become a\.webp/);
  });
});
