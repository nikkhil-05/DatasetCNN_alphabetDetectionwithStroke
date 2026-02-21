export default function RasterDebug({ raster }) {
  if (!raster) return null;

  const { size, pixels } = raster;

  return (
    <div style={{ marginTop: "20px" }}>
      <p><strong>Rasterized Image (CNN input)</strong></p>

      <canvas
        width={size}
        height={size}
        ref={(canvas) => {
          if (!canvas) return;
          const ctx = canvas.getContext("2d");
          const imageData = ctx.createImageData(size, size);

          for (let i = 0; i < pixels.length; i++) {
            const v = Math.floor(pixels[i] * 255); // [0–1] → [0–255]
            imageData.data[i * 4 + 0] = v; // R
            imageData.data[i * 4 + 1] = v; // G
            imageData.data[i * 4 + 2] = v; // B
            imageData.data[i * 4 + 3] = 255; // A
          }

          ctx.putImageData(imageData, 0, 0);
        }}
        style={{
          border: "1px solid #999",
          imageRendering: "pixelated",
          width: "128px",
          height: "128px",
        }}
      />
    </div>
  );
}
