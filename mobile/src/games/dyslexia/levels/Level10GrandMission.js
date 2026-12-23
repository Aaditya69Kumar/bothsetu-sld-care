import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVEL_10_DATA } from '../data/levelsContent6to10';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { BodhiOwl, TreasureChest } from '../../components/Mascots';
import { GradientFill, PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level10GrandMission({
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[9];
  const exercises = LEVEL_10_DATA.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [gridSelected, setGridSelected] = useState([]);
  const [wordChoice, setWordChoice] = useState(null);
  const [spelledIndices, setSpelledIndices] = useState([]);
  const [sentenceTray, setSentenceTray] = useState([]);
  const [sentenceBank, setSentenceBank] = useState([]);
  const [highlightWordIdx, setHighlightWordIdx] = useState(-1);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const storyTimerRef = useRef(null);
  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  const clearStoryHighlight = () => {
    if (storyTimerRef.current) {
      clearInterval(storyTimerRef.current);
      storyTimerRef.current = null;
    }
    stopSpeech();
    setHighlightWordIdx(-1);
  };

  useEffect(() => {
    setGridSelected([]);
    setWordChoice(null);
    setSpelledIndices([]);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    clearStoryHighlight();

    if (currentEx.type === 'sentence') {
      setSentenceTray([]);
      setSentenceBank(
        currentQ.jumbled.map((w, i) => ({ id: `${exIdx}_${qIdx}_${i}`, text: w }))
      );
    }

    const timer = setTimeout(() => {
      if (currentEx.type === 'story-final') {
        speakText(currentQ.question, { enabled: speechEnabled });
      } else {
        speakText(currentQ.speech || currentQ.prompt, { enabled: speechEnabled });
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      clearStoryHighlight();
    };
  }, [exIdx, qIdx, restartKey]);

  const markSuccess = (msg) => {
    setRoundDone(true);
    setAnsweredCount((c) => c + 1);
    if (!hadError) {
      setScoreCount((s) => s + 1);
    }
    soundEngine.playSuccess(soundEnabled);
    setFeedback({ type: 'success', message: msg });
  };

  const handleGridTap = (ch, idx) => {
    if (roundDone || gridSelected.includes(idx)) return;
    const isMatch = currentQ.caseInsensitive
      ? ch.toLowerCase() === currentQ.target.toLowerCase()
      : ch === currentQ.target;

    const totalTargets = currentQ.grid.filter((c) =>
      currentQ.caseInsensitive
        ? c.toLowerCase() === currentQ.target.toLowerCase()
        : c === currentQ.target
    ).length;

    if (isMatch) {
      soundEngine.playPop(soundEnabled);
      const next = [...gridSelected, idx];
      setGridSelected(next);
      if (next.length === totalTargets) {
        markSuccess('Alphabet Seal unlocked! Every target letter spotted!');
      }
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `That tile is "${ch}". Look carefully for "${currentQ.target}"!`,
      });
    }
  };

  const handleOptionPick = (opt, target) => {
    if (roundDone) return;
    setWordChoice(opt);
    if (opt === target) {
      markSuccess('Crystal Seal unlocked! Brilliant work!');
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: 'Not that choice — listen or read closely and try again!',
      });
    }
  };

  const handleRuneTap = (ch, idx) => {
    if (roundDone || spelledIndices.includes(idx)) return;
    const expected = currentQ.word[spelledIndices.length];
    if (ch === expected) {
      soundEngine.playPop(soundEnabled);
      const next = [...spelledIndices, idx];
      setSpelledIndices(next);
      if (next.length === currentQ.word.length) {
        speakText(currentQ.word, { enabled: speechEnabled });
        markSuccess(`Rune Seal unlocked! You spelled ${currentQ.word}!`);
      }
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `Look for the next letter "${expected}"!`,
      });
    }
  };

  const moveToTray = (item) => {
    if (roundDone) return;
    soundEngine.playPop(soundEnabled);
    setSentenceBank((b) => b.filter((x) => x.id !== item.id));
    setSentenceTray((t) => [...t, item]);
  };

  const moveToBank = (item) => {
    if (roundDone) return;
    soundEngine.playClick(soundEnabled);
    setSentenceTray((t) => t.filter((x) => x.id !== item.id));
    setSentenceBank((b) => [...b, item]);
  };

  const checkSentence = () => {
    if (sentenceTray.length !== currentQ.correctOrder.length) {
      setFeedback({ type: 'tryagain', message: 'Place all words into the portal bridge!' });
      return;
    }
    const built = sentenceTray.map((x) => x.text).join(' ');
    if (built === currentQ.correctOrder.join(' ')) {
      speakText(built, { enabled: speechEnabled });
      markSuccess(`Sky Seal unlocked! "${built}"`);
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `"${built}" is out of order — tap words to rearrange them!`,
      });
    }
  };

  const readFinalScroll = () => {
    clearStoryHighlight();
    const text = currentEx.storyText;
    const words = text.split(/\s+/);
    setHighlightWordIdx(0);
    storyTimerRef.current = setInterval(() => {
      setHighlightWordIdx((prev) => {
        if (prev + 1 >= words.length) {
          clearInterval(storyTimerRef.current);
          return -1;
        }
        return prev + 1;
      });
    }, 350);

    speakText(text, {
      enabled: speechEnabled,
      rate: 0.86,
      onEnd: () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          clearStoryHighlight();
        }
      },
    });
  };

  const handleNext = () => {
    clearStoryHighlight();
    if (qIdx + 1 < currentEx.questions.length) {
      setQIdx(qIdx + 1);
    } else if (exIdx + 1 < exercises.length) {
      setExIdx(exIdx + 1);
      setQIdx(0);
    } else {
      const totalQ = exercises.reduce((acc, e) => acc + e.questions.length, 0);
      onLevelComplete(scoreCount, totalQ);
    }
  };

  const handleRestart = () => {
    clearStoryHighlight();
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
      onReplayAudio={() =>
        currentEx.type === 'story-final'
          ? readFinalScroll()
          : speakText(currentQ.speech || currentQ.prompt, { enabled: speechEnabled })
      }
      soundEnabled={soundEnabled}
      speechEnabled={speechEnabled}
      onToggleSound={onToggleSound}
      onToggleSpeech={onToggleSpeech}
      onExitToMap={onExitToMap}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showNextButton={roundDone}
      nextButtonLabel={isLastOverall ? 'Open the Treasure Room! 🏆' : 'Next Portal Seal'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.purple50, colors.white, colors.sandCard]}
        style={[styles.stage, softShadow]}
      >
        {/* 5 Realm Seals Bar */}
        <View style={styles.sealsCard}>
          <View style={styles.sealsTop}>
            <Text style={styles.sealsTitle}>GRAND ADVENTURE PORTAL — 5 REALM SEALS</Text>
            <Text style={styles.sealsCount}>{exIdx} / 5 Seals Unlocked</Text>
          </View>
          <View style={styles.sealsRow}>
            {exercises.map((ex, idx) => {
              const unlocked =
                idx < exIdx || (idx === exIdx && roundDone && qIdx === currentEx.questions.length - 1);
              const active = idx === exIdx;
              return (
                <View
                  key={ex.id}
                  style={[
                    styles.sealPill,
                    unlocked
                      ? styles.sealUnlocked
                      : active
                      ? styles.sealActive
                      : styles.sealLocked,
                  ]}
                >
                  <Text style={{ fontSize: 13 }}>{unlocked ? '🔓' : '🔒'}</Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.sealName,
                      (unlocked || active) ? { color: colors.white } : { color: colors.slate400 },
                    ]}
                  >
                    {ex.realm}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Portal Header */}
        <View style={styles.portalRow}>
          <View style={styles.portalLeft}>
            <View style={styles.portalRing}>
              <BodhiOwl mood={roundDone ? 'celebrate' : 'happy'} size={48} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.realmLabel}>
                {currentEx.realm} • {currentEx.title}
              </Text>
              <Text style={styles.portalPrompt}>
                {currentQ.prompt || currentQ.clue || currentQ.question}
              </Text>
            </View>
          </View>
          <TreasureChest open={exIdx === 4 && roundDone} size={58} />
        </View>

        {currentEx.type === 'letter-grid' && (
          <View style={styles.grid}>
            {currentQ.grid.map((ch, idx) => {
              const picked = gridSelected.includes(idx);
              return (
                <TouchableOpacity
                  key={`${idx}-${ch}`}
                  onPress={() => handleGridTap(ch, idx)}
                  style={[styles.gridTile, picked && styles.gridTilePicked]}
                >
                  <Text style={[styles.gridTileText, picked && { color: colors.white }]}>
                    {ch}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {currentEx.type === 'audio-word' && (
          <View style={{ gap: 14 }}>
            <TouchableOpacity
              onPress={() => speakText(currentQ.speech, { enabled: speechEnabled })}
              style={styles.portalAudioBtn}
            >
              <Text style={styles.portalAudioText}>🔊 Hear Portal Word</Text>
            </TouchableOpacity>
            <View style={styles.optionsGrid}>
              {currentQ.options.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => handleOptionPick(opt, currentQ.target)}
                  style={[
                    styles.optCard,
                    roundDone && opt === currentQ.target
                      ? styles.optCardCorrect
                      : wordChoice === opt
                      ? styles.optCardWrong
                      : styles.optCardIdle,
                  ]}
                >
                  <Text
                    style={[
                      styles.optCardText,
                      roundDone && opt === currentQ.target && { color: colors.white },
                      wordChoice === opt && opt !== currentQ.target && { color: colors.rose700 },
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {currentEx.type === 'spelling' && (
          <View style={{ gap: 14, alignItems: 'center' }}>
            <View style={styles.runeSlots}>
              {currentQ.word.split('').map((ch, idx) => {
                const filledIdx = spelledIndices[idx];
                const letter = filledIdx !== undefined ? currentQ.tiles[filledIdx] : '';
                return (
                  <View
                    key={idx}
                    style={[styles.runeSlot, letter ? styles.runeSlotFilled : styles.runeSlotEmpty]}
                  >
                    <Text style={[styles.runeSlotText, letter ? { color: colors.white } : { color: colors.purple300 }]}>
                      {letter || '_'}
                    </Text>
                  </View>
                );
              })}
            </View>

            {!roundDone && spelledIndices.length > 0 && (
              <TouchableOpacity onPress={() => setSpelledIndices([])}>
                <Text style={styles.clearRunesText}>↺ Clear Runes</Text>
              </TouchableOpacity>
            )}

            <View style={styles.runeTiles}>
              {currentQ.tiles.map((ch, idx) => {
                const used = spelledIndices.includes(idx);
                return (
                  <TouchableOpacity
                    key={`${idx}-${ch}`}
                    disabled={used || roundDone}
                    onPress={() => handleRuneTap(ch, idx)}
                    style={[styles.runeTile, used && styles.runeTileUsed]}
                  >
                    <Text style={[styles.runeTileText, used && { color: colors.slate400 }]}>
                      {ch}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {currentEx.type === 'sentence' && (
          <View style={{ gap: 12 }}>
            <View style={styles.sentenceTray}>
              {sentenceTray.length === 0 ? (
                <Text style={styles.trayHint}>Tap the word keys below in order!</Text>
              ) : (
                sentenceTray.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => moveToBank(item)}
                    style={styles.trayBtn}
                  >
                    <Text style={styles.trayBtnText}>{item.text}</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>

            <View style={styles.sentenceBank}>
              {sentenceBank.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => moveToTray(item)}
                  style={styles.bankBtn}
                >
                  <Text style={styles.bankBtnText}>{item.text}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {!roundDone && (
              <TouchableOpacity onPress={checkSentence} activeOpacity={0.88}>
                <GradientFill colors={[colors.emerald500, colors.teal600]} style={styles.unlockBtn}>
                  <Text style={styles.unlockBtnText}>✨ Unlock Sky Bridge</Text>
                </GradientFill>
              </TouchableOpacity>
            )}
          </View>
        )}

        {currentEx.type === 'story-final' && (
          <View style={{ gap: 14 }}>
            <View style={styles.scrollCard}>
              <View style={styles.scrollTop}>
                <Text style={styles.scrollTitle}>THE STARLIGHT SCROLL</Text>
                <TouchableOpacity onPress={readFinalScroll} style={styles.scrollBtn}>
                  <Text style={styles.scrollBtnText}>🔊 Read Scroll Aloud</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.scrollWords}>
                {currentEx.storyText.split(/\s+/).map((w, idx) => (
                  <View
                    key={idx}
                    style={[styles.scrollWord, idx === highlightWordIdx && styles.scrollWordActive]}
                  >
                    <Text style={styles.scrollWordText}>{w}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={{ gap: 9 }}>
              {currentQ.options.map((opt) => {
                const isCorrect = roundDone && opt === currentQ.answer;
                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => handleOptionPick(opt, currentQ.answer)}
                    style={[
                      styles.finalOpt,
                      isCorrect
                        ? styles.finalOptCorrect
                        : wordChoice === opt
                        ? styles.finalOptWrong
                        : styles.finalOptIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.finalOptText,
                        isCorrect && { color: colors.white },
                        wordChoice === opt && !isCorrect && { color: colors.rose700 },
                      ]}
                    >
                      {opt}
                    </Text>
                    {isCorrect && <Text style={{ fontSize: 16 }}>✅</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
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
  sealsCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    padding: 12,
    gap: 10,
  },
  sealsTop: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 },
  sealsTitle: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
  sealsCount: { fontSize: 11, fontWeight: '800', color: colors.forest },
  sealsRow: { flexDirection: 'row', gap: 6 },
  sealPill: { flex: 1, paddingVertical: 8, paddingHorizontal: 4, borderRadius: 14, alignItems: 'center', gap: 2 },
  sealUnlocked: { backgroundColor: colors.emerald500 },
  sealActive: { backgroundColor: colors.forest },
  sealLocked: { backgroundColor: colors.sageTint },
  sealName: { fontSize: 9, fontWeight: '800' },
  portalRow: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  portalLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  portalRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.sagePill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  realmLabel: { fontSize: 10, fontWeight: '800', color: colors.muted, textTransform: 'uppercase' },
  portalPrompt: { fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 2 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  gridTile: {
    width: '22.5%',
    height: 60,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.sageHairline,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridTilePicked: { backgroundColor: colors.forest, borderColor: colors.forest },
  gridTileText: { fontSize: 22, fontWeight: '800', color: colors.ink },
  portalAudioBtn: { alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999, backgroundColor: colors.forest },
  portalAudioText: { color: colors.white, fontSize: 13, fontWeight: '900' },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  optCard: { width: '48%', paddingVertical: 15, borderRadius: 16, borderWidth: 2, alignItems: 'center' },
  optCardIdle: { backgroundColor: colors.white, borderColor: colors.purple200 },
  optCardCorrect: { backgroundColor: colors.emerald500, borderColor: colors.emerald300 },
  optCardWrong: { backgroundColor: colors.rose100, borderColor: colors.rose300 },
  optCardText: { fontSize: 17, fontWeight: '900', color: colors.slate900 },
  runeSlots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  runeSlot: { width: 44, height: 52, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  runeSlotFilled: { backgroundColor: colors.purple600, borderColor: colors.purple300 },
  runeSlotEmpty: { backgroundColor: colors.white, borderColor: colors.purple400, borderStyle: 'dashed' },
  runeSlotText: { fontSize: 22, fontWeight: '900' },
  clearRunesText: { fontSize: 12, fontWeight: '800', color: colors.purple700 },
  runeTiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 },
  runeTile: {
    width: 50,
    height: 50,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: colors.purple300,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  runeTileUsed: { backgroundColor: colors.slate200, borderColor: colors.slate300, opacity: 0.45 },
  runeTileText: { fontSize: 21, fontWeight: '900', color: colors.purple900 },
  sentenceTray: {
    minHeight: 76,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.purple300,
    borderRadius: 20,
    padding: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  trayHint: { fontSize: 13, fontWeight: '700', color: colors.slate400 },
  trayBtn: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 14, backgroundColor: colors.purple600 },
  trayBtnText: { color: colors.white, fontSize: 15, fontWeight: '900' },
  sentenceBank: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  bankBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
  },
  bankBtnText: { color: colors.slate900, fontSize: 15, fontWeight: '900' },
  unlockBtn: { paddingVertical: 13, borderRadius: 15, alignItems: 'center' },
  unlockBtnText: { color: colors.white, fontSize: 14, fontWeight: '900' },
  scrollCard: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.amber200,
    borderRadius: 20,
    padding: 14,
    gap: 10,
  },
  scrollTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  scrollTitle: { fontSize: 11, fontWeight: '900', color: colors.amber700, letterSpacing: 0.6 },
  scrollBtn: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 11, backgroundColor: colors.purple600 },
  scrollBtnText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  scrollWords: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  scrollWord: { paddingHorizontal: 4, paddingVertical: 2, borderRadius: 6 },
  scrollWordActive: { backgroundColor: colors.amber300 },
  scrollWordText: { fontSize: 16, color: colors.slate800, fontWeight: '600', lineHeight: 26 },
  finalOpt: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  finalOptIdle: { backgroundColor: colors.white, borderColor: colors.purple200 },
  finalOptCorrect: { backgroundColor: colors.emerald500, borderColor: colors.emerald300 },
  finalOptWrong: { backgroundColor: colors.rose100, borderColor: colors.rose300 },
  finalOptText: { flex: 1, fontSize: 14, fontWeight: '800', color: colors.slate900 },
});
