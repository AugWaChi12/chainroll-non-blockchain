import {
  applyFilmFilterToImageData,
  FILM_PRESETS,
  type FilmPresetId,
} from "./film-filter.ts";

export type FilmStripOrientation = "vertical" | "horizontal";

export interface FilmStripOptions {
  orientation: FilmStripOrientation;
  edgeLabel: string;
  showDateStamp: boolean;
  dateText: string;
  filmPreset: FilmPresetId | "none";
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

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.max(w / iw, h / ih);
  const sw = iw * scale;
  const sh = ih * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - sw) / 2, y + (h - sh) / 2, sw, sh);
  ctx.restore();
}

export function renderFilmStrip(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  options: FilmStripOptions
): void {
  if (images.length === 0) return;

  const count = Math.min(6, Math.max(1, images.length));
  const isVertical = options.orientation === "vertical";

  const frameW = isVertical ? 640 : 420;
  const frameH = isVertical ? 430 : 300;
  const gap = 26;
  const railSize = 78;
  const outerPad = 36;

  const totalW = isVertical
    ? frameW + railSize * 2
    : outerPad * 2 + count * frameW + (count - 1) * gap;
  const totalH = isVertical
    ? outerPad * 2 + count * frameH + (count - 1) * gap
    : frameH + railSize * 2;

  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  // Film base
  ctx.fillStyle = "#121110";
  ctx.fillRect(0, 0, totalW, totalH);

  // Sprocket holes
  ctx.fillStyle = "#ece9e2";
  if (isVertical) {
    const holeW = 28;
    const holeH = 20;
    const step = 46;
    for (let y = 18; y < totalH - holeH - 12; y += step) {
      drawRoundedRect(ctx, 18, y, holeW, holeH, 4);
      drawRoundedRect(ctx, totalW - 18 - holeW, y, holeW, holeH, 4);
    }
  } else {
    const holeW = 20;
    const holeH = 28;
    const step = 46;
    for (let x = 18; x < totalW - holeW - 12; x += step) {
      drawRoundedRect(ctx, x, 16, holeW, holeH, 4);
      drawRoundedRect(ctx, x, totalH - 16 - holeH, holeW, holeH, 4);
    }
  }

  const presetMeta =
    options.filmPreset !== "none"
      ? FILM_PRESETS.find((p) => p.id === options.filmPreset)
      : undefined;

  for (let i = 0; i < count; i++) {
    const fx = isVertical ? railSize : outerPad + i * (frameW + gap);
    const fy = isVertical ? outerPad + i * (frameH + gap) : railSize;

    drawCoverImage(ctx, images[i], fx, fy, frameW, frameH);

    if (presetMeta) {
      const data = ctx.getImageData(fx, fy, frameW, frameH);
      applyFilmFilterToImageData(data.data, {
        preset: presetMeta.id,
        ...presetMeta.defaults,
      });
      ctx.putImageData(data, fx, fy);
    }

    // Quartz date stamp
    if (options.showDateStamp && options.dateText.trim()) {
      ctx.save();
      ctx.font = "bold 20px monospace";
      ctx.fillStyle = "rgba(255, 118, 36, 0.92)";
      ctx.shadowColor = "rgba(255, 80, 0, 0.7)";
      ctx.shadowBlur = 6;
      const metrics = ctx.measureText(options.dateText);
      ctx.fillText(options.dateText, fx + frameW - metrics.width - 18, fy + frameH - 18);
      ctx.restore();
    }

    // Edge markings per frame
    ctx.save();
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 14px monospace";
    const frameTag = `${String(i + 1).padStart(2, "0")}A`;
    if (isVertical) {
      ctx.translate(totalW - 54, fy + frameH / 2);
      ctx.rotate(Math.PI / 2);
      ctx.fillText(`${options.edgeLabel || "CHAINROLL 400"}   ${frameTag}`, -70, 0);
    } else {
      ctx.fillText(options.edgeLabel || "CHAINROLL 400", fx + 4, 62);
      ctx.fillText(frameTag, fx + frameW - 36, totalH - 50);
    }
    ctx.restore();
  }
}
