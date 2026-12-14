"use client";

import React, { useRef, useState } from "react";
import { Upload } from "lucide-react";

interface ImageDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  onLoadSample?: () => void;
  multiple?: boolean;
  label?: string;
  sublabel?: string;
  compact?: boolean;
}

export function ImageDropzone({
  onFilesSelected,
  onLoadSample,
  multiple = false,
  label = "Upload photo",
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length > 0) {
      onFilesSelected(multiple ? files : [files[0]]);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 transition ${
        dragging
          ? "border-fg bg-surface-2"
          : "border-border bg-surface"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg transition hover:opacity-85"
        >
          <Upload className="h-3.5 w-3.5" />
          {label}
        </button>
        <span className="hidden text-xs text-muted sm:inline">
          or drop {multiple ? "3–6 photos" : "any image"} here
        </span>
      </div>

      {onLoadSample && (
        <button
          type="button"
          onClick={onLoadSample}
          className="cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-surface-2 hover:text-fg"
        >
          Reset to sample
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
