import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_2_CONTENT } from '../data/levelsContent';
import { LINE_AND_SHAPE_PATHS } from '../data/pathsAndLetters';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { TracingCanvas } from '../components/TracingCanvas';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { PenciloMascot } from '../../components/Mascots';
import { PastelSurface } from '../../components/PastelSurface';
import { evaluateFreehandShape, evaluateTracing } from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level2ShapeIsland(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[1];
  const exercises = LEVEL_2_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [freehandMode, setFreehandMode] = useState(false);
  const [drawingActive, setDrawingActive] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];
  const targetStrokes = LINE_AND_SHAPE_PATHS[currentQ.shape] || [];

  useEffect(() => {
    setStrokes([]);
    setFreehandMode(!currentQ.guided);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => {
      speakText(currentQ.speech, { enabled: props.speechEnabled });
    }, 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleCheck = () => {
    if (roundDone) return;
    const res = freehandMode
      ? evaluateFreehandShape(strokes, currentQ.shape)
      : evaluateTracing(strokes, targetStrokes, 22);

    if (res.passed) {
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) setScoreCount((s) => s + 1);
      soundEngine.playSuccess(props.soundEnabled);
      setFeedback({ type: 'success', message: res.message });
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
      hint={`Draw a closed ${currentQ.label}. You can toggle Freehand Mode anytime!`}
      onReplayAudio={() => speakText(currentQ.speech, { enabled: props.speechEnabled })}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel="Check Shape"
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Finish Level 2' : 'Next Shape'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <PastelSurface colors={[colors.white, colors.white, colors.purple50]} style={[styles.stageCard, softShadow]}>
        <View style={styles.topRow}>
          <View style={styles.mascotRow}>
            <PenciloMascot mood={roundDone ? 'celebrate' : 'happy'} size={62} />
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>
                {currentQ.emoji} {currentQ.label.toUpperCase()}
              </Text>
              <Text style={styles.prompt}>{currentQ.prompt}</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setFreehandMode((m) => !m)}
            style={[styles.modeBtn, freehandMode ? styles.modeActive : styles.modeIdle]}
          >
            <Text style={[styles.modeText, freehandMode && { color: colors.white }]}>
              {freehandMode ? 'Freehand Mode: ON' : 'Switch to Freehand Mode'}
            </Text>
          </TouchableOpacity>
        </View>

        {freehandMode ? (
          <DrawingCanvas
            strokes={strokes}
            onStrokesChange={setStrokes}
            showColorPicker={true}
            disabled={roundDone}
            soundEnabled={props.soundEnabled}
            onSaveSnapshot={(s) => props.onSaveDrawing?.(`L2 Freehand: ${currentQ.label}`, s)}
            onDrawingActiveChange={setDrawingActive}
          />
        ) : (
          <TracingCanvas
            targetStrokes={targetStrokes}
            strokes={strokes}
            onStrokesChange={setStrokes}
            disabled={roundDone}
            soundEnabled={props.soundEnabled}
            reduceAnimations={props.reduceAnimations}
            onSaveSnapshot={(s) => props.onSaveDrawing?.(`L2 Trace: ${currentQ.label}`, s)}
            onDrawingActiveChange={setDrawingActive}
          />
        )}
      </PastelSurface>
    </ExerciseScreen>
  );
}

const styles = StyleSheet.create({
  stageCard: {
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 28,
    padding: 18,
    gap: 14,
  },
  topRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  mascotRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 210 },
  eyebrow: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
  prompt: { fontSize: 17, fontWeight: '800', color: colors.ink, marginTop: 2 },
  modeBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  modeActive: { backgroundColor: colors.forest },
  modeIdle: { backgroundColor: colors.sageTint },
  modeText: { fontSize: 11, fontWeight: '800', color: colors.forest },
});
