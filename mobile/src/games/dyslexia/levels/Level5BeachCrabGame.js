import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVEL_5_DATA } from '../data/levelsContent1to5';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { BeachCrab } from '../../components/Mascots';
import { GradientFill, PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level5BeachCrabGame({
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[4];
  const exercises = LEVEL_5_DATA.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedCrab, setSelectedCrab] = useState(null);
  const [wrongCrabs, setWrongCrabs] = useState([]);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  const speakPrompt = () => {
    speakText(currentQ.speech || currentQ.prompt, { enabled: speechEnabled });
  };

  useEffect(() => {
    setSelectedCrab(null);
    setWrongCrabs([]);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const timer = setTimeout(() => {
      speakPrompt();
    }, 280);
    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleCrabClick = (word) => {
    if (roundDone || wrongCrabs.includes(word)) return;

    if (word.toLowerCase() === currentQ.answer.toLowerCase()) {
      setSelectedCrab(word);
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) {
        setScoreCount((s) => s + 1);
      }
      soundEngine.playStar(soundEnabled);
      setFeedback({
        type: 'success',
        message: `Star Catch! You sorted the "${word}" crab into the beach bucket!`,
      });
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setWrongCrabs((prev) => [...prev, word]);
      setFeedback({
        type: 'tryagain',
        message: `That crab has "${word}". Look closely at the bucket clue and try another crab!`,
      });
    }
  };

  const handleNext = () => {
    if (qIdx + 1 < currentEx.questions.length) {
      setQIdx(qIdx + 1);
    } else if (exIdx + 1 < exercises.length) {
      setExIdx(exIdx + 1);
      setQIdx(0);
    } else {
      const totalQuestions = exercises.reduce((acc, e) => acc + e.questions.length, 0);
      onLevelComplete(scoreCount, totalQuestions);
    }
  };

  const handleRestart = () => {
    setExIdx(0);
    setQIdx(0);
    setScoreCount(0);
    setAnsweredCount(0);
    setRestartKey((k) => k + 1);
  };

  const isLastOverall =
    exIdx === exercises.length - 1 && qIdx === currentEx.questions.length - 1;

  return (
    <GameShell
      levelMeta={levelMeta}
      exerciseIndex={exIdx}
      totalExercises={exercises.length}
      questionIndex={qIdx}
      totalQuestions={currentEx.questions.length}
      scoreCount={scoreCount}
      answeredCount={answeredCount}
      instruction={currentEx.instruction}
      hint={currentQ.hint}
      onReplayAudio={speakPrompt}
      soundEnabled={soundEnabled}
      speechEnabled={speechEnabled}
      onToggleSound={onToggleSound}
      onToggleSpeech={onToggleSpeech}
      onExitToMap={onExitToMap}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showNextButton={roundDone}
      nextButtonLabel={isLastOverall ? 'Finish Beach Quest' : 'Next Wave'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.mistBlue, colors.mistBlue, '#F0F4F6']}
        style={[styles.stage, softShadow]}
      >
        <View style={styles.skyDecor}>
          <Text style={{ fontSize: 24 }}>🌴</Text>
          <Text style={{ fontSize: 24 }}>☀️</Text>
        </View>

        <View style={styles.headerBlock}>
          <GradientFill colors={[colors.sagePill, colors.sageTint]} style={styles.targetPill}>
            <Text style={styles.targetPillText}>✨ {currentQ.targetLabel}</Text>
          </GradientFill>

          <Text style={styles.prompt}>{currentQ.prompt}</Text>

          <TouchableOpacity onPress={speakPrompt} style={styles.clueBtn} activeOpacity={0.85}>
            <Text style={styles.clueBtnText}>🔊 Hear Beach Clue</Text>
          </TouchableOpacity>
        </View>

        <PastelSurface colors={[colors.mistBlue, colors.white, colors.mistBlue]} style={styles.sandBox}>
          <View style={styles.crabsGrid}>
            {currentQ.crabs.map((crabWord) => {
              const state =
                selectedCrab === crabWord
                  ? 'correct'
                  : wrongCrabs.includes(crabWord)
                  ? 'wrong'
                  : 'idle';
              return (
                <BeachCrab
                  key={crabWord}
                  word={crabWord}
                  state={state}
                  selected={selectedCrab === crabWord}
                  onPress={() => handleCrabClick(crabWord)}
                />
              );
            })}
          </View>
        </PastelSurface>
      </PastelSurface>
    </GameShell>
  );
}

const styles = StyleSheet.create({
  stage: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    padding: 18,
    gap: 16,
  },
  skyDecor: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: 0.75 },
  headerBlock: { alignItems: 'center', gap: 10 },
  targetPill: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 999 },
  targetPillText: { color: colors.forest, fontSize: 14, fontWeight: '800' },
  prompt: { fontSize: 19, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  clueBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  clueBtnText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  sandBox: {
    borderRadius: 22,
    padding: 10,
  },
  crabsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
});
