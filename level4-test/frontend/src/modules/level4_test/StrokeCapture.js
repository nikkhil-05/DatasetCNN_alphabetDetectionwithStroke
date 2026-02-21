// ---------- Stroke Smoothing ----------

// Simple moving average smoothing
export function smoothStroke(stroke, windowSize = 3) {
  if (stroke.length < windowSize) return stroke;

  const smoothed = [];

  for (let i = 0; i < stroke.length; i++) {
    let start = Math.max(0, i - windowSize);
    let end = Math.min(stroke.length - 1, i + windowSize);

    let sumX = 0, sumY = 0, sumT = 0;
    let count = 0;

    for (let j = start; j <= end; j++) {
      sumX += stroke[j].x;
      sumY += stroke[j].y;
      sumT += stroke[j].t;
      count++;
    }

    smoothed.push({
        x: sumX / count,
        y: sumY / count,
        t: Math.round(sumT / count), // ✅ FIX
    });

  }

  return smoothed;
}

// ---------- Normalization ----------

// Normalize strokes to [0,1] space
export function normalizeStrokes(strokes, width, height) {
  return strokes.map(stroke =>
    stroke.map(p => ({
      x: p.x / width,
      y: p.y / height,
      t: p.t,
    }))
  );
}


// ---------- Stroke Resampling ----------

// Euclidean distance
function dist(p1, p2) {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

// Resample a single stroke to N points
export function resampleStroke(stroke, numPoints = 32) {
  if (stroke.length === 0) return [];
  if (stroke.length === 1) return Array(numPoints).fill(stroke[0]);

  // 1) Compute total length
  let totalLength = 0;
  for (let i = 1; i < stroke.length; i++) {
    totalLength += dist(stroke[i - 1], stroke[i]);
  }

  const interval = totalLength / (numPoints - 1);
  const resampled = [stroke[0]];

  let accumulated = 0;
  let prev = stroke[0];

  for (let i = 1; i < stroke.length; i++) {
    let curr = stroke[i];
    let d = dist(prev, curr);

    while (accumulated + d >= interval) {
      const t = (interval - accumulated) / d;

      const newPoint = {
        x: prev.x + t * (curr.x - prev.x),
        y: prev.y + t * (curr.y - prev.y),
        t: Math.round(prev.t + t * (curr.t - prev.t)),
      };

      resampled.push(newPoint);
      prev = newPoint;
      d = dist(prev, curr);
      accumulated = 0;
    }

    accumulated += d;
    prev = curr;
  }

  // Pad if needed
  while (resampled.length < numPoints) {
    resampled.push(resampled[resampled.length - 1]);
  }

  return resampled;
}

// Resample all strokes
export function resampleStrokes(strokes, numPoints = 32) {
  return strokes.map(stroke => resampleStroke(stroke, numPoints));
}

