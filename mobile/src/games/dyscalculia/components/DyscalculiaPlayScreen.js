import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { createDyscalculiaRound, MATH_DIFFICULTIES } from '../data/gamesMetadata';
import { PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { cardShadow, colors, softShadow } from '../../theme';

const QUESTION_COUNT = 10;

export function DyscalculiaPlayScreen({
  gameMeta,
  difficulty,
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onDifficultyChange,
  onBackToMap,
  onComplete,
}) {
  const [questions, setQuestions] = useState(() =>
    createDyscalculiaRound(gameMeta.id, difficulty, QUESTION_COUNT)
  );
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [dotsVisible, setDotsVisible] = useState(true);
  const [lineWidth, setLineWidth] = useState(0);
  const [lineGuess, setLineGuess] = useState(null);
  const [responseTimes, setResponseTimes] = useState([]);

  const runIdRef = useRef(0);
  const questionStartedAt = useRef(Date.now());
  const hideTimerRef = useRef(null);
  const advTimerRef = useRef(null);
  const lineRef = useRef(null);

  const question = questions[qIdx];

  const clearTimers = () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (advTimerRef.current) {
      clearTimeout(advTimerRef.current);
      advTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    clearTimers();
    const runId = runIdRef.current;
    setAnswer(null);
    setFeedback(null);
    setLineGuess(null);
    questionStartedAt.current = Date.now();
    speakText(question.speech || question.prompt, { enabled: speechEnabled });

    if (question.type !== 'dot-flash') {
      setDotsVisible(true);
      return undefined;
    }

    setDotsVisible(true);
    hideTimerRef.current = setTimeout(() => {
      if (runIdRef.current !== runId) return;
      setDotsVisible(false);
      questionStartedAt.current = Date.now();
    }, question.flashMs);

    return () => clearTimers();
  }, [qIdx, questions]);

  const restart = (nextDifficulty = difficulty) => {
    clearTimers();
    stopSpeech();
    runIdRef.current += 1;
    setQuestions(createDyscalculiaRound(gameMeta.id, nextDifficulty, QUESTION_COUNT));
    setQIdx(0);
    setScore(0);
    setAnswer(null);
    setFeedback(null);
    setLineGuess(null);
    setResponseTimes([]);
    setDotsVisible(true);
  };

  const finishOrAdvance = (nextTimes, nextScore) => {
    if (qIdx + 1 < questions.length) {
      setQIdx((c) => c + 1);
    } else {
      const avgSeconds = nextTimes.length
        ? Math.round(nextTimes.reduce((s, t) => s + t, 0) / nextTimes.length / 100) / 10
        : 0;
      onComplete(nextScore, questions.length, avgSeconds);
    }
  };

  const judgeAnswer = (chosenValue, customMsg = null) => {
    if (answer !== null) return;
    const elapsed = Math.max(100, Date.now() - questionStartedAt.current);
    const nextTimes = [...responseTimes, elapsed];
    const ok = chosenValue === question.answer;
    const nextScore = ok ? score + 1 : score;

    setAnswer(chosenValue);
    setResponseTimes(nextTimes);
    if (ok) {
      setScore(nextScore);
      soundEngine.playSuccess(soundEnabled);
      speakText('Great job', { enabled: speechEnabled });
    } else {
      soundEngine.playTryAgain(soundEnabled);
      speakText(`Good try. ${customMsg || `The answer is ${question.answer}.`}`, {
        enabled: speechEnabled,
      });
    }

    const msg = customMsg || `The answer is ${question.answer}.`;
    setFeedback({
      correct: ok,
      message: `${ok ? 'Great job! ' : 'Good try! '}${msg}`,
    });

    if (ok) {
      const runId = runIdRef.current;
      advTimerRef.current = setTimeout(() => {
        if (runIdRef.current !== runId) return;
        finishOrAdvance(nextTimes, nextScore);
      }, 1200);
    }
  };

  const handleNumberLinePress = (event) => {
    if (answer !== null || lineWidth <= 0) return;
    const { locationX, pageX } = event.nativeEvent;

    const processPos = (lx) => {
      const p = Math.max(0, Math.min(1, lx / lineWidth));
      const v = p * question.range;
      const ok = Math.abs(v - question.answer) <= question.tolerance;
      setLineGuess(p);
      judgeAnswer(
        ok ? question.answer : Math.round(v),
        ok
          ? `Very close to ${question.answer}!`
          : `The green dot shows where ${question.answer} goes.`
      );
    };

    if (typeof pageX === 'number' && lineRef.current?.measureInWindow) {
      lineRef.current.measureInWindow((wx) => {
        if (typeof wx === 'number') processPos(pageX - wx);
        else processPos(locationX);
      });
    } else {
      processPos(locationX);
    }
  };

  const handleShowAgain = () => {
    if (answer !== null) return;
    clearTimers();
    const runId = runIdRef.current;
    setDotsVisible(true);
    questionStartedAt.current = Date.now() + 1500;
    hideTimerRef.current = setTimeout(() => {
      if (runIdRef.current !== runId) return;
      setDotsVisible(false);
      questionStartedAt.current = Date.now();
    }, 1500);
  };

  const progressPct = Math.round(((qIdx + (answer !== null ? 1 : 0)) / questions.length) * 100);

  return (
    <PastelSurface
      colors={[colors.sageTop, colors.sageMid, colors.creamBottom]}
      direction="diagonal"
      style={styles.root}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* CURVED WHITE TOP HUD SHEET matching Dyslexia & Dysgraphia */}
          <View style={[styles.hudSheet, softShadow]}>
            <View style={styles.topRow}>
              <TouchableOpacity
                onPress={() => {
                  clearTimers();
                  stopSpeech();
                  soundEngine.playClick(soundEnabled);
                  onBackToMap();
                }}
                style={styles.mapPill}
              >
                <Text style={styles.mapPillText}>← Map</Text>
              </TouchableOpacity>
              <Text style={styles.eyebrowText}>DYSCALCULIA • GAME {gameMeta.numId}</Text>
            </View>

            <Text style={styles.title}>{gameMeta.title}</Text>

            <View style={styles.subRow}>
              <Text style={styles.qCounter}>{gameMeta.subtitle}</Text>
              <Text style={styles.qCounter}>
                Question {qIdx + 1} of {questions.length}
              </Text>
            </View>

            <View style={styles.toolsStrip}>
              <View style={styles.scorePill}>
                <Text style={styles.scoreText}>★ {score}</Text>
              </View>
              <TouchableOpacity
                onPress={onToggleSound}
                style={[styles.circleBtn, soundEnabled ? styles.soundOn : styles.soundOff]}
              >
                <Text style={{ fontSize: 13, color: colors.forest, fontWeight: '800' }}>
                  {soundEnabled ? '♫' : '🔇'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => restart()} style={styles.restartBtn}>
                <Text style={styles.restartText}>↻ Restart</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.max(5, progressPct)}%` }]} />
            </View>

            {/* Difficulty Chips */}
            <View style={styles.diffRow}>
              {Object.values(MATH_DIFFICULTIES).map((item) => {
                const selected = difficulty === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    onPress={() => {
                      if (item.key !== difficulty) {
                        onDifficultyChange(item.key);
                        restart(item.key);
                      }
                    }}
                    style={[styles.diffChip, selected ? styles.diffChipSelected : styles.diffChipIdle]}
                  >
                    <Text style={[styles.diffText, selected && { color: colors.white }]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.stagePad}>
            {/* CLEAN WHITE INSTRUCTION BAR */}
            <View style={[styles.insBar, cardShadow]}>
              <View style={styles.insTop}>
                <View style={styles.sparkCircle}>
                  <Text style={{ color: colors.forest, fontSize: 13 }}>✦</Text>
                </View>
                <Text style={styles.insText}>{gameMeta.instruction}</Text>
              </View>
              <TouchableOpacity
                onPress={() => speakText(question.speech || question.prompt, { enabled: true })}
                style={styles.hearBtn}
              >
                <Text style={styles.hearText}>♫ Hear Again</Text>
              </TouchableOpacity>
            </View>

            {/* QUESTION & VISUAL STAGE CARD */}
            <View style={[styles.stageCard, cardShadow]}>
              <Text style={styles.prompt}>{question.prompt}</Text>

              {question.type === 'dot-flash' ? (
                <View style={styles.visualStage}>
                  {dotsVisible ? (
                    <DotGrid pattern={question.dotsPattern} />
                  ) : (
                    <Text style={styles.bigQMark}>?</Text>
                  )}
                </View>
              ) : question.type === 'number-line' ? (
                <View style={styles.nlStage}>
                  <Text style={styles.nlTargetNumber}>{question.answer}</Text>
                  <Text style={styles.nlCaption}>Tap the line where this number belongs</Text>
                </View>
              ) : (
                <MathVisual visual={question.visual} />
              )}

              {/* OPTIONS OR NUMBER LINE */}
              {question.type === 'number-line' ? (
                <View style={styles.nlCard}>
                  <View style={styles.nlLabels}>
                    <Text style={styles.nlEndText}>0</Text>
                    <Text style={styles.nlEndText}>{question.range}</Text>
                  </View>

                  <View
                    ref={lineRef}
                    onLayout={(e) => setLineWidth(e.nativeEvent.layout.width)}
                    onStartShouldSetResponder={() => answer === null}
                    onResponderRelease={handleNumberLinePress}
                    style={styles.nlHitBox}
                  >
                    <View pointerEvents="none" style={styles.nlTrack} />
                    {lineGuess !== null && (
                      <View
                        pointerEvents="none"
                        style={[styles.guessDot, { left: `${lineGuess * 100}%` }]}
                      />
                    )}
                    {answer !== null && (
                      <View
                        pointerEvents="none"
                        style={[styles.targetDot, { left: `${(question.answer / question.range) * 100}%` }]}
                      >
                        <Text style={styles.targetDotLabel}>{question.answer}</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.nlHint}>
                    {answer === null
                      ? 'Tap anywhere along the line to place your marker'
                      : 'Sand dot is your guess · Forest green is the exact number'}
                  </Text>
                </View>
              ) : (
                <View style={styles.optsGrid}>
                  {question.options.map((option, idx) => {
                    const chosen = answer === option.value;
                    const isCorrect = answer !== null && option.value === question.answer;
                    const isWrong = chosen && answer !== question.answer;
                    const disabled = answer !== null || (question.type === 'dot-flash' && dotsVisible);

                    return (
                      <TouchableOpacity
                        key={`${option.value}-${idx}`}
                        onPress={() => judgeAnswer(option.value)}
                        disabled={disabled}
                        activeOpacity={0.86}
                        style={[
                          styles.optBtn,
                          isCorrect
                            ? styles.optCorrect
                            : isWrong
                            ? styles.optWrong
                            : styles.optIdle,
                          disabled && !isCorrect && !isWrong && { opacity: 0.42 },
                        ]}
                      >
                        {option.kind === 'dots' ? (
                          <DotGrid pattern={option.dotsPattern} light={isCorrect} compact />
                        ) : (
                          <Text style={[styles.optText, isCorrect && { color: colors.white }]}>
                            {option.value}
                          </Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {question.type === 'dot-flash' && answer === null && (
                <TouchableOpacity onPress={handleShowAgain} style={styles.showAgainBtn}>
                  <Text style={styles.showAgainText}>👁 Show again</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* FEEDBACK & NEXT BAR */}
            {feedback && (
              <View
                style={[
                  styles.feedbackBar,
                  cardShadow,
                  feedback.correct ? styles.feedbackSuccess : styles.feedbackTryAgain,
                ]}
              >
                <Text
                  style={[
                    styles.feedbackMsg,
                    feedback.correct ? { color: colors.forestDark } : { color: colors.rose900 },
                  ]}
                >
                  {feedback.message}
                </Text>

                {!feedback.correct && (
                  <TouchableOpacity
                    onPress={() => finishOrAdvance(responseTimes, score)}
                    style={styles.nextBtn}
                    activeOpacity={0.88}
                  >
                    <Text style={styles.nextBtnText}>
                      {qIdx === questions.length - 1 ? 'Finish ➜' : 'Next ➜'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </PastelSurface>
  );
}

function DotGrid({ pattern, light = false, compact = false }) {
  const dots = pattern || [];
  const boxWidth = compact ? 128 : 172;
  const dotSize = compact ? 18 : 24;
  return (
    <View style={[styles.dotGrid, { width: boxWidth }]}>
      {dots.map((filled, idx) => (
        <View
          key={idx}
          style={[
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              margin: compact ? 3 : 4,
            },
            filled
              ? { backgroundColor: light ? colors.white : colors.forest }
              : { backgroundColor: 'transparent' },
          ]}
        />
      ))}
    </View>
  );
}

function MathVisual({ visual }) {
  if (!visual) return null;
  if (visual.kind === 'dots') {
    return (
      <View style={styles.visualStage}>
        <DotGrid pattern={visual.dotsPattern} />
      </View>
    );
  }
  if (visual.kind === 'sequence') {
    return (
      <View style={styles.visualStage}>
        <View style={styles.seqRow}>
          {visual.value.map((num, idx) => (
            <Text
              key={`${num}-${idx}`}
              style={[
                styles.seqText,
                idx === visual.missingIndex && { color: colors.forest },
              ]}
            >
              {idx === visual.missingIndex ? '?' : num}
              {idx < visual.value.length - 1 ? '  ,  ' : ''}
            </Text>
          ))}
        </View>
      </View>
    );
  }
  return (
    <View style={styles.visualStage}>
      <Text style={[visual.kind === 'number' ? styles.bigNumber : styles.exprText]}>
        {visual.value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingBottom: 42 },
  container: { maxWidth: 820, width: '100%', alignSelf: 'center', gap: 14 },
  hudSheet: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    gap: 10,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mapPill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.creamPill },
  mapPillText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  eyebrowText: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  title: { color: colors.ink, fontSize: 23, fontWeight: '800', lineHeight: 28 },
  subRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  qCounter: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  toolsStrip: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scorePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.creamPill },
  scoreText: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  circleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.sageTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundOn: { backgroundColor: colors.sageTint },
  soundOff: { backgroundColor: colors.slate100 },
  restartBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.sageTint },
  restartText: { color: colors.forest, fontSize: 12, fontWeight: '800' },
  progressTrack: { height: 5, borderRadius: 999, backgroundColor: colors.sagePill, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999, backgroundColor: colors.forest },
  diffRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, paddingTop: 2 },
  diffChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  diffChipSelected: { backgroundColor: colors.forest },
  diffChipIdle: { backgroundColor: colors.sageTint },
  diffText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  stagePad: { paddingHorizontal: 16, gap: 14 },
  insBar: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  insTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sparkCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.sageTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.ink, lineHeight: 20 },
  hearBtn: {
    alignSelf: 'flex-start',
    marginLeft: 48,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.forest,
  },
  hearText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  stageCard: {
    backgroundColor: colors.white,
    borderRadius: 28,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  prompt: { fontSize: 20, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  visualStage: { minHeight: 126, alignItems: 'center', justifyContent: 'center' },
  bigQMark: { fontSize: 88, fontWeight: '800', color: colors.forest },
  bigNumber: { fontSize: 74, fontWeight: '800', color: colors.ink },
  exprText: { fontSize: 40, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  seqRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
  seqText: { fontSize: 32, fontWeight: '800', color: colors.ink },
  dotGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  nlStage: { minHeight: 96, alignItems: 'center', justifyContent: 'center', gap: 4 },
  nlTargetNumber: { fontSize: 56, fontWeight: '800', color: colors.forest },
  nlCaption: { fontSize: 12, fontWeight: '700', color: colors.muted },
  nlCard: {
    backgroundColor: colors.purple50,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 22,
    padding: 16,
    gap: 10,
  },
  nlLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  nlEndText: { fontSize: 19, fontWeight: '800', color: colors.ink },
  nlHitBox: { height: 68, justifyContent: 'center', position: 'relative', marginHorizontal: 10 },
  nlTrack: { height: 7, borderRadius: 7, backgroundColor: colors.ink },
  guessDot: {
    position: 'absolute',
    top: 20,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.amber400,
    borderWidth: 2,
    borderColor: colors.white,
    marginLeft: -14,
  },
  targetDot: {
    position: 'absolute',
    top: 20,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.forest,
    borderWidth: 2,
    borderColor: colors.white,
    marginLeft: -14,
    alignItems: 'center',
  },
  targetDotLabel: {
    position: 'absolute',
    top: -24,
    fontSize: 15,
    fontWeight: '800',
    color: colors.forest,
    width: 44,
    textAlign: 'center',
  },
  nlHint: { fontSize: 11, fontWeight: '700', color: colors.muted, textAlign: 'center' },
  optsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  optBtn: {
    width: '48%',
    minHeight: 88,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  optIdle: { backgroundColor: colors.white, borderColor: colors.sageBorder },
  optCorrect: { backgroundColor: colors.forest, borderColor: colors.forest },
  optWrong: { backgroundColor: colors.rose50, borderColor: colors.rose400, borderStyle: 'dashed' },
  optText: { fontSize: 32, fontWeight: '800', color: colors.ink },
  showAgainBtn: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.sageTint,
  },
  showAgainText: { color: colors.forest, fontSize: 13, fontWeight: '800' },
  feedbackBar: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  feedbackSuccess: { backgroundColor: colors.emerald50, borderColor: colors.emerald200 },
  feedbackTryAgain: { backgroundColor: colors.rose50, borderColor: colors.rose200 },
  feedbackMsg: { flex: 1, fontSize: 14, fontWeight: '800', minWidth: 180 },
  nextBtn: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999, backgroundColor: colors.forest },
  nextBtnText: { color: colors.white, fontSize: 13, fontWeight: '800' },
});
