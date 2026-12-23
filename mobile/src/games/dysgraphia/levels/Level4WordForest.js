import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_4_CONTENT } from '../data/levelsContent';
import { buildWordStrokeGroups } from '../data/pathsAndLetters';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { TracingCanvas } from '../components/TracingCanvas';
import { PastelSurface } from '../../components/PastelSurface';
import { evaluateTracing } from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level4WordForest(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[3];
  const exercises = LEVEL_4_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [focusedLetterIdx, setFocusedLetterIdx] = useState(0);
  const [drawingActive, setDrawingActive] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentWordObj = currentEx.words[qIdx];

  const letterGroups = useMemo(
    () => buildWordStrokeGroups(currentWordObj.word, 360, 220),
    [currentWordObj.word]
  );

  const allWordStrokes = useMemo(
    () => letterGroups.flatMap((g) => g.strokes),
    [letterGroups]
  );

  const focusedHighlightIdx = useMemo(() => {
    let offset = 0;
    for (let i = 0; i < focusedLetterIdx; i++) {
      offset += letterGroups[i]?.strokes.length || 0;
    }
    return offset;
  }, [letterGroups, focusedLetterIdx]);

  useEffect(() => {
    setStrokes([]);
    setFocusedLetterIdx(0);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => {
      speakText(`Trace the word ${currentWordObj.word}`, { enabled: props.speechEnabled });
    }, 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleStrokesChange = (nextStrokes) => {
    setStrokes(nextStrokes);
    let strokeCounter = 0;
    for (let i = 0; i < letterGroups.length; i++) {
      strokeCounter += letterGroups[i].strokes.length;
      if (nextStrokes.length < strokeCounter) {
        setFocusedLetterIdx(i);
        return;
      }
    }
    setFocusedLetterIdx(letterGroups.length - 1);
  };

  const handleCheck = () => {
    if (roundDone) return;
    const res = evaluateTracing(strokes, allWordStrokes, 22);
    if (res.passed) {
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) setScoreCount((s) => s + 1);
      soundEngine.playSuccess(props.soundEnabled);
      speakText(currentWordObj.word, { enabled: props.speechEnabled });
      setFeedback({
        type: 'success',
        message: `Neat spacing! You traced "${currentWordObj.word}" cleanly!`,
      });
    } else {
      soundEngine.playTryAgain(props.soundEnabled);
      setHadError(true);
      setFeedback({ type: 'tryagain', message: res.message });
    }
  };

  const handleNext = () => {
    if (qIdx + 1 < currentEx.words.length) {
      setQIdx(qIdx + 1);
    } else if (exIdx + 1 < exercises.length) {
      setExIdx(exIdx + 1);
      setQIdx(0);
    } else {
      const total = exercises.reduce((acc, e) => acc + e.words.length, 0);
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

  const isLast = exIdx === exercises.length - 1 && qIdx === currentEx.words.length - 1;

  return (
    <ExerciseScreen
      levelMeta={levelMeta}
      exerciseIndex={exIdx}
      totalExercises={exercises.length}
      questionIndex={qIdx}
      totalQuestions={currentEx.words.length}
      scoreCount={scoreCount}
      answeredCount={answeredCount}
      instruction={currentEx.instruction}
      hint={`Trace each letter from left to right: ${currentWordObj.hint}. Leave space between letters!`}
      onReplayAudio={() => speakText(currentWordObj.word, { enabled: props.speechEnabled })}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel={`Check "${currentWordObj.word}"`}
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Finish Word Forest' : 'Next Word'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <PastelSurface colors={[colors.white, colors.white, colors.purple50]} style={[styles.stageCard, softShadow]}>
        <View style={styles.wordBar}>
          <View style={styles.wordLeft}>
            <Text style={{ fontSize: 36 }}>{currentWordObj.emoji}</Text>
            <View>
              <Text style={styles.eyebrow}>WORD TO TRACE</Text>
              <Text style={styles.wordTitle}>{currentWordObj.word}</Text>
            </View>
          </View>

          <View style={styles.letterChips}>
            {currentWordObj.word.split('').map((ch, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setFocusedLetterIdx(idx)}
                style={[
                  styles.letterChip,
                  idx === focusedLetterIdx ? styles.letterChipActive : styles.letterChipIdle,
                ]}
              >
                <Text
                  style={[
                    styles.letterChipText,
                    idx === focusedLetterIdx && { color: colors.white },
                  ]}
                >
                  {ch}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TracingCanvas
          targetStrokes={allWordStrokes}
          highlightStrokeIndex={focusedHighlightIdx}
          showStartDots={false}
          showArrows={true}
          showRuledLines={true}
          strokes={strokes}
          onStrokesChange={handleStrokesChange}
          disabled={roundDone}
          soundEnabled={props.soundEnabled}
          reduceAnimations={props.reduceAnimations}
          onSaveSnapshot={(s) => props.onSaveDrawing?.(`L4 Word: ${currentWordObj.word}`, s)}
          onDrawingActiveChange={setDrawingActive}
        />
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
  wordBar: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 18,
    padding: 13,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  wordLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  eyebrow: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
  wordTitle: { fontSize: 22, fontWeight: '800', color: colors.ink },
  letterChips: { flexDirection: 'row', gap: 6 },
  letterChip: { width: 38, height: 42, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  letterChipActive: { backgroundColor: colors.forest, borderColor: colors.forest },
  letterChipIdle: { backgroundColor: colors.sageTint, borderColor: colors.sageHairline },
  letterChipText: { fontSize: 17, fontWeight: '800', color: colors.forest },
});
