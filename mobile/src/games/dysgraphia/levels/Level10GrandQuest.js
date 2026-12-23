import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_10_CONTENT } from '../data/levelsContent';
import { getLetterStrokes, LINE_AND_SHAPE_PATHS } from '../data/pathsAndLetters';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { TracingCanvas } from '../components/TracingCanvas';
import { WritingNotebook } from '../components/WritingNotebook';
import { PenciloMascot } from '../../components/Mascots';
import { PastelSurface } from '../../components/PastelSurface';
import {
  evaluateCorridorControl,
  evaluateTracing,
  hasMeaningfulWriting,
} from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level10GrandQuest(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[9];
  const exercises = LEVEL_10_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [freeStrokes, setFreeStrokes] = useState([]);
  const [textInput, setTextInput] = useState('');
  const [sentenceInput, setSentenceInput] = useState('');
  const [drawingActive, setDrawingActive] = useState(false);
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const currentEx = exercises[exIdx];
  const currentQ = currentEx.questions[qIdx];

  const speakCurrent = () => {
    const text =
      currentQ.passage ||
      currentQ.paragraph ||
      currentQ.prompt ||
      (currentQ.letter ? `Trace and write letter ${currentQ.letter}` : currentEx.instruction);
    speakText(text, { enabled: props.speechEnabled });
  };

  useEffect(() => {
    setStrokes([]);
    setFreeStrokes([]);
    setTextInput('');
    setSentenceInput('');
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const t = setTimeout(() => speakCurrent(), 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const markPass = (msg) => {
    setRoundDone(true);
    setAnsweredCount((c) => c + 1);
    if (!hadError) setScoreCount((s) => s + 1);
    soundEngine.playSuccess(props.soundEnabled);
    setFeedback({ type: 'success', message: msg });
  };

  const handleCheck = () => {
    if (roundDone) return;

    if (currentEx.mode === 'corridor') {
      const target = LINE_AND_SHAPE_PATHS[currentQ.pathKey];
      const res = evaluateCorridorControl(strokes, target, 24);
      if (res.passed) {
        markPass('Golden Pencil Control unlocked! Smooth and steady!');
      } else {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({ type: 'tryagain', message: res.message });
      }
      return;
    }

    if (currentEx.mode === 'trace-and-write') {
      const target = getLetterStrokes(currentQ.letter, { x: 110, y: 24, w: 140, h: 170 });
      const res = evaluateTracing(strokes, target, 22);
      if (!res.passed) {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({ type: 'tryagain', message: res.message });
        return;
      }
      if (!hasMeaningfulWriting(freeStrokes, 30)) {
        setFeedback({
          type: 'tryagain',
          message: `Great tracing! Now also write "${currentQ.letter}" independently on the ruled pad below!`,
        });
        return;
      }
      markPass(`Letter "${currentQ.letter}" traced and independently written!`);
      return;
    }

    if (currentEx.mode === 'copy-paragraph') {
      const userClean = textInput.trim().replace(/\s+/g, ' ');
      if (userClean.toLowerCase() !== currentQ.paragraph.toLowerCase()) {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({
          type: 'tryagain',
          message: 'Check every word, period, and space in your copied paragraph!',
        });
        return;
      }
      if (!hasMeaningfulWriting(strokes, 45)) {
        setFeedback({
          type: 'tryagain',
          message: 'Also write on the ruled notebook pad below!',
        });
        return;
      }
      markPass('Paragraph copied with crisp punctuation and spacing!');
      return;
    }

    if (currentEx.mode === 'passage-dictation') {
      if (textInput.trim().toLowerCase() !== currentQ.targetWord.toLowerCase()) {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({
          type: 'tryagain',
          message: 'Listen to the passage again and check your spelling!',
        });
        return;
      }
      markPass(`Spot-on dictation! "${currentQ.targetWord}" is spelled right!`);
      return;
    }

    if (currentEx.mode === 'final-assessment') {
      const spelledOk = textInput.trim().toLowerCase() === currentQ.targetWord;
      const sentenceWords = sentenceInput.trim().split(/\s+/).filter(Boolean);
      const sentenceOk =
        sentenceWords.length >= 3 &&
        /^[A-Z]/.test(sentenceInput.trim()) &&
        /[.!?]$/.test(sentenceInput.trim());

      if (!spelledOk) {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({
          type: 'tryagain',
          message: 'Check the spelling of the trophy word "victory"!',
        });
        return;
      }
      if (!sentenceOk) {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({
          type: 'tryagain',
          message: 'Write at least 3 words starting with a capital letter and ending with a period (.)!',
        });
        return;
      }
      if (!hasMeaningfulWriting(strokes, 40)) {
        setFeedback({
          type: 'tryagain',
          message: 'Sign your proud sentence in handwriting on the ruled notebook!',
        });
        return;
      }
      props.onSaveDrawing?.('L10 Grand Quest Signature', strokes);
      markPass('Grand Handwriting Quest Complete! Opening the Trophy Sanctuary!');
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
      hint={currentQ.hint || currentQ.tip || 'Take your time — neatness counts!'}
      onReplayAudio={speakCurrent}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel={isLast ? 'Complete Grand Quest!' : 'Check Work'}
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Claim Final Gold Trophy 🏆' : 'Next Stage'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <PastelSurface colors={[colors.white, colors.white, colors.sandCard]} style={[styles.stageCard, softShadow]}>
        <View style={styles.headerRow}>
          <PenciloMascot mood={roundDone ? 'celebrate' : 'happy'} size={62} />
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>GRAND QUEST STAGE {exIdx + 1} OF 5</Text>
            <Text style={styles.title}>{currentQ.prompt || currentEx.title}</Text>
          </View>
        </View>

        {currentEx.mode === 'corridor' && (
          <TracingCanvas
            targetStrokes={LINE_AND_SHAPE_PATHS[currentQ.pathKey]}
            corridorMode={currentQ.pathKey === 'corridor_bridge'}
            strokes={strokes}
            onStrokesChange={setStrokes}
            disabled={roundDone}
            soundEnabled={props.soundEnabled}
            reduceAnimations={props.reduceAnimations}
            onDrawingActiveChange={setDrawingActive}
          />
        )}

        {currentEx.mode === 'trace-and-write' && (
          <View style={{ gap: 16 }}>
            <View style={{ gap: 6 }}>
              <Text style={[styles.stepTag, { color: colors.purple700 }]}>
                STEP 1: TRACE &ldquo;{currentQ.letter}&rdquo;
              </Text>
              <TracingCanvas
                targetStrokes={getLetterStrokes(currentQ.letter, { x: 110, y: 24, w: 140, h: 170 })}
                showRuledLines={true}
                strokes={strokes}
                onStrokesChange={setStrokes}
                disabled={roundDone}
                soundEnabled={props.soundEnabled}
                reduceAnimations={props.reduceAnimations}
                onDrawingActiveChange={setDrawingActive}
              />
            </View>
            <View style={{ gap: 6 }}>
              <Text style={[styles.stepTag, { color: colors.pink700 }]}>
                STEP 2: WRITE &ldquo;{currentQ.letter}&rdquo; INDEPENDENTLY
              </Text>
              <WritingNotebook
                referenceText={currentQ.letter}
                helperClue={currentQ.tip}
                strokes={freeStrokes}
                onStrokesChange={setFreeStrokes}
                disabled={roundDone}
                soundEnabled={props.soundEnabled}
                onDrawingActiveChange={setDrawingActive}
              />
            </View>
          </View>
        )}

        {currentEx.mode === 'copy-paragraph' && (
          <View style={{ gap: 14 }}>
            <TextInput
              value={textInput}
              editable={!roundDone}
              onChangeText={setTextInput}
              placeholder="Type the 2-sentence paragraph exactly..."
              placeholderTextColor={colors.slate400}
              style={styles.input}
            />
            <WritingNotebook
              referenceText={currentQ.paragraph}
              helperClue={currentQ.hint}
              strokes={strokes}
              onStrokesChange={setStrokes}
              disabled={roundDone}
              soundEnabled={props.soundEnabled}
              onDrawingActiveChange={setDrawingActive}
            />
          </View>
        )}

        {currentEx.mode === 'passage-dictation' && (
          <View style={{ gap: 14 }}>
            <View style={styles.passageCard}>
              <Text style={styles.passageText}>
                &ldquo;Luna carried a _____ lantern across the quiet _____.&rdquo;
              </Text>
              <TouchableOpacity onPress={speakCurrent} style={styles.hearPassageBtn}>
                <Text style={styles.hearPassageText}>🔊 Hear Passage</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              value={textInput}
              editable={!roundDone}
              onChangeText={setTextInput}
              placeholder="Write the missing passage word..."
              placeholderTextColor={colors.slate400}
              autoCapitalize="none"
              style={styles.input}
            />
          </View>
        )}

        {currentEx.mode === 'final-assessment' && (
          <View style={{ gap: 14 }}>
            <View style={{ gap: 6 }}>
              <Text style={[styles.stepTag, { color: colors.purple800 }]}>
                1. Spell the Trophy Word (&ldquo;victory&rdquo;):
              </Text>
              <TextInput
                value={textInput}
                editable={!roundDone}
                onChangeText={setTextInput}
                placeholder="Type victory..."
                placeholderTextColor={colors.slate400}
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
            <View style={{ gap: 6 }}>
              <Text style={[styles.stepTag, { color: colors.pink800 }]}>
                2. Write a Complete Proud Sentence:
              </Text>
              <TextInput
                value={sentenceInput}
                editable={!roundDone}
                onChangeText={setSentenceInput}
                placeholder="e.g. I am proud of my writing."
                placeholderTextColor={colors.slate400}
                style={styles.input}
              />
            </View>
            <WritingNotebook
              referenceText={sentenceInput || currentQ.sampleSentence}
              helperClue="Sign your proud writing on the ruled royal parchment!"
              strokes={strokes}
              onStrokesChange={setStrokes}
              disabled={roundDone}
              soundEnabled={props.soundEnabled}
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
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 28,
    padding: 18,
    gap: 15,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  eyebrow: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
  title: { fontSize: 17, fontWeight: '800', color: colors.ink, marginTop: 2 },
  stepTag: { fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
  input: {
    borderWidth: 1.5,
    borderColor: colors.sageBorder,
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  passageCard: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  passageText: { fontSize: 15, fontWeight: '700', color: colors.slate700, lineHeight: 22 },
  hearPassageBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 13,
    backgroundColor: colors.purple600,
  },
  hearPassageText: { color: colors.white, fontSize: 12, fontWeight: '800' },
});
