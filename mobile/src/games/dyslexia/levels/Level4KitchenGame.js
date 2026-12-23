import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVEL_4_DATA } from '../data/levelsContent1to5';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { ChefMascot } from '../../components/Mascots';
import { GradientFill, PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level4KitchenGame({
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[3];
  const exercises = LEVEL_4_DATA.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [potSlots, setPotSlots] = useState([]);
  const [usedTileIndices, setUsedTileIndices] = useState([]);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  const speakOrder = () => {
    speakText(currentQ.speech || currentQ.word, { enabled: speechEnabled });
  };

  useEffect(() => {
    if (currentEx.mode === 'missing') {
      setPotSlots(
        currentQ.template.map((ch) => (ch === null ? null : { fixed: true, char: ch }))
      );
    } else {
      setPotSlots(Array(currentQ.word.length).fill(null));
    }
    setUsedTileIndices([]);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);

    const timer = setTimeout(() => {
      speakOrder();
    }, 280);
    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const checkWordCompletion = (nextSlots) => {
    if (nextSlots.some((s) => s === null)) return;
    const formed = nextSlots.map((s) => s.char).join('');
    if (formed.toUpperCase() === currentQ.word.toUpperCase()) {
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) {
        setScoreCount((s) => s + 1);
      }
      soundEngine.playSuccess(soundEnabled);
      speakText(`Delicious! ${currentQ.word}!`, { enabled: speechEnabled });
      setFeedback({
        type: 'success',
        message: `Yum! You cooked "${currentQ.word}" in the Magic Pot!`,
      });
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `That spells "${formed}". Tap a letter in the pot to swap it out!`,
      });
    }
  };

  const handleTileTap = (char, tileIdx) => {
    if (roundDone || usedTileIndices.includes(tileIdx)) return;

    const emptySlotIdx = potSlots.findIndex((s) => s === null);
    if (emptySlotIdx === -1) return;

    soundEngine.playPop(soundEnabled);
    const nextSlots = [...potSlots];
    nextSlots[emptySlotIdx] = { fixed: false, tileIdx, char };
    setPotSlots(nextSlots);
    setUsedTileIndices((prev) => [...prev, tileIdx]);
    setFeedback(null);

    checkWordCompletion(nextSlots);
  };

  const handlePotSlotClick = (slotIdx) => {
    if (roundDone) return;
    const slot = potSlots[slotIdx];
    if (!slot || slot.fixed) return;

    soundEngine.playClick(soundEnabled);
    const nextSlots = [...potSlots];
    nextSlots[slotIdx] = null;
    setPotSlots(nextSlots);
    setUsedTileIndices((prev) => prev.filter((id) => id !== slot.tileIdx));
    setFeedback(null);
  };

  const handleClear = () => {
    if (roundDone) return;
    if (currentEx.mode === 'missing') {
      setPotSlots(
        currentQ.template.map((ch) => (ch === null ? null : { fixed: true, char: ch }))
      );
    } else {
      setPotSlots(Array(currentQ.word.length).fill(null));
    }
    setUsedTileIndices([]);
    setFeedback(null);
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
      onReplayAudio={speakOrder}
      soundEnabled={soundEnabled}
      speechEnabled={speechEnabled}
      onToggleSound={onToggleSound}
      onToggleSpeech={onToggleSpeech}
      onExitToMap={onExitToMap}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showNextButton={roundDone}
      nextButtonLabel={isLastOverall ? 'Serve the Feast!' : 'Next Recipe'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.sandCard, colors.sandCard, colors.creamPill]}
        style={[styles.stage, softShadow]}
      >
        {/* Chef Pip & Recipe Card */}
        <View style={styles.kitchenTop}>
          <View style={styles.chefRow}>
            <ChefMascot size={74} />
            <View style={styles.recipeCard}>
              <Text style={styles.recipeEyebrow}>CHEF PIP&apos;S RECIPE CARD</Text>
              <Text style={styles.recipeClue}>{currentQ.clue}</Text>
              <TouchableOpacity onPress={speakOrder} style={styles.listenBtn}>
                <Text style={styles.listenBtnText}>🔊 Listen to Order</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.shelf}>
            <Text style={{ fontSize: 20 }}>🥕 🍎 🧀 🍯</Text>
          </View>
        </View>

        {/* Steam + Pot */}
        <View style={styles.potArea}>
          <Text style={styles.steamText}>☁️    ✨    ☁️</Text>
          <GradientFill colors={[colors.sagePill, colors.sageTint]} style={styles.potCard}>
            <Text style={styles.potTitle}>✨ MAGIC COOKING POT — Tap letters below to fill!</Text>
            <View style={styles.slotsRow}>
              {potSlots.map((slot, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handlePotSlotClick(idx)}
                  disabled={!slot || slot.fixed || roundDone}
                  style={[
                    styles.potSlot,
                    slot
                      ? slot.fixed
                        ? styles.potSlotFixed
                        : roundDone
                        ? styles.potSlotDone
                        : styles.potSlotFilled
                      : styles.potSlotEmpty,
                  ]}
                >
                  <Text
                    style={[
                      styles.potSlotText,
                      slot?.fixed
                        ? { color: colors.amber900 }
                        : roundDone
                        ? { color: colors.white }
                        : slot
                        ? { color: colors.purple900 }
                        : { color: colors.purple300 },
                    ]}
                  >
                    {slot ? slot.char : '_'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {!roundDone && usedTileIndices.length > 0 && (
              <TouchableOpacity onPress={handleClear} style={styles.emptyPotBtn}>
                <Text style={styles.emptyPotText}>↺ Empty Pot</Text>
              </TouchableOpacity>
            )}
          </GradientFill>
        </View>

        {/* Ingredient Tiles */}
        <View style={styles.tilesSection}>
          <Text style={styles.tilesLabel}>INGREDIENT LETTER TILES</Text>
          <View style={styles.tilesRow}>
            {currentQ.tiles.map((char, idx) => {
              const isUsed = usedTileIndices.includes(idx);
              return (
                <TouchableOpacity
                  key={`${idx}-${char}`}
                  disabled={isUsed || roundDone}
                  onPress={() => handleTileTap(char, idx)}
                  activeOpacity={0.85}
                  style={[
                    styles.ingTile,
                    isUsed ? styles.ingTileUsed : styles.ingTileIdle,
                  ]}
                >
                  <Text style={[styles.ingTileText, isUsed && { color: colors.slate400 }]}>
                    {char}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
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
  kitchenTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.sageHairline,
  },
  chefRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 230 },
  recipeCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 20,
    padding: 14,
    gap: 6,
  },
  recipeEyebrow: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
  recipeClue: { fontSize: 16, fontWeight: '800', color: colors.ink },
  listenBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.sageTint,
  },
  listenBtnText: { fontSize: 11, fontWeight: '800', color: colors.forest },
  shelf: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  potArea: { alignItems: 'center' },
  steamText: { fontSize: 15, marginBottom: 4, opacity: 0.7 },
  potCard: {
    width: '100%',
    maxWidth: 520,
    borderRadius: 24,
    padding: 18,
    alignItems: 'center',
    gap: 12,
  },
  potTitle: { color: colors.forest, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  slotsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 },
  potSlot: {
    width: 50,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  potSlotFixed: { backgroundColor: colors.white, borderColor: colors.sageBorder },
  potSlotDone: { backgroundColor: colors.forest, borderColor: colors.forest },
  potSlotFilled: { backgroundColor: colors.white, borderColor: colors.forest },
  potSlotEmpty: { backgroundColor: colors.white, borderColor: colors.sageBorder, borderStyle: 'dashed' },
  potSlotText: { fontSize: 22, fontWeight: '800' },
  emptyPotBtn: { paddingVertical: 4, paddingHorizontal: 10 },
  emptyPotText: { color: colors.forest, fontSize: 12, fontWeight: '800' },
  tilesSection: { alignItems: 'center', gap: 10 },
  tilesLabel: { fontSize: 11, fontWeight: '800', color: colors.muted, letterSpacing: 0.7 },
  tilesRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  ingTile: {
    width: 54,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingTileIdle: { backgroundColor: colors.white, borderColor: colors.sageHairline },
  ingTileUsed: { backgroundColor: colors.slate200, borderColor: colors.slate300, opacity: 0.45 },
  ingTileText: { fontSize: 21, fontWeight: '800', color: colors.ink },
});
