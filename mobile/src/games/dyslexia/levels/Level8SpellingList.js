import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { DEFAULT_SPELLING_LIST } from '../data/levelsContent6to10';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { GameShell } from '../components/GameShell';
import { BodhiOwl } from '../../components/Mascots';
import { GradientFill, PastelSurface } from '../../components/PastelSurface';
import { soundEngine, speakText, stopSpeech } from '../../utils/soundEngine';
import { colors, softShadow } from '../../theme';

export function Level8SpellingList({
  customWords = [],
  onAddCustomWord,
  soundEnabled,
  speechEnabled,
  onToggleSound,
  onToggleSpeech,
  onExitToMap,
  onLevelComplete,
}) {
  const levelMeta = LEVELS_METADATA[7];

  const allWords = useMemo(() => {
    const formattedCustom = (customWords || []).map((cw, idx) => ({
      id: `custom_${idx}`,
      word: cw.word.toLowerCase(),
      meaning: cw.meaning || `A custom word you added: "${cw.word}".`,
      example: cw.example || `I can spell the word ${cw.word} all by myself!`,
      missingPrompt: cw.word
        .split('')
        .map((c, i) => (i === 1 || i === cw.word.length - 2 ? '_' : c))
        .join(' '),
      missingAnswer:
        cw.word.length >= 3
          ? `${cw.word[1]}${cw.word[cw.word.length - 2]}`
          : cw.word[0],
      isCustom: true,
    }));
    return [...DEFAULT_SPELLING_LIST, ...formattedCustom];
  }, [customWords]);

  const [exIdx, setExIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [newWordInput, setNewWordInput] = useState('');
  const [newMeaningInput, setNewMeaningInput] = useState('');
  const [typedInput, setTypedInput] = useState('');
  const [wordStats, setWordStats] = useState({});
  const [hadError, setHadError] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [restartKey, setRestartKey] = useState(0);

  const exercises = useMemo(() => {
    const list = DEFAULT_SPELLING_LIST;
    const testWords =
      allWords.length > list.length
        ? [allWords[allWords.length - 1], list[3], list[4]]
        : [list[2], list[4], list[5]];

    return [
      {
        title: levelMeta.exercises[0],
        mode: 'learn',
        instruction:
          'Study each word, hear its pronunciation, read its meaning, and add your own word if you like!',
        items: [list[0], list[1], list[2]],
      },
      {
        title: levelMeta.exercises[1],
        mode: 'listen-repeat',
        instruction:
          'Listen to the word and its syllables, repeat it aloud, then tap the matching spelling!',
        items: [list[3], list[4], list[5]],
      },
      {
        title: levelMeta.exercises[2],
        mode: 'type-spell',
        instruction: 'Listen carefully and type the exact spelling of the word!',
        items: [list[0], list[1], list[3]],
      },
      {
        title: levelMeta.exercises[3],
        mode: 'missing-letters',
        instruction: 'Type ONLY the missing letters (in order) to complete each word!',
        items: [list[0], list[2], list[4]],
      },
      {
        title: levelMeta.exercises[4],
        mode: 'spelling-test',
        instruction:
          'Spelling List Mastery Test! Listen to each word and type its full spelling!',
        items: testWords,
      },
    ];
  }, [allWords, levelMeta.exercises]);

  const currentEx = exercises[exIdx];
  const currentItem = currentEx.items[qIdx];

  const speakWordAndExample = () => {
    if (currentEx.mode === 'type-spell' || currentEx.mode === 'spelling-test') {
      speakText(`Spell the word: ${currentItem.word}. ${currentItem.example}`, {
        enabled: speechEnabled,
      });
    } else {
      speakText(`${currentItem.word}. ${currentItem.meaning}`, {
        enabled: speechEnabled,
      });
    }
  };

  useEffect(() => {
    setTypedInput('');
    setHadError(false);
    setRoundDone(false);
    setFeedback(null);
    const timer = setTimeout(() => {
      speakWordAndExample();
    }, 280);
    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [exIdx, qIdx, restartKey]);

  const recordWordAttempt = (word, isCorrect) => {
    setWordStats((prev) => {
      const curr = prev[word] || { correct: 0, wrong: 0 };
      return {
        ...prev,
        [word]: {
          correct: curr.correct + (isCorrect ? 1 : 0),
          wrong: curr.wrong + (isCorrect ? 0 : 1),
        },
      };
    });
  };

  const completeQuestion = (word, msg) => {
    recordWordAttempt(word, true);
    setRoundDone(true);
    setAnsweredCount((c) => c + 1);
    if (!hadError) {
      setScoreCount((s) => s + 1);
    }
    soundEngine.playSuccess(soundEnabled);
    setFeedback({ type: 'success', message: msg });
  };

  const handleAddWord = () => {
    const cleaned = newWordInput.trim().toLowerCase().replace(/[^a-z]/g, '');
    if (cleaned.length < 2) return;
    soundEngine.playPop(soundEnabled);
    onAddCustomWord({
      word: cleaned,
      meaning: newMeaningInput.trim() || `Personal spelling word: ${cleaned}`,
    });
    setNewWordInput('');
    setNewMeaningInput('');
    speakText(`Added ${cleaned} to your spelling list!`, { enabled: speechEnabled });
  };

  const handleListenRepeatChoice = (choice) => {
    if (roundDone) return;
    if (choice === currentItem.word) {
      completeQuestion(
        currentItem.word,
        `Great listening! "${currentItem.word}" is spelled right!`
      );
    } else {
      soundEngine.playTryAgain(soundEnabled);
      recordWordAttempt(currentItem.word, false);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `That says "${choice}". Replay the word and try again!`,
      });
    }
  };

  const handleTypeSubmit = () => {
    if (roundDone || !typedInput.trim()) return;
    const guess = typedInput.trim().toLowerCase();

    if (currentEx.mode === 'missing-letters') {
      if (guess === currentItem.missingAnswer.toLowerCase()) {
        completeQuestion(
          currentItem.word,
          `Awesome! "${currentItem.word}" is completely spelled!`
        );
      } else {
        soundEngine.playTryAgain(soundEnabled);
        recordWordAttempt(currentItem.word, false);
        setHadError(true);
        setFeedback({
          type: 'tryagain',
          message: `Look at "${currentItem.missingPrompt}" — you need ${currentItem.missingAnswer.length} missing letters!`,
        });
      }
      return;
    }

    if (guess === currentItem.word.toLowerCase()) {
      completeQuestion(
        currentItem.word,
        `Gold Star Spelling! "${currentItem.word}" is 100% correct!`
      );
    } else {
      soundEngine.playTryAgain(soundEnabled);
      recordWordAttempt(currentItem.word, false);
      setHadError(true);
      setFeedback({
        type: 'tryagain',
        message: `You typed "${guess}". Listen to the word again and check each letter!`,
      });
    }
  };

  const handleNext = () => {
    if (qIdx + 1 < currentEx.items.length) {
      setQIdx(qIdx + 1);
    } else if (exIdx + 1 < exercises.length) {
      setExIdx(exIdx + 1);
      setQIdx(0);
    } else {
      const totalQuestions = exercises.reduce((acc, e) => acc + e.items.length, 0);
      onLevelComplete(scoreCount, totalQuestions);
    }
  };

  const handleRestart = () => {
    setExIdx(0);
    setQIdx(0);
    setScoreCount(0);
    setAnsweredCount(0);
    setRestartKey((k) => k + 1);
  };

  const listenOptions = useMemo(() => {
    const w = currentItem.word;
    const fake1 = w.slice(0, -1) + (w.endsWith('n') ? 'm' : 'n');
    const fake2 = w.length > 3 ? w[0] + w[2] + w[1] + w.slice(3) : `${w}e`;
    const fake3 = w.replace(/[aeiou]/, 'a') === w ? `${w}s` : w.replace(/[aeiou]/, 'a');
    return Array.from(new Set([w, fake1, fake2, fake3])).slice(0, 4).sort();
  }, [currentItem.word]);

  const isLastOverall =
    exIdx === exercises.length - 1 && qIdx === currentEx.items.length - 1;

  return (
    <GameShell
      levelMeta={levelMeta}
      exerciseIndex={exIdx}
      totalExercises={exercises.length}
      questionIndex={qIdx}
      totalQuestions={currentEx.items.length}
      scoreCount={scoreCount}
      answeredCount={answeredCount}
      instruction={currentEx.instruction}
      hint={`Starts with "${currentItem.word[0].toUpperCase()}" and has ${currentItem.word.length} letters. Meaning: ${currentItem.meaning}`}
      onReplayAudio={speakWordAndExample}
      soundEnabled={soundEnabled}
      speechEnabled={speechEnabled}
      onToggleSound={onToggleSound}
      onToggleSpeech={onToggleSpeech}
      onExitToMap={onExitToMap}
      onRestartLevel={handleRestart}
      feedback={feedback}
      showNextButton={roundDone}
      nextButtonLabel={isLastOverall ? 'Finish Spelling Studio' : 'Next Word'}
      onNext={handleNext}
    >
      <View style={styles.columns}>
        {/* Interactive Practice Stage */}
        <PastelSurface
          colors={[colors.white, colors.purple50, colors.pink50]}
          style={[styles.practiceCard, softShadow]}
        >
          <View style={styles.practiceHeader}>
            <View style={styles.owlRow}>
              <BodhiOwl mood={roundDone ? 'celebrate' : 'happy'} size={58} />
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>{currentEx.title.toUpperCase()}</Text>
                <Text style={styles.stageTitle}>
                  {currentEx.mode === 'learn'
                    ? `Study Word: "${currentItem.word}"`
                    : currentEx.mode === 'listen-repeat'
                    ? 'Listen, Repeat & Match!'
                    : currentEx.mode === 'missing-letters'
                    ? 'Fill the Missing Letters'
                    : 'Listen & Type the Word'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={speakWordAndExample} style={styles.pronounceBtn}>
              <Text style={styles.pronounceText}>🔊 Pronounce</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.meaningBox}>
            <Text style={styles.meaningEyebrow}>WORD MEANING & EXAMPLE</Text>
            <Text style={styles.meaningBody}>{currentItem.meaning}</Text>
            {(currentEx.mode === 'learn' || roundDone) && (
              <Text style={styles.exampleText}>&ldquo;{currentItem.example}&rdquo;</Text>
            )}
          </View>

          {currentEx.mode === 'learn' && (
            <View style={styles.learnWrap}>
              <View style={styles.flashLetters}>
                {currentItem.word.split('').map((ch, idx) => (
                  <View key={idx} style={styles.flashTile}>
                    <Text style={styles.flashTileText}>{ch.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
              {!roundDone && (
                <TouchableOpacity
                  onPress={() =>
                    completeQuestion(
                      currentItem.word,
                      `Awesome! "${currentItem.word}" is saved to your memory!`
                    )
                  }
                  activeOpacity={0.88}
                >
                  <GradientFill colors={[colors.purple600, colors.pink500]} style={styles.learnedBtn}>
                    <Text style={styles.learnedBtnText}>✓ I Listened & Learned This Word!</Text>
                  </GradientFill>
                </TouchableOpacity>
              )}
            </View>
          )}

          {currentEx.mode === 'listen-repeat' && (
            <View style={styles.listenGrid}>
              {listenOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => handleListenRepeatChoice(opt)}
                  style={[
                    styles.listenOpt,
                    roundDone && opt === currentItem.word && styles.listenOptCorrect,
                  ]}
                >
                  <Text
                    style={[
                      styles.listenOptText,
                      roundDone && opt === currentItem.word && { color: colors.white },
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {(currentEx.mode === 'type-spell' ||
            currentEx.mode === 'missing-letters' ||
            currentEx.mode === 'spelling-test') && (
            <View style={styles.typeWrap}>
              {currentEx.mode === 'missing-letters' && (
                <View style={styles.missingBanner}>
                  <Text style={styles.missingPrompt}>{currentItem.missingPrompt}</Text>
                </View>
              )}

              <TextInput
                value={typedInput}
                editable={!roundDone}
                onChangeText={setTypedInput}
                onSubmitEditing={handleTypeSubmit}
                placeholder={
                  currentEx.mode === 'missing-letters'
                    ? `Type the ${currentItem.missingAnswer.length} missing letters...`
                    : 'Type the word you heard...'
                }
                placeholderTextColor={colors.slate400}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.typeInput}
              />

              {!roundDone && (
                <TouchableOpacity onPress={handleTypeSubmit} activeOpacity={0.88}>
                  <GradientFill colors={[colors.purple600, colors.pink500]} style={styles.submitBtn}>
                    <Text style={styles.submitBtnText}>🏅 Check Spelling</Text>
                  </GradientFill>
                </TouchableOpacity>
              )}
            </View>
          )}
        </PastelSurface>

        {/* Spelling List & Add Custom Word Card */}
        <View style={[styles.listCard, softShadow]}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>📖 My Spelling List</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{allWords.length} Words</Text>
            </View>
          </View>

          <View style={styles.listItems}>
            {allWords.map((item) => {
              const st = wordStats[item.word] || { correct: 0, wrong: 0 };
              const isCurrent = item.word === currentItem.word;
              const hideWord =
                (currentEx.mode === 'type-spell' || currentEx.mode === 'spelling-test') &&
                isCurrent &&
                !roundDone;

              return (
                <View
                  key={item.id}
                  style={[styles.wordRow, isCurrent && styles.wordRowActive]}
                >
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.wordName}>
                        {hideWord ? '• • • • • (active)' : item.word}
                      </Text>
                      {item.isCustom && (
                        <View style={styles.customPill}>
                          <Text style={styles.customPillText}>Custom</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.wordMean} numberOfLines={1}>
                      {item.meaning}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    {(st.correct > 0 || st.wrong > 0) && (
                      <Text style={styles.statTag}>
                        ✓{st.correct} ✗{st.wrong}
                      </Text>
                    )}
                    <TouchableOpacity
                      onPress={() => speakText(item.word, { enabled: speechEnabled })}
                      style={styles.miniSpeaker}
                    >
                      <Text style={{ fontSize: 13 }}>🔊</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.addForm}>
            <Text style={styles.addTitle}>+ Add Your Own Practice Word</Text>
            <View style={styles.addRow}>
              <TextInput
                value={newWordInput}
                onChangeText={setNewWordInput}
                placeholder="Word (e.g. planet)"
                placeholderTextColor={colors.slate400}
                autoCapitalize="none"
                style={styles.addInput}
              />
              <TouchableOpacity onPress={handleAddWord} style={styles.addBtn}>
                <Text style={styles.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              value={newMeaningInput}
              onChangeText={setNewMeaningInput}
              placeholder="Optional meaning..."
              placeholderTextColor={colors.slate400}
              style={styles.meaningInput}
            />
          </View>
        </View>
      </View>
    </GameShell>
  );
}

const styles = StyleSheet.create({
  columns: { gap: 16 },
  practiceCard: {
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.purple200,
    padding: 16,
    gap: 14,
  },
  practiceHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  owlRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 200 },
  eyebrow: { fontSize: 10, fontWeight: '900', color: colors.fuchsia600, letterSpacing: 0.5 },
  stageTitle: { fontSize: 17, fontWeight: '900', color: colors.slate900 },
  pronounceBtn: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 13, backgroundColor: colors.purple600 },
  pronounceText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  meaningBox: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.purple100,
    padding: 14,
    gap: 6,
  },
  meaningEyebrow: { fontSize: 10, fontWeight: '900', color: colors.purple700, letterSpacing: 0.5 },
  meaningBody: { fontSize: 14, fontWeight: '700', color: colors.slate800, lineHeight: 20 },
  exampleText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.slate600,
    backgroundColor: colors.purple50,
    padding: 8,
    borderRadius: 10,
  },
  learnWrap: { alignItems: 'center', gap: 14 },
  flashLetters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.purple200,
  },
  flashTile: {
    width: 38,
    height: 46,
    borderRadius: 11,
    backgroundColor: colors.purple100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashTileText: { fontSize: 21, fontWeight: '900', color: colors.purple900 },
  learnedBtn: { paddingHorizontal: 20, paddingVertical: 13, borderRadius: 16 },
  learnedBtnText: { color: colors.white, fontSize: 13, fontWeight: '900' },
  listenGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  listenOpt: {
    width: '48%',
    paddingVertical: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.purple200,
    backgroundColor: colors.white,
    alignItems: 'center',
  },
  listenOptCorrect: { backgroundColor: colors.emerald500, borderColor: colors.emerald300 },
  listenOptText: { fontSize: 18, fontWeight: '900', color: colors.slate900 },
  typeWrap: { gap: 12 },
  missingBanner: {
    backgroundColor: colors.amber50,
    borderWidth: 2,
    borderColor: colors.amber200,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  missingPrompt: { fontSize: 26, fontWeight: '900', color: colors.amber900, letterSpacing: 4 },
  typeInput: {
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
  submitBtn: { paddingVertical: 13, borderRadius: 16, alignItems: 'center' },
  submitBtnText: { color: colors.white, fontSize: 14, fontWeight: '900' },
  listCard: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 24,
    padding: 15,
    gap: 12,
  },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listTitle: { fontSize: 15, fontWeight: '900', color: colors.slate900 },
  countBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.purple100 },
  countText: { fontSize: 11, fontWeight: '800', color: colors.purple700 },
  listItems: { gap: 8 },
  wordRow: {
    padding: 11,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.slate200,
    backgroundColor: colors.slate100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  wordRowActive: { backgroundColor: colors.purple50, borderColor: colors.purple300 },
  wordName: { fontSize: 14, fontWeight: '900', color: colors.slate900 },
  customPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: colors.pink100 },
  customPillText: { fontSize: 9, fontWeight: '800', color: colors.pink700 },
  wordMean: { fontSize: 11, color: colors.slate500, marginTop: 2 },
  statTag: { fontSize: 10, fontWeight: '800', color: colors.slate600 },
  miniSpeaker: { padding: 7, borderRadius: 10, backgroundColor: colors.purple100 },
  addForm: { borderTopWidth: 1, borderTopColor: colors.purple100, paddingTop: 12, gap: 8 },
  addTitle: { fontSize: 12, fontWeight: '900', color: colors.purple800 },
  addRow: { flexDirection: 'row', gap: 8 },
  addInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.purple200,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '700',
    color: colors.slate900,
    backgroundColor: colors.white,
  },
  addBtn: { paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.purple600, justifyContent: 'center' },
  addBtnText: { color: colors.white, fontSize: 12, fontWeight: '900' },
  meaningInput: {
    borderWidth: 1,
    borderColor: colors.purple100,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 7,
    fontSize: 12,
    color: colors.slate800,
    backgroundColor: colors.white,
  },
});
