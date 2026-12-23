import AsyncStorage from '@react-native-async-storage/async-storage';

export const TOTAL_LEVELS = 10;
export const PASS_THRESHOLD_PERCENT = 70;

export const DYSGRAPHIA_BADGES = [
  {
    id: 'steady_pencil',
    title: 'Steady Pencil',
    description: 'Complete Level 1: Pencil Playground',
    icon: '✏️',
    condition: (p) => Boolean(p.levels[1]?.completed),
  },
  {
    id: 'shape_artist',
    title: 'Shape Island Artist',
    description: 'Complete Level 2: Shape Drawing Island',
    icon: '🔷',
    condition: (p) => Boolean(p.levels[2]?.completed),
  },
  {
    id: 'alphabet_tracer',
    title: 'Alphabet Tracer',
    description: 'Complete Level 3: Letter Tracing Garden',
    icon: '🌱',
    condition: (p) => Boolean(p.levels[3]?.completed),
  },
  {
    id: 'word_weaver',
    title: 'Forest Word Tracer',
    description: 'Complete Level 4: Word Tracing Forest',
    icon: '🌲',
    condition: (p) => Boolean(p.levels[4]?.completed),
  },
  {
    id: 'stroke_knight',
    title: 'Formation Knight',
    description: 'Complete Level 5: Letter Formation Castle',
    icon: '🏰',
    condition: (p) => Boolean(p.levels[5]?.completed),
  },
  {
    id: 'notebook_writer',
    title: 'Independent Writer',
    description: 'Complete Level 6: Handwriting Practice Town',
    icon: '📓',
    condition: (p) => Boolean(p.levels[6]?.completed),
  },
  {
    id: 'letter_detective',
    title: 'Workshop Fixer',
    description: 'Complete Level 7: Missing Letters Workshop',
    icon: '🛠️',
    condition: (p) => Boolean(p.levels[7]?.completed),
  },
  {
    id: 'mountain_speller',
    title: 'Mountain Speller',
    description: 'Complete Level 8: Spelling Challenge Mountain',
    icon: '⛰️',
    condition: (p) => Boolean(p.levels[8]?.completed),
  },
  {
    id: 'sentence_royalty',
    title: 'Sentence Architect',
    description: 'Complete Level 9: Sentence Builder Kingdom',
    icon: '👑',
    condition: (p) => Boolean(p.levels[9]?.completed),
  },
  {
    id: 'gold_award_writer',
    title: 'Golden Pen',
    description: 'Earn a Gold Medal (90%+) on any level',
    icon: '🥇',
    condition: (p) => Object.values(p.levels).some((l) => l.medal === 'gold'),
  },
  {
    id: 'grand_scribe',
    title: 'Grand Handwriting Hero',
    description: 'Complete Level 10 and win the Final Gold Trophy!',
    icon: '🏆',
    condition: (p) => Boolean(p.levels[10]?.completed),
  },
];

export function createInitialProgress() {
  const levels = {};
  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    levels[i] = {
      unlocked: true,
      completed: false,
      bestScore: 0,
      lastScore: 0,
      stars: 0,
      medal: null,
      attempts: 0,
    };
  }
  return {
    unlockedLevel: 1,
    totalPoints: 0,
    coins: 0,
    levels,
    savedDrawings: [],
    settings: {
      soundEnabled: true,
      speechEnabled: true,
      reduceAnimations: false,
      pencilSize: 6,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function getStorageKey(user) {
  const raw = user?.isGuest ? 'guest' : (user?.id && user.id !== 'usr_default' ? String(user.id) : user?.email || user?.phone || 'guest');
  const id = raw.toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `bodh_setu_dysgraphia_progress_v1_${id}`;
}

export async function loadProgressAsync(user) {
  try {
    const raw = await AsyncStorage.getItem(getStorageKey(user));
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw);
    const base = createInitialProgress();
    const mergedLevels = { ...base.levels };
    for (let i = 1; i <= TOTAL_LEVELS; i++) {
      if (parsed.levels?.[i]) {
        mergedLevels[i] = { ...base.levels[i], ...parsed.levels[i] };
      }
      mergedLevels[i].unlocked = true;
    }
    return {
      ...base,
      ...parsed,
      levels: mergedLevels,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      savedDrawings: Array.isArray(parsed.savedDrawings) ? parsed.savedDrawings : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export async function saveProgressAsync(user, progress) {
  try {
    await AsyncStorage.setItem(
      getStorageKey(user),
      JSON.stringify({ ...progress, lastUpdated: new Date().toISOString() })
    );
  } catch {
    // Ignore storage errors
  }
}

export function calculateRewardTier(percent) {
  if (percent >= 90) return { passed: true, stars: 3, medal: 'gold', label: 'Gold Medal', coinsEarned: 50 };
  if (percent >= 80) return { passed: true, stars: 2, medal: 'silver', label: 'Silver Medal', coinsEarned: 35 };
  if (percent >= PASS_THRESHOLD_PERCENT) {
    return { passed: true, stars: 1, medal: 'bronze', label: 'Bronze Medal', coinsEarned: 20 };
  }
  return { passed: false, stars: 0, medal: null, label: 'Keep Practicing', coinsEarned: 5 };
}

export function recordLevelResult(progress, levelId, correctCount, totalQuestions) {
  const safeTotal = Math.max(1, totalQuestions);
  const percent = Math.round((correctCount / safeTotal) * 100);
  const reward = calculateRewardTier(percent);

  const prev = progress.levels[levelId] || {
    unlocked: true,
    completed: false,
    bestScore: 0,
    lastScore: 0,
    stars: 0,
    medal: null,
    attempts: 0,
  };

  const medalOrder = { null: 0, bronze: 1, silver: 2, gold: 3 };
  const bestMedal = medalOrder[reward.medal] > medalOrder[prev.medal] ? reward.medal : prev.medal;
  const earnedPoints = correctCount * 20 + (reward.passed ? reward.stars * 30 : 10);

  const updatedLevels = {
    ...progress.levels,
    [levelId]: {
      ...prev,
      unlocked: true,
      completed: prev.completed || reward.passed,
      bestScore: Math.max(prev.bestScore, percent),
      lastScore: percent,
      stars: Math.max(prev.stars, reward.stars),
      medal: bestMedal,
      attempts: (prev.attempts || 0) + 1,
    },
  };

  let unlockedLevel = progress.unlockedLevel || 1;
  if (reward.passed && levelId < TOTAL_LEVELS) {
    const nextId = levelId + 1;
    updatedLevels[nextId] = { ...updatedLevels[nextId], unlocked: true };
    if (nextId > unlockedLevel) unlockedLevel = nextId;
  }

  return {
    updatedProgress: {
      ...progress,
      unlockedLevel,
      totalPoints: (progress.totalPoints || 0) + earnedPoints,
      coins: (progress.coins || 0) + reward.coinsEarned,
      levels: updatedLevels,
    },
    resultSummary: {
      levelId,
      correctCount,
      totalQuestions: safeTotal,
      percent,
      previousScore: prev.attempts > 0 ? prev.lastScore : null,
      previousBest: prev.attempts > 0 ? prev.bestScore : null,
      attempts: (prev.attempts || 0) + 1,
      earnedPoints,
      ...reward,
      unlockedNextLevel: reward.passed && levelId < TOTAL_LEVELS ? levelId + 1 : null,
      isGrandCompletion: reward.passed && levelId === TOTAL_LEVELS,
    },
  };
}

export function getTotalStars(progress) {
  return Object.values(progress.levels || {}).reduce((sum, l) => sum + (l.stars || 0), 0);
}

export function getCompletedCount(progress) {
  return Object.values(progress.levels || {}).filter((l) => l.completed).length;
}

export function getEarnedBadges(progress) {
  return DYSGRAPHIA_BADGES.filter((b) => b.condition(progress));
}
