import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { LEVELS_METADATA } from './data/levelsMetadata';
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
import { LevelResultScreen } from './components/LevelResultScreen';
import { ProgressReportModal } from './components/ProgressReportModal';
import { Level1LetterGrid } from './levels/Level1LetterGrid';
import { Level2OctopusGame } from './levels/Level2OctopusGame';
import { Level3VolcanoGame } from './levels/Level3VolcanoGame';
import { Level4KitchenGame } from './levels/Level4KitchenGame';
import { Level5BeachCrabGame } from './levels/Level5BeachCrabGame';
import { Level6ParachuteGame } from './levels/Level6ParachuteGame';
import { Level7SentenceBuilder } from './levels/Level7SentenceBuilder';
import { Level8SpellingList } from './levels/Level8SpellingList';
import { Level9StorybookGame } from './levels/Level9StorybookGame';
import { Level10GrandMission } from './levels/Level10GrandMission';
import { colors } from '../theme';

const DYSLEXIA_LEVEL_KEYS = LEVELS_METADATA.map((l) => l.id);

export function DyslexiaModule({ user, childId = '', onExit, onScoreUpdated }) {
  const [progress, setProgress] = useState(createInitialProgress);
  const [attemptHistory, setAttemptHistory] = useState([]);
  const [scoreLookup, setScoreLookup] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState('map'); // 'map' | 'play' | 'result'
  const [activeLevelId, setActiveLevelId] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [resultSummary, setResultSummary] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    loadProgressAsync(user).then(async (saved) => {
      if (!active) return;
      const synced = await loadModuleProgressFromBackend(
        'dyslexia',
        user,
        saved,
        createInitialProgress(),
        DYSLEXIA_LEVEL_KEYS,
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

  const handleToggleSound = () => {
    setProgress((prev) => {
      const updated = {
        ...prev,
        settings: {
          ...prev.settings,
          soundEnabled: !(prev.settings?.soundEnabled ?? true),
        },
      };
      syncModuleProgressToBackend('dyslexia', user, updated);
      return updated;
    });
  };

  const handleToggleSpeech = () => {
    setProgress((prev) => {
      const nextSpeech = !(prev.settings?.speechEnabled ?? true);
      if (!nextSpeech) stopSpeech();
      const updated = {
        ...prev,
        settings: {
          ...prev.settings,
          speechEnabled: nextSpeech,
        },
      };
      syncModuleProgressToBackend('dyslexia', user, updated);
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
    const meta = LEVELS_METADATA.find((l) => l.id === activeLevelId);
    const remotePrev = scoreLookup[String(activeLevelId)]?.last_score ?? null;
    const enrichedSummary = {
      ...summary,
      previousScore: summary.previousScore ?? remotePrev,
    };

    setProgress(updatedProgress);
    setResultSummary(enrichedSummary);
    setView('result');

    syncModuleAttemptToBackend({
      moduleName: 'dyslexia',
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

  const handleAddCustomWord = (wordObj) => {
    setProgress((prev) => {
      const existing = prev.customSpellingWords || [];
      if (existing.some((w) => w.word.toLowerCase() === wordObj.word.toLowerCase())) {
        return prev;
      }
      const updated = {
        ...prev,
        customSpellingWords: [...existing, wordObj],
      };
      syncModuleProgressToBackend('dyslexia', user, updated);
      return updated;
    });
  };

  const handleUpdateStoryProgress = (storyUpdate) => {
    setProgress((prev) => {
      const updated = {
        ...prev,
        storyProgress: {
          ...prev.storyProgress,
          ...storyUpdate,
        },
      };
      syncModuleProgressToBackend('dyslexia', user, updated);
      return updated;
    });
  };

  const handleResetProgress = () => {
    stopSpeech();
    const fresh = createInitialProgress();
    setProgress(fresh);
    setAttemptHistory([]);
    setScoreLookup({});
    saveProgressAsync(user, fresh);
    resetModuleProgressOnBackend('dyslexia', user).then(() => {
      onScoreUpdated?.();
    });
  };

  const sharedLevelProps = {
    soundEnabled,
    speechEnabled,
    onToggleSound: handleToggleSound,
    onToggleSpeech: handleToggleSpeech,
    onExitToMap: () => {
      stopSpeech();
      setView('map');
    },
    onLevelComplete: handleLevelComplete,
  };

  const renderActiveLevel = () => {
    const props = { key: `${activeLevelId}_${runKey}`, ...sharedLevelProps };
    switch (activeLevelId) {
      case 1:
        return <Level1LetterGrid {...props} />;
      case 2:
        return <Level2OctopusGame {...props} />;
      case 3:
        return <Level3VolcanoGame {...props} />;
      case 4:
        return <Level4KitchenGame {...props} />;
      case 5:
        return <Level5BeachCrabGame {...props} />;
      case 6:
        return <Level6ParachuteGame {...props} />;
      case 7:
        return <Level7SentenceBuilder {...props} />;
      case 8:
        return (
          <Level8SpellingList
            {...props}
            customWords={progress.customSpellingWords}
            onAddCustomWord={handleAddCustomWord}
          />
        );
      case 9:
        return (
          <Level9StorybookGame
            {...props}
            storyProgress={progress.storyProgress}
            onUpdateStoryProgress={handleUpdateStoryProgress}
          />
        );
      case 10:
        return <Level10GrandMission {...props} />;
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
          onOpenReport={() => setReportOpen(true)}
          onToggleSound={handleToggleSound}
          onResetProgress={handleResetProgress}
        />
      )}

      {view === 'play' && renderActiveLevel()}

      {view === 'result' && resultSummary && (
        <LevelResultScreen
          resultSummary={resultSummary}
          soundEnabled={soundEnabled}
          speechEnabled={speechEnabled}
          onRetry={() => handleStartLevel(activeLevelId)}
          onNextLevel={(nextId) => handleStartLevel(nextId)}
          onBackToMap={() => {
            stopSpeech();
            setView('map');
          }}
          onOpenReport={() => setReportOpen(true)}
        />
      )}

      <ProgressReportModal
        visible={reportOpen}
        progress={progress}
        attemptHistory={attemptHistory}
        user={user}
        onClose={() => setReportOpen(false)}
      />
    </View>
  );
}
