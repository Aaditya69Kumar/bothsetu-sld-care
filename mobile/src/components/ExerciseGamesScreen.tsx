import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronLeft,
  History,
  Pencil,
  Sparkles,
  Star,
} from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { COLORS } from '../theme';
import { formatPlayedTime } from '../games/utils/backendSync';
import BottomNav from './BottomNav';

const GAMES = [
  {
    id: 'dyslexia',
    title: 'Dyslexia Games',
    description: '10 interactive adventure levels for reading, phonics, listening & spelling.',
    defaultTotal: 10,
    unitLabel: 'Levels',
    Icon: BookOpen,
    bgColor: '#EBF7EE',
    iconColor: '#2D5A43',
  },
  {
    id: 'dysgraphia',
    title: 'Dysgraphia Games',
    description: '10 guided levels for pencil control, letter tracing, words & writing.',
    defaultTotal: 10,
    unitLabel: 'Levels',
    Icon: Pencil,
    bgColor: '#E1F5FE',
    iconColor: '#2B7A9B',
  },
  {
    id: 'dyscalculia',
    title: 'Dyscalculia Games',
    description: '6 adaptive number games for dot flash, comparisons, patterns & quick sums.',
    defaultTotal: 6,
    unitLabel: 'Games',
    Icon: Calculator,
    bgColor: '#FCE4EC',
    iconColor: '#B85D43',
  },
];

export default function ExerciseGamesScreen() {
  const {
    goBack,
    setScreen,
    setSelectedGameCategory,
    children,
    user,
    showOnboardingTour,
    completeOnboardingTour,
    gamesSummary,
    loadGamesSummary,
  } = useStore();

  useEffect(() => {
    loadGamesSummary();
  }, [loadGamesSummary, user.id, user.email, user.phone, user.isGuest]);

  const handleLaunch = (id: string) => {
    setSelectedGameCategory(id);
    if (showOnboardingTour) {
      completeOnboardingTour('game-runner');
      return;
    }
    setScreen('game-runner');
  };

  const recentAttempts: any[] = Array.isArray(gamesSummary?.recent_attempts)
    ? gamesSummary.recent_attempts.slice(0, 6)
    : [];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={goBack} style={styles.backBtn}>
          <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.title}>Exercise &amp; Games</Text>
        <Text style={styles.subtitle}>
          Gamified cognitive exercises to reinforce neurodivergent strengths.
        </Text>

        {children.length === 0 && !user.isGuest && !showOnboardingTour && (
          <View style={styles.banner}>
            <View style={styles.bannerIcon}>
              <Sparkles size={20} color={COLORS.green} strokeWidth={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Personalized learning games</Text>
              <Text style={styles.bannerDesc}>
                Add a child profile so game difficulty automatically adapts to their age, class, and screening results.
              </Text>
              <Pressable onPress={() => setScreen('add-child')} style={styles.bannerBtn}>
                <Text style={styles.bannerBtnText}>+ Add Child Profile</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.list}>
          {GAMES.map(({ id, title, description, defaultTotal, unitLabel, Icon, bgColor, iconColor }) => {
            const modStats = gamesSummary?.modules?.[id];
            const hasAttempts = Number(modStats?.attempts_count || 0) > 0;
            return (
              <Pressable key={id} onPress={() => handleLaunch(id)} style={styles.card}>
                <View style={[styles.iconCircle, { backgroundColor: bgColor }]}>
                  <Icon size={26} color={iconColor} strokeWidth={2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{title}</Text>
                  <Text style={styles.cardDesc}>{description}</Text>

                  <View style={styles.statsRow}>
                    {hasAttempts ? (
                      <>
                        <View style={styles.sagePill}>
                          <Star size={11} color={COLORS.green} strokeWidth={2.5} />
                          <Text style={styles.sagePillText}>
                            {modStats.completed_count}/{modStats.total_items} · ★ {modStats.total_stars}/
                            {modStats.max_stars}
                          </Text>
                        </View>
                        <View style={styles.sandPill}>
                          <Text style={styles.sandPillText}>
                            Last: {modStats.last_score ?? 0}% · Best avg: {modStats.best_avg ?? 0}%
                          </Text>
                        </View>
                      </>
                    ) : (
                      <View style={styles.sandPill}>
                        <Text style={styles.sandPillText}>
                          {defaultTotal} {unitLabel} · Ready to Play
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
                <ArrowRight size={18} color="#94A3B8" strokeWidth={2} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.historyCard}>
          <View style={styles.historyHeader}>
            <View style={styles.historyTitleRow}>
              <History size={16} color={COLORS.green} strokeWidth={2.3} />
              <Text style={styles.historyTitle}>Recent Game Scores</Text>
            </View>
            <Text style={styles.historyCount}>
              {recentAttempts.length > 0 ? `${recentAttempts.length} latest` : 'Saved per play'}
            </Text>
          </View>

          {recentAttempts.length === 0 ? (
            <Text style={styles.historyEmpty}>
              Your previous game scores and play history will appear here automatically after each session.
            </Text>
          ) : (
            <View style={styles.historyList}>
              {recentAttempts.map((att, idx) => {
                const passed = Number(att.score || 0) >= 70;
                const modLabel =
                  att.module === 'dyslexia'
                    ? 'Dyslexia'
                    : att.module === 'dysgraphia'
                    ? 'Dysgraphia'
                    : 'Dyscalculia';
                return (
                  <View
                    key={att.id || `${att.module}_${att.level_or_game_id}_${idx}`}
                    style={[styles.historyRow, idx > 0 && styles.historyRowBorder]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.historyGameTitle} numberOfLines={1}>
                        {att.game_title || `Activity ${att.level_or_game_id}`}
                      </Text>
                      <Text style={styles.historyMeta}>
                        {modLabel} · {formatPlayedTime(att.played_at)}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.scoreBadge,
                        { backgroundColor: passed ? COLORS.greenLight : '#FBF3E4' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.scoreBadgeText,
                          { color: passed ? COLORS.green : '#9A6324' },
                        ]}
                      >
                        {att.score}%
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 24 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 20, lineHeight: 21 },
  banner: {
    backgroundColor: COLORS.cardSoft,
    borderWidth: 1,
    borderColor: '#EBE3D7',
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  bannerIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  bannerTitle: { fontSize: 15.5, fontWeight: '700', color: COLORS.text },
  bannerDesc: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 3, lineHeight: 19 },
  bannerBtn: { alignSelf: 'flex-start', backgroundColor: COLORS.green, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, marginTop: 10 },
  bannerBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  list: { gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconCircle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  cardDesc: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 2, lineHeight: 18 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  sagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.greenLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  sagePillText: { fontSize: 11, fontWeight: '700', color: COLORS.green },
  sandPill: {
    backgroundColor: '#F6F3EC',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  sandPillText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  historyCard: {
    marginTop: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  historyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  historyTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  historyTitle: { fontSize: 15.5, fontWeight: '700', color: COLORS.text },
  historyCount: { fontSize: 11.5, fontWeight: '600', color: COLORS.textSecondary },
  historyEmpty: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  historyList: { gap: 2 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 9,
  },
  historyRowBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  historyGameTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  historyMeta: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 1 },
  scoreBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  scoreBadgeText: { fontSize: 12, fontWeight: '800' },
});
