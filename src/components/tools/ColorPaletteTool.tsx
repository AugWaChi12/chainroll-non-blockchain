"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { ImageDropzone } from "@/components/ImageDropzone";
import { createSampleImageElement } from "@/lib/image-engine/sample-image";
import {
  exportCanvasSmart,
  isMobileSharePreferred,
  loadImageFromFile,
} from "@/lib/image-engine/export-utils";
import {
  extractPaletteFromImage,
  formatTailwindTheme,
  renderPaletteCard,
  type ExtractedColor,
} from "@/lib/image-engine/color-palette";

export function ColorPaletteTool() {
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [colors, setColors] = useState<ExtractedColor[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [mobileShare, setMobileShare] = useState(false);

  useEffect(() => {
    setMobileShare(isMobileSharePreferred());
  }, []);

  const loadSample = useCallback(async () => {
    const sample = await createSampleImageElement(1, 1200, 800);
    setSourceImg(sample.img);
    setPreviewUrl(sample.dataUrl);
  }, []);

  useEffect(() => {
    loadSample();
  }, [loadSample]);

  useEffect(() => {
    if (!sourceImg) return;
    setColors(extractPaletteFromImage(sourceImg, 6));
  }, [sourceImg]);

  const handleFiles = async (files: File[]) => {
    const loaded = await loadImageFromFile(files[0]);
    setSourceImg(loaded.img);
    setPreviewUrl(loaded.dataUrl);
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handleExportCard = () => {
    if (!sourceImg || colors.length === 0) return;
    const cardCanvas = renderPaletteCard(sourceImg, colors);
    void exportCanvasSmart(cardCanvas, "chainroll-palette-card", "png");
  };

  const tailwindSnippet = formatTailwindTheme(colors);

  return (
    <div className="space-y-4">
      <ImageDropzone
        onFilesSelected={handleFiles}
        onLoadSample={loadSample}
        label="Upload photo"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          {previewUrl && (
            <div className="studio-stage flex min-h-[340px] items-center justify-center overflow-hidden rounded-lg border border-border p-4">
              <img
                src={previewUrl}
                alt="Source photo for palette extraction"
                className="mx-auto max-h-[420px] w-auto object-contain shadow-lg"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleExportCard}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85"
          >
            <Download className="h-4 w-4" />
            {mobileShare ? "Save Palette Card to Photos" : "Export Studio Palette Card (PNG)"}
          </button>
        </div>

        <div className="space-y-5 rounded-lg border border-border bg-surface p-5 lg:col-span-6">
          <div className="space-y-2.5">
            <h2 className="font-mono text-[11px] uppercase tracking-wider text-muted">
              Extracted Swatches · Click to copy
            </h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {colors.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => copyText(c.hex, c.hex)}
                  className="group cursor-pointer overflow-hidden rounded-md border border-border bg-bg text-left transition hover:border-fg/50"
                >
                  <div className="h-20 w-full" style={{ backgroundColor: c.hex }} />
                  <div className="p-2">
                    <div className="flex items-center justify-between font-mono text-xs font-semibold text-fg">
                      <span>{c.hex}</span>
                      {copiedKey === c.hex ? (
                        <Check className="h-3 w-3 text-success" />
                      ) : (
                        <Copy className="h-3 w-3 text-muted group-hover:text-fg" />
                      )}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-muted">
                      {c.rgb}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Tailwind CSS v4
              </span>
              <button
                type="button"
                onClick={() => copyText("tw", tailwindSnippet)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-surface-2 px-2 py-1 font-mono text-[11px] text-fg hover:opacity-80"
              >
                {copiedKey === "tw" ? (
                  <>
                    <Check className="h-3 w-3 text-success" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-md border border-border bg-bg p-3 font-mono text-xs text-fg">
              {tailwindSnippet}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
