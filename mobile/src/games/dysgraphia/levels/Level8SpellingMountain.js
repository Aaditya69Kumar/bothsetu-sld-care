import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_8_CONTENT } from '../data/levelsContent';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level8SpellingMountain(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[7];
  const exercises = LEVEL_8_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [typedWord, setTypedWord] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [drawingActive, setDrawingActive] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  const speakWord = () => {
    if (currentEx.mode === 'fix-spelling') {
      speakText(`Fix the spelling for ${currentQ.word}`, { enabled: props.speechEnabled });
    } else {
      speakText(`Write the word: ${currentQ.word}`, { enabled: props.speechEnabled });
    }
  };

  useEffect(() => {
    setStrokes([]);
    setTypedWord('');
    setAttempts(0);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => speakWord(), 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const handleCheck = () => {
    if (roundDone) return;
    const clean = typedWord.trim().toLowerCase();
    if (!clean) {
      setFeedback({ type: 'tryagain', message: 'Type the spelling in the box below!' });
      return;
    }

    setAttempts((a) => a + 1);
    if (clean === currentQ.word.toLowerCase()) {
      setRoundDone(true);
      setAnsweredCount((c) => c + 1);
      if (!hadError) setScoreCount((s) => s + 1);
      soundEngine.playSuccess(props.soundEnabled);
      setFeedback({
        type: 'success',
        message: `Summit Accuracy! "${currentQ.word}" is spelled right!`,
      });
    } else {
      soundEngine.playTryAgain(props.soundEnabled);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `"${clean}" is close! Replay the audio or tap Tip for a hint.`,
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
      hint={currentQ.hint}
      onReplayAudio={speakWord}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel="Check Spelling"
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Reach Summit' : 'Next Word'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <PastelSurface colors={[colors.sky50, colors.white, colors.indigo50]} style={[styles.stageCard, softShadow]}>
        <View style={styles.promptCard}>
          <View style={styles.promptLeft}>
            <Text style={{ fontSize: 36 }}>{currentQ.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{currentEx.title.toUpperCase()}</Text>
              {currentEx.mode === 'fix-spelling' ? (
                <Text style={styles.fixText}>
                  Fix: <Text style={{ textDecorationLine: 'line-through' }}>{currentQ.wrongWord}</Text> → ?
                </Text>
              ) : currentEx.mode === 'picture-write' ? (
                <Text style={styles.promptTitle}>Write the name of this picture!</Text>
              ) : (
                <Text style={styles.promptTitle}>Listen carefully and write the word!</Text>
              )}
            </View>
          </View>

          <View style={styles.rightControls}>
            <Text style={styles.attemptsText}>Attempts: {attempts}</Text>
            <TouchableOpacity onPress={speakWord} style={styles.replayBtn}>
              <Text style={styles.replayText}>🔊 Replay Word</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          value={typedWord}
          editable={!roundDone}
          onChangeText={setTypedWord}
          onSubmitEditing={handleCheck}
          placeholder="⌨️ Write the exact spelling here..."
          placeholderTextColor={colors.slate400}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />

        <View style={{ gap: 8 }}>
          <Text style={styles.padLabel}>MOUNTAIN SCRATCHPAD (PRACTICE WRITING BY HAND):</Text>
          <DrawingCanvas
            width={460}
            height={170}
            canvasHeight={185}
            strokes={strokes}
            onStrokesChange={setStrokes}
            showRuledLines={true}
            disabled={roundDone}
            soundEnabled={props.soundEnabled}
            onSaveSnapshot={(s) => props.onSaveDrawing?.(`L8 Spelling: ${currentQ.word}`, s)}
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
    borderColor: colors.sky200,
    borderRadius: 24,
    padding: 15,
    gap: 15,
  },
  promptCard: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  promptLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 200 },
  eyebrow: { fontSize: 10, fontWeight: '900', color: colors.purple600, letterSpacing: 0.5 },
  fixText: { fontSize: 17, fontWeight: '900', color: colors.rose600, marginTop: 2 },
  promptTitle: { fontSize: 15, fontWeight: '900', color: colors.slate800, marginTop: 2 },
  rightControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  attemptsText: { fontSize: 11, fontWeight: '700', color: colors.slate500 },
  replayBtn: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 13, backgroundColor: colors.purple600 },
  replayText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  input: {
    borderWidth: 2,
    borderColor: colors.purple300,
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    fontWeight: '900',
    color: colors.slate900,
  },
  padLabel: { fontSize: 11, fontWeight: '900', color: colors.purple700, letterSpacing: 0.5 },
});
