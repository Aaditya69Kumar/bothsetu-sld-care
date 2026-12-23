import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_7_CONTENT } from '../data/levelsContent';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { PastelSurface } from '../../components/PastelSurface';
import { hasMeaningfulWriting } from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level7MissingWorkshop(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[6];
  const exercises = LEVEL_7_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [letterInput, setLetterInput] = useState('');
  const [drawingActive, setDrawingActive] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  useEffect(() => {
    setStrokes([]);
    setLetterInput('');
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => {
      speakText(`${currentQ.fullWord}. ${currentQ.clue}`, { enabled: props.speechEnabled });
    }, 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleCheck = () => {
    if (roundDone) return;
    const cleaned = letterInput.trim().toUpperCase();
    if (!cleaned) {
      setFeedback({
        type: 'tryagain',
        message: 'Type the missing letter in the glowing box after writing it on the pad!',
      });
      return;
    }

    if (cleaned === currentQ.answer) {
      if (!hasMeaningfulWriting(strokes, 20)) {
        setFeedback({
          type: 'tryagain',
          message: `Great letter "${cleaned}"! Also practice writing "${currentQ.answer}" on the sketch pad!`,
        });
        return;
      }
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) setScoreCount((s) => s + 1);
      soundEngine.playSuccess(props.soundEnabled);
      speakText(`Awesome! ${currentQ.fullWord}!`, { enabled: props.speechEnabled });
      setFeedback({
        type: 'success',
        message: `Workshop Repaired! The full word is "${currentQ.fullWord}"!`,
      });
    } else {
      soundEngine.playTryAgain(props.soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `"${cleaned}" doesn't spell "${currentQ.clue}". Listen again and try another letter!`,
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
      hint={`Clue: ${currentQ.clue}. Sound out "${currentQ.fullWord}"!`}
      onReplayAudio={() => speakText(currentQ.fullWord, { enabled: props.speechEnabled })}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel="Verify Word"
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Finish Workshop' : 'Next Word'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <PastelSurface colors={[colors.orange50, colors.white, colors.pink50]} style={[styles.stageCard, softShadow]}>
        <View style={styles.wordCard}>
          <View style={styles.clueRow}>
            <Text style={{ fontSize: 44 }}>{currentQ.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.clueLabel}>PICTURE CLUE</Text>
              <Text style={styles.clueText}>{currentQ.clue}</Text>
            </View>
          </View>

          <View style={styles.lettersRow}>
            {currentQ.before ? <Text style={styles.wordPiece}>{currentQ.before}</Text> : null}
            <TextInput
              maxLength={1}
              value={letterInput}
              editable={!roundDone}
              onChangeText={(t) => setLetterInput(t.toUpperCase())}
              placeholder="?"
              placeholderTextColor={colors.purple400}
              autoCapitalize="characters"
              style={[
                styles.letterInput,
                roundDone ? styles.letterInputDone : styles.letterInputIdle,
              ]}
            />
            {currentQ.after ? <Text style={styles.wordPiece}>{currentQ.after}</Text> : null}
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <Text style={styles.padLabel}>PRACTICE WRITING THE MISSING LETTER BY HAND:</Text>
          <DrawingCanvas
            width={420}
            height={170}
            canvasHeight={185}
            strokes={strokes}
            onStrokesChange={setStrokes}
            showRuledLines={true}
            disabled={roundDone}
            soundEnabled={props.soundEnabled}
            onSaveSnapshot={(s) => props.onSaveDrawing?.(`L7 Letter: ${currentQ.answer}`, s)}
            onDrawingActiveChange={setDrawingActive}
          />
        </View>
      </PastelSurface>
    </ExerciseScreen>
  );
}

const styles = StyleSheet.create({
  stageCard: {
    borderWidth: 2,
    borderColor: colors.orange200,
    borderRadius: 24,
    padding: 15,
    gap: 16,
  },
  wordCard: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.orange200,
    borderRadius: 22,
    padding: 16,
    gap: 14,
    alignItems: 'center',
  },
  clueRow: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%' },
  clueLabel: { fontSize: 10, fontWeight: '900', color: colors.orange600, letterSpacing: 0.5 },
  clueText: { fontSize: 14, fontWeight: '800', color: colors.slate700, marginTop: 2 },
  lettersRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wordPiece: { fontSize: 32, fontWeight: '900', color: colors.slate900, letterSpacing: 3 },
  letterInput: {
    width: 54,
    height: 54,
    borderRadius: 15,
    borderWidth: 3,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '900',
  },
  letterInputIdle: { backgroundColor: colors.purple50, borderColor: colors.purple400, color: colors.purple900 },
  letterInputDone: { backgroundColor: colors.emerald500, borderColor: colors.emerald300, color: colors.white },
  padLabel: { fontSize: 11, fontWeight: '900', color: colors.purple700, letterSpacing: 0.5 },
});
