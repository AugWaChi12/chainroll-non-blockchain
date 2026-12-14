export type PixelPaletteId = "original" | "gameboy" | "retro8bit" | "cyberpunk";

export interface PixelArtOptions {
  pixelSize: number; // 2..32
  palette: PixelPaletteId;
  dithering: boolean;
}

type RGB = [number, number, number];

export const PIXEL_PALETTES: Record<Exclude<PixelPaletteId, "original">, RGB[]> = {
  gameboy: [
    [15, 56, 15],
    [48, 98, 48],
    [139, 172, 15],
    [155, 188, 15],
  ],
  retro8bit: [
    [0, 0, 0],
    [29, 43, 83],
    [126, 37, 83],
    [0, 135, 81],
    [171, 82, 54],
    [95, 87, 79],
    [194, 195, 199],
    [255, 241, 232],
    [255, 0, 77],
    [255, 163, 0],
    [255, 236, 39],
    [0, 228, 54],
    [41, 173, 255],
    [131, 118, 156],
    [255, 119, 168],
    [255, 204, 170],
  ],
  cyberpunk: [
    [13, 2, 33],
    [38, 20, 71],
    [107, 29, 130],
    [255, 42, 109],
    [5, 217, 232],
    [1, 1, 43],
    [209, 247, 255],
    [255, 211, 25],
  ],
};

export function findNearestColor(r: number, g: number, b: number, palette: RGB[]): RGB {
  let best = palette[0];
  let bestDist = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const [pr, pg, pb] = palette[i];
    const dr = r - pr;
    const dg = g - pg;
    const db = b - pb;
    const dist = dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114;
    if (dist < bestDist) {
      bestDist = dist;
      best = palette[i];
    }
  }
  return best;
}

export function quantizePixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  palette: RGB[],
  dithering: boolean
): void {
  const buf = new Float32Array(data.length);
  for (let i = 0; i < data.length; i++) buf[i] = data[i];

  const addErr = (x: number, y: number, er: number, eg: number, eb: number, weight: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = (y * width + x) * 4;
    buf[idx] += er * weight;
    buf[idx + 1] += eg * weight;
    buf[idx + 2] += eb * weight;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const oldR = buf[idx];
      const oldG = buf[idx + 1];
      const oldB = buf[idx + 2];

      const [nr, ng, nb] = findNearestColor(oldR, oldG, oldB, palette);
      data[idx] = nr;
      data[idx + 1] = ng;
      data[idx + 2] = nb;

      if (dithering) {
        const er = oldR - nr;
        const eg = oldG - ng;
        const eb = oldB - nb;
        addErr(x + 1, y, er, eg, eb, 7 / 16);
        addErr(x - 1, y + 1, er, eg, eb, 3 / 16);
        addErr(x, y + 1, er, eg, eb, 5 / 16);
        addErr(x + 1, y + 1, er, eg, eb, 1 / 16);
      }
    }
  }
}

export function renderPixelArt(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement,
  options: PixelArtOptions,
  maxDimension = 1200
): void {
  const srcW = source.naturalWidth || source.width;
  const srcH = source.naturalHeight || source.height;
  const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
  const outW = Math.max(1, Math.round(srcW * scale));
  const outH = Math.max(1, Math.round(srcH * scale));

  const block = Math.max(2, Math.min(32, Math.round(options.pixelSize)));
  const smallW = Math.max(8, Math.floor(outW / block));
  const smallH = Math.max(8, Math.floor(outH / block));

  const off = document.createElement("canvas");
  off.width = smallW;
  off.height = smallH;
  const octx = off.getContext("2d", { willReadFrequently: true });
  if (!octx) return;

  octx.drawImage(source, 0, 0, smallW, smallH);

  if (options.palette !== "original") {
    const imgData = octx.getImageData(0, 0, smallW, smallH);
    quantizePixels(
      imgData.data,
      smallW,
      smallH,
      PIXEL_PALETTES[options.palette],
      options.dithering
    );
    octx.putImageData(imgData, 0, 0);
  }

  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, outW, outH);
  ctx.drawImage(off, 0, 0, smallW, smallH, 0, 0, outW, outH);
}
