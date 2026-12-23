import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVEL_3_DATA } from '../data/levelsContent1to5';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { VolcanoExplorer } from '../../components/Mascots';
import { PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level3VolcanoGame({
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[2];
  const exercises = LEVEL_3_DATA.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedStone, setSelectedStone] = useState(null);
  const [wobblyStones, setWobblyStones] = useState([]);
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
    setSelectedStone(null);
    setWobblyStones([]);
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

  const handleStoneClick = (opt) => {
    if (roundDone || wobblyStones.includes(opt)) return;

    if (opt.toLowerCase() === currentQ.target.toLowerCase()) {
      setSelectedStone(opt);
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) {
        setScoreCount((s) => s + 1);
      }
      soundEngine.playSuccess(soundEnabled);
      setFeedback({
        type: 'success',
        message: `Safe landing! Rex hopped onto "${opt}" across the magma canyon!`,
      });
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setWobblyStones((prev) => [...prev, opt]);
      setFeedback({
        type: 'tryagain',
        message: `Whoa! The "${opt}" stone is wobbly! Listen again and pick a safe stone.`,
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
  const progressStep = qIdx + (roundDone ? 1 : 0);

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
      nextButtonLabel={isLastOverall ? 'Reach Volcano Summit!' : 'Hop Next Stone'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.sandCard, colors.creamPill, colors.sandCard]}
        style={[styles.stage, softShadow]}
      >
        {/* Explorer Trail */}
        <View style={styles.trailCard}>
          <View style={styles.trailHeader}>
            <Text style={styles.trailEyebrow}>VOLCANO CROSSING TRAIL</Text>
            <Text style={styles.trailStepText}>Stone {Math.min(progressStep + 1, 3)} of 3</Text>
          </View>
          <View style={styles.trailTrack}>
            <View style={styles.trailLine} />
            {[0, 1, 2, 3].map((step) => (
              <View key={step} style={styles.trailNodeWrap}>
                {progressStep === step ? (
                  <VolcanoExplorer hopping={roundDone} size={50} />
                ) : (
                  <View
                    style={[
                      styles.stepCircle,
                      step < progressStep
                        ? { backgroundColor: colors.forest, borderColor: colors.forest }
                        : step === 3
                        ? { backgroundColor: colors.sagePill, borderColor: colors.sagePill }
                        : { backgroundColor: colors.creamPill, borderColor: colors.sageHairline },
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepCircleText,
                        step < progressStep && { color: colors.white },
                      ]}
                    >
                      {step === 3 ? '🏁' : String(step + 1)}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Challenge Prompt */}
        <View style={styles.promptSection}>
          <View style={styles.rexPill}>
            <Text style={styles.rexPillText}>🌋 Rex&apos;s Challenge</Text>
          </View>
          <Text style={styles.promptText}>{currentQ.prompt}</Text>
          <TouchableOpacity onPress={speakPrompt} style={styles.clueBtn} activeOpacity={0.85}>
            <Text style={styles.clueBtnText}>🔊 Hear Word Clue</Text>
          </TouchableOpacity>
        </View>

        {/* Stepping Stones */}
        <View style={styles.stonesGrid}>
          {currentQ.options.map((opt) => {
            const isSafe = selectedStone === opt;
            const isWobbly = wobblyStones.includes(opt);
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => handleStoneClick(opt)}
                activeOpacity={0.85}
                style={[
                  styles.stone,
                  isSafe
                    ? styles.stoneSafe
                    : isWobbly
                    ? styles.stoneWobbly
                    : styles.stoneIdle,
                ]}
              >
                <Text
                  style={[
                    styles.stoneText,
                    isSafe && { color: colors.white },
                    isWobbly && { color: colors.rose700 },
                  ]}
                >
                  {opt}
                </Text>
                {isSafe && <Text style={{ fontSize: 18 }}>🛡️</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Lava River */}
        <View style={styles.lavaRiver}>
          <Text style={{ fontSize: 12 }}>🔥  🌋  🔥  ✨  🔥</Text>
        </View>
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
    paddingBottom: 24,
    gap: 18,
    overflow: 'hidden',
  },
  trailCard: {
    backgroundColor: colors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    padding: 14,
    gap: 8,
  },
  trailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  trailEyebrow: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.6 },
  trailStepText: { fontSize: 11, fontWeight: '700', color: colors.muted },
  trailTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: colors.sandCard,
    position: 'relative',
  },
  trailLine: {
    position: 'absolute',
    left: 28,
    right: 28,
    height: 3,
    backgroundColor: colors.sageHairline,
    borderRadius: 2,
  },
  trailNodeWrap: { zIndex: 2, alignItems: 'center', justifyContent: 'center', minWidth: 42 },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  promptSection: { alignItems: 'center', gap: 10 },
  rexPill: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999, backgroundColor: colors.creamPill },
  rexPillText: { color: colors.ink, fontSize: 11, fontWeight: '800' },
  promptText: { fontSize: 20, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  clueBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  clueBtnText: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  stonesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  stone: {
    width: '48%',
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stoneIdle: { backgroundColor: colors.white, borderColor: colors.sageHairline },
  stoneSafe: { backgroundColor: colors.forest, borderColor: colors.forest },
  stoneWobbly: { backgroundColor: colors.rose100, borderColor: colors.rose300, opacity: 0.72 },
  stoneText: { fontSize: 20, fontWeight: '800', color: colors.ink },
  lavaRiver: { height: 0, overflow: 'hidden' },
});
