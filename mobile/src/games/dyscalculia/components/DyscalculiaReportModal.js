import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GameModal from '../../components/GameModal';
import { ScoreHistorySection } from '../../components/ScoreHistorySection';
import { DYSCALCULIA_GAMES, getAccuracyLabel } from '../data/gamesMetadata';
import {
  DYSCALCULIA_BADGES,
  getCompletedCount,
  getEarnedBadges,
  getTotalStars,
} from '../utils/progression';
import { colors } from '../../theme';

export function DyscalculiaReportModal({ visible, progress, attemptHistory = [], user, onClose }) {
  const completedCount = getCompletedCount(progress);
  const totalStars = getTotalStars(progress);
  const earnedBadges = getEarnedBadges(progress);
  const earnedIds = new Set(earnedBadges.map((b) => b.id));

  const attempted = Object.values(progress.games || {}).filter((g) => g.attempts > 0);
  const avgScore =
    attempted.length > 0
      ? Math.round(attempted.reduce((s, g) => s + (g.bestScore || 0), 0) / attempted.length)
      : 0;

  return (
    <GameModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.trophyBox}>
                <Text style={{ fontSize: 18, color: colors.forest }}>★</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Dyscalculia Results & Badges</Text>
                <Text style={styles.sub}>
                  Learner: {user?.name || 'Bodh Setu Explorer'} • Number Sense Journey
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <View style={styles.statsGrid}>
              <View style={[styles.statBox, { backgroundColor: colors.sageTint }]}>
                <Text style={styles.statLabel}>GAMES DONE</Text>
                <Text style={styles.statVal}>{completedCount} / 6</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.creamGold }]}>
                <Text style={styles.statLabel}>TOTAL STARS</Text>
                <Text style={styles.statVal}>★ {totalStars} / 18</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.blushSoft }]}>
                <Text style={styles.statLabel}>BEST AVG</Text>
                <Text style={styles.statVal}>{avgScore}%</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.mistBlue }]}>
                <Text style={styles.statLabel}>COINS & PTS</Text>
                <Text style={[styles.statVal, { fontSize: 17 }]}>
                  {progress.coins || 0} ({progress.totalPoints || 0}pt)
                </Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Number Sense Badges ({earnedBadges.length} / {DYSCALCULIA_BADGES.length})
              </Text>
              <View style={styles.badgesGrid}>
                {DYSCALCULIA_BADGES.map((b) => {
                  const unlocked = earnedIds.has(b.id);
                  return (
                    <View
                      key={b.id}
                      style={[
                        styles.badgeCard,
                        unlocked ? styles.badgeUnlocked : styles.badgeLocked,
                      ]}
                    >
                      <Text style={{ fontSize: 18, color: unlocked ? colors.forest : colors.slate500 }}>
                        {unlocked ? '★' : '🔒'}
                      </Text>
                      <Text style={styles.badgeTitle}>{b.title}</Text>
                      <Text style={styles.badgeDesc}>{b.description}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>6-Game Accuracy & Speed Breakdown</Text>
              <View style={styles.gameList}>
                {DYSCALCULIA_GAMES.map((g) => {
                  const st = progress.games[g.id] || {};
                  const hasAcc = st.lastAccuracy !== null && st.lastAccuracy !== undefined;
                  const accLabel = hasAcc ? getAccuracyLabel(st.lastAccuracy) : null;
                  return (
                    <View key={g.id} style={styles.gameRow}>
                      <View style={styles.gameLeft}>
                        <Text style={{ fontSize: 18 }}>{g.emoji}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.gameName}>{g.title}</Text>
                          <Text style={styles.gameSkill}>
                            {g.subtitle}
                            {hasAcc ? ` • ${st.lastDifficulty} • ${st.lastAvgSeconds}s avg` : ''}
                            {st.attempts > 0 ? ` • Prev: ${st.lastScore}% · Best: ${st.bestScore}% (${st.attempts}x)` : ''}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.gameRight}>
                        {hasAcc ? (
                          <View
                            style={[
                              styles.tag,
                              {
                                backgroundColor:
                                  accLabel.tone === 'emerald'
                                    ? colors.sagePill
                                    : accLabel.tone === 'amber'
                                    ? colors.creamGold
                                    : colors.rose100,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.tagText,
                                {
                                  color:
                                    accLabel.tone === 'emerald'
                                      ? colors.forest
                                      : accLabel.tone === 'amber'
                                      ? colors.amber800
                                      : colors.rose700,
                                },
                              ]}
                            >
                              {Math.round(st.lastAccuracy * 100)}% ({accLabel.text})
                            </Text>
                          </View>
                        ) : (
                          <View style={[styles.tag, { backgroundColor: colors.creamPill }]}>
                            <Text style={[styles.tagText, { color: colors.muted }]}>Ready</Text>
                          </View>
                        )}
                        <Text style={styles.rowStars}>
                          {[1, 2, 3].map((i) => (i <= (st.stars || 0) ? '★' : '☆')).join('')}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <ScoreHistorySection
                attempts={attemptHistory}
                title="Recent Play History"
                maxItems={12}
                embedded
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </GameModal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(26, 36, 30, 0.45)', justifyContent: 'center', alignItems: 'center', padding: 14 },
  card: {
    maxWidth: 680,
    width: '100%',
    maxHeight: '88%',
    backgroundColor: colors.white,
    borderRadius: 28,
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.sageHairline,
    gap: 10,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  trophyBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.creamGold, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 11, color: colors.muted, fontWeight: '600', marginTop: 1 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.creamPill, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  body: { paddingTop: 14, paddingBottom: 12, gap: 18 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statBox: { flex: 1, minWidth: '46%', padding: 14, borderRadius: 18, alignItems: 'center' },
  statLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4, color: colors.muted },
  statVal: { fontSize: 21, fontWeight: '800', color: colors.ink, marginTop: 3 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.ink },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  badgeCard: { width: '48.5%', padding: 13, borderRadius: 18, alignItems: 'center', gap: 5 },
  badgeUnlocked: { backgroundColor: colors.sageTint },
  badgeLocked: { backgroundColor: colors.purple50 },
  badgeTitle: { fontSize: 12, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  badgeDesc: { fontSize: 10.5, color: colors.muted, textAlign: 'center', lineHeight: 14 },
  gameList: { gap: 8 },
  gameRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.purple50,
  },
  gameLeft: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1, minWidth: 180 },
  gameName: { fontSize: 12, fontWeight: '800', color: colors.ink },
  gameSkill: { fontSize: 10, color: colors.muted, marginTop: 1 },
  gameRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  tagText: { fontSize: 10, fontWeight: '800' },
  rowStars: { fontSize: 14, color: colors.amber500, letterSpacing: 1 },
});
