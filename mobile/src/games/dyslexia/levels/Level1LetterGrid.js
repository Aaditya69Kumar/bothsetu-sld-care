import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVEL_1_DATA } from '../data/levelsContent1to5';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { BodhiOwl } from '../../components/Mascots';
import { GradientFill, PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level1LetterGrid({
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[0];
  const exercises = LEVEL_1_DATA.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [wrongIndex, setWrongIndex] = useState(null);
  const [builtIndices, setBuiltIndices] = useState([]);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  const requiredIndices = useMemo(() => {
    if (currentEx.mode === 'build-word') return [];
    return currentQ.grid
      .map((ch, idx) => {
        if (currentEx.mode === 'match-case') {
          return ch === currentQ.target ? idx : -1;
        }
        const match = currentQ.caseSensitive
          ? ch === currentQ.target
          : ch.toLowerCase() === currentQ.target.toLowerCase();
        return match ? idx : -1;
      })
      .filter((idx) => idx !== -1);
  }, [currentEx.mode, currentQ]);

  const speakCurrent = () => {
    speakText(currentQ.speech || currentQ.prompt, { enabled: speechEnabled });
  };

  useEffect(() => {
    setSelectedIndices([]);
    setWrongIndex(null);
    setBuiltIndices([]);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const timer = setTimeout(() => {
      speakText(currentQ.speech || currentQ.prompt, { enabled: speechEnabled });
    }, 260);
    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const finishRound = (errorOccurred, customMsg) => {
    setRoundDone(true);
    setAnsweredCount((c) => c + 1);
    if (!errorOccurred) {
      setScoreCount((s) => s + 1);
    }
    soundEngine.playSuccess(soundEnabled);
    setFeedback({
      type: 'success',
      message: customMsg || 'Awesome spotting! You found every matching letter!',
    });
  };

  const handleTileClick = (letter, index) => {
    if (roundDone) return;

    if (currentEx.mode === 'build-word') {
      const targetWord = currentQ.word;
      const nextStep = builtIndices.length;
      const expectedChar = targetWord[nextStep];

      if (letter.toUpperCase() === expectedChar) {
        soundEngine.playPop(soundEnabled);
        const updated = [...builtIndices, index];
        setBuiltIndices(updated);
        if (updated.length === targetWord.length) {
          speakText(targetWord, { enabled: speechEnabled });
          finishRound(hadError, `Yay! You built the word ${targetWord}!`);
        }
      } else {
        soundEngine.playTryAgain(soundEnabled);
        setHadError(true);
        setWrongIndex(index);
        setTimeout(() => setWrongIndex(null), 450);
        setFeedback({
          type: 'tryagain',
          message: `Look for the next letter "${expectedChar}" to build ${targetWord}!`,
        });
      }
      return;
    }

    if (selectedIndices.includes(index)) return;

    if (requiredIndices.includes(index)) {
      soundEngine.playPop(soundEnabled);
      const nextSelected = [...selectedIndices, index];
      setSelectedIndices(nextSelected);
      if (nextSelected.length === requiredIndices.length) {
        finishRound(hadError);
      } else {
        setFeedback({
          type: 'success',
          message: `Great! ${requiredIndices.length - nextSelected.length} more to find!`,
        });
      }
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setWrongIndex(index);
      setTimeout(() => setWrongIndex(null), 450);
      setFeedback({
        type: 'tryagain',
        message: `That tile is "${letter}". Try looking again!`,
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
      onReplayAudio={speakCurrent}
      soundEnabled={soundEnabled}
      speechEnabled={speechEnabled}
      onToggleSound={onToggleSound}
      onToggleSpeech={onToggleSpeech}
      onExitToMap={onExitToMap}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showNextButton={roundDone}
      nextButtonLabel={isLastOverall ? 'Finish Level 1' : 'Next'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.white, colors.white, colors.purple50]}
        style={[styles.stage, softShadow]}
      >
        <View style={styles.targetSection}>
          <BodhiOwl mood={roundDone ? 'celebrate' : 'happy'} size={84} />
          <View style={styles.targetCard}>
            <Text style={styles.targetEyebrow}>MISSION TARGET</Text>
            <Text style={styles.targetPrompt}>{currentQ.prompt}</Text>

            {currentEx.mode === 'match-case' && (
              <GradientFill colors={[colors.purple500, colors.pink500]} style={styles.upperBadge}>
                <Text style={styles.upperBadgeText}>{currentQ.upper}</Text>
              </GradientFill>
            )}

            {currentEx.mode === 'audio-find' && (
              <TouchableOpacity onPress={speakCurrent} style={styles.audioBtn} activeOpacity={0.85}>
                <Text style={styles.audioBtnText}>🔊 Play Letter Sound</Text>
              </TouchableOpacity>
            )}

            {currentEx.mode === 'build-word' && (
              <View style={styles.wordSlotsWrap}>
                <View style={styles.wordSlotsRow}>
                  {currentQ.word.split('').map((ch, idx) => {
                    const filledIndex = builtIndices[idx];
                    const filledChar = filledIndex !== undefined ? currentQ.grid[filledIndex] : '';
                    return (
                      <View
                        key={idx}
                        style={[
                          styles.wordSlot,
                          filledChar
                            ? styles.wordSlotFilled
                            : idx === builtIndices.length
                            ? styles.wordSlotNext
                            : styles.wordSlotEmpty,
                        ]}
                      >
                        <Text
                          style={[
                            styles.wordSlotText,
                            filledChar ? { color: colors.white } : { color: colors.purple300 },
                          ]}
                        >
                          {filledChar || '_'}
                        </Text>
                      </View>
                    );
                  })}
                </View>
                {!roundDone && builtIndices.length > 0 && (
                  <TouchableOpacity onPress={() => setBuiltIndices([])} style={styles.clearBtn}>
                    <Text style={styles.clearBtnText}>↺ Clear Word</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {currentEx.mode !== 'build-word' && (
              <Text style={styles.foundCounter}>
                Found: <Text style={{ color: colors.purple700, fontWeight: '900' }}>{selectedIndices.length} / {requiredIndices.length}</Text>
              </Text>
            )}
          </View>
        </View>

        {/* 4x4 Interactive Letter Grid */}
        <View style={styles.grid}>
          {currentQ.grid.map((letter, idx) => {
            const isSelected = selectedIndices.includes(idx) || builtIndices.includes(idx);
            const isWrong = wrongIndex === idx;
            return (
              <TouchableOpacity
                key={`${idx}-${letter}`}
                onPress={() => handleTileClick(letter, idx)}
                activeOpacity={0.85}
                style={[
                  styles.tile,
                  isSelected
                    ? styles.tileSelected
                    : isWrong
                    ? styles.tileWrong
                    : styles.tileDefault,
                ]}
              >
                <Text
                  style={[
                    styles.tileText,
                    isSelected && { color: colors.white },
                    isWrong && { color: colors.rose700 },
                  ]}
                >
                  {letter}
                </Text>
                {isSelected && (
                  <View style={styles.tileCheck}>
                    <Text style={styles.tileCheckText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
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
    gap: 18,
  },
  targetSection: { alignItems: 'center', gap: 10 },
  targetCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.sageTint,
    borderRadius: 22,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  targetEyebrow: { fontSize: 10, fontWeight: '900', color: colors.purple600, letterSpacing: 0.7 },
  targetPrompt: { fontSize: 17, fontWeight: '900', color: colors.slate900, textAlign: 'center' },
  upperBadge: { width: 70, height: 70, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  upperBadgeText: { fontSize: 36, fontWeight: '900', color: colors.white },
  audioBtn: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 16, backgroundColor: colors.purple600 },
  audioBtnText: { color: colors.white, fontWeight: '900', fontSize: 14 },
  wordSlotsWrap: { alignItems: 'center', gap: 8, marginTop: 4 },
  wordSlotsRow: { flexDirection: 'row', gap: 8 },
  wordSlot: { width: 46, height: 52, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  wordSlotFilled: { backgroundColor: colors.emerald500, borderColor: colors.emerald300 },
  wordSlotNext: { backgroundColor: colors.purple50, borderColor: colors.purple400, borderStyle: 'dashed' },
  wordSlotEmpty: { backgroundColor: colors.slate100, borderColor: colors.slate200 },
  wordSlotText: { fontSize: 22, fontWeight: '900' },
  clearBtn: { paddingVertical: 4, paddingHorizontal: 10 },
  clearBtnText: { fontSize: 12, fontWeight: '800', color: colors.purple600 },
  foundCounter: { fontSize: 12, fontWeight: '700', color: colors.slate600 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  tile: {
    width: '22.5%',
    aspectRatio: 1,
    minHeight: 62,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tileDefault: { backgroundColor: colors.white, borderColor: colors.sageHairline },
  tileSelected: { backgroundColor: colors.forest, borderColor: colors.forest },
  tileWrong: { backgroundColor: colors.rose100, borderColor: colors.rose400 },
  tileText: { fontSize: 26, fontWeight: '900', color: colors.slate800 },
  tileCheck: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.emerald300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileCheckText: { fontSize: 12, fontWeight: '900', color: colors.emerald600 },
});
