import JSZip from "jszip";

export type GridRows = 1 | 2 | 3;

export interface GridTileRect {
  row: number;
  col: number;
  postOrder: number; // 1 = bottom-right (upload first on IG)
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  outSize: number;
}

export function computeIgGridTiles(
  imgW: number,
  imgH: number,
  rows: GridRows
): GridTileRect[] {
  const cols = 3;
  const totalTiles = rows * cols;
  const targetAspect = cols / rows;
  const srcAspect = imgW / imgH;

  let cropW = imgW;
  let cropH = imgH;
  let cropX = 0;
  let cropY = 0;

  if (srcAspect > targetAspect) {
    cropW = imgH * targetAspect;
    cropX = (imgW - cropW) / 2;
  } else {
    cropH = imgW / targetAspect;
    cropY = (imgH - cropH) / 2;
  }

  const tileW = cropW / cols;
  const tileH = cropH / rows;
  const tiles: GridTileRect[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const visualIdx = r * cols + c;
      tiles.push({
        row: r,
        col: c,
        postOrder: totalTiles - visualIdx,
        sx: cropX + c * tileW,
        sy: cropY + r * tileH,
        sw: tileW,
        sh: tileH,
        outSize: 1080,
      });
    }
  }

  return tiles;
}

export function renderGridPreview(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement,
  rows: GridRows
): GridTileRect[] {
  const iw = source.naturalWidth || source.width;
  const ih = source.naturalHeight || source.height;
  const tiles = computeIgGridTiles(iw, ih, rows);

  const previewW = 780;
  const previewH = Math.round((previewW * rows) / 3);
  canvas.width = previewW;
  canvas.height = previewH;

  const ctx = canvas.getContext("2d");
  if (!ctx) return tiles;

  const first = tiles[0];
  ctx.drawImage(
    source,
    first.sx,
    first.sy,
    first.sw * 3,
    first.sh * rows,
    0,
    0,
    previewW,
    previewH
  );

  // Draw crisp 3xN cut lines & posting-order badges
  ctx.save();
  const cellW = previewW / 3;
  const cellH = previewH / rows;

  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  for (let c = 1; c < 3; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cellW, 0);
    ctx.lineTo(c * cellW, previewH);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * cellH);
    ctx.lineTo(previewW, r * cellH);
    ctx.stroke();
  }

  ctx.font = "bold 14px monospace";
  for (const t of tiles) {
    const bx = t.col * cellW + 10;
    const by = t.row * cellH + 10;
    ctx.fillStyle = "rgba(10,10,10,0.75)";
    ctx.fillRect(bx, by, 64, 24);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`Post #${t.postOrder}`, bx + 7, by + 16);
  }
  ctx.restore();

  return tiles;
}

export function renderSingleGridTile(
  source: HTMLImageElement,
  tile: GridTileRect,
  size = tile.outSize
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.drawImage(source, tile.sx, tile.sy, tile.sw, tile.sh, 0, 0, size, size);
  }
  return c;
}

export async function buildIgGridZip(
  source: HTMLImageElement,
  tiles: GridTileRect[]
): Promise<Blob> {
  const zip = new JSZip();
  const ordered = [...tiles].sort((a, b) => a.postOrder - b.postOrder);
  for (const tile of ordered) {
    const c = renderSingleGridTile(source, tile);
    const base64 = c.toDataURL("image/png").split(",")[1];
    zip.file(`chainroll-grid-post-${String(tile.postOrder).padStart(2, "0")}.png`, base64, {
      base64: true,
    });
  }
  return zip.generateAsync({ type: "blob" });
}
