import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from './data/levelsMetadata';
import {
  createInitialProgress,
  loadProgressAsync,
  recordLevelResult,
  saveProgressAsync,
} from './utils/progression';
import { stopSpeech } from '../utils/soundEngine';
import {
  loadModuleProgressFromBackend,
  resetModuleProgressOnBackend,
  syncModuleAttemptToBackend,
  syncModuleProgressToBackend,
} from '../utils/backendSync';
import { AdventureMap } from './components/AdventureMap';
import { ResultScreen } from './components/ResultScreen';
import { RewardScreen } from './components/RewardScreen';
import { Level1PencilPlayground } from './levels/Level1PencilPlayground';
import { Level2ShapeIsland } from './levels/Level2ShapeIsland';
import { Level3LetterGarden } from './levels/Level3LetterGarden';
import { Level4WordForest } from './levels/Level4WordForest';
import { Level5FormationCastle } from './levels/Level5FormationCastle';
import { Level6PracticeTown } from './levels/Level6PracticeTown';
import { Level7MissingWorkshop } from './levels/Level7MissingWorkshop';
import { Level8SpellingMountain } from './levels/Level8SpellingMountain';
import { Level9SentenceKingdom } from './levels/Level9SentenceKingdom';
import { Level10GrandQuest } from './levels/Level10GrandQuest';
import { colors } from '../theme';

const DYSGRAPHIA_LEVEL_KEYS = DYSGRAPHIA_LEVELS.map((l) => l.id);

export function DysgraphiaModule({ user, childId = '', onExit, onScoreUpdated }) {
  const [progress, setProgress] = useState(createInitialProgress);
  const [attemptHistory, setAttemptHistory] = useState([]);
  const [scoreLookup, setScoreLookup] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState('map'); // 'map' | 'play' | 'result'
  const [activeLevelId, setActiveLevelId] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [resultSummary, setResultSummary] = useState(null);
  const [rewardsOpen, setRewardsOpen] = useState(false);

  useEffect(() => {
    let active = true;
    loadProgressAsync(user).then(async (saved) => {
      if (!active) return;
      const synced = await loadModuleProgressFromBackend(
        'dysgraphia',
        user,
        saved,
        createInitialProgress(),
        DYSGRAPHIA_LEVEL_KEYS,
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

  const soundEnabled = progress.settings?.soundEnabled ?? true;
  const speechEnabled = progress.settings?.speechEnabled ?? true;
  const reduceAnimations = progress.settings?.reduceAnimations ?? false;

  const handleToggleSound = () => {
    setProgress((prev) => {
      const updated = {
        ...prev,
        settings: { ...prev.settings, soundEnabled: !(prev.settings?.soundEnabled ?? true) },
      };
      syncModuleProgressToBackend('dysgraphia', user, updated);
      return updated;
    });
  };

  const handleToggleSpeech = () => {
    setProgress((prev) => {
      const next = !(prev.settings?.speechEnabled ?? true);
      if (!next) stopSpeech();
      const updated = { ...prev, settings: { ...prev.settings, speechEnabled: next } };
      syncModuleProgressToBackend('dysgraphia', user, updated);
      return updated;
    });
  };

  const handleToggleReduceAnimations = () => {
    setProgress((prev) => {
      const updated = {
        ...prev,
        settings: {
          ...prev.settings,
          reduceAnimations: !(prev.settings?.reduceAnimations ?? false),
        },
      };
      syncModuleProgressToBackend('dysgraphia', user, updated);
      return updated;
    });
  };

  const handleSaveDrawing = (label, strokes) => {
    if (!strokes || strokes.length === 0) return;
    setProgress((prev) => {
      const updated = {
        ...prev,
        savedDrawings: [
          ...(prev.savedDrawings || []).slice(-14),
          { id: Date.now(), label, strokes, date: new Date().toISOString() },
        ],
      };
      syncModuleProgressToBackend('dysgraphia', user, updated);
      return updated;
    });
  };

  const handleStartLevel = (levelId) => {
    if (!progress.levels[levelId]?.unlocked) return;
    stopSpeech();
    setActiveLevelId(levelId);
    setResultSummary(null);
    setRunKey((k) => k + 1);
    setView('play');
  };

  const handleLevelComplete = (correctCount, totalQuestions) => {
    stopSpeech();
    const { updatedProgress, resultSummary: summary } = recordLevelResult(
      progress,
      activeLevelId,
      correctCount,
      totalQuestions
    );
    const meta = DYSGRAPHIA_LEVELS.find((l) => l.id === activeLevelId);
    const remotePrev = scoreLookup[String(activeLevelId)]?.last_score ?? null;
    const enrichedSummary = {
      ...summary,
      previousScore: summary.previousScore ?? remotePrev,
    };

    setProgress(updatedProgress);
    setResultSummary(enrichedSummary);
    setView('result');

    syncModuleAttemptToBackend({
      moduleName: 'dysgraphia',
      user,
      childId: '',
      levelOrGameId: activeLevelId,
      gameTitle: meta?.title || `Level ${activeLevelId}`,
      score: enrichedSummary.percent,
      correctCount: enrichedSummary.correctCount,
      totalQuestions: enrichedSummary.totalQuestions,
      stars: enrichedSummary.stars,
      medal: enrichedSummary.medal,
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
            level_or_game_id: String(activeLevelId),
            game_title: meta?.title || `Level ${activeLevelId}`,
            score: enrichedSummary.percent,
            stars: enrichedSummary.stars,
            played_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      onScoreUpdated?.();
    });
  };

  const handleResetProgress = () => {
    stopSpeech();
    const fresh = createInitialProgress();
    setProgress(fresh);
    setAttemptHistory([]);
    setScoreLookup({});
    saveProgressAsync(user, fresh);
    resetModuleProgressOnBackend('dysgraphia', user).then(() => {
      onScoreUpdated?.();
    });
  };

  const sharedProps = {
    soundEnabled,
    speechEnabled,
    reduceAnimations,
    onToggleSound: handleToggleSound,
    onToggleSpeech: handleToggleSpeech,
    onToggleReduceAnimations: handleToggleReduceAnimations,
    onSaveDrawing: handleSaveDrawing,
    onExitToMap: () => {
      stopSpeech();
      setView('map');
    },
    onLevelComplete: handleLevelComplete,
  };

  const renderLevel = () => {
    const props = { key: `${activeLevelId}_${runKey}`, ...sharedProps };
    switch (activeLevelId) {
      case 1:
        return <Level1PencilPlayground {...props} />;
      case 2:
        return <Level2ShapeIsland {...props} />;
      case 3:
        return <Level3LetterGarden {...props} />;
      case 4:
        return <Level4WordForest {...props} />;
      case 5:
        return <Level5FormationCastle {...props} />;
      case 6:
        return <Level6PracticeTown {...props} />;
      case 7:
        return <Level7MissingWorkshop {...props} />;
      case 8:
        return <Level8SpellingMountain {...props} />;
      case 9:
        return <Level9SentenceKingdom {...props} />;
      case 10:
        return <Level10GrandQuest {...props} />;
      default:
        return null;
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {view === 'map' && (
        <AdventureMap
          progress={progress}
          attemptHistory={attemptHistory}
          scoreLookup={scoreLookup}
          onStartLevel={handleStartLevel}
          onBackToHome={() => {
            stopSpeech();
            onExit();
          }}
          onOpenRewards={() => setRewardsOpen(true)}
          onToggleSound={handleToggleSound}
          onResetProgress={handleResetProgress}
        />
      )}

      {view === 'play' && renderLevel()}

      {view === 'result' && resultSummary && (
        <ResultScreen
          resultSummary={resultSummary}
          soundEnabled={soundEnabled}
          speechEnabled={speechEnabled}
          onRetry={() => handleStartLevel(activeLevelId)}
          onNextLevel={(nextId) => handleStartLevel(nextId)}
          onBackToMap={() => {
            stopSpeech();
            setView('map');
          }}
          onOpenRewards={() => setRewardsOpen(true)}
        />
      )}

      <RewardScreen
        visible={rewardsOpen}
        progress={progress}
        attemptHistory={attemptHistory}
        user={user}
        onClose={() => setRewardsOpen(false)}
      />
    </View>
  );
}
