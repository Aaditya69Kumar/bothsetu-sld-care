import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_1_CONTENT } from '../data/levelsContent';
import { CONNECT_DOTS_PUZZLES, LINE_AND_SHAPE_PATHS } from '../data/pathsAndLetters';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { TracingCanvas } from '../components/TracingCanvas';
import { PenciloMascot } from '../../components/Mascots';
import { evaluateCorridorControl, evaluateTracing } from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level1PencilPlayground(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[0];
  const exercises = LEVEL_1_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [drawingActive, setDrawingActive] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  const targetStrokes =
    currentEx.mode === 'connect-dots'
      ? [CONNECT_DOTS_PUZZLES[currentQ.puzzleKey].dots]
      : LINE_AND_SHAPE_PATHS[currentQ.pathKey] || [];

  const connectDots =
    currentEx.mode === 'connect-dots'
      ? CONNECT_DOTS_PUZZLES[currentQ.puzzleKey].dots
      : null;

  useEffect(() => {
    setStrokes([]);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => {
      speakText(currentQ.speech || currentQ.prompt, { enabled: props.speechEnabled });
    }, 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleCheck = () => {
    if (roundDone) return;
    const res =
      currentEx.mode === 'corridor'
        ? evaluateCorridorControl(strokes, targetStrokes, 24)
        : evaluateTracing(strokes, targetStrokes, 20);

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
      hint="Start at the green dot (1) and move your pencil slowly along the dotted guide."
      onReplayAudio={() => speakText(currentQ.speech, { enabled: props.speechEnabled })}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel="Check Tracing"
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Finish Level 1' : 'Next'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <View style={[styles.stageCard, softShadow]}>
        <View style={styles.headerRow}>
          <PenciloMascot mood={roundDone ? 'celebrate' : 'happy'} size={62} />
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>{currentEx.title.toUpperCase()}</Text>
            <Text style={styles.prompt}>{currentQ.prompt}</Text>
          </View>
        </View>

        <TracingCanvas
          targetStrokes={targetStrokes}
          corridorMode={currentEx.mode === 'corridor'}
          connectDots={connectDots}
          showStartDots={!connectDots}
          showArrows={true}
          strokes={strokes}
          onStrokesChange={setStrokes}
          disabled={roundDone}
          soundEnabled={props.soundEnabled}
          reduceAnimations={props.reduceAnimations}
          onSaveSnapshot={(s) => props.onSaveDrawing?.(`L1: ${currentQ.prompt}`, s)}
          onDrawingActiveChange={setDrawingActive}
        />
      </View>
    </ExerciseScreen>
  );
}

const styles = StyleSheet.create({
  stageCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 28,
    padding: 18,
    gap: 14,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  eyebrow: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
  prompt: { fontSize: 17, fontWeight: '800', color: colors.ink, marginTop: 2 },
});
