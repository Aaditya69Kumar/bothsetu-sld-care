import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GameModal from '../../components/GameModal';
import { ScoreHistorySection } from '../../components/ScoreHistorySection';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import {
  ACHIEVEMENT_BADGES,
  getCompletedCount,
  getEarnedBadges,
  getTotalStars,
} from '../utils/progression';
import { colors } from '../../theme';

export function ProgressReportModal({ visible, progress, attemptHistory = [], user, onClose }) {
  const completedCount = getCompletedCount(progress);
  const totalStars = getTotalStars(progress);
  const earnedBadges = getEarnedBadges(progress);
  const earnedIds = new Set(earnedBadges.map((b) => b.id));

  const levelEntries = Object.values(progress.levels || {});
  const attemptedLevels = levelEntries.filter((l) => l.attempts > 0);
  const avgScore =
    attemptedLevels.length > 0
      ? Math.round(
          attemptedLevels.reduce((sum, l) => sum + (l.bestScore || 0), 0) /
            attemptedLevels.length
        )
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
                <Text style={styles.title}>Learning Progress Report & Badges</Text>
                <Text style={styles.sub}>
                  Learner: {user?.name || 'Bodh Setu Explorer'} • Dyslexia Adventure Module
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* Summary 2x2 Stats matching PDF Page 4 */}
            <View style={styles.statsGrid}>
              <View style={[styles.statBox, { backgroundColor: colors.sageTint }]}>
                <Text style={styles.statLabel}>LEVELS DONE</Text>
                <Text style={styles.statVal}>{completedCount} / 10</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.creamGold }]}>
                <Text style={styles.statLabel}>TOTAL STARS</Text>
                <Text style={styles.statVal}>★ {totalStars} / 30</Text>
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

            {/* Achievement Badges */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Achievement Badges ({earnedBadges.length} / {ACHIEVEMENT_BADGES.length})
              </Text>
              <View style={styles.badgesGrid}>
                {ACHIEVEMENT_BADGES.map((badge) => {
                  const unlocked = earnedIds.has(badge.id);
                  return (
                    <View
                      key={badge.id}
                      style={[
                        styles.badgeCard,
                        unlocked ? styles.badgeUnlocked : styles.badgeLocked,
                      ]}
                    >
                      <Text style={{ fontSize: 18, color: unlocked ? colors.forest : colors.slate500 }}>
                        {unlocked ? '★' : '🔒'}
                      </Text>
                      <Text style={styles.badgeTitle}>{badge.title}</Text>
                      <Text style={styles.badgeDesc}>{badge.description}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Level Breakdown */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>10-Level Adventure Breakdown</Text>
              <View style={styles.levelList}>
                {LEVELS_METADATA.map((meta) => {
                  const st = progress.levels[meta.id] || {};
                  return (
                    <View key={meta.id} style={styles.levelRow}>
                      <View style={styles.levelLeft}>
                        <Text style={{ fontSize: 18 }}>{meta.emoji}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.levelName}>
                            Level {meta.id}: {meta.title}
                          </Text>
                          <Text style={styles.levelEnv}>
                            {meta.environment} • {meta.difficulty}
                            {st.attempts > 0 ? ` • Prev: ${st.lastScore}% (${st.attempts}x)` : ''}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.levelRight}>
                        {st.completed ? (
                          <View style={[styles.tag, { backgroundColor: colors.sagePill }]}>
                            <Text style={[styles.tagText, { color: colors.forest }]}>
                              ✓ Passed ({st.bestScore}%)
                            </Text>
                          </View>
                        ) : (
                          <View style={[styles.tag, { backgroundColor: colors.creamPill }]}>
                            <Text style={[styles.tagText, { color: colors.muted }]}>
                              {st.attempts > 0 ? `Best: ${st.bestScore}%` : 'Ready'}
                            </Text>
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
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 36, 30, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
  },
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
  trophyBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.creamGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 17, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 11, color: colors.muted, fontWeight: '600', marginTop: 1 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.creamPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  body: { paddingTop: 14, paddingBottom: 12, gap: 18 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statBox: {
    flex: 1,
    minWidth: '46%',
    padding: 14,
    borderRadius: 18,
    alignItems: 'center',
  },
  statLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4, color: colors.muted },
  statVal: { fontSize: 21, fontWeight: '800', color: colors.ink, marginTop: 3 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.ink },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  badgeCard: {
    width: '48.5%',
    padding: 13,
    borderRadius: 18,
    alignItems: 'center',
    gap: 5,
  },
  badgeUnlocked: { backgroundColor: colors.sageTint },
  badgeLocked: { backgroundColor: colors.purple50 },
  badgeTitle: { fontSize: 12, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  badgeDesc: { fontSize: 10.5, color: colors.muted, textAlign: 'center', lineHeight: 14 },
  levelList: { gap: 8 },
  levelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.purple50,
  },
  levelLeft: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1, minWidth: 180 },
  levelName: { fontSize: 12, fontWeight: '800', color: colors.ink },
  levelEnv: { fontSize: 10, color: colors.muted, marginTop: 1 },
  levelRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  tagText: { fontSize: 10, fontWeight: '800' },
  rowStars: { fontSize: 14, color: colors.amber500, letterSpacing: 1 },
});
