import {
  applyFilmFilterToImageData,
  FILM_PRESETS,
  type FilmPresetId,
} from "./film-filter.ts";
import { renderFilmStrip, type FilmStripOptions } from "./film-strip.ts";

export type FilmVideoStyle = "rolling" | "framecut";
export type FilmVideoAspect = "9:16" | "16:9";
export type FilmVideoSpeed = "slow" | "medium" | "fast";

export interface FilmVideoOptions {
  style: FilmVideoStyle;
  aspect: FilmVideoAspect;
  speed: FilmVideoSpeed;
  edgeLabel: string;
  showDateStamp: boolean;
  dateText: string;
  filmPreset: FilmPresetId | "none";
}

export function computeVideoDurationMs(
  frameCount: number,
  style: FilmVideoStyle,
  speed: FilmVideoSpeed
): number {
  const n = Math.max(1, Math.min(6, Math.round(frameCount)));
  if (style === "rolling") {
    const secPerFrame = speed === "slow" ? 2.2 : speed === "medium" ? 1.45 : 0.95;
    return Math.round(Math.max(4, n * secPerFrame) * 1000);
  }
  // Frame Cut: 2 full loops for punchy Reels/TikTok feel
  const secPerCut = speed === "slow" ? 1.15 : speed === "medium" ? 0.72 : 0.42;
  return Math.round(n * 2 * secPerCut * 1000);
}

export function pickSupportedVideoMime(): { mimeType: string; ext: "mp4" | "webm" } {
  if (typeof MediaRecorder === "undefined") {
    return { mimeType: "video/webm", ext: "webm" };
  }
  const candidates: Array<{ mimeType: string; ext: "mp4" | "webm" }> = [
    { mimeType: "video/mp4;codecs=avc1.42E01E", ext: "mp4" },
    { mimeType: "video/mp4", ext: "mp4" },
    { mimeType: "video/webm;codecs=vp9", ext: "webm" },
    { mimeType: "video/webm;codecs=vp8", ext: "webm" },
    { mimeType: "video/webm", ext: "webm" },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return { mimeType: "video/webm", ext: "webm" };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

function preRenderGradedFrames(
  images: HTMLImageElement[],
  targetW: number,
  targetH: number,
  filmPreset: FilmPresetId | "none"
): HTMLCanvasElement[] {
  const presetMeta =
    filmPreset !== "none"
      ? FILM_PRESETS.find((p) => p.id === filmPreset)
      : undefined;

  return images.slice(0, 6).map((img) => {
    const c = document.createElement("canvas");
    c.width = targetW;
    c.height = targetH;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return c;

    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const scale = Math.max(targetW / iw, targetH / ih);
    const sw = iw * scale;
    const sh = ih * scale;
    ctx.drawImage(img, (targetW - sw) / 2, (targetH - sh) / 2, sw, sh);

    if (presetMeta) {
      const data = ctx.getImageData(0, 0, targetW, targetH);
      applyFilmFilterToImageData(data.data, {
        preset: presetMeta.id,
        ...presetMeta.defaults,
      });
      ctx.putImageData(data, 0, 0);
    }
    return c;
  });
}

export interface PreparedFilmVideoAssets {
  width: number;
  height: number;
  durationMs: number;
  stripCanvas: HTMLCanvasElement;
  cutFrames: HTMLCanvasElement[];
}

export function prepareFilmVideoAssets(
  images: HTMLImageElement[],
  options: FilmVideoOptions,
  resolution: "preview" | "export" = "preview"
): PreparedFilmVideoAssets {
  const isVertical = options.aspect === "9:16";
  const width =
    resolution === "export" ? (isVertical ? 720 : 1280) : isVertical ? 360 : 640;
  const height =
    resolution === "export" ? (isVertical ? 1280 : 720) : isVertical ? 640 : 360;

  const stripCanvas = document.createElement("canvas");
  const stripOpts: FilmStripOptions = {
    orientation: isVertical ? "vertical" : "horizontal",
    edgeLabel: options.edgeLabel,
    showDateStamp: options.showDateStamp,
    dateText: options.dateText,
    filmPreset: options.filmPreset,
  };
  renderFilmStrip(stripCanvas, images, stripOpts);

  const framePadX = Math.round(width * (isVertical ? 0.11 : 0.08));
  const framePadY = Math.round(height * (isVertical ? 0.14 : 0.13));
  const cutW = width - framePadX * 2;
  const cutH = height - framePadY * 2;
  const cutFrames = preRenderGradedFrames(images, cutW, cutH, options.filmPreset);

  const durationMs = computeVideoDurationMs(images.length, options.style, options.speed);

  return { width, height, durationMs, stripCanvas, cutFrames };
}

function drawSubtleFlicker(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number
) {
  // Subtle analog projector brightness flicker & dust specks
  const alpha = 0.015 + Math.abs(Math.sin(seed * 19.7)) * 0.025;
  ctx.fillStyle = `rgba(255, 244, 225, ${alpha.toFixed(3)})`;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  for (let i = 0; i < 6; i++) {
    const px = ((Math.sin(seed * (i + 3) * 43.1) * 0.5 + 0.5) * w) | 0;
    const py = ((Math.cos(seed * (i + 7) * 29.3) * 0.5 + 0.5) * h) | 0;
    ctx.fillRect(px, py, 1.5, 1.5);
  }
}

export function drawFilmVideoFrame(
  ctx: CanvasRenderingContext2D,
  assets: PreparedFilmVideoAssets,
  options: FilmVideoOptions,
  progress: number // 0..1
): void {
  const { width: w, height: h, stripCanvas, cutFrames } = assets;
  const isVertical = options.aspect === "9:16";
  const p = ((progress % 1) + 1) % 1;

  ctx.fillStyle = "#0b0a0a";
  ctx.fillRect(0, 0, w, h);

  if (options.style === "rolling") {
    const jitter = Math.sin(p * Math.PI * 36) * 0.7;
    if (isVertical) {
      const targetW = w * 0.86;
      const scale = targetW / stripCanvas.width;
      const drawW = targetW;
      const drawH = stripCanvas.height * scale;
      const dx = (w - drawW) / 2 + jitter;
      const offsetY = -(p * drawH);

      // Tile twice for seamless infinite scroll
      ctx.drawImage(stripCanvas, dx, offsetY, drawW, drawH);
      ctx.drawImage(stripCanvas, dx, offsetY + drawH - 2, drawW, drawH);
    } else {
      const targetH = h * 0.78;
      const scale = targetH / stripCanvas.height;
      const drawH = targetH;
      const drawW = stripCanvas.width * scale;
      const dy = (h - drawH) / 2 + jitter;
      const offsetX = -(p * drawW);

      ctx.drawImage(stripCanvas, offsetX, dy, drawW, drawH);
      ctx.drawImage(stripCanvas, offsetX + drawW - 2, dy, drawW, drawH);
    }
    drawSubtleFlicker(ctx, w, h, p);
    return;
  }

  // Style 2: Frame Cut (rhythmic 35mm cut + warm light-leak shutter flash)
  const totalCuts = cutFrames.length * 2;
  const exactPos = p * totalCuts;
  const cutIdx = Math.floor(exactPos) % cutFrames.length;
  const localT = exactPos - Math.floor(exactPos);
  const frameCanvas = cutFrames[cutIdx];

  const fx = Math.round((w - frameCanvas.width) / 2);
  const fy = Math.round((h - frameCanvas.height) / 2);

  // Authentic sprocket rails around the frame
  ctx.fillStyle = "#141312";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#eae6de";

  if (isVertical) {
    const holeW = Math.round(w * 0.042);
    const holeH = Math.round(w * 0.028);
    const step = Math.round(w * 0.072);
    const leftX = Math.round(fx * 0.3);
    const rightX = w - leftX - holeW;
    for (let y = 14; y < h - holeH - 10; y += step) {
      drawRoundedRect(ctx, leftX, y, holeW, holeH, 3);
      drawRoundedRect(ctx, rightX, y, holeW, holeH, 3);
    }
  } else {
    const holeW = Math.round(h * 0.028);
    const holeH = Math.round(h * 0.042);
    const step = Math.round(h * 0.072);
    const topY = Math.round(fy * 0.28);
    const botY = h - topY - holeH;
    for (let x = 14; x < w - holeW - 10; x += step) {
      drawRoundedRect(ctx, x, topY, holeW, holeH, 3);
      drawRoundedRect(ctx, x, botY, holeW, holeH, 3);
    }
  }

  // Subtle Ken Burns micro-zoom inside each cut (1.00 -> 1.03)
  const zoom = 1 + localT * 0.03;
  const zw = frameCanvas.width * zoom;
  const zh = frameCanvas.height * zoom;
  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, frameCanvas.width, frameCanvas.height);
  ctx.clip();
  ctx.drawImage(
    frameCanvas,
    fx - (zw - frameCanvas.width) / 2,
    fy - (zh - frameCanvas.height) / 2,
    zw,
    zh
  );

  // Quartz date stamp
  if (options.showDateStamp && options.dateText.trim()) {
    const fontSize = Math.max(13, Math.round(w * 0.032));
    ctx.font = `bold ${fontSize}px monospace`;
    ctx.fillStyle = "rgba(255, 118, 36, 0.94)";
    ctx.shadowColor = "rgba(255, 80, 0, 0.7)";
    ctx.shadowBlur = 5;
    const tw = ctx.measureText(options.dateText).width;
    ctx.fillText(
      options.dateText,
      fx + frameCanvas.width - tw - 14,
      fy + frameCanvas.height - 14
    );
  }
  ctx.restore();

  // Edge label & frame counter
  ctx.fillStyle = "#f59e0b";
  const edgeFont = Math.max(11, Math.round(Math.min(w, h) * 0.022));
  ctx.font = `bold ${edgeFont}px monospace`;
  const frameTag = `${String(cutIdx + 1).padStart(2, "0")}A`;
  ctx.fillText(options.edgeLabel || "CHAINROLL 400", fx, fy - 12);
  ctx.fillText(frameTag, fx + frameCanvas.width - edgeFont * 2.2, fy + frameCanvas.height + edgeFont + 8);

  // Warm analog shutter light-leak flash on cut entry
  if (localT < 0.16) {
    const flashAlpha = (1 - localT / 0.16) * 0.42;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, `rgba(255, 130, 50, ${flashAlpha.toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(255, 220, 170, ${(flashAlpha * 0.6).toFixed(3)})`);
    grad.addColorStop(1, "rgba(255, 90, 30, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  drawSubtleFlicker(ctx, w, h, p);
}

export async function recordFilmVideo(
  images: HTMLImageElement[],
  options: FilmVideoOptions,
  onProgress?: (pct: number) => void
): Promise<{ blob: Blob; ext: "mp4" | "webm"; mimeType: string }> {
  const assets = prepareFilmVideoAssets(images, options, "export");
  const canvas = document.createElement("canvas");
  canvas.width = assets.width;
  canvas.height = assets.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  const { mimeType, ext } = pickSupportedVideoMime();
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 5_000_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const done = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    recorder.onerror = () => reject(new Error("Video recording failed."));
  });

  drawFilmVideoFrame(ctx, assets, options, 0);
  recorder.start(100);

  const start = performance.now();
  const duration = assets.durationMs;

  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      drawFilmVideoFrame(ctx, assets, options, progress);
      onProgress?.(Math.round(progress * 100));
      if (elapsed < duration) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(tick);
  });

  recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  const blob = await done;
  onProgress?.(100);
  return { blob, ext, mimeType };
}
