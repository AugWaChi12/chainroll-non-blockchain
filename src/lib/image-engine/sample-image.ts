const SAMPLE_URLS: Record<0 | 1 | 2 | 3, string> = {
  0: "/samples/tokyo-street.jpg",
  1: "/samples/coastal-terrace.jpg",
  2: "/samples/neon-alley.jpg",
  3: "/samples/sunset-highway.jpg",
};

export function createSampleCanvas(
  variant: 0 | 1 | 2 | 3 = 0,
  width = 1200,
  height = 800
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#1b254b");
  sky.addColorStop(0.6, "#df765a");
  sky.addColorStop(1, "#100e1c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  return canvas;
}

export function createSampleImageElement(
  variant: 0 | 1 | 2 | 3 = 0,
  width = 1200,
  height = 800
): Promise<{ img: HTMLImageElement; dataUrl: string }> {
  const url = SAMPLE_URLS[variant] ?? SAMPLE_URLS[0];
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve({ img, dataUrl: url });
    img.onerror = () => {
      const fallback = createSampleCanvas(variant, width, height);
      const dataUrl = fallback.toDataURL("image/png");
      const fbImg = new Image();
      fbImg.onload = () => resolve({ img: fbImg, dataUrl });
      fbImg.src = dataUrl;
    };
    img.src = url;
  });
}
