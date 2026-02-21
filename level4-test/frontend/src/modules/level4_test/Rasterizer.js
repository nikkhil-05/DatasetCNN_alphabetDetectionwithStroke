export function rasterizeStrokes(
  strokes,
  size = 64,
  lineWidth = 4,
  padding = 0.1 // 10% margin
) {
  // 1) Compute bounding box in normalized space
  let minX = 1, minY = 1, maxX = 0, maxY = 0;

  strokes.forEach(stroke => {
    stroke.forEach(p => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    });
  });

  const bw = Math.max(maxX - minX, 1e-6);
  const bh = Math.max(maxY - minY, 1e-6);

  // 2) Scale to fit with padding
  const pad = padding;
  const scale = Math.min(
    (1 - 2 * pad) / bw,
    (1 - 2 * pad) / bh
  );

  // Center offsets
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  // Offscreen canvas
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  // White background
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, size, size);

  // Stroke style
  ctx.strokeStyle = "black";
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 3) Draw centered & scaled strokes
  strokes.forEach(stroke => {
    if (stroke.length < 2) return;

    ctx.beginPath();
    stroke.forEach((p, i) => {
      const x = ((p.x - cx) * scale + 0.5) * size;
      const y = ((p.y - cy) * scale + 0.5) * size;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });

  // 4) Extract grayscale [0,1]
  const imageData = ctx.getImageData(0, 0, size, size);
  const pixels = [];
  for (let i = 0; i < imageData.data.length; i += 4) {
    const gray = (imageData.data[i] + imageData.data[i+1] + imageData.data[i+2]) / (3 * 255);
    pixels.push(gray);
  }

  return { size, pixels };
}
