export interface ExtractedColor {
  hex: string;
  rgb: string;
  r: number;
  g: number;
  b: number;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114);
}

export function extractColorsFromPixels(
  data: Uint8ClampedArray,
  count = 6
): ExtractedColor[] {
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    const entry = buckets.get(key);
    if (entry) {
      entry.r += r;
      entry.g += g;
      entry.b += b;
      entry.n += 1;
    } else {
      buckets.set(key, { r, g, b, n: 1 });
    }
  }

  const ranked = Array.from(buckets.values())
    .sort((a, b) => b.n - a.n)
    .map((b) => [Math.round(b.r / b.n), Math.round(b.g / b.n), Math.round(b.b / b.n)] as [number, number, number]);

  const picked: [number, number, number][] = [];
  for (const threshold of [46, 30, 18, 0]) {
    for (const c of ranked) {
      if (picked.length >= count) break;
      const distinct = picked.every((p) => colorDistance(p, c) >= threshold);
      if (distinct) picked.push(c);
    }
    if (picked.length >= count) break;
  }

  return picked.slice(0, count).map(([r, g, b]) => ({
    r,
    g,
    b,
    hex: rgbToHex(r, g, b),
    rgb: `rgb(${r}, ${g}, ${b})`,
  }));
}

export function extractPaletteFromImage(
  source: HTMLImageElement,
  count = 6
): ExtractedColor[] {
  const c = document.createElement("canvas");
  const w = 140;
  const h = Math.max(1, Math.round(((source.naturalHeight || source.height) * w) / (source.naturalWidth || source.width)));
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(source, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  return extractColorsFromPixels(data, count);
}

export function formatTailwindTheme(colors: ExtractedColor[]): string {
  const lines = colors.map((c, idx) => `  --color-palette-${idx + 1}: ${c.hex};`);
  return `@theme {\n${lines.join("\n")}\n}`;
}

export function renderPaletteCard(
  source: HTMLImageElement,
  colors: ExtractedColor[]
): HTMLCanvasElement {
  const cardW = 1200;
  const photoH = 740;
  const pad = 48;
  const swatchAreaH = 220;
  const cardH = pad + photoH + 32 + swatchAreaH + pad;

  const canvas = document.createElement("canvas");
  canvas.width = cardW;
  canvas.height = cardH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Warm studio paper card
  ctx.fillStyle = "#faf8f5";
  ctx.fillRect(0, 0, cardW, cardH);

  // Cropped photo
  const iw = source.naturalWidth || source.width;
  const ih = source.naturalHeight || source.height;
  const targetW = cardW - pad * 2;
  const scale = Math.max(targetW / iw, photoH / ih);
  const sw = iw * scale;
  const sh = ih * scale;

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, targetW, photoH);
  ctx.clip();
  ctx.drawImage(source, pad + (targetW - sw) / 2, pad + (photoH - sh) / 2, sw, sh);
  ctx.restore();

  // Swatches row
  const count = Math.max(1, colors.length);
  const gap = 18;
  const swatchW = (targetW - gap * (count - 1)) / count;
  const swatchY = pad + photoH + 32;

  colors.forEach((c, i) => {
    const sx = pad + i * (swatchW + gap);
    ctx.fillStyle = c.hex;
    ctx.fillRect(sx, swatchY, swatchW, 136);

    ctx.fillStyle = "#181715";
    ctx.font = "bold 20px monospace";
    ctx.fillText(c.hex, sx, swatchY + 170);
  });

  // Footer credit
  ctx.fillStyle = "#7a746b";
  ctx.font = "600 18px sans-serif";
  ctx.fillText("chainroll.art — Color Palette Card", pad, cardH - 20);

  return canvas;
}
