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
