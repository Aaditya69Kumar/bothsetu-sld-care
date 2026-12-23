import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_3_CONTENT } from '../data/levelsContent';
import { getLetterStrokes } from '../data/pathsAndLetters';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { TracingCanvas } from '../components/TracingCanvas';
import { LetterGuide } from '../components/LetterGuide';
import { PastelSurface } from '../../components/PastelSurface';
import { evaluateTracing } from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level3LetterGarden(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[2];
  const exercises = LEVEL_3_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [activeGuideStroke, setActiveGuideStroke] = useState(0);
  const [drawingActive, setDrawingActive] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentLetter = currentEx.letters[qIdx];
  const targetStrokes = getLetterStrokes(currentLetter, { x: 105, y: 24, w: 150, h: 172 });

  useEffect(() => {
    setStrokes([]);
    setActiveGuideStroke(0);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => {
      speakText(`Trace uppercase letter ${currentLetter}`, { enabled: props.speechEnabled });
    }, 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleCheck = () => {
    if (roundDone) return;
    const res = evaluateTracing(strokes, targetStrokes, 22);
    if (res.passed) {
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) setScoreCount((s) => s + 1);
      soundEngine.playSuccess(props.soundEnabled);
      setFeedback({ type: 'success', message: `Awesome tracing! Letter ${currentLetter} looks crisp and clear!` });
    } else {
      soundEngine.playTryAgain(props.soundEnabled);
      setHadError(true);
      setFeedback({ type: 'tryagain', message: res.message });
    }
  };

  const handleNext = () => {
    if (qIdx + 1 < currentEx.letters.length) {
      setQIdx(qIdx + 1);
    } else if (exIdx + 1 < exercises.length) {
      setExIdx(exIdx + 1);
      setQIdx(0);
    } else {
      const total = exercises.reduce((acc, e) => acc + e.letters.length, 0);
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

  const isLast = exIdx === exercises.length - 1 && qIdx === currentEx.letters.length - 1;

  return (
    <ExerciseScreen
      levelMeta={levelMeta}
      exerciseIndex={exIdx}
      totalExercises={exercises.length}
      questionIndex={qIdx}
      totalQuestions={currentEx.letters.length}
      scoreCount={scoreCount}
      answeredCount={answeredCount}
      instruction={currentEx.instruction}
      hint={`Start at green dot 1 and follow each numbered stroke for ${currentLetter}.`}
      onReplayAudio={() => speakText(`Trace uppercase letter ${currentLetter}`, { enabled: props.speechEnabled })}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel={`Check Letter ${currentLetter}`}
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Finish Alphabet Garden' : 'Next Letter'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <PastelSurface colors={[colors.emerald50, colors.white, colors.pink50]} style={[styles.stageCard, softShadow]}>
        <View style={styles.topSection}>
          <View style={styles.letterBox}>
            <Text style={styles.letterLabel}>CURRENT LETTER</Text>
            <Text style={styles.bigLetter}>{currentLetter}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 200 }}>
            <LetterGuide
              letter={currentLetter}
              activeStrokeIndex={activeGuideStroke}
              onSelectStroke={setActiveGuideStroke}
              reduceAnimations={props.reduceAnimations}
            />
          </View>
        </View>

        <TracingCanvas
          targetStrokes={targetStrokes}
          highlightStrokeIndex={activeGuideStroke}
          showRuledLines={true}
          strokes={strokes}
          onStrokesChange={setStrokes}
          disabled={roundDone}
          soundEnabled={props.soundEnabled}
          reduceAnimations={props.reduceAnimations}
          onSaveSnapshot={(s) => props.onSaveDrawing?.(`L3 Letter ${currentLetter}`, s)}
          onDrawingActiveChange={setDrawingActive}
        />
      </PastelSurface>
    </ExerciseScreen>
  );
}

const styles = StyleSheet.create({
  stageCard: {
    borderWidth: 2,
    borderColor: colors.emerald200,
    borderRadius: 24,
    padding: 15,
    gap: 14,
  },
  topSection: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' },
  letterBox: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 22,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  letterLabel: { fontSize: 10, fontWeight: '900', color: colors.emerald700, letterSpacing: 0.5 },
  bigLetter: { fontSize: 56, fontWeight: '900', color: colors.purple700 },
});
