import JSZip from "jszip";

export type CarouselRatio = "4:5" | "1:1";
export type CarouselFitMode = "fill" | "free";
export type CarouselBgColor = "#0a0a0a" | "#ffffff" | "#f6f5f1";

export interface CarouselTransform {
  mode: CarouselFitMode;
  zoom: number; // fill: 1.0..2.5, free: 0.3..2.5
  panX: number; // -1..1 (in fill: slack ratio; in free: fraction of strip width)
  panY: number; // -1..1 (in fill: slack ratio; in free: fraction of strip height)
  bgColor: CarouselBgColor;
}

export const DEFAULT_CAROUSEL_TRANSFORM: CarouselTransform = {
  mode: "free",
  zoom: 1,
  panX: 0,
  panY: 0,
  bgColor: "#0a0a0a",
};

export interface CarouselSliceRect {
  index: number;
  outW: number;
  outH: number;
}

export interface CarouselPlacement {
  totalW: number;
  totalH: number;
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  slideW: number;
  slideH: number;
  count: number;
}

export function computeCarouselPlacement(
  imgW: number,
  imgH: number,
  slideCount: number,
  ratio: CarouselRatio,
  transform: Partial<CarouselTransform> = {}
): CarouselPlacement {
  const count = Math.max(2, Math.min(10, Math.round(slideCount)));
  const slideW = 1080;
  const slideH = ratio === "4:5" ? 1350 : 1080;
  const totalW = slideW * count;
  const totalH = slideH;

  const mode = transform.mode ?? "fill";
  const panX = Math.max(-1, Math.min(1, transform.panX ?? 0));
  const panY = Math.max(-1, Math.min(1, transform.panY ?? 0));

  if (mode === "free") {
    const zoom = Math.max(0.3, Math.min(2.5, transform.zoom ?? 1));
    // Base size fits height nicely while preserving aspect ratio
    const baseScale = Math.min(totalW / imgW, totalH / imgH) * 0.92;
    const drawW = imgW * baseScale * zoom;
    const drawH = imgH * baseScale * zoom;
    // Allow dragging freely across the entire carousel strip
    const drawX = (totalW - drawW) / 2 + panX * (totalW * 0.48);
    const drawY = (totalH - drawH) / 2 + panY * (totalH * 0.48);
    return { totalW, totalH, drawX, drawY, drawW, drawH, slideW, slideH, count };
  }

  // Fill mode: image covers the full strip with zero empty borders
  const zoom = Math.max(1, Math.min(2.5, transform.zoom ?? 1));
  const coverScale = Math.max(totalW / imgW, totalH / imgH) * zoom;
  const drawW = imgW * coverScale;
  const drawH = imgH * coverScale;
  const maxShiftX = Math.max(0, (drawW - totalW) / 2);
  const maxShiftY = Math.max(0, (drawH - totalH) / 2);
  const drawX = (totalW - drawW) / 2 + panX * maxShiftX;
  const drawY = (totalH - drawH) / 2 + panY * maxShiftY;

  return { totalW, totalH, drawX, drawY, drawW, drawH, slideW, slideH, count };
}

export function computeCarouselSlices(
  imgW: number,
  imgH: number,
  slideCount: number,
  ratio: CarouselRatio,
  transform: Partial<CarouselTransform> = {}
): CarouselSliceRect[] {
  const placement = computeCarouselPlacement(imgW, imgH, slideCount, ratio, transform);
  const rects: CarouselSliceRect[] = [];
  for (let i = 0; i < placement.count; i++) {
    rects.push({ index: i, outW: placement.slideW, outH: placement.slideH });
  }
  return rects;
}

export function renderCarouselPreview(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement,
  slideCount: number,
  ratio: CarouselRatio,
  transform: CarouselTransform = DEFAULT_CAROUSEL_TRANSFORM
): CarouselSliceRect[] {
  const iw = source.naturalWidth || source.width;
  const ih = source.naturalHeight || source.height;
  const p = computeCarouselPlacement(iw, ih, slideCount, ratio, transform);

  const maxW = 1120;
  const aspect = p.totalW / p.totalH;
  const previewW = Math.min(maxW, Math.round(380 * aspect));
  const previewH = Math.round(previewW / aspect);
  const scale = previewW / p.totalW;

  canvas.width = previewW;
  canvas.height = previewH;

  const ctx = canvas.getContext("2d");
  if (!ctx) return computeCarouselSlices(iw, ih, slideCount, ratio, transform);

  // Fill studio background
  ctx.fillStyle = transform.bgColor;
  ctx.fillRect(0, 0, previewW, previewH);

  // Draw positioned image
  ctx.drawImage(
    source,
    p.drawX * scale,
    p.drawY * scale,
    p.drawW * scale,
    p.drawH * scale
  );

  // Draw subtle editorial cut guides + slide number badges
  ctx.save();
  const stepX = previewW / p.count;
  for (let i = 1; i < p.count; i++) {
    const x = Math.round(i * stepX) + 0.5;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, previewH);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, previewH);
    ctx.stroke();
  }

  ctx.setLineDash([]);
  ctx.font = "600 12px monospace";
  for (let i = 0; i < p.count; i++) {
    const bx = i * stepX + 10;
    const by = 10;
    ctx.fillStyle = "rgba(10, 10, 10, 0.72)";
    ctx.fillRect(bx, by, 26, 20);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(i + 1).padStart(2, "0"), bx + 5, by + 14);
  }
  ctx.restore();

  return computeCarouselSlices(iw, ih, slideCount, ratio, transform);
}

export function renderSingleCarouselSlide(
  source: HTMLImageElement,
  slideIndex: number,
  slideCount: number,
  ratio: CarouselRatio,
  transform: CarouselTransform,
  targetW?: number
): HTMLCanvasElement {
  const iw = source.naturalWidth || source.width;
  const ih = source.naturalHeight || source.height;
  const p = computeCarouselPlacement(iw, ih, slideCount, ratio, transform);

  const outW = targetW ?? p.slideW;
  const outH = Math.round((outW * p.slideH) / p.slideW);
  const scale = outW / p.slideW;

  const c = document.createElement("canvas");
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  ctx.fillStyle = transform.bgColor;
  ctx.fillRect(0, 0, outW, outH);

  const slideOffsetX = slideIndex * p.slideW;
  ctx.drawImage(
    source,
    (p.drawX - slideOffsetX) * scale,
    p.drawY * scale,
    p.drawW * scale,
    p.drawH * scale
  );

  return c;
}

export async function buildCarouselZip(
  source: HTMLImageElement,
  slideCount: number,
  ratio: CarouselRatio,
  transform: CarouselTransform
): Promise<Blob> {
  const zip = new JSZip();
  const count = Math.max(2, Math.min(10, Math.round(slideCount)));
  for (let i = 0; i < count; i++) {
    const slideCanvas = renderSingleCarouselSlide(source, i, count, ratio, transform);
    const dataUrl = slideCanvas.toDataURL("image/png");
    const base64 = dataUrl.split(",")[1];
    const name = `chainroll-slide-${String(i + 1).padStart(2, "0")}.png`;
    zip.file(name, base64, { base64: true });
  }
  return zip.generateAsync({ type: "blob" });
}
