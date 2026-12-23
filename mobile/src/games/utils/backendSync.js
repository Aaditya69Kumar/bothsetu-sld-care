import { api } from '../../lib/api';

export function resolveGameUserId(user) {
  if (user?.isGuest) return 'guest_user';
  if (user?.id && user.id !== 'usr_default') return String(user.id);
  if (user?.email) return user.email.trim().toLowerCase();
  if (user?.phone) return user.phone.trim();
  return 'guest_user';
}

function normalizeRemoteProgress(moduleName, base, remoteProgress, itemKeys) {
  if (!remoteProgress || typeof remoteProgress !== 'object') return base;
  const bucketKey = moduleName === 'dyscalculia' ? 'games' : 'levels';
  const mergedBucket = { ...base[bucketKey] };
  const remoteBucket = remoteProgress[bucketKey] || {};

  for (const key of itemKeys) {
    if (remoteBucket[key]) {
      const fallbackUnlocked = Boolean(mergedBucket[key]?.unlocked);
      mergedBucket[key] = {
        ...mergedBucket[key],
        ...remoteBucket[key],
        unlocked:
          moduleName === 'dyscalculia'
            ? true
            : Boolean(remoteBucket[key].unlocked ?? fallbackUnlocked),
      };
    }
  }

  return {
    ...base,
    ...remoteProgress,
    [bucketKey]: mergedBucket,
    settings: { ...base.settings, ...(remoteProgress.settings || {}) },
  };
}

export async function loadModuleProgressFromBackend(
  moduleName,
  user,
  localProgress,
  baseProgress,
  itemKeys,
  saveLocalFn
) {
  const userId = resolveGameUserId(user);
  let merged = localProgress;
  let attempts = [];
  let scoreLookup = {};

  try {
    const res = await api.getGameProgress(moduleName, userId, '');
    if (res.success && res.data) {
      attempts = Array.isArray(res.data.attempts) ? res.data.attempts : [];
      scoreLookup = res.data.score_lookup || {};

      const remoteProg = res.data.progress_data;
      if (remoteProg && typeof remoteProg === 'object' && Object.keys(remoteProg).length > 0) {
        const normalizedRemote = normalizeRemoteProgress(
          moduleName,
          baseProgress,
          remoteProg,
          itemKeys
        );
        const remoteUpdated = Date.parse(normalizedRemote.lastUpdated || '') || 0;
        const localUpdated = Date.parse(localProgress?.lastUpdated || '') || 0;
        const remotePoints = Number(normalizedRemote.totalPoints || 0);
        const localPoints = Number(localProgress?.totalPoints || 0);
        const bucketKey = moduleName === 'dyscalculia' ? 'games' : 'levels';
        const localHasAttempts = Object.values(localProgress?.[bucketKey] || {}).some(
          (item) => (item?.attempts || 0) > 0
        );
        const remoteHasAttempts = Object.values(normalizedRemote?.[bucketKey] || {}).some(
          (item) => (item?.attempts || 0) > 0
        );

        if (
          remotePoints > localPoints ||
          (remoteHasAttempts && !localHasAttempts) ||
          (remotePoints === localPoints && remoteUpdated >= localUpdated)
        ) {
          merged = normalizedRemote;
          if (saveLocalFn) {
            await saveLocalFn(user, merged);
          }
        } else if (localPoints > remotePoints || (localHasAttempts && !remoteHasAttempts)) {
          api.saveGameProgress(moduleName, {
            user_id: userId,
            child_id: '',
            progress_data: localProgress,
          }).catch(() => {});
        }
      } else if ((localProgress?.totalPoints || 0) > 0) {
        api.saveGameProgress(moduleName, {
          user_id: userId,
          child_id: '',
          progress_data: localProgress,
        }).catch(() => {});
      }
    }
  } catch {
    // Keep local progress if offline
  }

  return {
    progress: merged,
    attempts,
    scoreLookup,
  };
}

export async function syncModuleAttemptToBackend({
  moduleName,
  user,
  childId = '',
  levelOrGameId,
  gameTitle,
  score,
  correctCount,
  totalQuestions,
  stars,
  medal,
  difficulty = 'easy',
  avgSeconds = null,
  earnedPoints = 0,
  coinsEarned = 0,
  progressData,
}) {
  const userId = resolveGameUserId(user);
  try {
    const res = await api.recordGameAttempt(moduleName, {
      user_id: userId,
      child_id: childId || '',
      module: moduleName,
      level_or_game_id: String(levelOrGameId),
      game_title: gameTitle || '',
      score: Math.round(score || 0),
      correct_count: correctCount || 0,
      total_questions: totalQuestions || 0,
      stars: stars || 0,
      medal: medal || null,
      difficulty: difficulty || 'easy',
      avg_seconds: avgSeconds,
      earned_points: earnedPoints || 0,
      coins_earned: coinsEarned || 0,
      progress_data: progressData,
    });
    if (res.success && res.data) {
      return res.data;
    }
  } catch {
    // Offline fallback handled locally
  }
  return null;
}

export async function syncModuleProgressToBackend(moduleName, user, progressData) {
  const userId = resolveGameUserId(user);
  try {
    await api.saveGameProgress(moduleName, {
      user_id: userId,
      child_id: '',
      progress_data: progressData,
    });
  } catch {
    // Ignore offline errors
  }
}

export async function resetModuleProgressOnBackend(moduleName, user) {
  const userId = resolveGameUserId(user);
  try {
    await api.resetGameProgress(moduleName, userId, '');
  } catch {
    // Ignore offline errors
  }
}

export function formatPlayedTime(isoStr) {
  if (!isoStr) return 'Just now';
  try {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return 'Recent';
    return d.toLocaleDateString(undefined, {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

export function formatItemHistoryLine(entry, lookupEntry) {
  const attempts = Math.max(Number(entry?.attempts || 0), Number(lookupEntry?.attempts_count || 0));
  if (attempts <= 0) return null;
  const lastScore =
    entry?.lastScore !== undefined && entry?.lastScore !== null
      ? Number(entry.lastScore)
      : Number(lookupEntry?.last_score || 0);
  const bestScore = Math.max(Number(entry?.bestScore || 0), Number(lookupEntry?.best_score || 0));
  const label = attempts === 1 ? '1 play' : `${attempts} plays`;
  return `Prev Play: ${lastScore}% · Best: ${bestScore}% · ${label}`;
}
