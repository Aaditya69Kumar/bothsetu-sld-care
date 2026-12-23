import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVEL_6_DATA } from '../data/levelsContent6to10';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { ParachuteCard } from '../../components/Mascots';
import { PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level6ParachuteGame({
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[5];
  const exercises = LEVEL_6_DATA.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedParachute, setSelectedParachute] = useState(null);
  const [wrongParachutes, setWrongParachutes] = useState([]);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [driftY, setDriftY] = useState(0);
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
    setSelectedParachute(null);
    setWrongParachutes([]);
    setHadError(false);
    setRoundDone(false);
    setDriftY(0);
    setFeedback(null);

    const timer = setTimeout(() => {
      speakPrompt();
    }, 280);

    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  useEffect(() => {
    if (roundDone) return undefined;
    const interval = setInterval(() => {
      setDriftY((prev) => (prev >= 36 ? 0 : prev + 1.5));
    }, 120);
    return () => clearInterval(interval);
  }, [roundDone]);

  const handleCatch = (word) => {
    if (roundDone || wrongParachutes.includes(word)) return;

    if (word.toLowerCase() === currentQ.target.toLowerCase()) {
      setSelectedParachute(word);
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) {
        setScoreCount((s) => s + 1);
      }
      soundEngine.playSuccess(soundEnabled);
      setFeedback({
        type: 'success',
        message: `Bullseye! You caught the "${word}" parachute cleanly in the sky!`,
      });
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setWrongParachutes((prev) => [...prev, word]);
      setFeedback({
        type: 'tryagain',
        message: `That parachute carries "${word}". Watch the sky and try another one!`,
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
      nextButtonLabel={isLastOverall ? 'Land Safely!' : 'Next Flight'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.mistBlue, colors.mistBlue, '#F0F4F6']}
        style={[styles.stage, softShadow]}
      >
        <View style={styles.cloudsRow}>
          <Text style={{ fontSize: 28, opacity: 0.85 }}>☁️</Text>
          <Text style={{ fontSize: 32, opacity: 0.85 }}>☁️</Text>
        </View>

        <View style={styles.radioBanner}>
          <Text style={styles.radioEyebrow}>SKY CONTROL RADIO</Text>
          <Text style={styles.radioPrompt}>{currentQ.prompt}</Text>
          <TouchableOpacity onPress={speakPrompt} style={styles.radioBtn} activeOpacity={0.85}>
            <Text style={styles.radioBtnText}>🔊 Replay Radio Call</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.parachutesGrid}>
          {currentQ.parachutes.map((word, idx) => {
            const state =
              selectedParachute === word
                ? 'correct'
                : wrongParachutes.includes(word)
                ? 'wrong'
                : 'idle';
            const staggerOffset = roundDone ? 0 : (driftY + idx * 12) % 36;
            return (
              <View
                key={word}
                style={{
                  width: '47%',
                  alignItems: 'center',
                  transform: [{ translateY: staggerOffset }],
                }}
              >
                <ParachuteCard
                  word={word}
                  colorIdx={idx}
                  state={state}
                  onPress={() => handleCatch(word)}
                />
              </View>
            );
          })}
        </View>

        <View style={styles.meadowStrip}>
          <Text style={{ fontSize: 16 }}>🌼   🌿   🎯   🌿   🌼</Text>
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
    paddingBottom: 42,
    gap: 16,
    overflow: 'hidden',
  },
  cloudsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, opacity: 0.7 },
  radioBanner: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 22,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  radioEyebrow: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.7 },
  radioPrompt: { fontSize: 18, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  radioBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, backgroundColor: colors.forest },
  radioBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  parachutesGrid: {
    minHeight: 220,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 6,
    paddingBottom: 18,
  },
  meadowStrip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 30,
    backgroundColor: colors.sagePill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
