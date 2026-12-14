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
  HALFTONE_THEMES,
  renderHalftone,
  type HalftoneOptions,
} from "@/lib/image-engine/halftone";

export function HalftoneTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [mobileShare, setMobileShare] = useState(false);
  const [options, setOptions] = useState<HalftoneOptions>({
    dotSpacing: 10,
    contrast: 120,
    theme: "risored",
    invert: false,
  });

  useEffect(() => {
    setMobileShare(isMobileSharePreferred());
  }, []);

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
    renderHalftone(canvasRef.current, sourceImg, options);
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
            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Ink &amp; Paper
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {HALFTONE_THEMES.map((t) => {
                  const active = options.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setOptions((o) => ({ ...o, theme: t.id }))}
                      className={`flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-left transition ${
                        active
                          ? "border-fg bg-surface-2 text-fg"
                          : "border-border bg-bg text-muted hover:border-fg/40 hover:text-fg"
                      }`}
                    >
                      <span className="flex items-center gap-2 text-xs font-semibold text-fg">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-border"
                          style={{ backgroundColor: t.ink }}
                        />
                        {t.name}
                      </span>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3.5 border-t border-border pt-4">
              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted">Dot Spacing</span>
                  <span className="font-mono text-fg">{options.dotSpacing}px</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={20}
                  value={options.dotSpacing}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, dotSpacing: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted">Contrast</span>
                  <span className="font-mono text-fg">{options.contrast}%</span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={180}
                  value={options.contrast}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, contrast: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-md border border-border bg-bg p-3 text-xs">
                <span className="text-fg">Invert Ink &amp; Paper</span>
                <input
                  type="checkbox"
                  checked={options.invert}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, invert: e.target.checked }))
                  }
                  className="h-4 w-4 accent-fg"
                />
              </label>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <button
              type="button"
              onClick={() => {
                if (canvasRef.current) {
                  void exportCanvasSmart(
                    canvasRef.current,
                    `chainroll-halftone-${options.theme}`,
                    "png"
                  );
                }
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85"
            >
              <Download className="h-4 w-4" />
              {mobileShare ? "Save Halftone to Photos" : "Export Halftone PNG"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
