import assert from "node:assert/strict";
import test from "node:test";
import {
  computeCarouselPlacement,
  computeCarouselSlices,
} from "../src/lib/image-engine/ig-carousel.ts";
import {
  extractColorsFromPixels,
  formatTailwindTheme,
  rgbToHex,
} from "../src/lib/image-engine/color-palette.ts";
import { findNearestColor, PIXEL_PALETTES } from "../src/lib/image-engine/pixel-art.ts";
import { computeVideoDurationMs } from "../src/lib/image-engine/film-video.ts";
import { computeIgGridTiles } from "../src/lib/image-engine/ig-grid.ts";
import { TOOLS, getToolBySlug } from "../src/data/tools.ts";

test("TOOLS registry contains all 8 tools with valid SEO metadata", () => {
  assert.equal(TOOLS.length, 8);
  for (const slug of [
    "film-filter",
    "film-strip",
    "pixel-art",
    "ig-carousel",
    "color-palette",
    "polaroid-frame",
    "ig-grid",
    "halftone-maker",
  ]) {
    const tool = getToolBySlug(slug);
    assert.ok(tool, `Missing tool ${slug}`);
    assert.ok(tool.faqs.length >= 3, `Tool ${slug} should have >= 3 FAQs`);
  }
});

test("computeCarouselPlacement supports both free canvas and fill strip pan/zoom", () => {
  const freeCenter = computeCarouselPlacement(1000, 1500, 3, "4:5", {
    mode: "free",
    zoom: 1,
    panX: 0,
    panY: 0,
  });
  const freeRight = computeCarouselPlacement(1000, 1500, 3, "4:5", {
    mode: "free",
    zoom: 1,
    panX: 0.5,
    panY: -0.5,
  });
  assert.ok(freeRight.drawX > freeCenter.drawX);
  assert.ok(freeRight.drawY < freeCenter.drawY);

  const slices = computeCarouselSlices(3000, 1000, 4, "4:5", { mode: "fill", zoom: 1.4 });
  assert.equal(slices.length, 4);
  assert.equal(slices[0].outW, 1080);
  assert.equal(slices[0].outH, 1350);

  const sq = computeCarouselSlices(2000, 1000, 2, "1:1");
  assert.equal(sq[0].outW, 1080);
  assert.equal(sq[0].outH, 1080);
});

test("extractColorsFromPixels returns distinct HEX colors and valid Tailwind snippet", () => {
  const pixels = new Uint8ClampedArray([
    240, 20, 20, 255,
    240, 20, 20, 255,
    20, 200, 40, 255,
    20, 40, 220, 255,
  ]);
  const colors = extractColorsFromPixels(pixels, 3);
  assert.equal(colors.length, 3);
  assert.equal(rgbToHex(255, 128, 0), "#FF8000");
  const tw = formatTailwindTheme(colors);
  assert.ok(tw.includes("@theme {"));
  assert.ok(tw.includes("--color-palette-1:"));
});

test("findNearestColor maps RGB to closest GameBoy palette color", () => {
  const dark = findNearestColor(5, 10, 5, PIXEL_PALETTES.gameboy);
  assert.deepEqual(dark, PIXEL_PALETTES.gameboy[0]);
  const light = findNearestColor(240, 250, 210, PIXEL_PALETTES.gameboy);
  assert.deepEqual(light, PIXEL_PALETTES.gameboy[3]);
});

test("computeVideoDurationMs scales smoothly with frame count and speed", () => {
  const slowRoll = computeVideoDurationMs(4, "rolling", "slow");
  const fastRoll = computeVideoDurationMs(4, "rolling", "fast");
  assert.ok(slowRoll > fastRoll);
  const cutDur = computeVideoDurationMs(4, "framecut", "medium");
  assert.ok(cutDur >= 4000);
});

test("computeIgGridTiles produces 9 tiles with bottom-right Post #1 order", () => {
  const tiles = computeIgGridTiles(1800, 1800, 3);
  assert.equal(tiles.length, 9);
  // Top-left (row 0, col 0) is posted last (#9); bottom-right (row 2, col 2) is Post #1
  assert.equal(tiles[0].postOrder, 9);
  assert.equal(tiles[8].postOrder, 1);
  assert.equal(tiles[0].outSize, 1080);
});
