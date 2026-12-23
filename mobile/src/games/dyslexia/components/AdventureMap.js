import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { BodhiOwl } from '../../components/Mascots';
import { PastelSurface } from '../../components/PastelSurface';
import { getCompletedCount, getEarnedBadges, getTotalStars } from '../utils/progression';
import { formatItemHistoryLine } from '../../utils/backendSync';
import { ScoreHistorySection } from '../../components/ScoreHistorySection';
import { soundEngine, speakText } from '../../utils/soundEngine';
import { cardShadow, colors, softShadow } from '../../theme';

const LEVEL_GLYPHS = {
  1: { label: 'Aa', bg: colors.sageTint, fg: colors.forest },
  2: { label: '●', bg: colors.blushSoft, fg: '#4B554D' },
  3: { label: '△', bg: colors.creamGold, fg: '#4B554D' },
  4: { label: '♨', bg: colors.blushSoft, fg: '#9B3A4D' },
  5: { label: '≈', bg: colors.sageTint, fg: colors.forest },
  6: { label: '↓', bg: colors.blushSoft, fg: '#6B5260' },
  7: { label: '≡', bg: colors.creamPill, fg: '#5D564B' },
  8: { label: '✎', bg: colors.mistBlue, fg: '#3E5668' },
  9: { label: '▤', bg: colors.sageTint, fg: colors.forest },
  10: { label: '★', bg: colors.sageTint, fg: colors.forest },
};

export function AdventureMap({
  progress,
  attemptHistory = [],
  scoreLookup = {},
  onStartLevel,
  onBackToHome,
  onOpenReport,
  onToggleSound,
  onResetProgress,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  const completedCount = getCompletedCount(progress);
  const totalStars = getTotalStars(progress);
  const earnedBadges = getEarnedBadges(progress);
  const overallPercent = Math.round((completedCount / LEVELS_METADATA.length) * 100);
  const soundEnabled = progress.settings?.soundEnabled ?? true;
  const speechEnabled = progress.settings?.speechEnabled ?? true;
  const activeFrontierLevel = Math.min(10, progress.unlockedLevel || 1);

  const handleNodeClick = (meta) => {
    soundEngine.playPop(soundEnabled);
    onStartLevel(meta.id);
  };

  return (
    <PastelSurface
      colors={[colors.sageTop, colors.sageMid, colors.creamBottom]}
      direction="diagonal"
      style={styles.root}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* CURVED WHITE TOP HEADER SHEET matching PDF Page 2 */}
          <View style={[styles.headerSheet, softShadow]}>
            <View style={styles.topBar}>
              <TouchableOpacity
                onPress={() => {
                  soundEngine.playClick(soundEnabled);
                  onBackToHome();
                }}
                style={styles.homePill}
                activeOpacity={0.85}
              >
                <Text style={styles.homePillText}>← Home</Text>
              </TouchableOpacity>
              <Text style={styles.eyebrowText}>BODH SETU DYSLEXIA ADVENTURE</Text>
            </View>

            <Text style={styles.headerTitle}>10-Level Literacy Learning Journey</Text>

            <View style={styles.controlsRow}>
              <View style={styles.starPill}>
                <Text style={styles.starPillText}>★ {totalStars} / 30</Text>
              </View>
              <View style={styles.coinPill}>
                <Text style={styles.coinPillText}>{progress.coins || 0} coins</Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  soundEngine.playClick(soundEnabled);
                  onOpenReport();
                }}
                style={styles.reportPill}
                activeOpacity={0.85}
              >
                <Text style={styles.reportPillText}>Progress & Badges ({earnedBadges.length})</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onToggleSound}
                style={[styles.soundBtn, soundEnabled ? styles.soundOn : styles.soundOff]}
                activeOpacity={0.85}
              >
                <Text style={{ fontSize: 14, color: colors.forest, fontWeight: '800' }}>
                  {soundEnabled ? '♫' : '🔇'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Overall Progress Card */}
            <View style={styles.progressBox}>
              <View style={styles.progressLabelRow}>
                <Text style={styles.progressTitle}>
                  Adventure Progress: {completedCount} of 10 Levels Completed
                </Text>
                <Text style={styles.progressPct}>{overallPercent}%</Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.max(4, overallPercent)}%` },
                  ]}
                />
              </View>
              <TouchableOpacity
                onPress={() => {
                  const currentMeta = LEVELS_METADATA[activeFrontierLevel - 1];
                  speakText(
                    `Welcome back! You are on Level ${activeFrontierLevel}: ${currentMeta.title}. Tap Play to begin!`,
                    { enabled: speechEnabled }
                  );
                  onStartLevel(activeFrontierLevel);
                }}
                style={styles.continueBtn}
                activeOpacity={0.88}
              >
                <Text style={styles.continueBtnText}>
                  Continue Level {activeFrontierLevel} →
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* CONNECTED 10-LEVEL ADVENTURE CARDS */}
          <View style={styles.trailWrap}>
            {LEVELS_METADATA.map((meta) => {
              const lvlState = progress.levels[meta.id] || {
                unlocked: true,
                completed: false,
                stars: 0,
                bestScore: 0,
              };
              const isCompleted = lvlState.completed;
              const isCurrent = meta.id === activeFrontierLevel;
              const glyph = LEVEL_GLYPHS[meta.id] || { label: `${meta.id}`, bg: colors.sageTint, fg: colors.forest };

              return (
                <View key={meta.id} style={styles.nodeGroup}>
                  <TouchableOpacity
                    onPress={() => handleNodeClick(meta)}
                    activeOpacity={0.88}
                    style={[
                      styles.levelCard,
                      cardShadow,
                      isCurrent && styles.levelCardCurrent,
                      isCompleted && styles.levelCardCompleted,
                    ]}
                  >
                    <View style={[styles.glyphCircle, { backgroundColor: glyph.bg }]}>
                      <Text style={[styles.glyphText, { color: glyph.fg }]}>{glyph.label}</Text>
                    </View>

                    <View style={styles.levelTextCol}>
                      <Text style={styles.statusMetaLine}>
                        LEVEL {meta.id} • {isCurrent ? 'CURRENT QUEST' : isCompleted ? 'COMPLETED' : 'UNLOCKED'}
                      </Text>
                      <Text style={styles.levelTitle}>{meta.title}</Text>
                      <Text style={styles.envLine}>
                        {meta.environment} • {meta.difficulty}
                      </Text>
                      <Text style={styles.levelDesc} numberOfLines={2}>
                        {meta.description}
                      </Text>
                      {formatItemHistoryLine(lvlState, scoreLookup?.[String(meta.id)]) && (
                        <View style={styles.prevScorePill}>
                          <Text style={styles.prevScoreText}>
                            {formatItemHistoryLine(lvlState, scoreLookup?.[String(meta.id)])}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.levelRightCol}>
                      {isCompleted && (
                        <View style={styles.starsMiniRow}>
                          {[1, 2, 3].map((s) => (
                            <Text
                              key={s}
                              style={{
                                fontSize: 11,
                                color: s <= (lvlState.stars || 0) ? colors.amber400 : colors.slate300,
                              }}
                            >
                              ★
                            </Text>
                          ))}
                        </View>
                      )}
                      {isCurrent ? (
                        <View style={[styles.playPill, styles.playPillCurrent]}>
                          <Text style={[styles.playPillText, { color: colors.white }]}>Play ›</Text>
                        </View>
                      ) : isCompleted ? (
                        <View style={[styles.playPill, styles.playPillCompleted]}>
                          <Text style={[styles.playPillText, { color: colors.forest }]}>
                            ✓ {lvlState.bestScore}%
                          </Text>
                        </View>
                      ) : (
                        <View style={[styles.playPill, styles.playPillUnlocked]}>
                          <Text style={[styles.playPillText, { color: colors.forest }]}>Play ›</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>

                  {isCurrent && (
                    <View style={styles.mascotBanner}>
                      <BodhiOwl mood="happy" size={44} />
                      <Text style={styles.youAreHereText}>You are here!</Text>
                    </View>
                  )}
                </View>
              );
            })}

            {attemptHistory.length > 0 && (
              <ScoreHistorySection
                attempts={attemptHistory}
                title="Recent Play History"
              />
            )}

            {/* Final Gold Trophy & Treasure Room Card */}
            <View style={[styles.trophyBanner, softShadow]}>
              <View style={styles.trophyCircle}>
                <Text style={{ fontSize: 18, color: colors.forest }}>★</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.trophyTitle}>Final Gold Trophy & Treasure Room</Text>
                <Text style={styles.trophySub}>
                  {progress.levels[10]?.completed
                    ? 'Unlocked! You mastered every level of the Dyslexia Adventure!'
                    : 'Complete Levels 1–10 with 70%+ score to unlock the Treasure Room!'}
                </Text>
              </View>
            </View>

            <View style={styles.resetRow}>
              {!confirmReset ? (
                <TouchableOpacity onPress={() => setConfirmReset(true)} style={styles.resetBtn}>
                  <Text style={styles.resetBtnText}>↺ Reset Progress</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.confirmRow}>
                  <TouchableOpacity
                    onPress={() => {
                      setConfirmReset(false);
                      onResetProgress();
                    }}
                    style={styles.confirmBtn}
                  >
                    <Text style={styles.confirmBtnText}>Confirm Reset</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setConfirmReset(false)} style={styles.cancelBtn}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </PastelSurface>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingBottom: 42 },
  container: { maxWidth: 820, width: '100%', alignSelf: 'center', gap: 16 },
  headerSheet: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 20,
    gap: 12,
  },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  homePill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.creamPill,
  },
  homePillText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  eyebrowText: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  headerTitle: { color: colors.ink, fontSize: 25, fontWeight: '800', lineHeight: 31 },
  controlsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  starPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.creamPill,
  },
  starPillText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  coinPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.sandCard,
  },
  coinPillText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  reportPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.sagePill,
  },
  reportPillText: { color: colors.forest, fontSize: 12, fontWeight: '800' },
  soundBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundOn: { backgroundColor: colors.creamPill },
  soundOff: { backgroundColor: colors.slate100 },
  progressBox: {
    borderRadius: 20,
    backgroundColor: colors.purple50,
    padding: 14,
    gap: 10,
  },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  progressPct: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: colors.sagePill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.forest,
  },
  continueBtn: {
    borderRadius: 999,
    backgroundColor: colors.forest,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtnText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  trailWrap: { paddingHorizontal: 16, gap: 12 },
  nodeGroup: { gap: 10 },
  levelCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  levelCardCurrent: { borderColor: colors.sagePill, borderWidth: 1.5 },
  levelCardCompleted: { borderColor: colors.emerald200 },
  glyphCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyphText: { fontSize: 16, fontWeight: '800' },
  levelTextCol: { flex: 1, gap: 2 },
  statusMetaLine: { fontSize: 9.5, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
  levelTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 1 },
  envLine: { fontSize: 11, fontWeight: '700', color: colors.muted },
  levelDesc: { fontSize: 12, color: colors.slate500, lineHeight: 17, marginTop: 2 },
  prevScorePill: {
    alignSelf: 'flex-start',
    marginTop: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.sageTint,
  },
  prevScoreText: { fontSize: 10.5, fontWeight: '800', color: colors.forest },
  levelRightCol: { alignItems: 'flex-end', gap: 6 },
  starsMiniRow: { flexDirection: 'row', gap: 1 },
  playPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  playPillCurrent: { backgroundColor: colors.forest },
  playPillUnlocked: { backgroundColor: colors.sagePill },
  playPillCompleted: { backgroundColor: colors.emerald100 },
  playPillText: { fontSize: 12, fontWeight: '800' },
  mascotBanner: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.68)',
  },
  youAreHereText: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  trophyBanner: {
    marginTop: 6,
    backgroundColor: colors.creamGold,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trophyCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F3DFAC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trophyTitle: { fontSize: 14, fontWeight: '800', color: colors.ink },
  trophySub: { fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 2 },
  resetRow: { alignItems: 'flex-start', marginTop: 4 },
  resetBtn: {
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  resetBtnText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  confirmRow: { flexDirection: 'row', gap: 8 },
  confirmBtn: { backgroundColor: colors.rose600, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  confirmBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  cancelBtn: { backgroundColor: colors.white, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  cancelBtnText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
});
