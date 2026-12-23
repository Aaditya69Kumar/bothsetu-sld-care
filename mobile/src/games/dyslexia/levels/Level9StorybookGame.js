import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { STORYBOOK_DATA } from '../data/levelsContent6to10';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { BodhiOwl, StoryIllustration } from '../../components/Mascots';
import { GradientFill, PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level9StorybookGame({
  storyProgress,
  onUpdateStoryProgress,
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[8];

  const exercisesMeta = [
    {
      title: levelMeta.exercises[0],
      mode: 'read-story',
      instruction:
        'Listen and follow the highlighted words! You can also tap any word to hear it.',
      totalQ: 3,
    },
    {
      title: levelMeta.exercises[1],
      mode: 'find-word',
      instruction: 'Tap the exact important word right inside the story page!',
      totalQ: STORYBOOK_DATA.importantWords.length,
    },
    {
      title: levelMeta.exercises[2],
      mode: 'vocab',
      instruction: 'Match each story word with its correct meaning!',
      totalQ: STORYBOOK_DATA.vocabPairs.length,
    },
    {
      title: levelMeta.exercises[3],
      mode: 'order-events',
      instruction: 'Arrange the story events in the order they happened!',
      totalQ: 2,
    },
    {
      title: levelMeta.exercises[4],
      mode: 'comprehension',
      instruction: 'Answer the storybook comprehension questions!',
      totalQ: STORYBOOK_DATA.comprehensionQuestions.length,
    },
  ];

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [isReading, setIsReading] = useState(false);
  const [highlightWordIdx, setHighlightWordIdx] = useState(-1);
  const [selectedOption, setSelectedOption] = useState(null);
  const [eventOrder, setEventOrder] = useState([]);
  const [peekStory, setPeekStory] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const highlightTimerRef = useRef(null);
  const currentEx = exercisesMeta[exIdx];

  const clearReadingTimer = () => {
    if (highlightTimerRef.current) {
      clearInterval(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
    stopSpeech();
    setIsReading(false);
    setHighlightWordIdx(-1);
  };

  useEffect(() => {
    setSelectedOption(null);
    setPeekStory(false);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    clearReadingTimer();

    if (currentEx.mode === 'order-events') {
      const evs = STORYBOOK_DATA.storyEvents;
      const subset = qIdx === 0 ? [evs[2], evs[0], evs[1]] : [evs[3], evs[1], evs[0], evs[2]];
      setEventOrder(subset);
    }

    return () => clearReadingTimer();
  }, [exIdx, qIdx, restartKey]);

  const startReadAloud = (text) => {
    clearReadingTimer();
    const words = text.split(/\s+/);
    setIsReading(true);
    setHighlightWordIdx(0);

    const offsets = [];
    let cursor = 0;
    words.forEach((w) => {
      const idx = text.indexOf(w, cursor);
      offsets.push(idx);
      cursor = idx + w.length;
    });

    let boundarySeen = false;
    highlightTimerRef.current = setInterval(() => {
      if (boundarySeen) return;
      setHighlightWordIdx((prev) => {
        if (prev + 1 >= words.length) {
          clearInterval(highlightTimerRef.current);
          setIsReading(false);
          return -1;
        }
        return prev + 1;
      });
    }, 360);

    speakText(text, {
      enabled: speechEnabled,
      rate: 0.85,
      onWordBoundary: (charIndex) => {
        boundarySeen = true;
        let matchIdx = 0;
        for (let i = 0; i < offsets.length; i++) {
          if (offsets[i] <= charIndex) matchIdx = i;
        }
        setHighlightWordIdx(matchIdx);
      },
      onEnd: () => {
        // Keep timer running on native where speechSynthesis is unavailable
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          if (highlightTimerRef.current) clearInterval(highlightTimerRef.current);
          setIsReading(false);
          setHighlightWordIdx(-1);
        }
      },
    });
  };

  const markSuccess = (msg) => {
    setRoundDone(true);
    setAnsweredCount((c) => c + 1);
    if (!hadError) {
      setScoreCount((s) => s + 1);
    }
    soundEngine.playSuccess(soundEnabled);
    setFeedback({ type: 'success', message: msg });
  };

  const handleFinishChapterRead = () => {
    clearReadingTimer();
    const chapter = STORYBOOK_DATA.chapters[qIdx];
    const readSet = new Set(storyProgress?.chaptersRead || []);
    readSet.add(chapter.id);
    onUpdateStoryProgress({
      chaptersRead: Array.from(readSet),
      lastPage: qIdx,
    });
    markSuccess(`Chapter ${qIdx + 1} completed and reading progress saved!`);
  };

  const handleStoryWordTap = (rawWord) => {
    const clean = rawWord.toLowerCase().replace(/[^a-z]/g, '');
    speakText(clean, { enabled: speechEnabled });

    if (currentEx.mode !== 'find-word' || roundDone) return;
    const item = STORYBOOK_DATA.importantWords[qIdx];
    if (clean === item.targetWord.toLowerCase()) {
      setSelectedOption(clean);
      markSuccess(`Great eye! "${item.targetWord}" is the key story word!`);
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `You tapped "${clean}". Keep looking inside the paragraph for the target word!`,
      });
    }
  };

  const handleOptionPick = (opt, correctAns) => {
    if (roundDone) return;
    setSelectedOption(opt);
    if (opt === correctAns) {
      markSuccess('Wonderful reading skill! That answer is spot on!');
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: 'Not quite that one — read the clue again and try another choice!',
      });
    }
  };

  const moveEvent = (idx, dir) => {
    if (roundDone) return;
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= eventOrder.length) return;
    soundEngine.playClick(soundEnabled);
    const next = [...eventOrder];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    setEventOrder(next);
  };

  const checkEventOrder = () => {
    if (roundDone) return;
    const isSorted = eventOrder.every(
      (ev, i) => i === 0 || ev.order > eventOrder[i - 1].order
    );
    if (isSorted) {
      markSuccess('Perfect timeline! You put the story events in exact order!');
    } else {
      soundEngine.playTryAgain(soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: 'Check which event happened earlier and use the arrows to reorder!',
      });
    }
  };

  const handleNext = () => {
    clearReadingTimer();
    if (qIdx + 1 < currentEx.totalQ) {
      setQIdx(qIdx + 1);
    } else if (exIdx + 1 < exercisesMeta.length) {
      setExIdx(exIdx + 1);
      setQIdx(0);
    } else {
      const totalQ = exercisesMeta.reduce((acc, e) => acc + e.totalQ, 0);
      onLevelComplete(scoreCount, totalQ);
    }
  };

  const handleRestart = () => {
    clearReadingTimer();
    setExIdx(0);
    setQIdx(0);
    setScoreCount(0);
    setAnsweredCount(0);
    setRestartKey((k) => k + 1);
  };

  const activeChapter =
    currentEx.mode === 'read-story'
      ? STORYBOOK_DATA.chapters[qIdx]
      : currentEx.mode === 'find-word'
      ? STORYBOOK_DATA.chapters[STORYBOOK_DATA.importantWords[qIdx].chapterIdx]
      : STORYBOOK_DATA.chapters[0];

  const replayCurrent = () => {
    if (currentEx.mode === 'read-story' || currentEx.mode === 'find-word') {
      startReadAloud(activeChapter.text);
    } else if (currentEx.mode === 'vocab') {
      speakText(STORYBOOK_DATA.vocabPairs[qIdx].word, { enabled: speechEnabled });
    } else if (currentEx.mode === 'comprehension') {
      speakText(STORYBOOK_DATA.comprehensionQuestions[qIdx].question, {
        enabled: speechEnabled,
      });
    } else {
      speakText(currentEx.instruction, { enabled: speechEnabled });
    }
  };

  const isLastOverall =
    exIdx === exercisesMeta.length - 1 && qIdx === currentEx.totalQ - 1;

  return (
    <GameShell
      levelMeta={levelMeta}
      exerciseIndex={exIdx}
      totalExercises={exercisesMeta.length}
      questionIndex={qIdx}
      totalQuestions={currentEx.totalQ}
      scoreCount={scoreCount}
      answeredCount={answeredCount}
      instruction={currentEx.instruction}
      hint={
        currentEx.mode === 'find-word'
          ? STORYBOOK_DATA.importantWords[qIdx].hint
          : currentEx.mode === 'comprehension'
          ? STORYBOOK_DATA.comprehensionQuestions[qIdx].hint
          : 'Take your time! Tap any word on the book page to hear how it sounds.'
      }
      onReplayAudio={replayCurrent}
      soundEnabled={soundEnabled}
      speechEnabled={speechEnabled}
      onToggleSound={onToggleSound}
      onToggleSpeech={onToggleSpeech}
      onExitToMap={onExitToMap}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showNextButton={roundDone}
      nextButtonLabel={isLastOverall ? 'Close Storybook & Continue' : 'Next Page'}
      onNext={handleNext}
    >
      <PastelSurface
        colors={[colors.mistBlue, colors.white, colors.purple50]}
        style={[styles.stage, softShadow]}
      >
        <View style={styles.bookHeader}>
          <View style={styles.bookTitleRow}>
            <View style={styles.bookIcon}>
              <Text style={{ fontSize: 18 }}>📖</Text>
            </View>
            <View>
              <Text style={styles.bookTitle}>{STORYBOOK_DATA.title}</Text>
              <Text style={styles.bookSub}>
                Chapters Read: {(storyProgress?.chaptersRead || []).length} / 3
              </Text>
            </View>
          </View>
          <BodhiOwl mood={roundDone ? 'celebrate' : 'happy'} size={48} />
        </View>

        {(currentEx.mode === 'read-story' || currentEx.mode === 'find-word') && (
          <View style={styles.spreadBox}>
            <StoryIllustration type={activeChapter.illustration} />
            <View style={styles.chapterBar}>
              <Text style={styles.chapterTitle}>{activeChapter.title}</Text>
              {!isReading ? (
                <TouchableOpacity
                  onPress={() => startReadAloud(activeChapter.text)}
                  style={styles.readAloudBtn}
                >
                  <Text style={styles.readAloudText}>🔊 Read Aloud & Highlight</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={clearReadingTimer} style={styles.stopReadBtn}>
                  <Text style={styles.readAloudText}>⏹ Stop Reading</Text>
                </TouchableOpacity>
              )}
            </View>

            {currentEx.mode === 'find-word' && (
              <View style={styles.findPromptBox}>
                <Text style={styles.findPromptText}>
                  {STORYBOOK_DATA.importantWords[qIdx].prompt}
                </Text>
              </View>
            )}

            <View style={styles.storyPage}>
              <View style={styles.wordsWrap}>
                {activeChapter.text.split(/\s+/).map((word, wIdx) => {
                  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
                  const isHighlighted = wIdx === highlightWordIdx;
                  const isFoundTarget =
                    currentEx.mode === 'find-word' &&
                    roundDone &&
                    clean === STORYBOOK_DATA.importantWords[qIdx].targetWord;
                  return (
                    <TouchableOpacity
                      key={wIdx}
                      onPress={() => handleStoryWordTap(word)}
                      style={[
                        styles.wordTap,
                        isFoundTarget && styles.wordFound,
                        isHighlighted && styles.wordHighlight,
                      ]}
                    >
                      <Text
                        style={[
                          styles.wordTapText,
                          isFoundTarget && { color: colors.white, fontWeight: '900' },
                          isHighlighted && { color: colors.slate900, fontWeight: '900' },
                        ]}
                      >
                        {word}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {currentEx.mode === 'read-story' && !roundDone && (
                <TouchableOpacity onPress={handleFinishChapterRead} activeOpacity={0.88}>
                  <GradientFill colors={[colors.emerald500, colors.teal600]} style={styles.finishReadBtn}>
                    <Text style={styles.finishReadText}>✓ I Finished Reading This Chapter</Text>
                  </GradientFill>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {currentEx.mode === 'vocab' && (
          <View style={{ gap: 12 }}>
            <View style={styles.vocabHeader}>
              <Text style={styles.vocabEyebrow}>STORY VOCABULARY WORD</Text>
              <Text style={styles.vocabWord}>{STORYBOOK_DATA.vocabPairs[qIdx].word}</Text>
            </View>
            <View style={{ gap: 10 }}>
              {STORYBOOK_DATA.vocabPairs[qIdx].options.map((opt) => {
                const isCorrect = roundDone && opt === STORYBOOK_DATA.vocabPairs[qIdx].meaning;
                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => handleOptionPick(opt, STORYBOOK_DATA.vocabPairs[qIdx].meaning)}
                    style={[
                      styles.optRow,
                      isCorrect
                        ? styles.optCorrect
                        : selectedOption === opt
                        ? styles.optWrong
                        : styles.optIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optText,
                        isCorrect && { color: colors.white },
                        selectedOption === opt && !isCorrect && { color: colors.rose700 },
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {currentEx.mode === 'order-events' && (
          <View style={{ gap: 12 }}>
            <View style={{ gap: 9 }}>
              {eventOrder.map((ev, idx) => (
                <View
                  key={ev.id}
                  style={[styles.eventRow, roundDone && styles.eventRowDone]}
                >
                  <View style={styles.eventNum}>
                    <Text style={styles.eventNumText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.eventText}>{ev.text}</Text>
                  {!roundDone && (
                    <View style={styles.arrowBtns}>
                      <TouchableOpacity
                        onPress={() => moveEvent(idx, -1)}
                        disabled={idx === 0}
                        style={[styles.arrowBtn, idx === 0 && { opacity: 0.35 }]}
                      >
                        <Text style={styles.arrowText}>↑</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => moveEvent(idx, 1)}
                        disabled={idx === eventOrder.length - 1}
                        style={[styles.arrowBtn, idx === eventOrder.length - 1 && { opacity: 0.35 }]}
                      >
                        <Text style={styles.arrowText}>↓</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}
            </View>
            {!roundDone && (
              <TouchableOpacity onPress={checkEventOrder} activeOpacity={0.88}>
                <GradientFill colors={[colors.purple600, colors.pink500]} style={styles.checkOrderBtn}>
                  <Text style={styles.checkOrderText}>Check Story Order</Text>
                </GradientFill>
              </TouchableOpacity>
            )}
          </View>
        )}

        {currentEx.mode === 'comprehension' && (
          <View style={{ gap: 12 }}>
            <View style={styles.compHeader}>
              <Text style={styles.compQ}>
                {STORYBOOK_DATA.comprehensionQuestions[qIdx].question}
              </Text>
              <TouchableOpacity
                onPress={() => setPeekStory((p) => !p)}
                style={styles.peekBtn}
              >
                <Text style={styles.peekText}>👁 {peekStory ? 'Hide Story' : 'Look at Story'}</Text>
              </TouchableOpacity>
            </View>

            {peekStory && (
              <View style={styles.peekBox}>
                {STORYBOOK_DATA.chapters.map((ch) => (
                  <Text key={ch.id} style={styles.peekPara}>
                    <Text style={{ fontWeight: '900' }}>{ch.title}: </Text>
                    {ch.text}
                  </Text>
                ))}
              </View>
            )}

            <View style={{ gap: 10 }}>
              {STORYBOOK_DATA.comprehensionQuestions[qIdx].options.map((opt) => {
                const isCorrect =
                  roundDone && opt === STORYBOOK_DATA.comprehensionQuestions[qIdx].answer;
                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() =>
                      handleOptionPick(opt, STORYBOOK_DATA.comprehensionQuestions[qIdx].answer)
                    }
                    style={[
                      styles.optRow,
                      isCorrect
                        ? styles.optCorrect
                        : selectedOption === opt
                        ? styles.optWrong
                        : styles.optIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optText,
                        isCorrect && { color: colors.white },
                        selectedOption === opt && !isCorrect && { color: colors.rose700 },
                      ]}
                    >
                      {opt}
                    </Text>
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
  bookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.sageHairline,
  },
  bookTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  bookIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.sageTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookTitle: { fontSize: 16, fontWeight: '800', color: colors.ink },
  bookSub: { fontSize: 11, fontWeight: '700', color: colors.muted },
  spreadBox: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 22,
    padding: 14,
    gap: 12,
  },
  chapterBar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  chapterTitle: { fontSize: 14, fontWeight: '800', color: colors.ink },
  readAloudBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.forest },
  stopReadBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.rose500 },
  readAloudText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  findPromptBox: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.sageTint,
  },
  findPromptText: { fontSize: 13, fontWeight: '800', color: colors.forest },
  storyPage: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    padding: 14,
    gap: 14,
  },
  wordsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  wordTap: { paddingHorizontal: 4, paddingVertical: 2, borderRadius: 6 },
  wordHighlight: { backgroundColor: colors.creamGold },
  wordFound: { backgroundColor: colors.forest },
  wordTapText: { fontSize: 17, fontWeight: '600', color: colors.slate800, lineHeight: 28 },
  finishReadBtn: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 14, alignSelf: 'flex-start' },
  finishReadText: { color: colors.white, fontSize: 13, fontWeight: '900' },
  vocabHeader: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
  },
  vocabEyebrow: { fontSize: 10, fontWeight: '900', color: colors.purple600, letterSpacing: 0.6 },
  vocabWord: { fontSize: 28, fontWeight: '900', color: colors.slate900, marginTop: 4 },
  optRow: { padding: 15, borderRadius: 16, borderWidth: 2 },
  optIdle: { backgroundColor: colors.white, borderColor: colors.purple200 },
  optCorrect: { backgroundColor: colors.emerald500, borderColor: colors.emerald300 },
  optWrong: { backgroundColor: colors.rose100, borderColor: colors.rose300 },
  optText: { fontSize: 14, fontWeight: '800', color: colors.slate800, lineHeight: 20 },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.purple200,
    backgroundColor: colors.white,
  },
  eventRowDone: { borderColor: colors.emerald300, backgroundColor: colors.emerald50 },
  eventNum: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.purple600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventNumText: { color: colors.white, fontSize: 13, fontWeight: '900' },
  eventText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.slate800, lineHeight: 20 },
  arrowBtns: { flexDirection: 'row', gap: 5 },
  arrowBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: colors.purple100 },
  arrowText: { color: colors.purple800, fontSize: 15, fontWeight: '900' },
  checkOrderBtn: { paddingVertical: 13, borderRadius: 15, alignItems: 'center' },
  checkOrderText: { color: colors.white, fontSize: 14, fontWeight: '900' },
  compHeader: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.indigo200,
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  compQ: { fontSize: 17, fontWeight: '900', color: colors.slate900 },
  peekBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.indigo50,
    borderWidth: 1,
    borderColor: colors.indigo200,
  },
  peekText: { fontSize: 11, fontWeight: '800', color: colors.indigo600 },
  peekBox: {
    backgroundColor: colors.amber50,
    borderWidth: 1,
    borderColor: colors.amber200,
    borderRadius: 16,
    padding: 13,
    gap: 7,
  },
  peekPara: { fontSize: 12, color: colors.slate700, lineHeight: 18 },
});
