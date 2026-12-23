import AsyncStorage from '@react-native-async-storage/async-storage';
import { DYSCALCULIA_GAMES } from '../data/gamesMetadata';

export const TOTAL_GAMES = DYSCALCULIA_GAMES.length;
export const PASS_THRESHOLD_PERCENT = 70;

export const DYSCALCULIA_BADGES = [
  {
    id: 'dot_flash_ace',
    title: 'Quantity Spotter',
    description: 'Complete Dot Flash with 70%+',
    icon: '⚈',
    condition: (p) => Boolean(p.games['dot-flash']?.completed),
  },
  {
    id: 'compare_pro',
    title: 'Comparison Explorer',
    description: 'Complete Bigger or Smaller with 70%+',
    icon: '⇄',
    condition: (p) => Boolean(p.games.compare?.completed),
  },
  {
    id: 'line_navigator',
    title: 'Number Line Guide',
    description: 'Complete Number Line with 70%+',
    icon: '📏',
    condition: (p) => Boolean(p.games['number-line']?.completed),
  },
  {
    id: 'match_linker',
    title: 'Symbol Linker',
    description: 'Complete Number Match with 70%+',
    icon: '🔗',
    condition: (p) => Boolean(p.games['number-match']?.completed),
  },
  {
    id: 'pattern_finder',
    title: 'Pattern Detective',
    description: 'Complete Number Patterns with 70%+',
    icon: '🧩',
    condition: (p) => Boolean(p.games.patterns?.completed),
  },
  {
    id: 'sum_wizard',
    title: 'Quick Sums Wiz',
    description: 'Complete Quick Sums with 70%+',
    icon: '➕',
    condition: (p) => Boolean(p.games['quick-sums']?.completed),
  },
  {
    id: 'math_gold',
    title: 'Golden Mathematician',
    description: 'Earn a Gold Award (90%+) on any number game',
    icon: '🥇',
    condition: (p) => Object.values(p.games || {}).some((g) => g.medal === 'gold'),
  },
  {
    id: 'all_six_champion',
    title: 'Number Sense Champion',
    description: 'Complete all 6 Dyscalculia games!',
    icon: '🏆',
    condition: (p) => getCompletedCount(p) === TOTAL_GAMES,
  },
];

export function createInitialProgress() {
  const games = {};
  for (const g of DYSCALCULIA_GAMES) {
    games[g.id] = {
      unlocked: true,
      completed: false,
      bestScore: 0,
      lastScore: 0,
      lastAccuracy: null,
      lastAvgSeconds: null,
      lastDifficulty: null,
      stars: 0,
      medal: null,
      attempts: 0,
    };
  }
  return {
    difficulty: 'easy',
    totalPoints: 0,
    coins: 0,
    games,
    settings: {
      soundEnabled: false,
      speechEnabled: false,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function getStorageKey(user) {
  const raw = user?.isGuest ? 'guest' : (user?.id && user.id !== 'usr_default' ? String(user.id) : user?.email || user?.phone || 'guest');
  const id = raw.toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `bodh_setu_dyscalculia_progress_v1_${id}`;
}

export async function loadProgressAsync(user) {
  try {
    const raw = await AsyncStorage.getItem(getStorageKey(user));
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw);
    const base = createInitialProgress();
    const mergedGames = { ...base.games };
    for (const g of DYSCALCULIA_GAMES) {
      if (parsed.games?.[g.id]) {
        mergedGames[g.id] = { ...base.games[g.id], ...parsed.games[g.id], unlocked: true };
      }
    }
    return {
      ...base,
      ...parsed,
      games: mergedGames,
      settings: { ...base.settings, ...(parsed.settings || {}) },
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
  if (percent >= 90) return { passed: true, stars: 3, medal: 'gold', label: 'Gold Award', coinsEarned: 50 };
  if (percent >= 80) return { passed: true, stars: 2, medal: 'silver', label: 'Silver Award', coinsEarned: 35 };
  if (percent >= PASS_THRESHOLD_PERCENT) {
    return { passed: true, stars: 1, medal: 'bronze', label: 'Bronze Award', coinsEarned: 20 };
  }
  return { passed: false, stars: 0, medal: null, label: 'Keep Practicing', coinsEarned: 5 };
}

export function recordGameResult(progress, gameId, correctCount, totalQuestions, averageSeconds, difficulty) {
  const safeTotal = Math.max(1, totalQuestions);
  const accuracy = correctCount / safeTotal;
  const percent = Math.round(accuracy * 100);
  const reward = calculateRewardTier(percent);

  const prev = progress.games[gameId] || {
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

  const updatedGames = {
    ...progress.games,
    [gameId]: {
      ...prev,
      unlocked: true,
      completed: prev.completed || reward.passed,
      bestScore: Math.max(prev.bestScore, percent),
      lastScore: percent,
      lastAccuracy: accuracy,
      lastAvgSeconds: averageSeconds,
      lastDifficulty: difficulty,
      stars: Math.max(prev.stars, reward.stars),
      medal: bestMedal,
      attempts: (prev.attempts || 0) + 1,
    },
  };

  const gameMeta = DYSCALCULIA_GAMES.find((g) => g.id === gameId);
  const nextGame = gameMeta && gameMeta.numId < TOTAL_GAMES ? DYSCALCULIA_GAMES[gameMeta.numId] : null;

  return {
    updatedProgress: {
      ...progress,
      difficulty,
      totalPoints: (progress.totalPoints || 0) + earnedPoints,
      coins: (progress.coins || 0) + reward.coinsEarned,
      games: updatedGames,
    },
    resultSummary: {
      gameId,
      correctCount,
      totalQuestions: safeTotal,
      percent,
      previousScore: prev.attempts > 0 ? prev.lastScore : null,
      previousBest: prev.attempts > 0 ? prev.bestScore : null,
      attempts: (prev.attempts || 0) + 1,
      accuracy,
      averageSeconds,
      difficulty,
      earnedPoints,
      ...reward,
      nextGameId: nextGame ? nextGame.id : null,
      nextGameTitle: nextGame ? nextGame.title : null,
      isAllComplete: Object.values(updatedGames).every((g) => g.completed),
    },
  };
}

export function getTotalStars(progress) {
  return Object.values(progress.games || {}).reduce((sum, g) => sum + (g.stars || 0), 0);
}

export function getCompletedCount(progress) {
  return Object.values(progress.games || {}).filter((g) => g.completed).length;
}

export function getEarnedBadges(progress) {
  return DYSCALCULIA_BADGES.filter((b) => b.condition(progress));
}
