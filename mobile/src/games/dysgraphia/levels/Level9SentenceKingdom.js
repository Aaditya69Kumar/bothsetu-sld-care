import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { DYSGRAPHIA_LEVELS } from '../data/levelsMetadata';
import { LEVEL_9_CONTENT } from '../data/levelsContent';
import { ExerciseScreen } from '../components/ExerciseScreen';
import { WritingNotebook } from '../components/WritingNotebook';
import { PastelSurface } from '../../components/PastelSurface';
import { hasMeaningfulWriting } from '../utils/geometryEvaluator';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level9SentenceKingdom(props) {
  const levelMeta = DYSGRAPHIA_LEVELS[8];
  const exercises = LEVEL_9_CONTENT.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [trayWords, setTrayWords] = useState([]);
  const [bankWords, setBankWords] = useState([]);
  const [blankChoice, setBlankChoice] = useState('');
  const [sentenceText, setSentenceText] = useState('');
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

  const speakPrompt = () => {
    const text =
      currentQ.sentence ||
      (currentQ.words ? currentQ.words.join(' ') : null) ||
      currentQ.prompt ||
      currentEx.instruction;
    speakText(text, { enabled: props.speechEnabled });
  };

  useEffect(() => {
    setTrayWords([]);
    setBlankChoice('');
    setSentenceText('');
    setStrokes([]);
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);

    if (currentEx.mode === 'arrange') {
      setBankWords(currentQ.jumbled.map((w, i) => ({ id: `${exIdx}_${qIdx}_${i}`, text: w })));
    } else {
      setBankWords([]);
    }

    const t = setTimeout(() => speakPrompt(), 250);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const markSuccess = (msg) => {
    setRoundDone(true);
    setAnsweredCount((c) => c + 1);
    if (!hadError) setScoreCount((s) => s + 1);
    soundEngine.playSuccess(props.soundEnabled);
    setFeedback({ type: 'success', message: msg });
  };

  const handleCheck = () => {
    if (roundDone) return;

    if (currentEx.mode === 'arrange') {
      if (trayWords.length !== currentQ.words.length) {
        setFeedback({ type: 'tryagain', message: 'Place all word tiles in the royal sentence bar first!' });
        return;
      }
      const built = trayWords.map((w) => w.text).join(' ');
      if (built === currentQ.words.join(' ')) {
        speakText(built, { enabled: props.speechEnabled });
        markSuccess(`Royal Sentence! "${built}"`);
      } else {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({ type: 'tryagain', message: `"${built}" is out of order — try rearranging!` });
      }
      return;
    }

    if (currentEx.mode === 'fill-word') {
      if (blankChoice.trim().toLowerCase() === currentQ.answer.toLowerCase()) {
        markSuccess(`Complete! "${currentQ.before} ${currentQ.answer}${currentQ.after}"`);
      } else {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({ type: 'tryagain', message: 'Pick or type the word that makes the most sense!' });
      }
      return;
    }

    if (currentEx.mode === 'copy-ruled' || currentEx.mode === 'dictation') {
      const normalizedUser = sentenceText.trim().replace(/\s+/g, ' ');
      const normalizedTarget = currentQ.sentence.trim();
      if (normalizedUser.toLowerCase() !== normalizedTarget.toLowerCase()) {
        soundEngine.playTryAgain(props.soundEnabled);
        setHadError(true);
        setFeedback({
          type: 'tryagain',
          message: 'Check your spelling and word spaces in the sentence box!',
        });
        return;
      }
      if (!hasMeaningfulWriting(strokes, 35)) {
        setFeedback({
          type: 'tryagain',
          message: 'Also practice writing the sentence on the ruled notebook lines below!',
        });
        return;
      }
      markSuccess(`Clean spacing & handwriting! "${currentQ.sentence}"`);
      return;
    }

    if (currentEx.mode === 'picture-sentence') {
      const words = sentenceText.trim().split(/\s+/).filter(Boolean);
      if (words.length < 3) {
        setFeedback({ type: 'tryagain', message: 'Write at least 3 words to form a complete sentence!' });
        return;
      }
      if (!hasMeaningfulWriting(strokes, 35)) {
        setFeedback({
          type: 'tryagain',
          message: 'Write your sentence on the ruled notebook pad too!',
        });
        return;
      }
      markSuccess(`Creative royal sentence! "${sentenceText.trim()}"`);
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
      onReplayAudio={speakPrompt}
      {...props}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showCheckButton={!roundDone}
      checkButtonLabel="Check Sentence"
      onCheck={handleCheck}
      showNextButton={roundDone}
      nextButtonLabel={isLast ? 'Finish Kingdom' : 'Next'}
      onNext={handleNext}
      scrollEnabled={!drawingActive}
    >
      <PastelSurface colors={['#FAE8FF', colors.white, colors.purple50]} style={[styles.stageCard, softShadow]}>
        {currentEx.mode === 'arrange' && (
          <View style={{ gap: 14 }}>
            <View style={styles.tray}>
              {trayWords.length === 0 ? (
                <Text style={styles.trayPlaceholder}>
                  Tap word tiles below to build the sentence!
                </Text>
              ) : (
                trayWords.map((w) => (
                  <TouchableOpacity
                    key={w.id}
                    onPress={() => {
                      if (roundDone) return;
                      setTrayWords((t) => t.filter((x) => x.id !== w.id));
                      setBankWords((b) => [...b, w]);
                    }}
                    style={styles.trayTile}
                  >
                    <Text style={styles.trayTileText}>{w.text}</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>

            <View style={styles.bankRow}>
              {bankWords.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => {
                    if (roundDone) return;
                    soundEngine.playPop(props.soundEnabled);
                    setBankWords((b) => b.filter((x) => x.id !== w.id));
                    setTrayWords((t) => [...t, w]);
                  }}
                  style={styles.bankTile}
                >
                  <Text style={styles.grip}>⋮⋮</Text>
                  <Text style={styles.bankTileText}>{w.text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {currentEx.mode === 'fill-word' && (
          <View style={{ gap: 14 }}>
            <View style={styles.fillCard}>
              <Text style={styles.fillSentence}>
                {currentQ.before}{' '}
                <Text style={{ color: colors.purple700, textDecorationLine: 'underline' }}>
                  [{blankChoice || '_____'}]
                </Text>
                {currentQ.after}
              </Text>
              <TextInput
                value={blankChoice}
                editable={!roundDone}
                onChangeText={setBlankChoice}
                placeholder="Type or tap a word below..."
                placeholderTextColor={colors.slate400}
                style={styles.fillInput}
              />
            </View>
            <View style={styles.optChips}>
              {currentQ.options.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    if (!roundDone) {
                      soundEngine.playPop(props.soundEnabled);
                      setBlankChoice(opt);
                    }
                  }}
                  style={[styles.optChip, blankChoice === opt && styles.optChipActive]}
                >
                  <Text style={[styles.optChipText, blankChoice === opt && { color: colors.white }]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {(currentEx.mode === 'copy-ruled' ||
          currentEx.mode === 'dictation' ||
          currentEx.mode === 'picture-sentence') && (
          <View style={{ gap: 14 }}>
            {currentEx.mode === 'dictation' && (
              <TouchableOpacity onPress={speakPrompt} style={styles.dictBtn}>
                <Text style={styles.dictBtnText}>🔊 Hear Dictation Sentence</Text>
              </TouchableOpacity>
            )}

            {currentEx.mode === 'picture-sentence' && (
              <View style={styles.picCard}>
                <View style={styles.picTop}>
                  <Text style={{ fontSize: 34 }}>{currentQ.emoji}</Text>
                  <Text style={styles.picPrompt}>{currentQ.prompt}</Text>
                </View>
                <View style={styles.starterRow}>
                  {currentQ.starterWords.map((sw, idx) => (
                    <TouchableOpacity
                      key={idx}
                      onPress={() =>
                        setSentenceText((prev) => (prev ? `${prev.trim()} ${sw}` : sw))
                      }
                      style={styles.starterChip}
                    >
                      <Text style={styles.starterText}>+ {sw}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <TextInput
              value={sentenceText}
              editable={!roundDone}
              onChangeText={setSentenceText}
              placeholder="Type your complete sentence with proper spacing..."
              placeholderTextColor={colors.slate400}
              style={styles.sentenceInput}
            />

            <WritingNotebook
              referenceText={
                currentEx.mode === 'copy-ruled'
                  ? currentQ.sentence
                  : currentEx.mode === 'picture-sentence'
                  ? sentenceText || currentQ.sample
                  : sentenceText || 'Write the spoken sentence below'
              }
              helperClue="Leave a finger-space between words and end with a period."
              strokes={strokes}
              onStrokesChange={setStrokes}
              disabled={roundDone}
              soundEnabled={props.soundEnabled}
              canvasHeight={190}
              onSaveSnapshot={(s) => props.onSaveDrawing?.('L9 Sentence', s)}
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
    borderColor: colors.pink200,
    borderRadius: 24,
    padding: 15,
    gap: 15,
  },
  tray: {
    minHeight: 80,
    borderRadius: 20,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: colors.purple300,
    backgroundColor: colors.white,
    padding: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  trayPlaceholder: { color: colors.slate400, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  trayTile: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14, backgroundColor: colors.purple600 },
  trayTileText: { color: colors.white, fontSize: 15, fontWeight: '900' },
  bankRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 },
  bankTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
  },
  grip: { color: colors.purple400, fontSize: 13, fontWeight: '900' },
  bankTileText: { color: colors.slate900, fontSize: 15, fontWeight: '900' },
  fillCard: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 20,
    padding: 16,
    gap: 12,
    alignItems: 'center',
  },
  fillSentence: { fontSize: 19, fontWeight: '900', color: colors.slate900, textAlign: 'center' },
  fillInput: {
    width: '100%',
    borderWidth: 2,
    borderColor: colors.purple400,
    backgroundColor: colors.purple50,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 16,
    fontWeight: '900',
    color: colors.purple900,
    textAlign: 'center',
  },
  optChips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 },
  optChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
  },
  optChipActive: { backgroundColor: colors.purple600, borderColor: colors.purple600 },
  optChipText: { fontSize: 15, fontWeight: '900', color: colors.slate900 },
  dictBtn: { alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 11, borderRadius: 15, backgroundColor: colors.purple600 },
  dictBtnText: { color: colors.white, fontSize: 13, fontWeight: '900' },
  picCard: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.pink200,
    borderRadius: 18,
    padding: 13,
    gap: 10,
  },
  picTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  picPrompt: { flex: 1, fontSize: 14, fontWeight: '800', color: colors.slate800 },
  starterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  starterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: colors.purple50,
    borderWidth: 1,
    borderColor: colors.purple200,
  },
  starterText: { fontSize: 12, fontWeight: '800', color: colors.purple800 },
  sentenceInput: {
    borderWidth: 2,
    borderColor: colors.purple300,
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 16,
    fontWeight: '700',
    color: colors.slate900,
  },
});
