"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { ImageDropzone } from "@/components/ImageDropzone";
import { createSampleImageElement } from "@/lib/image-engine/sample-image";
import {
  exportCanvasSmart,
  isMobileSharePreferred,
  loadImageFromFile,
} from "@/lib/image-engine/export-utils";
import { FILM_PRESETS, type FilmPresetId } from "@/lib/image-engine/film-filter";
import {
  renderPolaroid,
  type PolaroidFormat,
  type PolaroidOptions,
  type PolaroidPaper,
} from "@/lib/image-engine/polaroid-frame";

const PAPER_CHOICES: { value: PolaroidPaper; label: string }[] = [
  { value: "#faf8f3", label: "Warm Paper" },
  { value: "#ffffff", label: "Pure White" },
  { value: "#151517", label: "Darkroom" },
];

export function PolaroidFrameTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [mobileShare, setMobileShare] = useState(false);
  const [options, setOptions] = useState<PolaroidOptions>({
    format: "polaroid600",
    paperColor: "#faf8f3",
    caption: "Tokyo Golden Hour",
    dateText: "DEC 2026",
    filmPreset: "portra400",
  });

  useEffect(() => {
    setMobileShare(isMobileSharePreferred());
  }, []);

  const loadSample = useCallback(async () => {
    const sample = await createSampleImageElement(0, 1200, 800);
    setSourceImg(sample.img);
  }, []);

  useEffect(() => {
    loadSample();
  }, [loadSample]);

  useEffect(() => {
    if (!sourceImg || !canvasRef.current) return;
    renderPolaroid(canvasRef.current, sourceImg, options);
  }, [sourceImg, options]);

  const handleFiles = async (files: File[]) => {
    const loaded = await loadImageFromFile(files[0]);
    setSourceImg(loaded.img);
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
          <div className="studio-stage flex min-h-[380px] items-center justify-center rounded-lg border border-border p-6">
            <canvas
              ref={canvasRef}
              className="max-h-[540px] w-auto max-w-full shadow-2xl"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-5 rounded-lg border border-border bg-surface p-5 lg:col-span-4">
          <div className="space-y-5">
            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Instant Format
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-md bg-surface-2 p-1">
                {(
                  [
                    { id: "polaroid600", label: "Polaroid 600" },
                    { id: "instaxMini", label: "Instax Mini" },
                  ] as { id: PolaroidFormat; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOptions((o) => ({ ...o, format: f.id }))}
                    className={`cursor-pointer rounded-sm py-2 text-xs font-medium transition ${
                      options.format === f.id
                        ? "bg-surface text-fg shadow-xs"
                        : "text-muted hover:text-fg"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Paper Stock
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {PAPER_CHOICES.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setOptions((o) => ({ ...o, paperColor: p.value }))}
                    className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-md border py-1.5 text-[11px] transition ${
                      options.paperColor === p.value
                        ? "border-fg bg-surface-2 font-semibold text-fg"
                        : "border-border bg-bg text-muted hover:text-fg"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-border"
                      style={{ backgroundColor: p.value }}
                    />
                    {p.label.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <label className="block space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Caption
                </span>
                <input
                  type="text"
                  maxLength={32}
                  placeholder="Write a memory..."
                  value={options.caption}
                  onChange={(e) => setOptions((o) => ({ ...o, caption: e.target.value }))}
                  className="w-full rounded-md border border-border bg-bg px-3 py-2 text-xs text-fg outline-none focus:border-fg"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Date / Location
                </span>
                <input
                  type="text"
                  maxLength={22}
                  placeholder="DEC 2026"
                  value={options.dateText}
                  onChange={(e) => setOptions((o) => ({ ...o, dateText: e.target.value }))}
                  className="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-xs text-fg outline-none focus:border-fg"
                />
              </label>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Film Tone
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, filmPreset: "none" }))}
                  className={`cursor-pointer rounded-md border px-2.5 py-2 text-xs font-medium ${
                    options.filmPreset === "none"
                      ? "border-fg bg-surface-2 text-fg"
                      : "border-border bg-bg text-muted"
                  }`}
                >
                  Original
                </button>
                {FILM_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setOptions((o) => ({ ...o, filmPreset: p.id as FilmPresetId }))
                    }
                    className={`cursor-pointer rounded-md border px-2.5 py-2 text-xs font-medium ${
                      options.filmPreset === p.id
                        ? "border-fg bg-surface-2 text-fg"
                        : "border-border bg-bg text-muted"
                    }`}
                  >
                    {p.name.split(" ")[0]} {p.name.split(" ")[1]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <button
              type="button"
              onClick={() => {
                if (canvasRef.current) {
                  void exportCanvasSmart(
                    canvasRef.current,
                    `chainroll-${options.format}`,
                    "png"
                  );
                }
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85"
            >
              <Download className="h-4 w-4" />
              {mobileShare ? "Save Polaroid to Photos" : "Export Polaroid PNG"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
