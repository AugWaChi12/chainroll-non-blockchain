"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download, Film, Image as ImageIcon, Play, Square, Trash2 } from "lucide-react";
import { ImageDropzone } from "@/components/ImageDropzone";
import { createSampleImageElement } from "@/lib/image-engine/sample-image";
import {
  exportCanvasSmart,
  exportVideoBlobSmart,
  isMobileSharePreferred,
  loadImageFromFile,
  type ExportFormat,
} from "@/lib/image-engine/export-utils";
import { FILM_PRESETS, type FilmPresetId } from "@/lib/image-engine/film-filter";
import {
  renderFilmStrip,
  type FilmStripOptions,
  type FilmStripOrientation,
} from "@/lib/image-engine/film-strip";
import {
  drawFilmVideoFrame,
  prepareFilmVideoAssets,
  recordFilmVideo,
  type FilmVideoAspect,
  type FilmVideoOptions,
  type FilmVideoSpeed,
  type FilmVideoStyle,
} from "@/lib/image-engine/film-video";

interface FrameItem {
  id: string;
  img: HTMLImageElement;
  url: string;
}

type StripOutputMode = "image" | "video";

export function FilmStripTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frames, setFrames] = useState<FrameItem[]>([]);
  const [outputMode, setOutputMode] = useState<StripOutputMode>("image");
  const [format, setFormat] = useState<ExportFormat>("png");
  const [mobileShare, setMobileShare] = useState(false);

  // Image strip options
  const [options, setOptions] = useState<FilmStripOptions>({
    orientation: "vertical",
    edgeLabel: "CHAINROLL 400",
    showDateStamp: true,
    dateText: "'26 12 14",
    filmPreset: "portra400",
  });

  // Video options
  const [videoStyle, setVideoStyle] = useState<FilmVideoStyle>("rolling");
  const [videoAspect, setVideoAspect] = useState<FilmVideoAspect>("9:16");
  const [videoSpeed, setVideoSpeed] = useState<FilmVideoSpeed>("medium");
  const [isPlaying, setIsPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [recordPct, setRecordPct] = useState(0);

  useEffect(() => {
    setMobileShare(isMobileSharePreferred());
  }, []);

  const loadSampleRoll = useCallback(async () => {
    const samples = await Promise.all([
      createSampleImageElement(0, 900, 600),
      createSampleImageElement(1, 900, 600),
      createSampleImageElement(2, 900, 600),
      createSampleImageElement(3, 900, 600),
    ]);
    setFrames(
      samples.map((s, idx) => ({
        id: `sample-${idx}`,
        img: s.img,
        url: s.dataUrl,
      }))
    );
  }, []);

  useEffect(() => {
    loadSampleRoll();
  }, [loadSampleRoll]);

  // Static image render when in Image mode
  useEffect(() => {
    if (outputMode !== "image" || !canvasRef.current || frames.length === 0) return;
    renderFilmStrip(
      canvasRef.current,
      frames.map((f) => f.img),
      options
    );
  }, [outputMode, frames, options]);

  // Live animated preview loop when in Video mode
  useEffect(() => {
    if (outputMode !== "video" || !canvasRef.current || frames.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const videoOpts: FilmVideoOptions = {
      style: videoStyle,
      aspect: videoAspect,
      speed: videoSpeed,
      edgeLabel: options.edgeLabel,
      showDateStamp: options.showDateStamp,
      dateText: options.dateText,
      filmPreset: options.filmPreset,
    };

    const assets = prepareFilmVideoAssets(
      frames.map((f) => f.img),
      videoOpts,
      "preview"
    );
    canvas.width = assets.width;
    canvas.height = assets.height;

    if (!isPlaying) {
      drawFilmVideoFrame(ctx, assets, videoOpts, 0);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = ((now - start) % assets.durationMs) / assets.durationMs;
      drawFilmVideoFrame(ctx, assets, videoOpts, progress);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [outputMode, frames, options, videoStyle, videoAspect, videoSpeed, isPlaying]);

  const handleFiles = async (files: File[]) => {
    const loaded = await Promise.all(files.slice(0, 6).map(loadImageFromFile));
    setFrames((prev) => {
      const next = [
        ...prev.filter((p) => !p.id.startsWith("sample-")),
        ...loaded.map((l, idx) => ({
          id: `user-${Date.now()}-${idx}`,
          img: l.img,
          url: l.dataUrl,
        })),
      ];
      return next.slice(0, 6);
    });
  };

  const removeFrame = (id: string) => {
    setFrames((prev) => (prev.length > 1 ? prev.filter((f) => f.id !== id) : prev));
  };

  const handleExportVideo = async () => {
    if (frames.length === 0 || recording) return;
    setRecording(true);
    setRecordPct(0);
    try {
      const videoOpts: FilmVideoOptions = {
        style: videoStyle,
        aspect: videoAspect,
        speed: videoSpeed,
        edgeLabel: options.edgeLabel,
        showDateStamp: options.showDateStamp,
        dateText: options.dateText,
        filmPreset: options.filmPreset,
      };
      const { blob, ext, mimeType } = await recordFilmVideo(
        frames.map((f) => f.img),
        videoOpts,
        setRecordPct
      );
      await exportVideoBlobSmart(
        blob,
        `chainroll-film-${videoStyle}-${videoAspect.replace(":", "x")}`,
        ext,
        mimeType
      );
    } finally {
      setRecording(false);
      setRecordPct(0);
    }
  };

  return (
    <div className="space-y-4">
      <ImageDropzone
        multiple
        onFilesSelected={handleFiles}
        onLoadSample={loadSampleRoll}
        label="Add 3–6 photos"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live Stage + Frame Strip */}
        <div className="space-y-3 lg:col-span-8">
          <div className="studio-stage relative flex min-h-[380px] items-center justify-center overflow-auto rounded-lg border border-border p-4">
            <canvas
              ref={canvasRef}
              className="max-h-[560px] w-auto max-w-full shadow-xl"
            />

            {outputMode === "video" && (
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface/90 px-2.5 py-1.5 font-mono text-[11px] font-medium text-fg backdrop-blur-sm hover:bg-surface"
              >
                {isPlaying ? (
                  <>
                    <Square className="h-3 w-3" /> PAUSE
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" /> PREVIEW
                  </>
                )}
              </button>
            )}
          </div>

          <div className="rounded-lg border border-border bg-surface p-3">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-muted">
              <span>FRAMES ({frames.length}/6)</span>
              <span>Click trash icon to remove</span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {frames.map((f, i) => (
                <div
                  key={f.id}
                  className="relative overflow-hidden rounded-md border border-border bg-bg"
                >
                  <img
                    src={f.url}
                    alt={`Frame ${i + 1}`}
                    className="h-14 w-full object-cover"
                  />
                  {frames.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFrame(f.id)}
                      aria-label={`Remove frame ${i + 1}`}
                      className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-sm bg-bg/85 text-fg hover:text-signal"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Studio Inspector */}
        <div className="flex flex-col justify-between space-y-5 rounded-lg border border-border bg-surface p-5 lg:col-span-4">
          <div className="space-y-5">
            {/* Mode Toggle: Image vs Video (Reels) */}
            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Output Mode
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-md bg-surface-2 p-1">
                <button
                  type="button"
                  onClick={() => setOutputMode("image")}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-sm py-2 text-xs font-medium transition ${
                    outputMode === "image"
                      ? "bg-surface text-fg shadow-xs"
                      : "text-muted hover:text-fg"
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Photo Strip
                </button>
                <button
                  type="button"
                  onClick={() => setOutputMode("video")}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-sm py-2 text-xs font-medium transition ${
                    outputMode === "video"
                      ? "bg-surface text-fg shadow-xs"
                      : "text-muted hover:text-fg"
                  }`}
                >
                  <Film className="h-3.5 w-3.5" />
                  Video (Reels)
                </button>
              </div>
            </div>

            {outputMode === "image" ? (
              <div className="space-y-2 border-t border-border pt-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Orientation
                </span>
                <div className="grid grid-cols-2 gap-1.5 rounded-md bg-surface-2 p-1">
                  {(["vertical", "horizontal"] as FilmStripOrientation[]).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => setOptions((o) => ({ ...o, orientation: dir }))}
                      className={`cursor-pointer rounded-sm py-2 text-xs font-medium transition ${
                        options.orientation === dir
                          ? "bg-surface text-fg shadow-xs"
                          : "text-muted hover:text-fg"
                      }`}
                    >
                      {dir === "vertical" ? "Vertical" : "Horizontal"}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 border-t border-border pt-4">
                <div className="space-y-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Motion Style
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-md bg-surface-2 p-1">
                    {(
                      [
                        { id: "rolling", label: "Rolling Film" },
                        { id: "framecut", label: "Frame Cut" },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setVideoStyle(s.id)}
                        className={`cursor-pointer rounded-sm py-2 text-xs font-medium transition ${
                          videoStyle === s.id
                            ? "bg-surface text-fg shadow-xs"
                            : "text-muted hover:text-fg"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                      Ratio
                    </span>
                    <div className="grid grid-cols-2 gap-1 rounded-md bg-surface-2 p-0.5">
                      {(["9:16", "16:9"] as FilmVideoAspect[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setVideoAspect(r)}
                          className={`cursor-pointer rounded-xs py-1.5 font-mono text-[11px] ${
                            videoAspect === r
                              ? "bg-surface font-semibold text-fg"
                              : "text-muted"
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                      Speed
                    </span>
                    <div className="grid grid-cols-3 gap-0.5 rounded-md bg-surface-2 p-0.5">
                      {(["slow", "medium", "fast"] as FilmVideoSpeed[]).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setVideoSpeed(sp)}
                          className={`cursor-pointer rounded-xs py-1.5 text-[11px] capitalize ${
                            videoSpeed === sp
                              ? "bg-surface font-semibold text-fg"
                              : "text-muted"
                          }`}
                        >
                          {sp === "medium" ? "Mid" : sp}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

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

            <div className="space-y-3 border-t border-border pt-4">
              <label className="block space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Edge Label
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={options.edgeLabel}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, edgeLabel: e.target.value.toUpperCase() }))
                  }
                  className="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-xs text-fg outline-none focus:border-fg"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between text-xs">
                <span className="text-muted">Quartz Date Stamp</span>
                <input
                  type="checkbox"
                  checked={options.showDateStamp}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, showDateStamp: e.target.checked }))
                  }
                  className="h-4 w-4 accent-fg"
                />
              </label>

              {options.showDateStamp && (
                <input
                  type="text"
                  maxLength={14}
                  value={options.dateText}
                  onChange={(e) => setOptions((o) => ({ ...o, dateText: e.target.value }))}
                  className="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-xs text-fg outline-none focus:border-fg"
                />
              )}
            </div>
          </div>

          <div className="space-y-2.5 border-t border-border pt-4">
            {outputMode === "image" ? (
              <>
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
                        className={`cursor-pointer rounded-xs px-2 py-1 font-mono text-[11px] uppercase ${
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
                        "chainroll-film-strip",
                        format
                      );
                    }
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85"
                >
                  <Download className="h-4 w-4" />
                  {mobileShare ? "Save Film Strip to Photos" : "Export Film Strip"}
                </button>
              </>
            ) : (
              <div className="space-y-2">
                {recording && (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full bg-signal transition-all"
                      style={{ width: `${recordPct}%` }}
                    />
                  </div>
                )}
                <button
                  type="button"
                  disabled={recording}
                  onClick={handleExportVideo}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85 disabled:opacity-60"
                >
                  <Film className="h-4 w-4" />
                  {recording
                    ? `Rendering Video... ${recordPct}%`
                    : mobileShare
                      ? "Save Video to Photos"
                      : "Export 35mm Video"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
