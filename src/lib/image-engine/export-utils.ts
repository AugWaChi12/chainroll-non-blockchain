export type ExportFormat = "png" | "jpeg" | "webp";

export function loadImageFromFile(
  file: File
): Promise<{ img: HTMLImageElement; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onload = () => resolve({ img, dataUrl });
      img.onerror = () => reject(new Error("Could not decode image file."));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export function isMobileSharePreferred(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const isTouch =
    window.matchMedia?.("(pointer: coarse)")?.matches ||
    /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  return Boolean(
    isTouch &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function"
  );
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: ExportFormat = "png",
  quality = 0.92
): Promise<Blob> {
  const mime = `image/${format}`;
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not encode canvas image."));
      },
      mime,
      quality
    );
  });
}

export async function canvasToFile(
  canvas: HTMLCanvasElement,
  filenameBase: string,
  format: ExportFormat = "png",
  quality = 0.92
): Promise<File> {
  const mime = `image/${format}`;
  const ext = format === "jpeg" ? "jpg" : format;
  const blob = await canvasToBlob(canvas, format, quality);
  return new File([blob], `${filenameBase}.${ext}`, { type: mime });
}

export function downloadCanvas(
  canvas: HTMLCanvasElement,
  filenameBase: string,
  format: ExportFormat = "png",
  quality = 0.92
) {
  const mime = `image/${format}`;
  const ext = format === "jpeg" ? "jpg" : format;
  const dataUrl = canvas.toDataURL(mime, quality);
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${filenameBase}.${ext}`;
  a.click();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * On mobile (iOS Safari / Android Chrome), opens the native Share Sheet so users
 * can tap "Save Image" straight into their Photos / Camera Roll.
 * On desktop (or if Share API is unsupported), downloads the file directly.
 */
export async function exportCanvasSmart(
  canvas: HTMLCanvasElement,
  filenameBase: string,
  format: ExportFormat = "png",
  quality = 0.92
): Promise<"shared" | "downloaded"> {
  if (isMobileSharePreferred()) {
    try {
      const file = await canvasToFile(canvas, filenameBase, format, quality);
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: filenameBase,
        });
        return "shared";
      }
    } catch (err) {
      // User dismissed share sheet — do not trigger a duplicate download
      if (err instanceof Error && err.name === "AbortError") {
        return "shared";
      }
    }
  }
  downloadCanvas(canvas, filenameBase, format, quality);
  return "downloaded";
}

export async function exportVideoBlobSmart(
  blob: Blob,
  filenameBase: string,
  ext: "mp4" | "webm",
  mimeType: string
): Promise<"shared" | "downloaded"> {
  const filename = `${filenameBase}.${ext}`;
  if (isMobileSharePreferred()) {
    try {
      const file = new File([blob], filename, { type: mimeType });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: filenameBase,
        });
        return "shared";
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return "shared";
      }
    }
  }
  downloadBlob(blob, filename);
  return "downloaded";
}

/**
 * Shares multiple rendered slide canvases directly to mobile Share Sheet
 * so users can tap "Save N Images" straight into Photos without unzipping.
 */
export async function shareMultipleCanvasesToPhotos(
  canvases: HTMLCanvasElement[],
  filenamePrefix: string
): Promise<boolean> {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return false;
  }
  try {
    const files = await Promise.all(
      canvases.map((c, idx) =>
        canvasToFile(
          c,
          `${filenamePrefix}-${String(idx + 1).padStart(2, "0")}`,
          "png"
        )
      )
    );
    if (navigator.canShare && navigator.canShare({ files })) {
      await navigator.share({
        files,
        title: "chainroll.art Carousel Slides",
      });
      return true;
    }
    return false;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return true;
    }
    return false;
  }
}
