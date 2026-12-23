// Geometric Stroke & Shape Evaluator for Dysgraphia Tracing and Drawing Exercises

function distance(p1, p2) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.hypot(dx, dy);
}

function getStrokePoints(stroke) {
  if (!stroke) return [];
  if (stroke.isEraser) return [];
  if (Array.isArray(stroke)) return stroke;
  if (Array.isArray(stroke.points)) return stroke.points;
  return [];
}

export function samplePolyline(points, step = 6) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) return [points[0]];
  const sampled = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const segLen = distance(a, b);
    const steps = Math.max(1, Math.floor(segLen / step));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      sampled.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      });
    }
  }
  return sampled;
}

export function evaluateTracing(drawnStrokes, targetStrokes, tolerance = 20) {
  const drawnPoints = (drawnStrokes || []).flatMap((s) =>
    samplePolyline(getStrokePoints(s), 5)
  );
  const targetPoints = (targetStrokes || []).flatMap((s) =>
    samplePolyline(getStrokePoints(s), 6)
  );

  if (drawnPoints.length < 6) {
    return {
      passed: false,
      coverage: 0,
      precision: 0,
      score: 0,
      message: 'Trace completely over the dotted guide line before checking!',
    };
  }

  let coveredCount = 0;
  for (const tp of targetPoints) {
    let minD = Infinity;
    for (const dp of drawnPoints) {
      const d = distance(tp, dp);
      if (d < minD) minD = d;
      if (minD <= tolerance) break;
    }
    if (minD <= tolerance) coveredCount++;
  }

  const precisionTolerance = tolerance * 1.4;
  let insideCount = 0;
  for (const dp of drawnPoints) {
    let minD = Infinity;
    for (const tp of targetPoints) {
      const d = distance(dp, tp);
      if (d < minD) minD = d;
      if (minD <= precisionTolerance) break;
    }
    if (minD <= precisionTolerance) insideCount++;
  }

  const coverage = targetPoints.length ? coveredCount / targetPoints.length : 0;
  const precision = drawnPoints.length ? insideCount / drawnPoints.length : 0;
  const covPct = Math.round(coverage * 100);
  const precPct = Math.round(precision * 100);
  const score = Math.round((coverage * 0.65 + precision * 0.35) * 100);
  const passed = coverage >= 0.88 && precision >= 0.75;

  let message = '';
  if (passed) {
    message = `Accurate tracing! ${covPct}% of dots covered (${precPct}% on-path)!`;
  } else if (coverage < 0.88) {
    message = `Only ${covPct}% of the dots are covered — draw right over ALL the dots from start to end!`;
  } else {
    message = `Too much of your line went off the dots (${precPct}% on-path). Trace neatly over the dotted line!`;
  }

  return { passed, coverage: covPct, precision: precPct, score, message };
}

export function evaluateCorridorControl(drawnStrokes, targetStrokes, corridorHalfWidth = 24) {
  const res = evaluateTracing(drawnStrokes, targetStrokes, corridorHalfWidth);
  if (res.coverage < 85) {
    return {
      ...res,
      passed: false,
      message: `Only ${res.coverage}% covered — trace inside the lane all the way from the green start dot to the star!`,
    };
  }
  const passed = res.coverage >= 85 && res.precision >= 80;
  return {
    ...res,
    passed,
    message: passed
      ? `Steady hands! ${res.coverage}% covered and ${res.precision}% inside the lane!`
      : `Your line went outside the lane walls (${res.precision}% inside). Clear and trace neatly inside the path!`,
  };
}

export function evaluateFreehandShape(drawnStrokes, expectedShape) {
  const normalizedStrokes = (drawnStrokes || [])
    .map(getStrokePoints)
    .filter((pts) => pts.length > 0);
  const pts = normalizedStrokes.flat();

  if (pts.length < 10) {
    return {
      passed: false,
      message: 'Draw a larger complete shape so we can check it!',
    };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let totalLen = 0;
  for (const strokePts of normalizedStrokes) {
    for (let i = 0; i < strokePts.length; i++) {
      const p = strokePts[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (i > 0) totalLen += distance(strokePts[i - 1], p);
    }
  }

  const width = maxX - minX;
  const height = maxY - minY;
  if (width < 45 || height < 45 || totalLen < 140) {
    return {
      passed: false,
      message: 'Draw a bigger, complete shape in the middle of the board!',
    };
  }

  const ratio = width / Math.max(1, height);
  const firstPt = normalizedStrokes[0][0];
  const lastStroke = normalizedStrokes[normalizedStrokes.length - 1];
  const lastPt = lastStroke[lastStroke.length - 1];
  const closedDist = distance(firstPt, lastPt);
  const isReasonablyClosed =
    closedDist < Math.max(width, height) * 0.35 || normalizedStrokes.length >= 3;

  if (!isReasonablyClosed) {
    return {
      passed: false,
      message: `Connect the start and end cleanly to close your ${expectedShape}!`,
    };
  }

  if (expectedShape === 'rectangle') {
    const looksRectangular = ratio >= 1.25 || ratio <= 0.78;
    return {
      passed: looksRectangular,
      message: looksRectangular
        ? 'Awesome Rectangle! Clear long sides and short sides!'
        : 'A rectangle needs 2 longer sides and 2 shorter sides — try again!',
    };
  }

  if (expectedShape === 'square') {
    const looksSquare = ratio >= 0.72 && ratio <= 1.38;
    return {
      passed: looksSquare,
      message: looksSquare
        ? 'Great Square! All four sides look balanced!'
        : 'Make all 4 sides of the square about the same length!',
    };
  }

  if (expectedShape === 'circle') {
    const balanced = ratio >= 0.72 && ratio <= 1.38;
    return {
      passed: balanced,
      message: balanced
        ? 'Smooth Circle! Round and evenly balanced!'
        : 'Try making your circle rounder and more even!',
    };
  }

  return {
    passed: true,
    message: `Great ${expectedShape}! Clean lines and well-closed shape!`,
  };
}

export function hasMeaningfulWriting(drawnStrokes, minLength = 55) {
  let len = 0;
  for (const stroke of drawnStrokes || []) {
    const pts = getStrokePoints(stroke);
    for (let i = 1; i < pts.length; i++) {
      len += distance(pts[i - 1], pts[i]);
    }
  }
  return len >= minLength;
}
