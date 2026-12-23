import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DYSCALCULIA_GAMES, getAccuracyLabel, MATH_DIFFICULTIES } from '../data/gamesMetadata';
import { BodhiOwl } from '../../components/Mascots';
import { PastelSurface } from '../../components/PastelSurface';
import { getCompletedCount, getEarnedBadges, getTotalStars } from '../utils/progression';
import { formatItemHistoryLine } from '../../utils/backendSync';
import { ScoreHistorySection } from '../../components/ScoreHistorySection';
import { soundEngine, speakText } from '../../utils/soundEngine';
import { cardShadow, colors, softShadow } from '../../theme';

const GAME_GLYPHS = {
  'dot-flash': { label: '●●●', bg: colors.sageTint, fg: colors.forest },
  compare: { label: '> <', bg: colors.mistBlue, fg: '#395568' },
  'number-line': { label: '0—10', bg: colors.blushSoft, fg: '#6B4854' },
  'number-match': { label: '3=●', bg: colors.creamGold, fg: '#6E553C' },
  patterns: { label: '2,4,_', bg: colors.sageTint, fg: colors.forest },
  'quick-sums': { label: '3+4', bg: colors.mistBlue, fg: '#395568' },
};

export function DyscalculiaMap({
  progress,
  attemptHistory = [],
  scoreLookup = {},
  onStartGame,
  onBackToHome,
  onOpenReport,
  onToggleSound,
  onDifficultyChange,
  onClearResults,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  const completedCount = getCompletedCount(progress);
  const totalStars = getTotalStars(progress);
  const earnedBadges = getEarnedBadges(progress);
  const overallPercent = Math.round((completedCount / DYSCALCULIA_GAMES.length) * 100);
  const soundEnabled = progress.settings?.soundEnabled ?? false;
  const speechEnabled = progress.settings?.speechEnabled ?? false;

  const nextGame =
    DYSCALCULIA_GAMES.find((g) => !progress.games[g.id]?.completed) || DYSCALCULIA_GAMES[0];
  const playedGames = DYSCALCULIA_GAMES.filter(
    (g) => progress.games[g.id]?.lastAccuracy !== null && progress.games[g.id]?.lastAccuracy !== undefined
  );

  return (
    <PastelSurface
      colors={[colors.sageTop, colors.sageMid, colors.creamBottom]}
      direction="diagonal"
      style={styles.root}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* CURVED WHITE TOP HEADER SHEET matching PDF UI */}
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
              <Text style={styles.eyebrowText}>BODH SETU DYSCALCULIA ADVENTURE</Text>
            </View>

            <Text style={styles.headerTitle}>6-Game Number Sense Journey</Text>

            <View style={styles.controlsRow}>
              <View style={styles.starPill}>
                <Text style={styles.starPillText}>★ {totalStars} / 18</Text>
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
                <Text style={styles.reportPillText}>Results & Badges ({earnedBadges.length})</Text>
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

            <View style={styles.progressBox}>
              <View style={styles.progressLabelRow}>
                <Text style={styles.progressTitle}>
                  Number Sense Progress: {completedCount} of 6 Games Completed
                </Text>
                <Text style={styles.progressPct}>{overallPercent}%</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.max(5, overallPercent)}%` }]} />
              </View>
              <TouchableOpacity
                onPress={() => {
                  speakText(`Let's play ${nextGame.title}!`, { enabled: speechEnabled });
                  onStartGame(nextGame.id);
                }}
                style={styles.continueBtn}
                activeOpacity={0.88}
              >
                <Text style={styles.continueBtnText}>Play: {nextGame.title} →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.diffRow}>
              <Text style={styles.diffLabel}>LEVEL:</Text>
              {Object.values(MATH_DIFFICULTIES).map((item) => {
                const active = progress.difficulty === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    onPress={() => {
                      soundEngine.playClick(soundEnabled);
                      onDifficultyChange(item.key);
                    }}
                    style={[styles.diffChip, active ? styles.diffChipActive : styles.diffChipIdle]}
                  >
                    <Text style={[styles.diffChipText, active && { color: colors.white }]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.bodyWrap}>
            {/* Intro Banner */}
            <View style={[styles.introCard, softShadow]}>
              <BodhiOwl mood="happy" size={52} />
              <View style={{ flex: 1 }}>
                <Text style={styles.introTitle}>Dyscalculia Number Games</Text>
                <Text style={styles.introBody}>
                  Short games that look at number sense, comparing, counting and quick maths. Each game records accuracy and answer speed.
                </Text>
              </View>
            </View>

            {/* 6 Clean White Game Cards matching Dyslexia & Dysgraphia Maps */}
            <View style={styles.gamesList}>
              {DYSCALCULIA_GAMES.map((game) => {
                const st = progress.games[game.id] || {};
                const isCompleted = st.completed;
                const isNext = game.id === nextGame.id && !isCompleted;
                const hasAttempt = st.lastAccuracy !== null && st.lastAccuracy !== undefined;
                const glyph = GAME_GLYPHS[game.id] || { label: `${game.numId}`, bg: colors.sageTint, fg: colors.forest };

                return (
                  <TouchableOpacity
                    key={game.id}
                    onPress={() => {
                      soundEngine.playPop(soundEnabled);
                      onStartGame(game.id);
                    }}
                    activeOpacity={0.88}
                    style={[
                      styles.gameCard,
                      cardShadow,
                      isNext && styles.gameCardCurrent,
                      isCompleted && styles.gameCardCompleted,
                    ]}
                  >
                    <View style={[styles.glyphCircle, { backgroundColor: glyph.bg }]}>
                      <Text style={[styles.glyphText, { color: glyph.fg }]}>{glyph.label}</Text>
                    </View>

                    <View style={styles.cardBody}>
                      <Text style={styles.statusMetaLine}>
                        GAME {game.numId} • {isNext ? 'CURRENT QUEST' : isCompleted ? 'COMPLETED' : 'UNLOCKED'}
                      </Text>
                      <Text style={styles.gameTitle}>{game.title}</Text>
                      <Text style={styles.skillTag}>{game.subtitle}</Text>
                      <Text style={styles.gameDesc}>{game.description}</Text>

                      {(formatItemHistoryLine(st, scoreLookup?.[String(game.id)]) || hasAttempt) && (
                        <View style={styles.lastResultPill}>
                          <Text style={styles.lastResultText}>
                            {formatItemHistoryLine(st, scoreLookup?.[String(game.id)]) || ''}
                            {hasAttempt ? ` · ${st.lastAvgSeconds}s avg (${st.lastDifficulty})` : ''}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.rightCol}>
                      {isCompleted && (
                        <View style={styles.starsMiniRow}>
                          {[1, 2, 3].map((s) => (
                            <Text
                              key={s}
                              style={{
                                fontSize: 11,
                                color: s <= (st.stars || 0) ? colors.amber400 : colors.slate300,
                              }}
                            >
                              ★
                            </Text>
                          ))}
                        </View>
                      )}
                      {isNext ? (
                        <View style={[styles.playPill, styles.playCurrent]}>
                          <Text style={[styles.playText, { color: colors.white }]}>Play ›</Text>
                        </View>
                      ) : isCompleted ? (
                        <View style={[styles.playPill, styles.playCompleted]}>
                          <Text style={[styles.playText, { color: colors.forest }]}>✓ {st.bestScore}%</Text>
                        </View>
                      ) : (
                        <View style={[styles.playPill, styles.playUnlocked]}>
                          <Text style={[styles.playText, { color: colors.forest }]}>Play ›</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {attemptHistory.length > 0 && (
              <ScoreHistorySection
                attempts={attemptHistory}
                title="Recent Play History"
              />
            )}

            {/* Screening Results Summary Card */}
            <View style={[styles.resultsCard, cardShadow]}>
              <Text style={styles.resultsTitle}>Results so far</Text>
              {playedGames.length === 0 ? (
                <Text style={styles.emptyResults}>
                  Play a game to see accuracy and speed here.
                </Text>
              ) : (
                <View style={styles.resultsRows}>
                  {playedGames.map((game) => {
                    const st = progress.games[game.id];
                    const accPct = Math.round(st.lastAccuracy * 100);
                    const label = getAccuracyLabel(st.lastAccuracy);
                    const toneColor =
                      label.tone === 'emerald'
                        ? colors.forest
                        : label.tone === 'amber'
                        ? colors.amber800
                        : colors.rose700;

                    return (
                      <View key={game.id} style={styles.resultRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.rrName}>{game.title}</Text>
                          <Text style={styles.rrSub}>
                            {game.subtitle} · {st.lastDifficulty}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={styles.rrMetric}>
                            {accPct}% · {st.lastAvgSeconds}s
                          </Text>
                          <Text style={[styles.rrStatus, { color: toneColor }]}>{label.text}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              <Text style={styles.screeningNote}>
                This is a screening aid, not a diagnosis. If accuracy stays low or answers stay very slow across several games and several days, share these results with a teacher or an educational psychologist.
              </Text>

              {playedGames.length > 0 && (
                <View style={{ marginTop: 4, alignItems: 'flex-start' }}>
                  {!confirmClear ? (
                    <TouchableOpacity onPress={() => setConfirmClear(true)} style={styles.clearBtn}>
                      <Text style={styles.clearBtnText}>↺ Clear results</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.confirmRow}>
                      <TouchableOpacity
                        onPress={() => {
                          setConfirmClear(false);
                          onClearResults();
                        }}
                        style={styles.confirmBtn}
                      >
                        <Text style={styles.confirmBtnText}>Confirm Clear</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setConfirmClear(false)} style={styles.cancelBtn}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  )}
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
  homePill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.creamPill },
  homePillText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  eyebrowText: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  headerTitle: { color: colors.ink, fontSize: 25, fontWeight: '800', lineHeight: 31 },
  controlsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  starPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.creamPill },
  starPillText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  coinPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.sandCard },
  coinPillText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  reportPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.sagePill },
  reportPillText: { color: colors.forest, fontSize: 12, fontWeight: '800' },
  soundBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  soundOn: { backgroundColor: colors.creamPill },
  soundOff: { backgroundColor: colors.slate100 },
  progressBox: { borderRadius: 20, backgroundColor: colors.purple50, padding: 14, gap: 10 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  progressPct: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  progressTrack: { height: 7, borderRadius: 999, backgroundColor: colors.sagePill, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999, backgroundColor: colors.forest },
  continueBtn: {
    borderRadius: 999,
    backgroundColor: colors.forest,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtnText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  diffRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7 },
  diffLabel: { fontSize: 10, fontWeight: '800', color: colors.muted, letterSpacing: 0.6 },
  diffChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  diffChipActive: { backgroundColor: colors.forest },
  diffChipIdle: { backgroundColor: colors.sageTint },
  diffChipText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  bodyWrap: { paddingHorizontal: 16, gap: 14 },
  introCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  introTitle: { fontSize: 16, fontWeight: '800', color: colors.ink },
  introBody: { fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 2 },
  gamesList: { gap: 12 },
  gameCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  gameCardCurrent: { borderColor: colors.sagePill, borderWidth: 1.5 },
  gameCardCompleted: { borderColor: colors.emerald200 },
  glyphCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  glyphText: { fontSize: 12, fontWeight: '800' },
  cardBody: { flex: 1, gap: 2 },
  statusMetaLine: { fontSize: 9.5, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
  gameTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 1 },
  skillTag: { fontSize: 11, fontWeight: '700', color: colors.muted },
  gameDesc: { fontSize: 12, color: colors.slate500, lineHeight: 17, marginTop: 2 },
  lastResultPill: {
    alignSelf: 'flex-start',
    marginTop: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.sageTint,
  },
  lastResultText: { fontSize: 11, fontWeight: '700', color: colors.forest },
  rightCol: { alignItems: 'flex-end', gap: 6 },
  starsMiniRow: { flexDirection: 'row', gap: 1 },
  playPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  playCurrent: { backgroundColor: colors.forest },
  playUnlocked: { backgroundColor: colors.sagePill },
  playCompleted: { backgroundColor: colors.emerald100 },
  playText: { fontSize: 12, fontWeight: '800' },
  resultsCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  resultsTitle: { fontSize: 16, fontWeight: '800', color: colors.ink },
  emptyResults: { fontSize: 12, color: colors.muted },
  resultsRows: { gap: 2 },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.sageHairline,
    gap: 10,
  },
  rrName: { fontSize: 13, fontWeight: '800', color: colors.ink },
  rrSub: { fontSize: 11, color: colors.muted, marginTop: 1 },
  rrMetric: { fontSize: 13, fontWeight: '800', color: colors.ink },
  rrStatus: { fontSize: 11, fontWeight: '800', marginTop: 1 },
  screeningNote: { fontSize: 12, color: colors.muted, lineHeight: 18, marginTop: 4 },
  clearBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.creamPill },
  clearBtnText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  confirmRow: { flexDirection: 'row', gap: 8 },
  confirmBtn: { backgroundColor: colors.rose600, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  confirmBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  cancelBtn: { backgroundColor: colors.sageTint, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  cancelBtnText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
});
