import {
  applyFilmFilterToImageData,
  FILM_PRESETS,
  type FilmPresetId,
} from "./film-filter.ts";

export type PolaroidFormat = "polaroid600" | "instaxMini";
export type PolaroidPaper = "#faf8f3" | "#ffffff" | "#151517";

export interface PolaroidOptions {
  format: PolaroidFormat;
  paperColor: PolaroidPaper;
  caption: string;
  dateText: string;
  filmPreset: FilmPresetId | "none";
}

export function renderPolaroid(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement,
  options: PolaroidOptions
): void {
  const isMini = options.format === "instaxMini";
  const cardW = isMini ? 920 : 1080;
  const sidePad = isMini ? 68 : 72;
  const topPad = isMini ? 72 : 76;
  const winW = cardW - sidePad * 2;
  const winH = isMini ? Math.round(winW * 1.32) : winW;
  const chinH = isMini ? 220 : 250;
  const cardH = topPad + winH + chinH;

  canvas.width = cardW;
  canvas.height = cardH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  const isDarkPaper = options.paperColor === "#151517";

  // Paper body
  ctx.fillStyle = options.paperColor;
  ctx.fillRect(0, 0, cardW, cardH);

  // Subtle archival paper grain
  ctx.fillStyle = isDarkPaper ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.02)";
  for (let i = 0; i < 900; i++) {
    const px = ((i * 7919) % cardW);
    const py = ((i * 104729) % cardH);
    ctx.fillRect(px, py, 2, 2);
  }

  // Draw cover-cropped photo inside window
  const iw = source.naturalWidth || source.width;
  const ih = source.naturalHeight || source.height;
  const scale = Math.max(winW / iw, winH / ih);
  const sw = iw * scale;
  const sh = ih * scale;

  ctx.save();
  ctx.beginPath();
  ctx.rect(sidePad, topPad, winW, winH);
  ctx.clip();
  ctx.drawImage(source, sidePad + (winW - sw) / 2, topPad + (winH - sh) / 2, sw, sh);
  ctx.restore();

  // Optional film tone on the photo window only
  if (options.filmPreset !== "none") {
    const presetMeta = FILM_PRESETS.find((p) => p.id === options.filmPreset);
    if (presetMeta) {
      const data = ctx.getImageData(sidePad, topPad, winW, winH);
      applyFilmFilterToImageData(data.data, {
        preset: presetMeta.id,
        ...presetMeta.defaults,
      });
      ctx.putImageData(data, sidePad, topPad);
    }
  }

  // Crisp subtle inner recessed border around photo window
  ctx.strokeStyle = isDarkPaper ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)";
  ctx.lineWidth = 2;
  ctx.strokeRect(sidePad, topPad, winW, winH);

  // Bottom chin caption & date
  const textColor = isDarkPaper ? "#f4f4f5" : "#22201d";
  const mutedColor = isDarkPaper ? "#8a8a96" : "#7c776e";
  const chinCenterY = topPad + winH + chinH * 0.46;

  if (options.caption.trim()) {
    ctx.fillStyle = textColor;
    ctx.font = "italic 46px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(options.caption.trim(), cardW / 2, chinCenterY);
  }

  if (options.dateText.trim()) {
    ctx.fillStyle = mutedColor;
    ctx.font = "500 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText(
      options.dateText.trim(),
      cardW / 2,
      options.caption.trim() ? chinCenterY + 52 : chinCenterY + 10
    );
  }
  ctx.textAlign = "start";
}
