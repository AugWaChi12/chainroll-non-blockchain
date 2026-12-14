"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Archive, ChevronLeft, ChevronRight, Download, Move, RotateCcw } from "lucide-react";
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
  buildCarouselZip,
  DEFAULT_CAROUSEL_TRANSFORM,
  renderCarouselPreview,
  renderSingleCarouselSlide,
  type CarouselBgColor,
  type CarouselFitMode,
  type CarouselRatio,
  type CarouselSliceRect,
  type CarouselTransform,
} from "@/lib/image-engine/ig-carousel";

const BG_OPTIONS: { value: CarouselBgColor; label: string }[] = [
  { value: "#0a0a0a", label: "Black" },
  { value: "#ffffff", label: "White" },
  { value: "#f6f5f1", label: "Paper" },
];

export function IgCarouselTool() {
  const previewRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });

  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [slideCount, setSlideCount] = useState<number>(3);
  const [ratio, setRatio] = useState<CarouselRatio>("4:5");
  const [transform, setTransform] = useState<CarouselTransform>(
    DEFAULT_CAROUSEL_TRANSFORM
  );
  const [isDragging, setIsDragging] = useState(false);
  const [slices, setSlices] = useState<CarouselSliceRect[]>([]);
  const [slideUrls, setSlideUrls] = useState<string[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [zipping, setZipping] = useState(false);
  const [savingPhotos, setSavingPhotos] = useState(false);
  const [mobileShare, setMobileShare] = useState(false);

  useEffect(() => {
    setMobileShare(isMobileSharePreferred());
  }, []);

  const loadSample = useCallback(async () => {
    const sample = await createSampleImageElement(3, 1920, 1080);
    setSourceImg(sample.img);
    setTransform(DEFAULT_CAROUSEL_TRANSFORM);
    setActiveSlide(0);
  }, []);

  useEffect(() => {
    loadSample();
  }, [loadSample]);

  useEffect(() => {
    if (!sourceImg || !previewRef.current) return;
    const computed = renderCarouselPreview(
      previewRef.current,
      sourceImg,
      slideCount,
      ratio,
      transform
    );
    setSlices(computed);
    setActiveSlide((prev) => Math.min(prev, computed.length - 1));

    const thumbs = computed.map((slice) => {
      const c = renderSingleCarouselSlide(
        sourceImg,
        slice.index,
        slideCount,
        ratio,
        transform,
        320
      );
      return c.toDataURL("image/jpeg", 0.88);
    });
    setSlideUrls(thumbs);
  }, [sourceImg, slideCount, ratio, transform]);

  // Attach non-passive wheel listener for smooth zoom without page scroll
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      setTransform((prev) => {
        const minZ = prev.mode === "free" ? 0.3 : 1;
        return {
          ...prev,
          zoom: Number(Math.max(minZ, Math.min(2.5, prev.zoom + delta)).toFixed(2)),
        };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const handleFiles = async (files: File[]) => {
    const loaded = await loadImageFromFile(files[0]);
    setSourceImg(loaded.img);
    setTransform(DEFAULT_CAROUSEL_TRANSFORM);
    setActiveSlide(0);
  };

  // Direct pointer drag-to-pan on the canvas
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: transform.panX,
      origPanY: transform.panY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || !previewRef.current) return;
    const rect = previewRef.current.getBoundingClientRect();
    const dx = (e.clientX - dragRef.current.startX) / Math.max(120, rect.width * 0.48);
    const dy = (e.clientY - dragRef.current.startY) / Math.max(120, rect.height * 0.48);
    setTransform((prev) => ({
      ...prev,
      panX: Math.max(-1, Math.min(1, dragRef.current.origPanX + dx)),
      panY: Math.max(-1, Math.min(1, dragRef.current.origPanY + dy)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const setMode = (mode: CarouselFitMode) => {
    setTransform((prev) => ({
      ...prev,
      mode,
      zoom: mode === "fill" ? Math.max(1, prev.zoom) : prev.zoom,
    }));
  };

  const resetPosition = () =>
    setTransform((prev) => ({ ...prev, zoom: 1, panX: 0, panY: 0 }));

  const handleDownloadZip = async () => {
    if (!sourceImg || slices.length === 0) return;
    setZipping(true);
    try {
      const blob = await buildCarouselZip(sourceImg, slideCount, ratio, transform);
      downloadBlob(
        blob,
        `chainroll-ig-carousel-${slideCount}x-${ratio.replace(":", "x")}.zip`
      );
    } finally {
      setZipping(false);
    }
  };

  const handleSaveAllToPhotos = async () => {
    if (!sourceImg || slices.length === 0) return;
    setSavingPhotos(true);
    try {
      const canvases = slices.map((s) =>
        renderSingleCarouselSlide(sourceImg, s.index, slideCount, ratio, transform)
      );
      const shared = await shareMultipleCanvasesToPhotos(canvases, "chainroll-slide");
      if (!shared) {
        await handleDownloadZip();
      }
    } finally {
      setSavingPhotos(false);
    }
  };

  const handleDownloadSingle = (slideIndex: number) => {
    if (!sourceImg) return;
    const canvas = renderSingleCarouselSlide(
      sourceImg,
      slideIndex,
      slideCount,
      ratio,
      transform
    );
    void exportCanvasSmart(
      canvas,
      `chainroll-slide-${String(slideIndex + 1).padStart(2, "0")}`,
      "png"
    );
  };

  const minZoom = transform.mode === "free" ? 30 : 100;

  return (
    <div className="space-y-4">
      <ImageDropzone
        onFilesSelected={handleFiles}
        onLoadSample={loadSample}
        label="Upload photo"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Crop Stage + IG Swipe Mockup */}
        <div className="space-y-4 lg:col-span-8">
          <div className="studio-stage relative rounded-lg border border-border p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5 text-fg">
                <Move className="h-3.5 w-3.5 text-signal" />
                Drag photo anywhere · Scroll to zoom
              </span>
              <span>
                {slideCount} slides · {ratio === "4:5" ? "1080×1350" : "1080×1080"}
              </span>
            </div>

            <canvas
              ref={previewRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`mx-auto block w-full touch-none select-none shadow-lg ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
            />
          </div>

          {/* Interactive Instagram Swipe Preview */}
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-12">
            <div className="space-y-2 sm:col-span-5">
              <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                <span>IG SWIPE PREVIEW</span>
                <span>
                  {activeSlide + 1} / {slideUrls.length || slideCount}
                </span>
              </div>
              <div className="relative overflow-hidden rounded-md border border-border bg-bg">
                {slideUrls[activeSlide] && (
                  <img
                    src={slideUrls[activeSlide]}
                    alt={`Instagram slide ${activeSlide + 1}`}
                    className="block w-full object-cover"
                  />
                )}
                <button
                  type="button"
                  disabled={activeSlide === 0}
                  onClick={() => setActiveSlide((s) => Math.max(0, s - 1))}
                  aria-label="Previous slide"
                  className="absolute top-1/2 left-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-bg/85 text-fg backdrop-blur-xs disabled:opacity-30"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={activeSlide >= slideUrls.length - 1}
                  onClick={() =>
                    setActiveSlide((s) => Math.min(slideUrls.length - 1, s + 1))
                  }
                  aria-label="Next slide"
                  className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-bg/85 text-fg backdrop-blur-xs disabled:opacity-30"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="flex justify-center gap-1.5 pt-1">
                {slideUrls.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Jump to slide ${idx + 1}`}
                    className={`h-1.5 cursor-pointer rounded-full transition-all ${
                      idx === activeSlide ? "w-4 bg-fg" : "w-1.5 bg-border"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2 sm:col-span-7">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Individual Slides
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slideUrls.map((url, idx) => (
                  <div
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    className={`cursor-pointer overflow-hidden rounded-md border p-1 transition ${
                      idx === activeSlide
                        ? "border-fg bg-surface-2"
                        : "border-border bg-bg hover:border-fg/40"
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Slide ${idx + 1}`}
                      className="aspect-square w-full rounded-xs object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadSingle(idx);
                      }}
                      className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-1 py-0.5 font-mono text-[10px] text-muted hover:text-fg"
                    >
                      <Download className="h-2.5 w-2.5" />
                      {String(idx + 1).padStart(2, "0")}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Studio Inspector */}
        <div className="flex flex-col justify-between space-y-6 rounded-lg border border-border bg-surface p-5 lg:col-span-4">
          <div className="space-y-5">
            {/* Framing Mode: Free Canvas vs Fill */}
            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Canvas Mode
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-md bg-surface-2 p-1">
                {(["free", "fill"] as CarouselFitMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`cursor-pointer rounded-sm py-2 text-center text-xs font-medium transition ${
                      transform.mode === m
                        ? "bg-surface text-fg shadow-xs"
                        : "text-muted hover:text-fg"
                    }`}
                  >
                    {m === "free" ? "Free Canvas" : "Fill Strip"}
                  </button>
                ))}
              </div>
            </div>

            {transform.mode === "free" && (
              <div className="space-y-2 border-t border-border pt-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Background
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {BG_OPTIONS.map((bg) => (
                    <button
                      key={bg.value}
                      type="button"
                      onClick={() =>
                        setTransform((t) => ({ ...t, bgColor: bg.value }))
                      }
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-md border py-1.5 text-xs transition ${
                        transform.bgColor === bg.value
                          ? "border-fg bg-surface-2 font-semibold text-fg"
                          : "border-border bg-bg text-muted hover:text-fg"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-border"
                        style={{ backgroundColor: bg.value }}
                      />
                      {bg.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Slides */}
            <label className="block space-y-2 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Slides
                </span>
                <span className="font-mono text-xs font-semibold text-fg">
                  {slideCount}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                value={slideCount}
                onChange={(e) => setSlideCount(Number(e.target.value))}
                className="w-full"
              />
            </label>

            {/* Ratio */}
            <div className="space-y-2 border-t border-border pt-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Aspect Ratio
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-md bg-surface-2 p-1">
                {(["4:5", "1:1"] as CarouselRatio[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRatio(r)}
                    className={`cursor-pointer rounded-sm py-2 text-center text-xs font-medium transition ${
                      ratio === r
                        ? "bg-surface text-fg shadow-xs"
                        : "text-muted hover:text-fg"
                    }`}
                  >
                    {r === "4:5" ? "4:5 Portrait" : "1:1 Square"}
                  </button>
                ))}
              </div>
            </div>

            {/* Framing Controls */}
            <div className="space-y-3.5 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Position &amp; Scale
                </span>
                <button
                  type="button"
                  onClick={resetPosition}
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-muted hover:text-fg"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted">Scale</span>
                  <span className="font-mono text-fg">
                    {Math.round(transform.zoom * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={minZoom}
                  max={250}
                  value={Math.round(transform.zoom * 100)}
                  onChange={(e) =>
                    setTransform((t) => ({ ...t, zoom: Number(e.target.value) / 100 }))
                  }
                  className="w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted">Horizontal (X)</span>
                  <span className="font-mono text-fg">
                    {Math.round(transform.panX * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={Math.round(transform.panX * 100)}
                  onChange={(e) =>
                    setTransform((t) => ({ ...t, panX: Number(e.target.value) / 100 }))
                  }
                  className="w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted">Vertical (Y)</span>
                  <span className="font-mono text-fg">
                    {Math.round(transform.panY * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={Math.round(transform.panY * 100)}
                  onChange={(e) =>
                    setTransform((t) => ({ ...t, panY: Number(e.target.value) / 100 }))
                  }
                  className="w-full"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            {mobileShare ? (
              <>
                <button
                  type="button"
                  disabled={savingPhotos}
                  onClick={handleSaveAllToPhotos}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {savingPhotos
                    ? "Preparing Slides..."
                    : `Save All ${slideCount} Slides to Photos`}
                </button>
                <button
                  type="button"
                  disabled={zipping}
                  onClick={handleDownloadZip}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-bg px-4 py-2 text-xs font-medium text-muted transition hover:text-fg disabled:opacity-50"
                >
                  <Archive className="h-3.5 w-3.5" />
                  {zipping ? "Packaging ZIP..." : "Or Download as ZIP"}
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={zipping}
                onClick={handleDownloadZip}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-xs font-semibold tracking-wide text-accent-fg transition hover:opacity-85 disabled:opacity-50"
              >
                <Archive className="h-4 w-4" />
                {zipping ? "Packaging ZIP..." : `Download ${slideCount} Slides (ZIP)`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
