"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { ImageDropzone } from "@/components/ImageDropzone";
import { BeforeAfterCanvas } from "@/components/BeforeAfterCanvas";
import { createSampleImageElement } from "@/lib/image-engine/sample-image";
import {
  exportCanvasSmart,
  isMobileSharePreferred,
  loadImageFromFile,
  type ExportFormat,
} from "@/lib/image-engine/export-utils";
import {
  FILM_PRESETS,
  renderFilmFilter,
  type FilmFilterSettings,
  type FilmPresetId,
} from "@/lib/image-engine/film-filter";

export function FilmFilterTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<ExportFormat>("png");
  const [mobileShare, setMobileShare] = useState(false);

  useEffect(() => {
    setMobileShare(isMobileSharePreferred());
  }, []);
  const [settings, setSettings] = useState<FilmFilterSettings>({
    preset: "portra400",
    ...FILM_PRESETS[0].defaults,
  });

  const loadSample = useCallback(async () => {
    const sample = await createSampleImageElement(0, 1200, 800);
    setSourceImg(sample.img);
    setOriginalUrl(sample.dataUrl);
  }, []);

  useEffect(() => {
    loadSample();
  }, [loadSample]);

  useEffect(() => {
    if (!sourceImg || !canvasRef.current) return;
    renderFilmFilter(canvasRef.current, sourceImg, settings);
  }, [sourceImg, settings]);

  const handleFile = async (files: File[]) => {
    const loaded = await loadImageFromFile(files[0]);
    setSourceImg(loaded.img);
    setOriginalUrl(loaded.dataUrl);
  };

  const applyPreset = (id: FilmPresetId) => {
    const meta = FILM_PRESETS.find((p) => p.id === id);
    if (!meta) return;
    setSettings({ preset: id, ...meta.defaults });
  };

  return (
    <div className="space-y-4">
      <ImageDropzone
        onFilesSelected={handleFile}
        onLoadSample={loadSample}
        label="Upload photo"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <BeforeAfterCanvas canvasRef={canvasRef} originalDataUrl={originalUrl} />
        </div>

        <div className="flex flex-col justify-between space-y-5 rounded-lg border border-border bg-surface p-5 lg:col-span-4">
          <div className="space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Film Stock
                </h2>
                <button
                  type="button"
                  onClick={() => applyPreset(settings.preset)}
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-muted hover:text-fg"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {FILM_PRESETS.map((p) => {
                  const active = settings.preset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-left transition ${
                        active
                          ? "border-fg bg-surface-2 text-fg"
                          : "border-border bg-bg text-muted hover:border-fg/40 hover:text-fg"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-fg">{p.name}</div>
                        <div className="text-[11px] text-muted">{p.subtitle}</div>
                      </div>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3.5 border-t border-border pt-4">
              <SliderRow
                label="Grain"
                value={settings.grain}
                min={0}
                max={100}
                suffix="%"
                onChange={(grain) => setSettings((s) => ({ ...s, grain }))}
              />
              <SliderRow
                label="Warmth"
                value={settings.warmth}
                min={-50}
                max={50}
                prefix={settings.warmth > 0 ? "+" : ""}
                onChange={(warmth) => setSettings((s) => ({ ...s, warmth }))}
              />
              <SliderRow
                label="Contrast"
                value={settings.contrast}
                min={70}
                max={160}
                suffix="%"
                onChange={(contrast) => setSettings((s) => ({ ...s, contrast }))}
              />
              <SliderRow
                label="Matte Fade"
                value={settings.fade}
                min={0}
                max={60}
                suffix="%"
                onChange={(fade) => setSettings((s) => ({ ...s, fade }))}
              />
              <SliderRow
                label="Vignette"
                value={settings.vignette}
                min={0}
                max={80}
                suffix="%"
                onChange={(vignette) => setSettings((s) => ({ ...s, vignette }))}
              />
            </div>
          </div>

          <div className="space-y-2.5 border-t border-border pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Format
              </span>
              <div className="flex gap-1 rounded-md bg-surface-2 p-0.5">
                {(["png", "jpeg", "webp"] as ExportFormat[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`cursor-pointer rounded-xs px-2 py-1 font-mono text-[11px] uppercase transition ${
                      format === f
                        ? "bg-surface font-semibold text-fg"
                        : "text-muted hover:text-fg"
                    }`}
                  >
                    {f === "jpeg" ? "jpg" : f}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (canvasRef.current) {
                  void exportCanvasSmart(
                    canvasRef.current,
                    `chainroll-${settings.preset}`,
                    format
                  );
                }
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85"
            >
              <Download className="h-4 w-4" />
              {mobileShare
                ? "Save to Photos"
                : `Export ${format === "jpeg" ? "JPG" : format.toUpperCase()}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  prefix = "",
  suffix = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  prefix?: string;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-muted">{label}</span>
        <span className="font-mono text-fg">
          {prefix}
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </label>
  );
}
