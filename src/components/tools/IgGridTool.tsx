"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Archive, Download } from "lucide-react";
import { ImageDropzone } from "@/components/ImageDropzone";
import { createSampleImageElement } from "@/lib/image-engine/sample-image";
import {
  downloadBlob,
  exportCanvasSmart,
  isMobileSharePreferred,
  loadImageFromFile,
  shareMultipleCanvasesToPhotos,
} from "@/lib/image-engine/export-utils";
import {
  buildIgGridZip,
  renderGridPreview,
  renderSingleGridTile,
  type GridRows,
  type GridTileRect,
} from "@/lib/image-engine/ig-grid";

export function IgGridTool() {
  const previewRef = useRef<HTMLCanvasElement>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [rows, setRows] = useState<GridRows>(3);
  const [tiles, setTiles] = useState<GridTileRect[]>([]);
  const [tileThumbs, setTileThumbs] = useState<{ tile: GridTileRect; url: string }[]>([]);
  const [mobileShare, setMobileShare] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setMobileShare(isMobileSharePreferred());
  }, []);

  const loadSample = useCallback(async () => {
    const sample = await createSampleImageElement(1, 1200, 1200);
    setSourceImg(sample.img);
  }, []);

  useEffect(() => {
    loadSample();
  }, [loadSample]);

  useEffect(() => {
    if (!sourceImg || !previewRef.current) return;
    const computed = renderGridPreview(previewRef.current, sourceImg, rows);
    setTiles(computed);

    const thumbs = computed.map((tile) => {
      const c = renderSingleGridTile(sourceImg, tile, 200);
      return { tile, url: c.toDataURL("image/jpeg", 0.85) };
    });
    setTileThumbs(thumbs);
  }, [sourceImg, rows]);

  const handleFiles = async (files: File[]) => {
    const loaded = await loadImageFromFile(files[0]);
    setSourceImg(loaded.img);
  };

  const handleDownloadZip = async () => {
    if (!sourceImg || tiles.length === 0) return;
    setExporting(true);
    try {
      const blob = await buildIgGridZip(sourceImg, tiles);
      downloadBlob(blob, `chainroll-ig-grid-3x${rows}.zip`);
    } finally {
      setExporting(false);
    }
  };

  const handleSaveAllToPhotos = async () => {
    if (!sourceImg || tiles.length === 0) return;
    setExporting(true);
    try {
      const ordered = [...tiles].sort((a, b) => a.postOrder - b.postOrder);
      const canvases = ordered.map((t) => renderSingleGridTile(sourceImg, t));
      const shared = await shareMultipleCanvasesToPhotos(canvases, "chainroll-grid-post");
      if (!shared) await handleDownloadZip();
    } finally {
      setExporting(false);
    }
  };

  const handleSingleTile = (tile: GridTileRect) => {
    if (!sourceImg) return;
    const c = renderSingleGridTile(sourceImg, tile);
    void exportCanvasSmart(
      c,
      `chainroll-grid-post-${String(tile.postOrder).padStart(2, "0")}`,
      "png"
    );
  };

  return (
    <div className="space-y-4">
      <ImageDropzone
        onFilesSelected={handleFiles}
        onLoadSample={loadSample}
        label="Upload photo"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="studio-stage flex items-center justify-center rounded-lg border border-border p-4">
            <canvas ref={previewRef} className="max-h-[480px] w-auto max-w-full shadow-lg" />
          </div>

          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-muted">
              <span>POSTING ORDER (UPLOAD POST #1 FIRST → #{rows * 3} LAST)</span>
              <span>1080×1080 px/tile</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {tileThumbs.map(({ tile, url }) => (
                <div
                  key={tile.postOrder}
                  className="overflow-hidden rounded-md border border-border bg-bg p-1.5"
                >
                  <img
                    src={url}
                    alt={`Post #${tile.postOrder}`}
                    className="aspect-square w-full rounded-xs object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleSingleTile(tile)}
                    className="mt-1.5 inline-flex w-full cursor-pointer items-center justify-center gap-1 py-0.5 font-mono text-[11px] text-muted hover:text-fg"
                  >
                    <Download className="h-3 w-3" /> Post #{tile.postOrder}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-5 rounded-lg border border-border bg-surface p-5 lg:col-span-4">
          <div className="space-y-5">
            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Grid Size
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-md bg-surface-2 p-1">
                {([1, 2, 3] as GridRows[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRows(r)}
                    className={`cursor-pointer rounded-sm py-2 font-mono text-xs font-medium transition ${
                      rows === r
                        ? "bg-surface text-fg shadow-xs"
                        : "text-muted hover:text-fg"
                    }`}
                  >
                    3×{r}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-border bg-bg p-3 text-xs leading-relaxed text-muted">
              <div className="mb-1 font-mono text-[11px] font-semibold text-fg">
                INSTAGRAM ORDER TIP
              </div>
              Upload <strong className="text-fg">Post #1</strong> (bottom-right) first and finish with{" "}
              <strong className="text-fg">Post #{rows * 3}</strong> (top-left) so your profile grid lines up seamlessly.
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            {mobileShare ? (
              <>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleSaveAllToPhotos}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {exporting ? "Preparing Tiles..." : `Save All ${rows * 3} Tiles to Photos`}
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleDownloadZip}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-bg px-4 py-2 text-xs font-medium text-muted hover:text-fg"
                >
                  <Archive className="h-3.5 w-3.5" /> Or Download ZIP
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownloadZip}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85 disabled:opacity-50"
              >
                <Archive className="h-4 w-4" />
                {exporting ? "Packaging ZIP..." : `Download ${rows * 3} Tiles (ZIP)`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
