"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { ImageDropzone } from "@/components/ImageDropzone";
import { BeforeAfterCanvas } from "@/components/BeforeAfterCanvas";
import { createSampleImageElement } from "@/lib/image-engine/sample-image";
import {
  exportCanvasSmart,
  isMobileSharePreferred,
  loadImageFromFile,
} from "@/lib/image-engine/export-utils";
import {
  renderPixelArt,
  type PixelArtOptions,
  type PixelPaletteId,
} from "@/lib/image-engine/pixel-art";

const PALETTE_CHOICES: { id: PixelPaletteId; name: string; desc: string }[] = [
  { id: "original", name: "Original Colors", desc: "Source image colors" },
  { id: "gameboy", name: "GameBoy 4-Color", desc: "Classic olive LCD" },
  { id: "retro8bit", name: "Retro 8-Bit", desc: "16-color PICO-8" },
  { id: "cyberpunk", name: "Cyberpunk Neon", desc: "Magenta & cyan" },
];

export function PixelArtTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [mobileShare, setMobileShare] = useState(false);

  useEffect(() => {
    setMobileShare(isMobileSharePreferred());
  }, []);
  const [options, setOptions] = useState<PixelArtOptions>({
    pixelSize: 10,
    palette: "retro8bit",
    dithering: true,
  });

  const loadSample = useCallback(async () => {
    const sample = await createSampleImageElement(2, 1200, 800);
    setSourceImg(sample.img);
    setOriginalUrl(sample.dataUrl);
  }, []);

  useEffect(() => {
    loadSample();
  }, [loadSample]);

  useEffect(() => {
    if (!sourceImg || !canvasRef.current) return;
    renderPixelArt(canvasRef.current, sourceImg, options);
  }, [sourceImg, options]);

  const handleFiles = async (files: File[]) => {
    const loaded = await loadImageFromFile(files[0]);
    setSourceImg(loaded.img);
    setOriginalUrl(loaded.dataUrl);
  };

  return (
    <div className="space-y-4">
      <ImageDropzone
        onFilesSelected={handleFiles}
        onLoadSample={loadSample}
        label="Upload photo"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <BeforeAfterCanvas canvasRef={canvasRef} originalDataUrl={originalUrl} />
        </div>

        <div className="flex flex-col justify-between space-y-5 rounded-lg border border-border bg-surface p-5 lg:col-span-4">
          <div className="space-y-5">
            <label className="block space-y-2">
              <div className="flex justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Block Size
                </span>
                <span className="font-mono text-xs font-semibold text-fg">
                  {options.pixelSize}px
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={28}
                value={options.pixelSize}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, pixelSize: Number(e.target.value) }))
                }
                className="w-full"
              />
            </label>

            <div className="space-y-2 border-t border-border pt-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Palette
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {PALETTE_CHOICES.map((p) => {
                  const active = options.palette === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setOptions((o) => ({ ...o, palette: p.id }))}
                      className={`flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-left transition ${
                        active
                          ? "border-fg bg-surface-2 text-fg"
                          : "border-border bg-bg text-muted hover:border-fg/40 hover:text-fg"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-fg">{p.name}</div>
                        <div className="text-[11px] text-muted">{p.desc}</div>
                      </div>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-border bg-bg p-3">
              <div>
                <div className="text-xs font-medium text-fg">Floyd-Steinberg Dither</div>
                <div className="text-[11px] text-muted">Retro error-diffusion shading</div>
              </div>
              <input
                type="checkbox"
                disabled={options.palette === "original"}
                checked={options.dithering}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, dithering: e.target.checked }))
                }
                className="h-4 w-4 accent-fg"
              />
            </label>
          </div>

          <div className="border-t border-border pt-4">
            <button
              type="button"
              onClick={() => {
                if (canvasRef.current) {
                  void exportCanvasSmart(
                    canvasRef.current,
                    `chainroll-pixel-${options.palette}`,
                    "png"
                  );
                }
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85"
            >
              <Download className="h-4 w-4" />
              {mobileShare ? "Save Pixel Art to Photos" : "Export Lossless PNG"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
