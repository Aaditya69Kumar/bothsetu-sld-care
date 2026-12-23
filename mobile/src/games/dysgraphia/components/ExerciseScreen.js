import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GameModal from '../../components/GameModal';
import { PastelSurface } from '../../components/PastelSurface';
import { soundEngine, stopSpeech } from '../../utils/soundEngine';
import { cardShadow, colors, softShadow } from '../../theme';

export function ExerciseScreen({
  levelMeta,
  exerciseIndex,
  totalExercises = 5,
  questionIndex,
  totalQuestions,
  scoreCount,
  answeredCount,
  instruction,
  hint,
  onReplayAudio,
  soundEnabled,
  speechEnabled,
  reduceAnimations,
  onToggleSound,
  onToggleSpeech,
  onToggleReduceAnimations,
  onExitToMap,
  onRestartLevel,
  feedback,
  showCheckButton = false,
  checkButtonLabel = 'Check',
  onCheck,
  showNextButton = false,
  nextButtonLabel = 'Next Exercise',
  onNext,
  scrollEnabled = true,
  children,
}) {
  const [paused, setPaused] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const overallPercent = Math.min(
    100,
    Math.round(
      ((exerciseIndex +
        (questionIndex + (showNextButton ? 1 : 0)) / Math.max(1, totalQuestions)) /
        totalExercises) *
        100
    )
  );

  return (
    <PastelSurface
      colors={[colors.sageTop, colors.sageMid, colors.creamBottom]}
      direction="diagonal"
      style={styles.root}
    >
      <ScrollView
        scrollEnabled={scrollEnabled}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* CURVED WHITE TOP HUD SHEET matching PDF Pages 19–20 */}
          <View style={[styles.hudSheet, softShadow]}>
            <View style={styles.topRow}>
              <TouchableOpacity
                onPress={() => {
                  stopSpeech();
                  soundEngine.playClick(soundEnabled);
                  onExitToMap();
                }}
                style={styles.mapPill}
              >
                <Text style={styles.mapPillText}>← Map</Text>
              </TouchableOpacity>
              <Text style={styles.eyebrowText}>DYSGRAPHIA • LEVEL {levelMeta.id}</Text>
            </View>

            <Text style={styles.levelHeading}>{levelMeta.title}</Text>

            <View style={styles.subBadgeRow}>
              <Text style={styles.qCounter}>
                Ex {exerciseIndex + 1}/{totalExercises}: {levelMeta.exercises[exerciseIndex]}
              </Text>
              <Text style={styles.qCounter}>
                Step {questionIndex + 1} of {totalQuestions}
              </Text>
              <View style={styles.untimedPill}>
                <Text style={styles.untimedText}>🕒 Untimed</Text>
              </View>
            </View>

            <View style={styles.toolsStrip}>
              <View style={styles.scorePill}>
                <Text style={styles.scoreText}>
                  ★ {scoreCount} / {Math.max(answeredCount, scoreCount)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={onToggleSound}
                style={[styles.circleBtn, soundEnabled ? styles.soundOn : styles.soundOff]}
              >
                <Text style={{ fontSize: 13, color: colors.forest, fontWeight: '800' }}>
                  {soundEnabled ? '♫' : '🔇'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  stopSpeech();
                  soundEngine.playClick(soundEnabled);
                  setPaused(true);
                }}
                style={styles.circleBtn}
              >
                <Text style={{ fontSize: 11, fontWeight: '900', color: colors.forest }}>⏸</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.max(5, overallPercent)}%` }]} />
              </View>
              <View style={styles.exTabsRow}>
                {levelMeta.exercises.map((title, idx) => {
                  const done = idx < exerciseIndex;
                  const active = idx === exerciseIndex;
                  return (
                    <View
                      key={title}
                      style={[
                        styles.exTab,
                        done ? styles.exTabDone : active ? styles.exTabActive : styles.exTabPending,
                      ]}
                    >
                      <Text
                        numberOfLines={2}
                        style={[
                          styles.exTabText,
                          done
                            ? { color: colors.forest }
                            : active
                            ? { color: colors.white }
                            : { color: colors.slate500 },
                        ]}
                      >
                        {idx + 1}. {title.split(' ')[0]}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          <View style={styles.stagePad}>
            {/* CLEAN WHITE INSTRUCTION BAR */}
            <View style={[styles.instructionBar, cardShadow]}>
              <View style={styles.instructionTop}>
                <View style={styles.sparkCircle}>
                  <Text style={{ color: colors.forest, fontSize: 13 }}>✦</Text>
                </View>
                <Text style={styles.instructionText}>{instruction}</Text>
              </View>

              <View style={styles.instructionActions}>
                {onReplayAudio && (
                  <TouchableOpacity
                    onPress={() => {
                      soundEngine.playClick(soundEnabled);
                      onReplayAudio();
                    }}
                    style={styles.hearBtn}
                  >
                    <Text style={styles.hearBtnText}>♫ Hear Guide</Text>
                  </TouchableOpacity>
                )}
                {hint && (
                  <TouchableOpacity
                    onPress={() => setShowHint((h) => !h)}
                    style={[styles.tipBtn, showHint && styles.tipBtnActive]}
                  >
                    <Text style={styles.tipBtnText}>💡 Tip</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {showHint && hint ? (
              <View style={styles.hintBanner}>
                <Text style={{ fontSize: 15 }}>💡</Text>
                <Text style={styles.hintBannerText}>{hint}</Text>
              </View>
            ) : null}

            <View>{children}</View>

            {(showCheckButton || feedback || showNextButton) && (
              <View
                style={[
                  styles.feedbackBar,
                  cardShadow,
                  feedback?.type === 'success'
                    ? styles.feedbackSuccess
                    : feedback?.type === 'tryagain'
                    ? styles.feedbackTryAgain
                    : styles.feedbackNeutral,
                ]}
              >
                <View style={styles.feedbackLeft}>
                  {feedback?.type === 'success' && <Text style={{ fontSize: 18 }}>✅</Text>}
                  {feedback?.type === 'tryagain' && <Text style={{ fontSize: 18 }}>⚠️</Text>}
                  <Text
                    style={[
                      styles.feedbackMsg,
                      feedback?.type === 'success'
                        ? { color: colors.forestDark }
                        : feedback?.type === 'tryagain'
                        ? { color: colors.rose900 }
                        : { color: colors.ink },
                    ]}
                  >
                    {feedback?.message || 'When your drawing or writing looks ready, tap Check!'}
                  </Text>
                </View>

                <View style={styles.feedbackBtns}>
                  {showCheckButton && !showNextButton && onCheck && (
                    <TouchableOpacity onPress={onCheck} style={styles.actionBtn} activeOpacity={0.88}>
                      <Text style={styles.actionBtnText}>✓ {checkButtonLabel}</Text>
                    </TouchableOpacity>
                  )}

                  {showNextButton && onNext && (
                    <TouchableOpacity
                      onPress={() => {
                        setShowHint(false);
                        soundEngine.playClick(soundEnabled);
                        onNext();
                      }}
                      style={styles.actionBtn}
                      activeOpacity={0.88}
                    >
                      <Text style={styles.actionBtnText}>{nextButtonLabel} →</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* PAUSE & ACCESSIBILITY MODAL */}
      <GameModal visible={paused} transparent animationType="fade" onRequestClose={() => setPaused(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Writing Studio Settings</Text>

            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Voice Audio Guidance</Text>
              <TouchableOpacity
                onPress={onToggleSpeech}
                style={[styles.togglePill, { backgroundColor: speechEnabled ? colors.forest : colors.slate200 }]}
              >
                <Text style={[styles.togglePillText, { color: speechEnabled ? colors.white : colors.slate600 }]}>
                  {speechEnabled ? 'ON' : 'OFF'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Calm Writing Mode (Reduce Animations)</Text>
              <TouchableOpacity
                onPress={onToggleReduceAnimations}
                style={[styles.togglePill, { backgroundColor: reduceAnimations ? colors.forest : colors.slate200 }]}
              >
                <Text style={[styles.togglePillText, { color: reduceAnimations ? colors.white : colors.slate600 }]}>
                  {reduceAnimations ? 'ON' : 'OFF'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setPaused(false)} style={styles.resumeBtn} activeOpacity={0.88}>
                <Text style={styles.resumeBtnText}>▶ Resume</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setPaused(false);
                  onRestartLevel();
                }}
                style={styles.restartBtn}
              >
                <Text style={styles.restartBtnText}>↺ Restart Level</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setPaused(false);
                  onExitToMap();
                }}
                style={styles.exitBtn}
              >
                <Text style={styles.exitBtnText}>Back to Dysgraphia Map</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </GameModal>
    </PastelSurface>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingBottom: 42 },
  container: { maxWidth: 820, width: '100%', alignSelf: 'center', gap: 14 },
  hudSheet: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    gap: 10,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mapPill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.creamPill },
  mapPillText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  eyebrowText: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  levelHeading: { color: colors.ink, fontSize: 23, fontWeight: '800', lineHeight: 28 },
  subBadgeRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  qCounter: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  untimedPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.sageTint },
  untimedText: { color: colors.forest, fontSize: 11, fontWeight: '700' },
  toolsStrip: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scorePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.creamPill },
  scoreText: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  circleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.sageTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundOn: { backgroundColor: colors.sageTint },
  soundOff: { backgroundColor: colors.slate100 },
  progressWrap: { gap: 8, marginTop: 2 },
  progressTrack: { height: 5, borderRadius: 999, backgroundColor: colors.sagePill, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999, backgroundColor: colors.forest },
  exTabsRow: { flexDirection: 'row', gap: 6 },
  exTab: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 5,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exTabDone: { backgroundColor: colors.sagePill },
  exTabActive: { backgroundColor: colors.forest },
  exTabPending: { backgroundColor: colors.purple50 },
  exTabText: { fontSize: 10, fontWeight: '700', textAlign: 'center', lineHeight: 13 },
  stagePad: { paddingHorizontal: 16, gap: 14 },
  instructionBar: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  instructionTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sparkCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.sageTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.ink, lineHeight: 20 },
  instructionActions: { flexDirection: 'row', gap: 8, paddingLeft: 48 },
  hearBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.forest },
  hearBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  tipBtn: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.creamPill },
  tipBtnActive: { backgroundColor: colors.creamGold },
  tipBtnText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  hintBanner: {
    backgroundColor: colors.creamGold,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hintBannerText: { flex: 1, color: colors.amber900, fontSize: 13, fontWeight: '700', lineHeight: 19 },
  feedbackBar: {
    backgroundColor: colors.white,
    borderRadius: 24,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  feedbackSuccess: { backgroundColor: colors.emerald50, borderColor: colors.emerald200 },
  feedbackTryAgain: { backgroundColor: colors.rose50, borderColor: colors.rose200 },
  feedbackNeutral: { backgroundColor: colors.white, borderColor: colors.sageHairline },
  feedbackLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 170 },
  feedbackMsg: { flex: 1, fontSize: 13, fontWeight: '700', lineHeight: 19 },
  feedbackBtns: { flexDirection: 'row', gap: 8 },
  actionBtn: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999, backgroundColor: colors.forest },
  actionBtnText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 36, 30, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    maxWidth: 360,
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 28,
    padding: 22,
    alignItems: 'center',
    gap: 14,
  },
  modalTitle: { fontSize: 19, fontWeight: '800', color: colors.ink },
  toggleRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: colors.purple50,
  },
  toggleLabel: { flex: 1, fontSize: 12, fontWeight: '700', color: colors.ink },
  togglePill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  togglePillText: { fontSize: 11, fontWeight: '800' },
  modalActions: { width: '100%', gap: 9 },
  resumeBtn: { width: '100%', paddingVertical: 13, borderRadius: 999, backgroundColor: colors.forest, alignItems: 'center' },
  resumeBtnText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  restartBtn: { width: '100%', paddingVertical: 12, borderRadius: 999, backgroundColor: colors.sageTint, alignItems: 'center' },
  restartBtnText: { color: colors.forest, fontSize: 13, fontWeight: '800' },
  exitBtn: { width: '100%', paddingVertical: 12, borderRadius: 999, backgroundColor: colors.creamPill, alignItems: 'center' },
  exitBtnText: { color: colors.ink, fontSize: 13, fontWeight: '700' },
});
