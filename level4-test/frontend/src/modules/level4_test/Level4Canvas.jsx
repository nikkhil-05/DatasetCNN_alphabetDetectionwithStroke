import { useRef, useState } from "react";
import { submitDrawing } from "./api";
import { smoothStroke, normalizeStrokes, resampleStrokes} from "./StrokeCapture";
import { rasterizeStrokes } from "./Rasterizer";
import RasterDebug from "./RasterDebug";





const CANVAS_SIZE = 400;

export default function Level4Canvas() {
const LETTERS = [
  ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)), // A-Z
  ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(97 + i))  // a-z
];

  const canvasRef = useRef(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState([]);
  const [currentStroke, setCurrentStroke] = useState([]);
  const [rasterDebug, setRasterDebug] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [targetLetter, setTargetLetter] = useState(
    LETTERS[Math.floor(Math.random() * LETTERS.length)]
    );

  const startTimeRef = useRef(Date.now());

  const getCtx = () => canvasRef.current.getContext("2d");

  const getPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      t: Date.now() - startTimeRef.current,
    };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    startTimeRef.current = Date.now();

    const ctx = getCtx();
    ctx.beginPath();

    const point = getPoint(e);
    ctx.moveTo(point.x, point.y);
    setCurrentStroke([point]);
  };

  const handlePointerMove = (e) => {
    if (!isDrawing) return;

    const ctx = getCtx();
    const point = getPoint(e);

    ctx.lineTo(point.x, point.y);
    ctx.stroke();

    setCurrentStroke((prev) => [...prev, point]);
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;

    setIsDrawing(false);
    if (currentStroke.length > 0) {
      setStrokes((prev) => [...prev, currentStroke]);
    }
    setCurrentStroke([]);
  };

  const clearCanvas = () => {
    const ctx = getCtx();
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    setStrokes([]);
    setCurrentStroke([]);
  };

const handleSubmit = async () => {

    if (strokes.length === 0) return;

  const smoothed = strokes.map(s => smoothStroke(s));
  const normalized = normalizeStrokes(
    smoothed,
    CANVAS_SIZE,
    CANVAS_SIZE
  );

  const resampled = resampleStrokes(normalized, 32);

  const raster = rasterizeStrokes(resampled, 64);
  setRasterDebug(raster);

  // ✅ Use CURRENT targetLetter here
  const payload = {
    target_letter: targetLetter,
    canvas_size: { width: CANVAS_SIZE, height: CANVAS_SIZE },
    strokes: resampled,
    raster_image: raster,
  };

  const res = await submitDrawing(payload);
  setFeedback({ status: res.status, reason: res.reason });

  console.log("Backend response:", res);

  clearCanvas();

  // ✅ Change target ONLY AFTER submission
  setTargetLetter(
    LETTERS[Math.floor(Math.random() * LETTERS.length)]
  );
};





  return (
    <div style={{ textAlign: "center" }}>
      <h2>Draw the letter: <strong>{targetLetter}</strong></h2>

      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        style={{
          border: "2px solid #333",
          touchAction: "none",
          background: "#fff",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />

      <div style={{ marginTop: "12px" }}>
        <button onClick={clearCanvas}>Clear</button>
        <button onClick={handleSubmit} style={{ marginLeft: "8px" }}>
          Submit
        </button>
      </div>

        {feedback && (
            <div style={{ marginTop: "10px", fontWeight: "bold" }}>
                {feedback.status === "correct" && "✅ Good job!"}
                {feedback.status === "mirror" && "🔄 This looks flipped"}
                {feedback.status === "wrong" && "❌ Try again"}
                {feedback.status === "unknown" && "🤔 Let’s try another way"}
            </div>
        )}


      <RasterDebug raster={rasterDebug} />

    </div>
  );
}
