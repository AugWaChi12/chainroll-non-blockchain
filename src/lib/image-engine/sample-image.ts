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

  const palettes = [
    { sky: ["#1b254b", "#7a3b69", "#df765a", "#f5c57a"], mtn: "#372748", city: "#151324", water: ["#29203f", "#100e1c"], sun: "#fff3c4" },
    { sky: ["#0f2942", "#1e607a", "#58a4b0", "#d8e2dc"], mtn: "#1d3b4b", city: "#0f1e29", water: ["#17394d", "#0b1721"], sun: "#e8f8f5" },
    { sky: ["#2b193d", "#8d2f52", "#e85d4a", "#ffb76b"], mtn: "#431f3a", city: "#1c0f1e", water: ["#3d1c36", "#160a17"], sun: "#ffe2a8" },
    { sky: ["#1a2b28", "#3a6b5e", "#8eb897", "#e8dfc5"], mtn: "#27403a", city: "#131f1c", water: ["#233a35", "#0e1715"], sun: "#faf3dd" },
  ];

  const p = palettes[variant % palettes.length];

  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.72);
  sky.addColorStop(0, p.sky[0]);
  sky.addColorStop(0.45, p.sky[1]);
  sky.addColorStop(0.78, p.sky[2]);
  sky.addColorStop(1, p.sky[3]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const sunX = width * (0.64 - variant * 0.11);
  const sunY = height * 0.54;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, height * 0.36);
  sunGrad.addColorStop(0, p.sun);
  sunGrad.addColorStop(0.35, "rgba(255, 200, 130, 0.45)");
  sunGrad.addColorStop(1, "rgba(255, 140, 90, 0)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = p.mtn;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.72);
  ctx.lineTo(width * 0.17, height * 0.52);
  ctx.lineTo(width * 0.35, height * 0.64);
  ctx.lineTo(width * 0.54, height * 0.48);
  ctx.lineTo(width * 0.78, height * 0.65);
  ctx.lineTo(width, height * 0.56);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  const buildings = [
    [0.03, 0.56, 0.07],
    [0.11, 0.61, 0.06],
    [0.18, 0.47, 0.08],
    [0.27, 0.58, 0.05],
    [0.33, 0.52, 0.07],
    [0.42, 0.60, 0.06],
    [0.74, 0.52, 0.08],
    [0.83, 0.45, 0.07],
    [0.91, 0.57, 0.07],
  ];

  buildings.forEach(([bx, by, bw]) => {
    ctx.fillStyle = p.city;
    ctx.fillRect(width * bx, height * by, width * bw, height * (1 - by));
    ctx.fillStyle = "rgba(255, 224, 150, 0.68)";
    for (let wy = height * by + 18; wy < height * 0.73; wy += 22) {
      for (let wx = width * bx + 12; wx < width * (bx + bw) - 12; wx += 18) {
        if (Math.floor(wx + wy + variant) % 3 !== 0) {
          ctx.fillRect(wx, wy, 7, 10);
        }
      }
    }
  });

  const water = ctx.createLinearGradient(0, height * 0.74, 0, height);
  water.addColorStop(0, p.water[0]);
  water.addColorStop(1, p.water[1]);
  ctx.fillStyle = water;
  ctx.fillRect(0, height * 0.74, width, height * 0.26);

  ctx.fillStyle = "rgba(255, 215, 150, 0.35)";
  for (let i = 0; i < 16; i++) {
    const y = height * 0.76 + i * 12;
    const rw = Math.max(24, 180 - i * 9);
    ctx.fillRect(sunX - rw / 2, y, rw, 4);
  }

  return canvas;
}

export function createSampleImageElement(
  variant: 0 | 1 | 2 | 3 = 0,
  width = 1200,
  height = 800
): Promise<{ img: HTMLImageElement; dataUrl: string }> {
  const canvas = createSampleCanvas(variant, width, height);
  const dataUrl = canvas.toDataURL("image/png");
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ img, dataUrl });
    img.onerror = reject;
    img.src = dataUrl;
  });
}
