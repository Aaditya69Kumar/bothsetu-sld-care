import AsyncStorage from '@react-native-async-storage/async-storage';

export const TOTAL_LEVELS = 10;
export const PASS_THRESHOLD_PERCENT = 70;

export const ACHIEVEMENT_BADGES = [
  {
    id: 'first_step',
    title: 'Letter Explorer',
    description: 'Complete Level 1: Letter Grid Adventure',
    icon: '🔤',
    condition: (p) => Boolean(p.levels[1]?.completed),
  },
  {
    id: 'ocean_listener',
    title: 'Ocean Listener',
    description: 'Complete Level 2: Talking Octopus Word Game',
    icon: '🐙',
    condition: (p) => Boolean(p.levels[2]?.completed),
  },
  {
    id: 'volcano_climber',
    title: 'Volcano Braveheart',
    description: 'Conquer Level 3: Volcano Word Adventure',
    icon: '🌋',
    condition: (p) => Boolean(p.levels[3]?.completed),
  },
  {
    id: 'master_chef',
    title: 'Magic Word Chef',
    description: 'Complete Level 4: Magic Kitchen Spelling',
    icon: '🍳',
    condition: (p) => Boolean(p.levels[4]?.completed),
  },
  {
    id: 'beach_sorter',
    title: 'Beach Word Champion',
    description: 'Complete Level 5: Beach Crab Word Sorting',
    icon: '🦀',
    condition: (p) => Boolean(p.levels[5]?.completed),
  },
  {
    id: 'sky_catcher',
    title: 'Sky Parachute Ace',
    description: 'Complete Level 6: Word Parachute Adventure',
    icon: '🪂',
    condition: (p) => Boolean(p.levels[6]?.completed),
  },
  {
    id: 'sentence_architect',
    title: 'Sentence Builder',
    description: 'Complete Level 7: Sentence Builder Adventure',
    icon: '🧩',
    condition: (p) => Boolean(p.levels[7]?.completed),
  },
  {
    id: 'spelling_scholar',
    title: 'Spelling Star',
    description: 'Complete Level 8: Spelling List & Practice',
    icon: '📝',
    condition: (p) => Boolean(p.levels[8]?.completed),
  },
  {
    id: 'story_reader',
    title: 'Storybook Explorer',
    description: 'Complete Level 9: Storybook Reading Adventure',
    icon: '📖',
    condition: (p) => Boolean(p.levels[9]?.completed),
  },
  {
    id: 'gold_medal_master',
    title: 'Golden Perfectionist',
    description: 'Earn a Gold award (90%+) on any level',
    icon: '🥇',
    condition: (p) => Object.values(p.levels).some((l) => l.medal === 'gold'),
  },
  {
    id: 'star_collector',
    title: 'Star Collector',
    description: 'Earn 15 or more stars across the adventure',
    icon: '⭐',
    condition: (p) => getTotalStars(p) >= 15,
  },
  {
    id: 'grand_champion',
    title: 'Grand Literacy Hero',
    description: 'Complete Level 10 and unlock the Final Trophy!',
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
      completedExercises: 0,
    };
  }
  return {
    unlockedLevel: 1,
    currentMapNode: 1,
    totalPoints: 0,
    coins: 0,
    levels,
    customSpellingWords: [],
    storyProgress: {
      chaptersRead: [],
      lastPage: 0,
    },
    settings: {
      soundEnabled: true,
      speechEnabled: true,
      untimedMode: true,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function getStorageKey(user) {
  const raw = user?.isGuest ? 'guest' : (user?.id && user.id !== 'usr_default' ? String(user.id) : user?.email || user?.phone || 'guest');
  const identifier = raw.toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `bodh_setu_dyslexia_progress_v1_${identifier}`;
}

export async function loadProgressAsync(user) {
  try {
    const raw = await AsyncStorage.getItem(getStorageKey(user));
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw);
    const base = createInitialProgress();
    const mergedLevels = { ...base.levels };
    for (let i = 1; i <= TOTAL_LEVELS; i++) {
      if (parsed.levels && parsed.levels[i]) {
        mergedLevels[i] = { ...base.levels[i], ...parsed.levels[i] };
      }
      mergedLevels[i].unlocked = true;
    }
    return {
      ...base,
      ...parsed,
      levels: mergedLevels,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      storyProgress: { ...base.storyProgress, ...(parsed.storyProgress || {}) },
      customSpellingWords: Array.isArray(parsed.customSpellingWords)
        ? parsed.customSpellingWords
        : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export async function saveProgressAsync(user, progress) {
  try {
    const payload = {
      ...progress,
      lastUpdated: new Date().toISOString(),
    };
    await AsyncStorage.setItem(getStorageKey(user), JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function calculateRewardTier(percent) {
  if (percent >= 90) {
    return { passed: true, stars: 3, medal: 'gold', label: 'Gold Award', coinsEarned: 50 };
  }
  if (percent >= 80) {
    return { passed: true, stars: 2, medal: 'silver', label: 'Silver Award', coinsEarned: 35 };
  }
  if (percent >= PASS_THRESHOLD_PERCENT) {
    return { passed: true, stars: 1, medal: 'bronze', label: 'Bronze Award', coinsEarned: 20 };
  }
  return { passed: false, stars: 0, medal: null, label: 'Keep Practicing', coinsEarned: 5 };
}

export function recordLevelResult(progress, levelId, correctCount, totalQuestions) {
  const safeTotal = Math.max(1, totalQuestions);
  const percent = Math.round((correctCount / safeTotal) * 100);
  const reward = calculateRewardTier(percent);

  const prevLevel = progress.levels[levelId] || {
    unlocked: true,
    completed: false,
    bestScore: 0,
    lastScore: 0,
    stars: 0,
    medal: null,
    attempts: 0,
    completedExercises: 0,
  };

  const earnedPoints = correctCount * 20 + (reward.passed ? reward.stars * 30 : 10);
  const medalOrder = { null: 0, bronze: 1, silver: 2, gold: 3 };
  const bestMedal =
    medalOrder[reward.medal] > medalOrder[prevLevel.medal]
      ? reward.medal
      : prevLevel.medal;

  const updatedLevels = {
    ...progress.levels,
    [levelId]: {
      ...prevLevel,
      unlocked: true,
      completed: prevLevel.completed || reward.passed,
      bestScore: Math.max(prevLevel.bestScore, percent),
      lastScore: percent,
      stars: Math.max(prevLevel.stars, reward.stars),
      medal: bestMedal,
      attempts: (prevLevel.attempts || 0) + 1,
      completedExercises: 5,
    },
  };

  let newUnlockedLevel = progress.unlockedLevel || 1;
  let nextMapNode = levelId;

  if (reward.passed && levelId < TOTAL_LEVELS) {
    const nextId = levelId + 1;
    updatedLevels[nextId] = {
      ...updatedLevels[nextId],
      unlocked: true,
    };
    if (nextId > newUnlockedLevel) {
      newUnlockedLevel = nextId;
    }
    nextMapNode = nextId;
  }

  return {
    updatedProgress: {
      ...progress,
      unlockedLevel: newUnlockedLevel,
      currentMapNode: nextMapNode,
      totalPoints: (progress.totalPoints || 0) + earnedPoints,
      coins: (progress.coins || 0) + reward.coinsEarned,
      levels: updatedLevels,
    },
    resultSummary: {
      levelId,
      correctCount,
      totalQuestions: safeTotal,
      percent,
      previousScore: prevLevel.attempts > 0 ? prevLevel.lastScore : null,
      previousBest: prevLevel.attempts > 0 ? prevLevel.bestScore : null,
      attempts: (prevLevel.attempts || 0) + 1,
      earnedPoints,
      ...reward,
      unlockedNextLevel: reward.passed && levelId < TOTAL_LEVELS ? levelId + 1 : null,
      isGrandCompletion: reward.passed && levelId === TOTAL_LEVELS,
    },
  };
}

export function getTotalStars(progress) {
  return Object.values(progress.levels || {}).reduce((sum, lvl) => sum + (lvl.stars || 0), 0);
}

export function getCompletedCount(progress) {
  return Object.values(progress.levels || {}).filter((lvl) => lvl.completed).length;
}

export function getEarnedBadges(progress) {
  return ACHIEVEMENT_BADGES.filter((b) => b.condition(progress));
}
