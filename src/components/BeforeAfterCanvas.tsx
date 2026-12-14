"use client";

import React, { useState } from "react";
import { Eye } from "lucide-react";

interface BeforeAfterCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  originalDataUrl: string | null;
  caption?: string;
}

export function BeforeAfterCanvas({
  canvasRef,
  originalDataUrl,
  caption,
}: BeforeAfterCanvasProps) {
  const [comparing, setComparing] = useState(false);

  return (
    <div className="space-y-2">
      <div className="studio-stage relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-lg border border-border p-4 sm:min-h-[460px]">
        <canvas
          ref={canvasRef}
          className={`mx-auto block max-h-[520px] w-auto max-w-full shadow-lg ${
            comparing && originalDataUrl ? "invisible" : "visible"
          }`}
        />

        {comparing && originalDataUrl && (
          <img
            src={originalDataUrl}
            alt="Original photo before editing"
            className="absolute inset-4 mx-auto h-[calc(100%-32px)] w-[calc(100%-32px)] object-contain"
          />
        )}

        {originalDataUrl && (
          <button
            type="button"
            onPointerDown={() => setComparing(true)}
            onPointerUp={() => setComparing(false)}
            onPointerLeave={() => setComparing(false)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") setComparing(true);
            }}
            onKeyUp={() => setComparing(false)}
            className="absolute right-3 bottom-3 inline-flex cursor-pointer select-none items-center gap-1.5 rounded-md border border-border bg-surface/90 px-2.5 py-1.5 font-mono text-[11px] font-medium text-fg backdrop-blur-sm transition hover:bg-surface"
          >
            <Eye className="h-3 w-3" />
            {comparing ? "ORIGINAL" : "HOLD TO COMPARE"}
          </button>
        )}
      </div>

      {caption && <p className="font-mono text-[11px] text-muted">{caption}</p>}
    </div>
  );
}
