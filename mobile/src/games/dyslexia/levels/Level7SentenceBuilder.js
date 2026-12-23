import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVEL_7_DATA } from '../data/levelsContent6to10';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { BodhiOwl } from '../../components/Mascots';
import { GradientFill, PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level7SentenceBuilder({
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[6];
  const exercises = LEVEL_7_DATA.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [trayWords, setTrayWords] = useState([]);
  const [bankWords, setBankWords] = useState([]);
  const [blankChoice, setBlankChoice] = useState(null);
  const [meaningChoice, setMeaningChoice] = useState(null);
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
    setTrayWords([]);
    if (currentEx.mode === 'arrange') {
      setBankWords(
        currentQ.jumbled.map((w, idx) => ({ id: `${exIdx}_${qIdx}_${idx}`, text: w }))
      );
    } else {
      setBankWords([]);
    }
    setBlankChoice(null);
    setMeaningChoice(null);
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

  const markSuccess = (msg) => {
    setRoundDone(true);
    setAnsweredCount((c) => c + 1);
    if (!hadError) {
      setScoreCount((s) => s + 1);
    }
    soundEngine.playSuccess(soundEnabled);
    setFeedback({ type: 'success', message: msg });
  };

  const moveBankToTray = (wordObj) => {
    if (roundDone) return;
    soundEngine.playPop(soundEnabled);
    setBankWords((prev) => prev.filter((item) => item.id !== wordObj.id));
    setTrayWords((prev) => [...prev, wordObj]);
    setFeedback(null);
  };

  const moveTrayToBank = (wordObj) => {
    if (roundDone) return;
    soundEngine.playClick(soundEnabled);
    setTrayWords((prev) => prev.filter((item) => item.id !== wordObj.id));
    setBankWords((prev) => [...prev, wordObj]);
    setFeedback(null);
  };

  const checkArrangedSentence = () => {
    if (roundDone) return;
    if (trayWords.length !== currentQ.correctOrder.length) {
      setFeedback({
        type: 'tryagain',
        message: 'Place all the word tiles into the sentence tray first!',
      });
      return;
    }

    const built = trayWords.map((w) => w.text).join(' ');
    const expected = currentQ.correctOrder.join(' ');
    if (built === expected) {
      speakText(built, { enabled: speechEnabled });
      markSuccess(`Wonderful sentence! "${built}"`);
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `Almost! "${built}" is out of order — tap tiles to rearrange them!`,
      });
    }
  };

  const handleBlankPick = (opt) => {
    if (roundDone) return;
    setBlankChoice(opt);
    if (opt === currentQ.answer) {
      const fullSentence = `${currentQ.before} ${opt} ${currentQ.after}`.replace(' .', '.');
      speakText(fullSentence, { enabled: speechEnabled });
      markSuccess(`Great choice! "${fullSentence}"`);
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `"${opt}" doesn't fit the meaning here. Try another word!`,
      });
    }
  };

  const handleMeaningPick = (opt) => {
    if (roundDone) return;
    setMeaningChoice(opt);
    if (opt === currentQ.answer) {
      speakText(opt, { enabled: speechEnabled });
      markSuccess('Spot on! That sentence matches the meaning perfectly!');
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: 'Read the meaning clue again and pick the matching sentence!',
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
      nextButtonLabel={isLastOverall ? 'Finish Sentence Quest' : 'Next Sentence'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.emerald50, colors.teal50, colors.purple50]}
        style={[styles.stage, softShadow]}
      >
        <View style={styles.topRow}>
          <View style={styles.mascotWrap}>
            <BodhiOwl mood={roundDone ? 'celebrate' : 'happy'} size={62} />
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>SENTENCE CRAFT</Text>
              <Text style={styles.prompt}>{currentQ.prompt}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={speakPrompt} style={styles.hearBtn}>
            <Text style={styles.hearBtnText}>🔊 Hear Instruction</Text>
          </TouchableOpacity>
        </View>

        {currentEx.mode === 'arrange' && (
          <View style={styles.arrangeWrap}>
            <View style={[styles.trayBox, roundDone && styles.trayBoxDone]}>
              {trayWords.length === 0 ? (
                <Text style={styles.placeholderText}>
                  Tap word tiles below in order to build the sentence!
                </Text>
              ) : (
                trayWords.map((wordObj) => (
                  <TouchableOpacity
                    key={wordObj.id}
                    onPress={() => moveTrayToBank(wordObj)}
                    disabled={roundDone}
                    style={[styles.trayTile, roundDone && styles.trayTileDone]}
                  >
                    <Text style={styles.trayTileText}>{wordObj.text}</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>

            <View style={styles.bankBox}>
              {bankWords.length === 0 && !roundDone ? (
                <Text style={styles.bankDoneHint}>
                  All tiles placed! Tap &quot;Check Sentence&quot; below.
                </Text>
              ) : (
                bankWords.map((wordObj) => (
                  <TouchableOpacity
                    key={wordObj.id}
                    onPress={() => moveBankToTray(wordObj)}
                    style={styles.bankTile}
                  >
                    <Text style={styles.grip}>⋮⋮</Text>
                    <Text style={styles.bankTileText}>{wordObj.text}</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>

            {!roundDone && (
              <View style={styles.actionRow}>
                {trayWords.length > 0 && (
                  <>
                    <TouchableOpacity
                      onPress={() =>
                        speakText(trayWords.map((w) => w.text).join(' '), {
                          enabled: speechEnabled,
                        })
                      }
                      style={styles.readBtn}
                    >
                      <Text style={styles.readBtnText}>🔊 Read My Sentence</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setBankWords([...bankWords, ...trayWords]);
                        setTrayWords([]);
                      }}
                      style={styles.resetBtn}
                    >
                      <Text style={styles.resetBtnText}>↺ Reset</Text>
                    </TouchableOpacity>
                  </>
                )}
                <TouchableOpacity onPress={checkArrangedSentence} activeOpacity={0.88}>
                  <GradientFill colors={[colors.emerald500, colors.teal600]} style={styles.checkBtn}>
                    <Text style={styles.checkBtnText}>✓ Check Sentence</Text>
                  </GradientFill>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {currentEx.mode === 'fill-blank' && (
          <View style={styles.arrangeWrap}>
            <View style={styles.sentenceDisplay}>
              <Text style={styles.sentenceText}>
                {currentQ.before}{' '}
                <Text
                  style={[
                    styles.blankInline,
                    roundDone
                      ? { color: colors.emerald700 }
                      : blankChoice
                      ? { color: colors.rose700 }
                      : { color: colors.purple600 },
                  ]}
                >
                  [{blankChoice || '_____'}]
                </Text>{' '}
                {currentQ.after}
              </Text>
            </View>
            <View style={styles.blankOptions}>
              {currentQ.options.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => handleBlankPick(opt)}
                  style={[
                    styles.blankChip,
                    roundDone && opt === currentQ.answer
                      ? styles.blankChipCorrect
                      : blankChoice === opt
                      ? styles.blankChipWrong
                      : styles.blankChipIdle,
                  ]}
                >
                  <Text
                    style={[
                      styles.blankChipText,
                      roundDone && opt === currentQ.answer && { color: colors.white },
                      blankChoice === opt && opt !== currentQ.answer && { color: colors.rose700 },
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {currentEx.mode === 'meaning-match' && (
          <View style={styles.meaningList}>
            {currentQ.options.map((opt) => {
              const isSelected = meaningChoice === opt;
              const isCorrect = roundDone && opt === currentQ.answer;
              return (
                <TouchableOpacity
                  key={opt}
                  onPress={() => handleMeaningPick(opt)}
                  style={[
                    styles.meaningCard,
                    isCorrect
                      ? styles.meaningCorrect
                      : isSelected
                      ? styles.meaningWrong
                      : styles.meaningIdle,
                  ]}
                >
                  <Text
                    style={[
                      styles.meaningText,
                      isCorrect && { color: colors.white },
                      isSelected && !isCorrect && { color: colors.rose700 },
                    ]}
                  >
                    {opt}
                  </Text>
                  {isCorrect && <Text style={{ fontSize: 18 }}>✅</Text>}
                </TouchableOpacity>
              );
            })}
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
  topRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  mascotWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 220 },
  eyebrow: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.6 },
  prompt: { fontSize: 17, fontWeight: '800', color: colors.ink },
  hearBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  hearBtnText: { color: colors.forest, fontSize: 12, fontWeight: '800' },
  arrangeWrap: { gap: 14 },
  trayBox: {
    minHeight: 84,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.sageBorder,
    backgroundColor: colors.white,
    padding: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  trayBoxDone: { backgroundColor: colors.emerald50, borderColor: colors.emerald400, borderStyle: 'solid' },
  placeholderText: { color: colors.slate400, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  trayTile: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.purple400,
    backgroundColor: colors.purple600,
  },
  trayTileDone: { backgroundColor: colors.emerald500, borderColor: colors.emerald300 },
  trayTileText: { color: colors.white, fontSize: 16, fontWeight: '900' },
  bankBox: {
    minHeight: 74,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.purple200,
    backgroundColor: colors.purple50,
    padding: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  bankDoneHint: { color: colors.purple600, fontSize: 12, fontWeight: '800' },
  bankTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.purple300,
  },
  grip: { color: colors.purple400, fontSize: 13, fontWeight: '900' },
  bankTileText: { color: colors.slate900, fontSize: 16, fontWeight: '900' },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  readBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
  },
  readBtnText: { color: colors.purple800, fontSize: 12, fontWeight: '800' },
  resetBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.slate100 },
  resetBtnText: { color: colors.slate700, fontSize: 12, fontWeight: '800' },
  checkBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 15 },
  checkBtnText: { color: colors.white, fontSize: 13, fontWeight: '900' },
  sentenceDisplay: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 22,
    padding: 18,
  },
  sentenceText: { fontSize: 20, fontWeight: '900', color: colors.slate900, textAlign: 'center', lineHeight: 30 },
  blankInline: { textDecorationLine: 'underline' },
  blankOptions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  blankChip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 15,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  blankChipIdle: { backgroundColor: colors.white, borderColor: colors.purple300 },
  blankChipCorrect: { backgroundColor: colors.emerald500, borderColor: colors.emerald700 },
  blankChipWrong: { backgroundColor: colors.rose100, borderColor: colors.rose300 },
  blankChipText: { fontSize: 17, fontWeight: '900', color: colors.purple900 },
  meaningList: { gap: 10 },
  meaningCard: {
    padding: 15,
    borderRadius: 18,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  meaningIdle: { backgroundColor: colors.white, borderColor: colors.purple200 },
  meaningCorrect: { backgroundColor: colors.emerald500, borderColor: colors.emerald300 },
  meaningWrong: { backgroundColor: colors.rose100, borderColor: colors.rose300 },
  meaningText: { flex: 1, fontSize: 15, fontWeight: '800', color: colors.slate800, lineHeight: 22 },
});
