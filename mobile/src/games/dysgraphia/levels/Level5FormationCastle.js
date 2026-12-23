import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_5_CONTENT } from '../data/levelsContent';
import { getLetterStrokes } from '../data/pathsAndLetters';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { TracingCanvas } from '../components/TracingCanvas';
import { LetterGuide } from '../components/LetterGuide';
import { renderPolylineSegments } from '../components/DrawingCanvas';
import { PastelSurface } from '../../components/PastelSurface';
import { evaluateTracing } from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level5FormationCastle(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[4];
  const exercises = LEVEL_5_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [activeStrokeIdx, setActiveStrokeIdx] = useState(0);
  const [pickedStartId, setPickedStartId] = useState(null);
  const [drawingActive, setDrawingActive] = useState(false);
  const [previewW, setPreviewW] = useState(320);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];
  const allLetterStrokes = getLetterStrokes(currentQ.letter, { x: 110, y: 24, w: 140, h: 170 });

  const fixedStrokes =
    currentEx.mode === 'partial'
      ? allLetterStrokes.slice(0, currentQ.fixedStrokesCount)
      : [];
  const targetStrokes =
    currentEx.mode === 'partial'
      ? allLetterStrokes.slice(currentQ.fixedStrokesCount)
      : allLetterStrokes;

  useEffect(() => {
    setStrokes([]);
    setActiveStrokeIdx(0);
    setPickedStartId(null);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => {
      speakText(currentQ.speech || currentQ.tip, { enabled: props.speechEnabled });
    }, 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handlePickStart = (optId) => {
    if (roundDone) return;
    setPickedStartId(optId);
    if (optId === currentQ.correctId) {
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) setScoreCount((s) => s + 1);
      soundEngine.playSuccess(props.soundEnabled);
      setFeedback({ type: 'success', message: `Spot on! ${currentQ.tip}` });
    } else {
      soundEngine.playTryAgain(props.soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: 'Not that dot! Remember where strokes begin and try another dot.',
      });
    }
  };

  const handleCheckTracing = () => {
    if (roundDone) return;
    const res = evaluateTracing(strokes, targetStrokes, 22);
    if (res.passed) {
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) setScoreCount((s) => s + 1);
      soundEngine.playSuccess(props.soundEnabled);
      setFeedback({
        type: 'success',
        message: `Castle Mastery! You formed "${currentQ.letter}" in the right direction!`,
      });
    } else {
      soundEngine.playTryAgain(props.soundEnabled);
      setHadError(true);
      setFeedback({ type: 'tryagain', message: res.message });
    }
  };

  const handleNext = () => {
    if (qIdx + 1 < currentEx.questions.length) {
      setQIdx(qIdx + 1);
    } else if (exIdx + 1 < exercises.length) {
      setExIdx(exIdx + 1);
      setQIdx(0);
    } else {
      const total = exercises.reduce((acc, e) => acc + e.questions.length, 0);
      props.onLevelComplete(scoreCount, total);
    }
  };

  const handleRestart = () => {
    setExIdx(0);
    setQIdx(0);
    setScoreCount(0);
    setAnsweredCount(0);
    setRestartKey((k) => k + 1);
  };

  const isLast = exIdx === exercises.length - 1 && qIdx === currentEx.questions.length - 1;
  const pScaleX = previewW / 360;
  const pScaleY = 210 / 220;

  return (
    <ExerciseScreen
      levelMeta={levelMeta}
      exerciseIndex={exIdx}
      totalExercises={exercises.length}
      questionIndex={qIdx}
      totalQuestions={currentEx.questions.length}
      scoreCount={scoreCount}
      answeredCount={answeredCount}
      instruction={currentEx.instruction}
      hint={currentQ.tip}
      onReplayAudio={() => speakText(currentQ.speech || currentQ.tip, { enabled: props.speechEnabled })}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={currentEx.mode !== 'pick-start' && !roundDone}
      checkButtonLabel={`Check "${currentQ.letter}"`}
      onCheck={handleCheckTracing}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Conquer Castle' : 'Next'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <PastelSurface colors={[colors.indigo50, colors.white, colors.pink50]} style={[styles.stageCard, softShadow]}>
        {currentEx.mode === 'pick-start' ? (
          <View style={styles.pickStartWrap}>
            <View
              onLayout={(e) => {
                if (e.nativeEvent.layout.width > 0) setPreviewW(e.nativeEvent.layout.width);
              }}
              style={styles.pickBox}
            >
              {allLetterStrokes.map((pts, idx) =>
                renderPolylineSegments(pts, '#CBD5E1', 12, pScaleX, pScaleY, `castle-${idx}`)
              )}
              {currentQ.options.map((opt) => {
                const isCorrect = roundDone && opt.id === currentQ.correctId;
                const isWrong = pickedStartId === opt.id && opt.id !== currentQ.correctId;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => handlePickStart(opt.id)}
                    style={[
                      styles.dotOpt,
                      {
                        left: opt.x * pScaleX - 17,
                        top: opt.y * pScaleY - 17,
                        backgroundColor: isCorrect
                          ? colors.emerald500
                          : isWrong
                          ? colors.rose500
                          : colors.violet600,
                      },
                    ]}
                  >
                    <Text style={styles.dotOptText}>{opt.id}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={{ gap: 9 }}>
              <Text style={styles.pickHeading}>
                Where does letter &ldquo;{currentQ.letter}&rdquo; start?
              </Text>
              {currentQ.options.map((opt) => {
                const isCorrect = roundDone && opt.id === currentQ.correctId;
                const isWrong = pickedStartId === opt.id && opt.id !== currentQ.correctId;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => handlePickStart(opt.id)}
                    style={[
                      styles.optBtn,
                      isCorrect
                        ? styles.optCorrect
                        : isWrong
                        ? styles.optWrong
                        : styles.optIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optBtnText,
                        isCorrect && { color: colors.white },
                        isWrong && { color: colors.rose700 },
                      ]}
                    >
                      {opt.id}. {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            <View style={styles.guideRow}>
              <View style={styles.focusCard}>
                <Text style={styles.focusEyebrow}>FORMATION FOCUS</Text>
                <Text style={styles.focusLetter}>{currentQ.letter}</Text>
                <Text style={styles.focusTip}>{currentQ.tip}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 200 }}>
                <LetterGuide
                  letter={currentQ.letter}
                  activeStrokeIndex={activeStrokeIdx}
                  onSelectStroke={setActiveStrokeIdx}
                  reduceAnimations={props.reduceAnimations}
                />
              </View>
            </View>

            <TracingCanvas
              fixedStrokes={fixedStrokes}
              targetStrokes={targetStrokes}
              highlightStrokeIndex={currentEx.mode === 'stroke-order' ? activeStrokeIdx : null}
              showRuledLines={true}
              strokes={strokes}
              onStrokesChange={setStrokes}
              disabled={roundDone}
              soundEnabled={props.soundEnabled}
              reduceAnimations={props.reduceAnimations}
              onSaveSnapshot={(s) => props.onSaveDrawing?.(`L5 Formation: ${currentQ.letter}`, s)}
              onDrawingActiveChange={setDrawingActive}
            />
          </View>
        )}
      </PastelSurface>
    </ExerciseScreen>
  );
}

const styles = StyleSheet.create({
  stageCard: {
    borderWidth: 2,
    borderColor: colors.indigo200,
    borderRadius: 24,
    padding: 15,
    gap: 14,
  },
  pickStartWrap: { gap: 14 },
  pickBox: {
    width: '100%',
    height: 210,
    backgroundColor: colors.purple50,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.purple200,
    position: 'relative',
    overflow: 'hidden',
  },
  dotOpt: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOptText: { color: colors.white, fontSize: 13, fontWeight: '900' },
  pickHeading: { fontSize: 18, fontWeight: '900', color: colors.slate900 },
  optBtn: { padding: 13, borderRadius: 15, borderWidth: 2 },
  optIdle: { backgroundColor: colors.white, borderColor: colors.purple200 },
  optCorrect: { backgroundColor: colors.emerald500, borderColor: colors.emerald300 },
  optWrong: { backgroundColor: colors.rose100, borderColor: colors.rose300 },
  optBtnText: { fontSize: 14, fontWeight: '800', color: colors.slate800 },
  guideRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' },
  focusCard: {
    flex: 1,
    minWidth: 160,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.indigo200,
    borderRadius: 22,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  focusEyebrow: { fontSize: 10, fontWeight: '900', color: colors.indigo600, letterSpacing: 0.5 },
  focusLetter: { fontSize: 54, fontWeight: '900', color: colors.indigo600 },
  focusTip: { fontSize: 11, fontWeight: '700', color: colors.slate600, textAlign: 'center', lineHeight: 16 },
});
