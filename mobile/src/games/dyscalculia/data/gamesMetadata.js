// Dyscalculia 6-Game Definitions, Difficulty Levels & Question Generators

export const DYSCALCULIA_GAMES = [
  {
    id: 'dot-flash',
    numId: 1,
    title: 'Dot Flash',
    subtitle: 'Quantity sense',
    description: 'Glance at the dots, then tell how many.',
    instruction: 'Dots appear for a moment, then hide. Tell how many you saw.',
    thumbText: '⚈⚈⚈',
    emoji: '⚈',
    gradient: ['#14A3B8', '#5AC8C0'],
    themeBg: 'from-cyan-100 via-sky-100 to-indigo-100',
  },
  {
    id: 'compare',
    numId: 2,
    title: 'Bigger or Smaller',
    subtitle: 'Number comparison',
    description: 'Pick the bigger or smaller number or group.',
    instruction: 'Tap the bigger or smaller one as asked.',
    thumbText: '> <',
    emoji: '⇄',
    gradient: ['#7B6FC9', '#A79AE0'],
    themeBg: 'from-violet-100 via-purple-50 to-pink-100',
  },
  {
    id: 'number-line',
    numId: 3,
    title: 'Number Line',
    subtitle: 'Number line estimation',
    description: 'Tap the line where the number belongs.',
    instruction: 'The line goes from 0 to the biggest number. Tap where the number belongs.',
    thumbText: '0—10',
    emoji: '📏',
    gradient: ['#E0719A', '#F2A3B8'],
    themeBg: 'from-amber-50 via-yellow-50 to-pink-100',
  },
  {
    id: 'number-match',
    numId: 4,
    title: 'Number Match',
    subtitle: 'Symbol and quantity link',
    description: 'Match numbers, words and dot groups.',
    instruction: 'Match numbers with words and dot groups.',
    thumbText: '3 = ⚈⚈⚈',
    emoji: '🔗',
    gradient: ['#F09A4D', '#F5C26B'],
    themeBg: 'from-orange-100 via-amber-50 to-pink-100',
  },
  {
    id: 'patterns',
    numId: 5,
    title: 'Number Patterns',
    subtitle: 'Sequencing',
    description: 'Find the missing number in the pattern.',
    instruction: 'Look at how the numbers change. Tap the missing one.',
    thumbText: '2 4 _ 8',
    emoji: '🧩',
    gradient: ['#3FAE7A', '#7CD1A0'],
    themeBg: 'from-emerald-100 via-teal-50 to-purple-100',
  },
  {
    id: 'quick-sums',
    numId: 6,
    title: 'Quick Sums',
    subtitle: 'Fact fluency',
    description: 'Solve quick add and take-away problems.',
    instruction: 'Answer each problem. Take your time.',
    thumbText: '3+4',
    emoji: '➕',
    gradient: ['#E2655F', '#F0A08A'],
    themeBg: 'from-amber-100 via-orange-100 to-rose-100',
  },
];

export const MATH_DIFFICULTIES = {
  easy: { key: 'easy', label: 'Easy (to 10)', range: 10 },
  medium: { key: 'medium', label: 'Medium (to 20)', range: 20 },
  hard: { key: 'hard', label: 'Hard (to 100)', range: 100 },
};

const NUMBER_WORDS =
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(
    ' '
  );

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function nearOptions(correct, lo, hi, extra = null) {
  const basePool = (extra || []).concat([
    correct - 1,
    correct + 1,
    correct - 2,
    correct + 2,
    correct - 3,
    correct + 3,
  ]);
  const filtered = basePool.filter(
    (x, idx, arr) => Number.isInteger(x) && x >= lo && x <= hi && x !== correct && arr.indexOf(x) === idx
  );
  while (filtered.length < 3) {
    const candidate = randomInt(lo, hi);
    if (candidate !== correct && !filtered.includes(candidate)) {
      filtered.push(candidate);
    }
  }
  const picked = shuffled(extra ? filtered : filtered.slice(0, 6)).slice(0, 3);
  return shuffled(picked.concat(correct)).map((v) => ({ value: v, kind: 'number' }));
}

function dotPattern(count, total) {
  const arr = [];
  for (let i = 0; i < total; i += 1) arr.push(i < count);
  return shuffled(arr);
}

function generateDotFlash(r) {
  const n = randomInt(1, r === 10 ? 5 : r === 20 ? 9 : 12);
  return {
    type: 'dot-flash',
    prompt: 'How many dots did you see?',
    speech: 'How many dots did you see?',
    flashMs: r === 10 ? 2200 : r === 20 ? 1600 : 1200,
    dotsPattern: dotPattern(n, 15),
    options: nearOptions(n, 1, 15),
    answer: n,
  };
}

function generateCompare(r) {
  const big = Math.random() < 0.5;
  const sp = r > 20 ? 15 : 4;
  const a = randomInt(1, r);
  let b = a;
  while (b === a) {
    b = randomInt(Math.max(1, a - sp), Math.min(r, a + sp));
  }
  const useDots = r < 100 && Math.max(a, b) <= 20 && Math.random() < 0.5;
  const answer = big ? Math.max(a, b) : Math.min(a, b);
  return {
    type: 'choice',
    prompt: `Which is ${big ? 'bigger' : 'smaller'}?`,
    speech: `Which is ${big ? 'bigger' : 'smaller'}?`,
    options: shuffled([a, b]).map((v) => ({
      value: v,
      kind: useDots ? 'dots' : 'number',
      dotsPattern: useDots ? dotPattern(v, 20) : null,
    })),
    answer,
  };
}

function generateNumberLine(r) {
  const t = randomInt(1, r - 1);
  return {
    type: 'number-line',
    prompt: `Tap the line where ${t} goes.`,
    speech: `Where does ${t} go on the line?`,
    range: r,
    tolerance: r === 100 ? 8 : r * 0.1,
    answer: t,
  };
}

function generateNumberMatch(r) {
  const m = Math.min(r, 20);
  const n = randomInt(1, m);
  const t = randomInt(0, 2);
  const opts = nearOptions(n, 1, m);

  if (t === 0) {
    return {
      type: 'choice',
      prompt: 'Which group has this many?',
      speech: `Which group has ${n}?`,
      visual: { kind: 'number', value: n },
      options: opts.map((o) => ({
        value: o.value,
        kind: 'dots',
        dotsPattern: dotPattern(o.value, 20),
      })),
      answer: n,
    };
  }
  if (t === 1) {
    return {
      type: 'choice',
      prompt: 'What number is this?',
      speech: 'What number is this?',
      visual: { kind: 'dots', value: n, dotsPattern: dotPattern(n, 20) },
      options: opts,
      answer: n,
    };
  }
  return {
    type: 'choice',
    prompt: 'Which number is this word?',
    speech: NUMBER_WORDS[n],
    visual: { kind: 'word', value: NUMBER_WORDS[n] },
    options: opts,
    answer: n,
  };
}

function generatePattern(r) {
  const step =
    r === 10
      ? randomInt(1, 2)
      : r === 20
      ? [2, 3, 5][randomInt(0, 2)]
      : [2, 5, 10][randomInt(0, 2)];
  const start = randomInt(0, r === 100 ? 30 : 8);
  const hiddenIdx = randomInt(1, 3);
  const seq = [0, 1, 2, 3, 4].map((k) => start + k * step);
  const c = seq[hiddenIdx];
  return {
    type: 'choice',
    prompt: 'What number is missing?',
    speech: 'Find the missing number in the pattern.',
    visual: { kind: 'sequence', value: seq, missingIndex: hiddenIdx },
    options: nearOptions(c, 0, 999, [c - step, c + step, c + 1, c - 1]),
    answer: c,
  };
}

function generateQuickSum(r) {
  const m = r === 10 ? 5 : r === 20 ? 10 : 50;
  const x = randomInt(1, m);
  const y = randomInt(1, m);
  const sub = Math.random() < 0.4;
  const hi = Math.max(x, y);
  const lo = Math.min(x, y);
  const c = sub ? hi - lo : x + y;
  const w = sub ? hi + lo : hi - lo;
  const expr = sub ? `${hi} − ${lo}` : `${x} + ${y}`;
  return {
    type: 'choice',
    prompt: 'Solve it.',
    speech: sub ? `${hi} minus ${lo}?` : `${x} plus ${y}?`,
    visual: { kind: 'expression', value: `${expr} = ?` },
    options: nearOptions(c, 0, 999, [c - 1, c + 1, w, c + 2]),
    answer: c,
  };
}

const GENERATORS = {
  'dot-flash': generateDotFlash,
  compare: generateCompare,
  'number-line': generateNumberLine,
  'number-match': generateNumberMatch,
  patterns: generatePattern,
  'quick-sums': generateQuickSum,
};

export function createDyscalculiaRound(gameId, difficulty = 'easy', count = 10) {
  const range = MATH_DIFFICULTIES[difficulty]?.range || MATH_DIFFICULTIES.easy.range;
  const gen = GENERATORS[gameId] || generateDotFlash;
  return Array.from({ length: count }, () => gen(range));
}

export function getAccuracyLabel(accuracyRatio) {
  if (accuracyRatio >= 0.8) return { text: 'On track', tone: 'emerald' };
  if (accuracyRatio >= 0.6) return { text: 'Keep practising', tone: 'amber' };
  return { text: 'May need support', tone: 'rose' };
}
