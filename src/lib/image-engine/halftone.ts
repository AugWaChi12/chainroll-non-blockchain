export type HalftoneThemeId = "newsprint" | "risored" | "cobalt" | "forest";

export interface HalftoneTheme {
  id: HalftoneThemeId;
  name: string;
  ink: string;
  paper: string;
}

export const HALFTONE_THEMES: HalftoneTheme[] = [
  { id: "newsprint", name: "Newsprint Ink", ink: "#141414", paper: "#f2efe8" },
  { id: "risored", name: "Risograph Red", ink: "#e03e2d", paper: "#faf5eb" },
  { id: "cobalt", name: "Cobalt Zine", ink: "#1d4ed8", paper: "#f4f6fb" },
  { id: "forest", name: "Forest Press", ink: "#14532d", paper: "#f3f6ef" },
];

export interface HalftoneOptions {
  dotSpacing: number; // 5..20 px
  contrast: number;   // 80..180 %
  theme: HalftoneThemeId;
  invert: boolean;
}

export function renderHalftone(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement,
  options: HalftoneOptions,
  maxDimension = 1200
): void {
  const srcW = source.naturalWidth || source.width;
  const srcH = source.naturalHeight || source.height;
  const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));

  // Sample source onto offscreen canvas
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d", { willReadFrequently: true });
  if (!octx) return;
  octx.drawImage(source, 0, 0, w, h);
  const pixels = octx.getImageData(0, 0, w, h).data;

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const theme =
    HALFTONE_THEMES.find((t) => t.id === options.theme) ?? HALFTONE_THEMES[0];
  const paper = options.invert ? theme.ink : theme.paper;
  const ink = options.invert ? theme.paper : theme.ink;

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = ink;

  const step = Math.max(5, Math.min(20, Math.round(options.dotSpacing)));
  const cFactor = options.contrast / 100;
  const maxR = step * 0.56;

  for (let y = Math.floor(step / 2); y < h; y += step) {
    // Stagger odd rows like authentic 45-degree halftone screens
    const rowOffset = (Math.floor(y / step) % 2) * (step * 0.5);
    for (let x = Math.floor(rowOffset + step / 2); x < w; x += step) {
      const ix = Math.min(w - 1, Math.round(x));
      const iy = Math.min(h - 1, Math.round(y));
      const idx = (iy * w + ix) * 4;
      let lum = (0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]) / 255;
      lum = Math.max(0, Math.min(1, (lum - 0.5) * cFactor + 0.5));

      const darkness = 1 - lum;
      const r = darkness * maxR;
      if (r > 0.45) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
