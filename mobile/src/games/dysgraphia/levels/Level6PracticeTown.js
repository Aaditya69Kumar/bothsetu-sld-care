import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_6_CONTENT } from '../data/levelsContent';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { WritingNotebook } from '../components/WritingNotebook';
import { hasMeaningfulWriting } from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors } from '../../theme';

export function Level6PracticeTown(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[5];
  const exercises = LEVEL_6_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [selfChecks, setSelfChecks] = useState({ baseline: false, spacing: false });
  const [drawingActive, setDrawingActive] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  useEffect(() => {
    setStrokes([]);
    setSelfChecks({ baseline: false, spacing: false });
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => {
      speakText(`Write ${currentQ.target} neatly on the ruled notebook lines.`, {
        enabled: props.speechEnabled,
      });
    }, 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleCheck = () => {
    if (roundDone) return;
    if (!hasMeaningfulWriting(strokes, 55)) {
      soundEngine.playTryAgain(props.soundEnabled);
      setFeedback({
        type: 'tryagain',
        message: `Write "${currentQ.target}" cleanly in your notebook before checking!`,
      });
      return;
    }

    setRoundDone(true);
    setAnsweredCount((c) => c + 1);
    const earnedFull = selfChecks.baseline && selfChecks.spacing;
    setScoreCount((s) => s + (earnedFull || strokes.length >= 1 ? 1 : 0));
    soundEngine.playSuccess(props.soundEnabled);
    props.onSaveDrawing?.(`L6 Notebook: ${currentQ.target}`, strokes);
    setFeedback({
      type: 'success',
      message: `Lovely notebook work! Your "${currentQ.target}" practice sheet is saved!`,
    });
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
      hint={currentQ.clue}
      onReplayAudio={() =>
        speakText(`Write ${currentQ.target} neatly on the ruled lines.`, {
          enabled: props.speechEnabled,
        })
      }
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel="Save & Complete Sheet"
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Finish Practice Town' : 'Next Page'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <View style={{ gap: 12 }}>
        <WritingNotebook
          referenceText={currentQ.target}
          helperClue={currentQ.clue}
          strokes={strokes}
          onStrokesChange={setStrokes}
          disabled={roundDone}
          soundEnabled={props.soundEnabled}
          onSaveSnapshot={(s) => props.onSaveDrawing?.(`L6 Saved: ${currentQ.target}`, s)}
          onDrawingActiveChange={setDrawingActive}
        />

        <View style={styles.selfCheckBar}>
          <Text style={styles.selfCheckTitle}>Writer Self-Check:</Text>

          <TouchableOpacity
            onPress={() => setSelfChecks((s) => ({ ...s, baseline: !s.baseline }))}
            style={styles.checkRow}
          >
            <View style={[styles.checkbox, selfChecks.baseline && styles.checkboxChecked]}>
              {selfChecks.baseline && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.checkText}>Letters sit cleanly on the pink baseline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setSelfChecks((s) => ({ ...s, spacing: !s.spacing }))}
            style={styles.checkRow}
          >
            <View style={[styles.checkbox, selfChecks.spacing && styles.checkboxChecked]}>
              {selfChecks.spacing && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.checkText}>Neat letter shape & spacing</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ExerciseScreen>
  );
}

const styles = StyleSheet.create({
  selfCheckBar: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 18,
    padding: 13,
    gap: 9,
  },
  selfCheckTitle: { fontSize: 12, fontWeight: '900', color: colors.purple800 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.purple400,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  checkboxChecked: { backgroundColor: colors.purple600, borderColor: colors.purple600 },
  checkmark: { color: colors.white, fontSize: 12, fontWeight: '900' },
  checkText: { fontSize: 12, fontWeight: '700', color: colors.slate700 },
});
