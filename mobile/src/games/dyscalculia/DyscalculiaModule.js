import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DYSCALCULIA_GAMES } from './data/gamesMetadata';
import {
  createInitialProgress,
  loadProgressAsync,
  recordGameResult,
  saveProgressAsync,
} from './utils/progression';
import { stopSpeech } from '../utils/soundEngine';
import {
  loadModuleProgressFromBackend,
  resetModuleProgressOnBackend,
  syncModuleAttemptToBackend,
  syncModuleProgressToBackend,
} from '../utils/backendSync';
import { DyscalculiaMap } from './components/DyscalculiaMap';
import { DyscalculiaPlayScreen } from './components/DyscalculiaPlayScreen';
import { DyscalculiaResultScreen } from './components/DyscalculiaResultScreen';
import { DyscalculiaReportModal } from './components/DyscalculiaReportModal';
import { colors } from '../theme';

const DYSCALCULIA_GAME_KEYS = DYSCALCULIA_GAMES.map((g) => g.id);

export function DyscalculiaModule({ user, childId = '', onExit, onScoreUpdated }) {
  const [progress, setProgress] = useState(createInitialProgress);
  const [attemptHistory, setAttemptHistory] = useState([]);
  const [scoreLookup, setScoreLookup] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState('map'); // 'map' | 'play' | 'result'
  const [activeGameId, setActiveGameId] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [resultSummary, setResultSummary] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    loadProgressAsync(user).then(async (saved) => {
      if (!active) return;
      const synced = await loadModuleProgressFromBackend(
        'dyscalculia',
        user,
        saved,
        createInitialProgress(),
        DYSCALCULIA_GAME_KEYS,
        saveProgressAsync
      );
      if (!active) return;
      setProgress(synced.progress);
      setAttemptHistory(synced.attempts || []);
      setScoreLookup(synced.scoreLookup || {});
      setLoaded(true);
    });
    return () => {
      active = false;
      stopSpeech();
    };
  }, [user]);

  useEffect(() => {
    if (loaded) {
      saveProgressAsync(user, progress);
    }
  }, [user, progress, loaded]);

  if (!loaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.purple600} size="large" />
      </View>
    );
  }

  const soundEnabled = progress.settings?.soundEnabled ?? false;
  const speechEnabled = progress.settings?.speechEnabled ?? false;
  const activeGameMeta = DYSCALCULIA_GAMES.find((g) => g.id === activeGameId) || DYSCALCULIA_GAMES[0];

  const handleToggleSound = () => {
    setProgress((prev) => {
      const next = !(prev.settings?.soundEnabled ?? false);
      if (!next) stopSpeech();
      const updated = {
        ...prev,
        settings: {
          ...prev.settings,
          soundEnabled: next,
          speechEnabled: next,
        },
      };
      syncModuleProgressToBackend('dyscalculia', user, updated);
      return updated;
    });
  };

  const handleDifficultyChange = (nextDifficulty) => {
    setProgress((prev) => {
      const updated = {
        ...prev,
        difficulty: nextDifficulty,
      };
      syncModuleProgressToBackend('dyscalculia', user, updated);
      return updated;
    });
  };

  const handleStartGame = (gameId) => {
    stopSpeech();
    setActiveGameId(gameId);
    setResultSummary(null);
    setRunKey((k) => k + 1);
    setView('play');
  };

  const handleComplete = (correctCount, totalQuestions, averageSeconds) => {
    stopSpeech();
    const { updatedProgress, resultSummary: summary } = recordGameResult(
      progress,
      activeGameId,
      correctCount,
      totalQuestions,
      averageSeconds,
      progress.difficulty || 'easy'
    );
    const meta = DYSCALCULIA_GAMES.find((g) => g.id === activeGameId);
    const remotePrev = scoreLookup[String(activeGameId)]?.last_score ?? null;
    const enrichedSummary = {
      ...summary,
      previousScore: summary.previousScore ?? remotePrev,
    };

    setProgress(updatedProgress);
    setResultSummary(enrichedSummary);
    setView('result');

    syncModuleAttemptToBackend({
      moduleName: 'dyscalculia',
      user,
      childId: '',
      levelOrGameId: activeGameId,
      gameTitle: meta?.title || String(activeGameId),
      score: enrichedSummary.percent,
      correctCount: enrichedSummary.correctCount,
      totalQuestions: enrichedSummary.totalQuestions,
      stars: enrichedSummary.stars,
      medal: enrichedSummary.medal,
      difficulty: updatedProgress.difficulty || 'easy',
      avgSeconds: averageSeconds ?? null,
      earnedPoints: enrichedSummary.earnedPoints,
      coinsEarned: enrichedSummary.coinsEarned,
      progressData: updatedProgress,
    }).then((syncRes) => {
      if (syncRes) {
        if (Array.isArray(syncRes.attempts)) setAttemptHistory(syncRes.attempts);
        if (syncRes.score_lookup) setScoreLookup(syncRes.score_lookup);
        if (syncRes.previous_score !== undefined && syncRes.previous_score !== null) {
          setResultSummary((curr) =>
            curr ? { ...curr, previousScore: curr.previousScore ?? syncRes.previous_score } : curr
          );
        }
      } else {
        setAttemptHistory((prev) => [
          {
            id: `local_${Date.now()}`,
            level_or_game_id: String(activeGameId),
            game_title: meta?.title || String(activeGameId),
            score: enrichedSummary.percent,
            stars: enrichedSummary.stars,
            difficulty: updatedProgress.difficulty || 'easy',
            avg_seconds: averageSeconds ?? null,
            played_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      onScoreUpdated?.();
    });
  };

  const handleClearResults = () => {
    stopSpeech();
    const fresh = createInitialProgress();
    fresh.settings = progress.settings;
    fresh.difficulty = progress.difficulty;
    setProgress(fresh);
    setAttemptHistory([]);
    setScoreLookup({});
    saveProgressAsync(user, fresh);
    resetModuleProgressOnBackend('dyscalculia', user).then(() => {
      onScoreUpdated?.();
    });
  };

  return (
    <View style={{ flex: 1 }}>
      {view === 'map' && (
        <DyscalculiaMap
          progress={progress}
          attemptHistory={attemptHistory}
          scoreLookup={scoreLookup}
          onStartGame={handleStartGame}
          onBackToHome={() => {
            stopSpeech();
            onExit();
          }}
          onOpenReport={() => setReportOpen(true)}
          onToggleSound={handleToggleSound}
          onDifficultyChange={handleDifficultyChange}
          onClearResults={handleClearResults}
        />
      )}

      {view === 'play' && (
        <DyscalculiaPlayScreen
          key={`${activeGameId}_${runKey}`}
          gameMeta={activeGameMeta}
          difficulty={progress.difficulty || 'easy'}
          soundEnabled={soundEnabled}
          speechEnabled={speechEnabled}
          onToggleSound={handleToggleSound}
          onDifficultyChange={handleDifficultyChange}
          onBackToMap={() => {
            stopSpeech();
            setView('map');
          }}
          onComplete={handleComplete}
        />
      )}

      {view === 'result' && resultSummary && (
        <DyscalculiaResultScreen
          resultSummary={resultSummary}
          soundEnabled={soundEnabled}
          speechEnabled={speechEnabled}
          onPlayAgain={() => handleStartGame(activeGameId)}
          onNextGame={(nextId) => handleStartGame(nextId)}
          onBackToMap={() => {
            stopSpeech();
            setView('map');
          }}
          onOpenReport={() => setReportOpen(true)}
        />
      )}

      <DyscalculiaReportModal
        visible={reportOpen}
        progress={progress}
        attemptHistory={attemptHistory}
        user={user}
        onClose={() => setReportOpen(false)}
      />
    </View>
  );
}
