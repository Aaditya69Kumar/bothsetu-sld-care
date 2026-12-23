import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVEL_2_DATA } from '../data/levelsContent1to5';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { OctopusMascot } from '../../components/Mascots';
import { GradientFill, PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level2OctopusGame({
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[1];
  const exercises = LEVEL_2_DATA.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);
  const [wrongWords, setWrongWords] = useState([]);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  const playOctopusWord = () => {
    setSpeaking(true);
    speakText(`Listen carefully: ${currentQ.speech}`, {
      enabled: speechEnabled,
      rate: 0.84,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
    if (!speechEnabled) {
      setTimeout(() => setSpeaking(false), 600);
    }
  };

  useEffect(() => {
    setSelectedWord(null);
    setWrongWords([]);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);

    const timer = setTimeout(() => {
      playOctopusWord();
    }, 300);

    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleOptionClick = (opt) => {
    if (roundDone || wrongWords.includes(opt)) return;

    if (opt === currentQ.word) {
      setSelectedWord(opt);
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) {
        setScoreCount((s) => s + 1);
      }
      soundEngine.playSuccess(soundEnabled);
      setFeedback({
        type: 'success',
        message: `Splash-tastic! "${opt}" is the exact word Ollie spoke!`,
      });
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setWrongWords((prev) => [...prev, opt]);
      setFeedback({
        type: 'tryagain',
        message: `That bubble says "${opt}". Tap the pearl to hear Ollie again!`,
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
      onReplayAudio={playOctopusWord}
      soundEnabled={soundEnabled}
      speechEnabled={speechEnabled}
      onToggleSound={onToggleSound}
      onToggleSpeech={onToggleSpeech}
      onExitToMap={onExitToMap}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showNextButton={roundDone}
      nextButtonLabel={isLastOverall ? 'Finish Level 2' : 'Next Bubble'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.mistBlue, colors.mistBlue, '#F0F4F6']}
        style={[styles.stage, softShadow]}
      >
        {/* Decor */}
        <View style={styles.decorRow}>
          <Text style={{ fontSize: 22 }}>🐡</Text>
          <Text style={{ fontSize: 22 }}>🐠</Text>
        </View>

        <View style={styles.centerTop}>
          <OctopusMascot speaking={speaking} size={118} />
          <View style={styles.ollieBadge}>
            <Text style={styles.ollieBadgeText}>Ollie the Octopus</Text>
          </View>

          <View style={styles.clueBox}>
            <Text style={styles.clueText}>{currentQ.clue}</Text>
            <TouchableOpacity onPress={playOctopusWord} activeOpacity={0.88}>
              <GradientFill colors={[colors.purple600, colors.indigo600]} style={styles.pearlBtn}>
                <Text style={styles.pearlBtnText}>
                  🔊 {speaking ? 'Ollie is Speaking...' : 'Tap Pearl to Replay Word'}
                </Text>
              </GradientFill>
            </TouchableOpacity>
            <Text style={styles.clueSub}>
              Listen closely, then tap the matching word bubble below!
            </Text>
          </View>
        </View>

        {/* Word Bubbles */}
        <View style={styles.bubblesGrid}>
          {currentQ.options.map((opt) => {
            const isCorrect = selectedWord === opt;
            const isWrong = wrongWords.includes(opt);
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => handleOptionClick(opt)}
                activeOpacity={0.85}
                style={[
                  styles.bubble,
                  isCorrect
                    ? styles.bubbleCorrect
                    : isWrong
                    ? styles.bubbleWrong
                    : styles.bubbleIdle,
                ]}
              >
                <Text
                  style={[
                    styles.bubbleText,
                    isCorrect && { color: colors.white },
                    isWrong && { color: colors.rose400, textDecorationLine: 'line-through' },
                  ]}
                >
                  {opt}
                </Text>
                <Text style={{ fontSize: 15 }}>{isCorrect ? '✅' : isWrong ? '' : '✨'}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.sandFloor} />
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
    gap: 16,
    overflow: 'hidden',
  },
  decorRow: { flexDirection: 'row', justifyContent: 'flex-end', opacity: 0.7 },
  centerTop: { alignItems: 'center', gap: 10 },
  ollieBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.sagePill,
  },
  ollieBadgeText: { color: colors.forest, fontSize: 11, fontWeight: '800' },
  clueBox: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 22,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  clueText: { fontSize: 13, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  pearlBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, alignItems: 'center' },
  pearlBtnText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  clueSub: { fontSize: 11, color: colors.muted, fontWeight: '600', textAlign: 'center' },
  bubblesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  bubble: {
    width: '48%',
    paddingVertical: 18,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bubbleIdle: { backgroundColor: colors.white, borderColor: colors.sageHairline },
  bubbleCorrect: { backgroundColor: colors.forest, borderColor: colors.forest },
  bubbleWrong: { backgroundColor: colors.rose100, borderColor: colors.rose200, opacity: 0.7 },
  bubbleText: { fontSize: 20, fontWeight: '800', color: colors.ink },
  sandFloor: {
    height: 0,
  },
});
