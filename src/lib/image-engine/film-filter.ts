export type FilmPresetId = "portra400" | "fuji400" | "cinestill800t" | "ilfordhp5";

export interface FilmFilterSettings {
  preset: FilmPresetId;
  grain: number;    // 0..100
  warmth: number;   // -50..50
  contrast: number; // 70..160
  fade: number;     // 0..60
  vignette: number; // 0..80
}

export interface FilmPresetMeta {
  id: FilmPresetId;
  name: string;
  subtitle: string;
  defaults: Omit<FilmFilterSettings, "preset">;
}

export const FILM_PRESETS: FilmPresetMeta[] = [
  {
    id: "portra400",
    name: "Kodak Portra 400",
    subtitle: "Warm highlights & soft skin tones",
    defaults: { grain: 26, warmth: 16, contrast: 108, fade: 14, vignette: 20 },
  },
  {
    id: "fuji400",
    name: "Fuji Superia 400",
    subtitle: "Cool emerald shadows & punchy greens",
    defaults: { grain: 24, warmth: -8, contrast: 114, fade: 10, vignette: 18 },
  },
  {
    id: "cinestill800t",
    name: "Cinestill 800T",
    subtitle: "Tungsten cyan nights & warm halation",
    defaults: { grain: 32, warmth: -14, contrast: 122, fade: 12, vignette: 30 },
  },
  {
    id: "ilfordhp5",
    name: "Ilford HP5 (B&W)",
    subtitle: "Classic high-contrast monochrome",
    defaults: { grain: 38, warmth: 0, contrast: 130, fade: 16, vignette: 26 },
  },
];

export function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

export function applyFilmFilterToImageData(
  data: Uint8ClampedArray,
  settings: FilmFilterSettings
): void {
  const { preset, grain, warmth, contrast, fade, vignette: _v } = settings;
  const cFactor = contrast / 100;
  const fadeLift = fade * 0.75;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    // Contrast around midpoint
    r = (r - 128) * cFactor + 128;
    g = (g - 128) * cFactor + 128;
    b = (b - 128) * cFactor + 128;

    // Preset color grading
    if (preset === "portra400") {
      r = r * 1.04 + 8;
      g = g * 1.01 + 3;
      b = b * 0.94 - 4;
    } else if (preset === "fuji400") {
      r = r * 0.96 - 3;
      g = g * 1.04 + 7;
      b = b * 1.03 + 6;
    } else if (preset === "cinestill800t") {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 185) {
        // Warm amber-red halation in bright highlights
        r += 24;
        g += 6;
        b -= 10;
      } else {
        // Tungsten cyan shadow tint
        r -= 8;
        g += 4;
        b += 18;
      }
    } else if (preset === "ilfordhp5") {
      const lum = 0.3 * r + 0.59 * g + 0.11 * b;
      r = lum;
      g = lum;
      b = lum;
    }

    // Warmth adjustment
    if (preset !== "ilfordhp5") {
      r += warmth * 0.85;
      b -= warmth * 0.75;
    }

    // Matte shadow lift (fade)
    if (fadeLift > 0) {
      r = r * (1 - fadeLift / 255) + fadeLift;
      g = g * (1 - fadeLift / 255) + fadeLift;
      b = b * (1 - fadeLift / 255) + fadeLift;
    }

    // Organic grain
    if (grain > 0) {
      const noise = (Math.random() + Math.random() - 1) * grain * 1.15;
      r += noise;
      g += noise;
      b += noise;
    }

    data[i] = clampByte(r);
    data[i + 1] = clampByte(g);
    data[i + 2] = clampByte(b);
  }
}

export function renderFilmFilter(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement | HTMLCanvasElement,
  settings: FilmFilterSettings,
  maxDimension = 1800
): void {
  const srcW = source instanceof HTMLImageElement ? source.naturalWidth || source.width : source.width;
  const srcH = source instanceof HTMLImageElement ? source.naturalHeight || source.height : source.height;
  const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  ctx.drawImage(source, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  applyFilmFilterToImageData(imgData.data, settings);
  ctx.putImageData(imgData, 0, 0);

  // Radial optical vignette
  if (settings.vignette > 0) {
    const strength = (settings.vignette / 100) * 0.72;
    const grad = ctx.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.28,
      w / 2,
      h / 2,
      Math.hypot(w, h) * 0.56
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, `rgba(0,0,0,${strength.toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}
