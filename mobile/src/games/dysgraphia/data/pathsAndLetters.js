// Normalized Path Guides (360 x 220 coordinate space)

function makeCirclePoints(cx, cy, r, steps = 28) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const angle = -Math.PI / 2 + (i / steps) * Math.PI * 2;
    pts.push({
      x: Math.round(cx + Math.cos(angle) * r),
      y: Math.round(cy + Math.sin(angle) * r),
    });
  }
  return pts;
}

function makeArcPoints(cx, cy, rx, ry, startDeg, endDeg, steps = 16) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((startDeg + ((endDeg - startDeg) * i) / steps) * Math.PI) / 180;
    pts.push({
      x: Math.round(cx + Math.cos(rad) * rx),
      y: Math.round(cy + Math.sin(rad) * ry),
    });
  }
  return pts;
}

export const LINE_AND_SHAPE_PATHS = {
  straight_horiz: [[{ x: 55, y: 110 }, { x: 305, y: 110 }]],
  straight_vert: [[{ x: 180, y: 35 }, { x: 180, y: 185 }]],
  straight_double: [
    [{ x: 60, y: 75 }, { x: 300, y: 75 }],
    [{ x: 60, y: 145 }, { x: 300, y: 145 }],
  ],
  wave_smooth: [
    [
      { x: 45, y: 110 },
      { x: 85, y: 60 },
      { x: 130, y: 110 },
      { x: 175, y: 160 },
      { x: 220, y: 110 },
      { x: 265, y: 60 },
      { x: 315, y: 110 },
    ],
  ],
  zigzag_mountain: [
    [
      { x: 45, y: 155 },
      { x: 100, y: 65 },
      { x: 155, y: 155 },
      { x: 210, y: 65 },
      { x: 265, y: 155 },
      { x: 315, y: 65 },
    ],
  ],
  arch_curve: [makeArcPoints(180, 155, 115, 95, 180, 360, 22)],
  circle_big: [makeCirclePoints(180, 110, 72)],
  circle_small: [makeCirclePoints(180, 110, 48)],
  corridor_bridge: [
    [
      { x: 45, y: 150 },
      { x: 110, y: 150 },
      { x: 145, y: 80 },
      { x: 225, y: 80 },
      { x: 260, y: 145 },
      { x: 320, y: 145 },
    ],
  ],
  corridor_river: [
    [
      { x: 45, y: 75 },
      { x: 120, y: 150 },
      { x: 205, y: 70 },
      { x: 295, y: 145 },
    ],
  ],
  circle: [makeCirclePoints(180, 110, 68)],
  square: [
    [
      { x: 115, y: 45 },
      { x: 245, y: 45 },
      { x: 245, y: 175 },
      { x: 115, y: 175 },
      { x: 115, y: 45 },
    ],
  ],
  triangle: [
    [
      { x: 180, y: 40 },
      { x: 260, y: 175 },
      { x: 100, y: 175 },
      { x: 180, y: 40 },
    ],
  ],
  rectangle: [
    [
      { x: 75, y: 55 },
      { x: 285, y: 55 },
      { x: 285, y: 165 },
      { x: 75, y: 165 },
      { x: 75, y: 55 },
    ],
  ],
  diamond: [
    [
      { x: 180, y: 38 },
      { x: 265, y: 110 },
      { x: 180, y: 182 },
      { x: 95, y: 110 },
      { x: 180, y: 38 },
    ],
  ],
  star: [
    [
      { x: 180, y: 32 },
      { x: 204, y: 88 },
      { x: 264, y: 92 },
      { x: 218, y: 130 },
      { x: 234, y: 186 },
      { x: 180, y: 154 },
      { x: 126, y: 186 },
      { x: 142, y: 130 },
      { x: 96, y: 92 },
      { x: 156, y: 88 },
      { x: 180, y: 32 },
    ],
  ],
};

export const CONNECT_DOTS_PUZZLES = {
  triangle: {
    name: 'Sailboat Sail (Triangle)',
    dots: [
      { label: '1', x: 180, y: 40 },
      { label: '2', x: 260, y: 175 },
      { label: '3', x: 100, y: 175 },
      { label: '4', x: 180, y: 40 },
    ],
  },
  house: {
    name: 'Little Cottage',
    dots: [
      { label: '1', x: 115, y: 175 },
      { label: '2', x: 115, y: 100 },
      { label: '3', x: 180, y: 45 },
      { label: '4', x: 245, y: 100 },
      { label: '5', x: 245, y: 175 },
      { label: '6', x: 115, y: 175 },
    ],
  },
  diamond: {
    name: 'Kite Diamond',
    dots: [
      { label: '1', x: 180, y: 38 },
      { label: '2', x: 260, y: 110 },
      { label: '3', x: 180, y: 182 },
      { label: '4', x: 100, y: 110 },
      { label: '5', x: 180, y: 38 },
    ],
  },
};

const RAW_UPPER_LETTERS = {
  A: [
    [{ x: 50, y: 10 }, { x: 14, y: 110 }],
    [{ x: 50, y: 10 }, { x: 86, y: 110 }],
    [{ x: 26, y: 74 }, { x: 74, y: 74 }],
  ],
  B: [
    [{ x: 22, y: 10 }, { x: 22, y: 110 }],
    [{ x: 22, y: 10 }, { x: 64, y: 10 }, { x: 78, y: 26 }, { x: 78, y: 42 }, { x: 62, y: 58 }, { x: 22, y: 58 }],
    [{ x: 22, y: 58 }, { x: 68, y: 58 }, { x: 82, y: 74 }, { x: 82, y: 94 }, { x: 66, y: 110 }, { x: 22, y: 110 }],
  ],
  C: [
    [{ x: 82, y: 26 }, { x: 64, y: 10 }, { x: 38, y: 10 }, { x: 18, y: 34 }, { x: 18, y: 86 }, { x: 38, y: 110 }, { x: 64, y: 110 }, { x: 82, y: 94 }],
  ],
  D: [
    [{ x: 22, y: 10 }, { x: 22, y: 110 }],
    [{ x: 22, y: 10 }, { x: 62, y: 10 }, { x: 84, y: 34 }, { x: 84, y: 86 }, { x: 62, y: 110 }, { x: 22, y: 110 }],
  ],
  E: [
    [{ x: 24, y: 10 }, { x: 24, y: 110 }],
    [{ x: 24, y: 10 }, { x: 80, y: 10 }],
    [{ x: 24, y: 58 }, { x: 68, y: 58 }],
    [{ x: 24, y: 110 }, { x: 80, y: 110 }],
  ],
  F: [
    [{ x: 24, y: 10 }, { x: 24, y: 110 }],
    [{ x: 24, y: 10 }, { x: 80, y: 10 }],
    [{ x: 24, y: 58 }, { x: 68, y: 58 }],
  ],
  G: [
    [{ x: 80, y: 26 }, { x: 62, y: 10 }, { x: 36, y: 10 }, { x: 18, y: 34 }, { x: 18, y: 86 }, { x: 38, y: 110 }, { x: 68, y: 110 }, { x: 84, y: 90 }, { x: 84, y: 64 }, { x: 54, y: 64 }],
  ],
  H: [
    [{ x: 22, y: 10 }, { x: 22, y: 110 }],
    [{ x: 78, y: 10 }, { x: 78, y: 110 }],
    [{ x: 22, y: 58 }, { x: 78, y: 58 }],
  ],
  I: [
    [{ x: 28, y: 10 }, { x: 72, y: 10 }],
    [{ x: 50, y: 10 }, { x: 50, y: 110 }],
    [{ x: 28, y: 110 }, { x: 72, y: 110 }],
  ],
  J: [
    [{ x: 28, y: 10 }, { x: 76, y: 10 }],
    [{ x: 64, y: 10 }, { x: 64, y: 88 }, { x: 50, y: 110 }, { x: 30, y: 108 }, { x: 20, y: 92 }],
  ],
  K: [
    [{ x: 24, y: 10 }, { x: 24, y: 110 }],
    [{ x: 78, y: 10 }, { x: 24, y: 64 }],
    [{ x: 40, y: 48 }, { x: 80, y: 110 }],
  ],
  L: [
    [{ x: 24, y: 10 }, { x: 24, y: 110 }, { x: 80, y: 110 }],
  ],
  M: [
    [{ x: 16, y: 110 }, { x: 16, y: 10 }, { x: 50, y: 68 }, { x: 84, y: 10 }, { x: 84, y: 110 }],
  ],
  N: [
    [{ x: 20, y: 110 }, { x: 20, y: 10 }, { x: 80, y: 110 }, { x: 80, y: 10 }],
  ],
  O: [
    [{ x: 50, y: 10 }, { x: 22, y: 28 }, { x: 18, y: 60 }, { x: 22, y: 92 }, { x: 50, y: 110 }, { x: 78, y: 92 }, { x: 82, y: 60 }, { x: 78, y: 28 }, { x: 50, y: 10 }],
  ],
  P: [
    [{ x: 24, y: 10 }, { x: 24, y: 110 }],
    [{ x: 24, y: 10 }, { x: 68, y: 10 }, { x: 82, y: 26 }, { x: 82, y: 46 }, { x: 68, y: 62 }, { x: 24, y: 62 }],
  ],
  Q: [
    [{ x: 50, y: 10 }, { x: 22, y: 28 }, { x: 18, y: 60 }, { x: 22, y: 92 }, { x: 50, y: 110 }, { x: 78, y: 92 }, { x: 82, y: 60 }, { x: 78, y: 28 }, { x: 50, y: 10 }],
    [{ x: 60, y: 84 }, { x: 88, y: 114 }],
  ],
  R: [
    [{ x: 22, y: 10 }, { x: 22, y: 110 }],
    [{ x: 22, y: 10 }, { x: 66, y: 10 }, { x: 80, y: 24 }, { x: 80, y: 44 }, { x: 66, y: 58 }, { x: 22, y: 58 }],
    [{ x: 50, y: 58 }, { x: 82, y: 110 }],
  ],
  S: [
    [{ x: 78, y: 24 }, { x: 60, y: 10 }, { x: 34, y: 12 }, { x: 22, y: 30 }, { x: 34, y: 50 }, { x: 68, y: 64 }, { x: 80, y: 86 }, { x: 66, y: 108 }, { x: 36, y: 110 }, { x: 18, y: 94 }],
  ],
  T: [
    [{ x: 16, y: 10 }, { x: 84, y: 10 }],
    [{ x: 50, y: 10 }, { x: 50, y: 110 }],
  ],
  U: [
    [{ x: 20, y: 10 }, { x: 20, y: 82 }, { x: 34, y: 108 }, { x: 66, y: 108 }, { x: 80, y: 82 }, { x: 80, y: 10 }],
  ],
  V: [
    [{ x: 18, y: 10 }, { x: 50, y: 110 }, { x: 82, y: 10 }],
  ],
  W: [
    [{ x: 12, y: 10 }, { x: 30, y: 110 }, { x: 50, y: 48 }, { x: 70, y: 110 }, { x: 88, y: 10 }],
  ],
  X: [
    [{ x: 20, y: 10 }, { x: 80, y: 110 }],
    [{ x: 80, y: 10 }, { x: 20, y: 110 }],
  ],
  Y: [
    [{ x: 20, y: 10 }, { x: 50, y: 58 }],
    [{ x: 80, y: 10 }, { x: 50, y: 58 }, { x: 50, y: 110 }],
  ],
  Z: [
    [{ x: 18, y: 10 }, { x: 82, y: 10 }, { x: 18, y: 110 }, { x: 82, y: 110 }],
  ],
};

const RAW_LOWER_LETTERS = {
  b: [
    [{ x: 24, y: 10 }, { x: 24, y: 110 }],
    [{ x: 24, y: 66 }, { x: 46, y: 52 }, { x: 72, y: 60 }, { x: 80, y: 82 }, { x: 70, y: 106 }, { x: 46, y: 110 }, { x: 24, y: 98 }],
  ],
  d: [
    [{ x: 76, y: 64 }, { x: 54, y: 52 }, { x: 28, y: 62 }, { x: 22, y: 84 }, { x: 32, y: 106 }, { x: 56, y: 110 }, { x: 76, y: 96 }],
    [{ x: 76, y: 10 }, { x: 76, y: 110 }],
  ],
  p: [
    [{ x: 24, y: 42 }, { x: 24, y: 118 }],
    [{ x: 24, y: 54 }, { x: 48, y: 42 }, { x: 74, y: 50 }, { x: 80, y: 72 }, { x: 70, y: 94 }, { x: 46, y: 98 }, { x: 24, y: 86 }],
  ],
  q: [
    [{ x: 74, y: 54 }, { x: 52, y: 42 }, { x: 26, y: 50 }, { x: 20, y: 72 }, { x: 30, y: 94 }, { x: 54, y: 98 }, { x: 74, y: 86 }],
    [{ x: 74, y: 42 }, { x: 74, y: 118 }],
  ],
  m: [
    [{ x: 14, y: 48 }, { x: 14, y: 110 }],
    [{ x: 14, y: 66 }, { x: 30, y: 48 }, { x: 48, y: 64 }, { x: 48, y: 110 }],
    [{ x: 48, y: 66 }, { x: 66, y: 48 }, { x: 84, y: 64 }, { x: 84, y: 110 }],
  ],
  n: [
    [{ x: 24, y: 48 }, { x: 24, y: 110 }],
    [{ x: 24, y: 68 }, { x: 48, y: 48 }, { x: 74, y: 64 }, { x: 74, y: 110 }],
  ],
};

export function getLetterStrokes(char, box = { x: 105, y: 25, w: 150, h: 170 }) {
  const isLower = char === char.toLowerCase() && RAW_LOWER_LETTERS[char];
  const raw = isLower ? RAW_LOWER_LETTERS[char] : RAW_UPPER_LETTERS[char.toUpperCase()] || RAW_UPPER_LETTERS.A;

  return raw.map((stroke) =>
    stroke.map((pt) => ({
      x: Math.round(box.x + (pt.x / 100) * box.w),
      y: Math.round(box.y + (pt.y / 120) * box.h),
    }))
  );
}

export function buildWordStrokeGroups(word, canvasW = 360, canvasH = 220) {
  const letters = word.toUpperCase().split('');
  const count = letters.length;
  const paddingX = 24;
  const gap = count >= 5 ? 10 : count === 4 ? 14 : 22;
  const availW = canvasW - paddingX * 2 - gap * (count - 1);
  const letterW = Math.min(82, Math.floor(availW / count));
  const totalUsedW = letterW * count + gap * (count - 1);
  const startX = Math.round((canvasW - totalUsedW) / 2);
  const letterH = Math.min(148, Math.round(letterW * 1.75));
  const startY = Math.round((canvasH - letterH) / 2);

  return letters.map((ch, idx) => {
    const box = {
      x: startX + idx * (letterW + gap),
      y: startY,
      w: letterW,
      h: letterH,
    };
    return {
      letter: ch,
      box,
      strokes: getLetterStrokes(ch, box),
    };
  });
}
