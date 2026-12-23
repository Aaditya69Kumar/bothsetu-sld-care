import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LEVELS_METADATA } from '../data/levelsMetadata';
import { BodhiOwl, TreasureChest } from '../../components/Mascots';
import { PastelSurface } from '../../components/PastelSurface';
import { PreviousScoreComparison } from '../../components/PreviousScoreComparison';
import { soundEngine, speakText } from '../../utils/soundEngine';
import { cardShadow, colors, softShadow } from '../../theme';

const MEDAL_STYLES = {
  gold: { bg: colors.creamPill, text: '#6E480E', emoji: '🥇' },
  silver: { bg: colors.mistBlue, text: colors.ink, emoji: '🥈' },
  bronze: { bg: colors.sandCard, text: '#753D1B', emoji: '🥉' },
};

export function LevelResultScreen({
  resultSummary,
  soundEnabled,
  speechEnabled,
  onRetry,
  onNextLevel,
  onBackToMap,
  onOpenReport,
}) {
  const {
    levelId,
    correctCount,
    totalQuestions,
    percent,
    previousScore,
    previousBest,
    earnedPoints,
    coinsEarned,
    passed,
    stars,
    medal,
    label,
    unlockedNextLevel,
    isGrandCompletion,
  } = resultSummary;

  const levelMeta = LEVELS_METADATA.find((l) => l.id === levelId);
  const medalStyle = medal ? MEDAL_STYLES[medal] : null;

  useEffect(() => {
    if (passed) {
      soundEngine.playFanfare(soundEnabled);
      speakText(
        isGrandCompletion
          ? `Congratulations! You completed the Grand Mission with ${percent} percent and unlocked the Final Gold Trophy!`
          : `Awesome work! You scored ${percent} percent on Level ${levelId} and earned the ${label}!`,
        { enabled: speechEnabled }
      );
    } else {
      soundEngine.playTryAgain(soundEnabled);
      speakText(
        `You scored ${percent} percent. Keep practicing, or choose any unlocked adventure from the map!`,
        { enabled: speechEnabled }
      );
    }
  }, [levelId, percent, passed, isGrandCompletion, label, soundEnabled, speechEnabled]);

  return (
    <PastelSurface
      colors={[colors.sageTop, colors.sageMid, colors.creamBottom]}
      direction="diagonal"
      style={styles.root}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Curved White Celebration Sheet matching PDF Page 15 */}
          <View style={[styles.topSheet, softShadow]}>
            {passed && (
              <View style={styles.confettiRow}>
                {['✦', '★', '✧', '☀', '♥', '●', '✦', '🏆'].map((icon, idx) => (
                  <Text key={idx} style={styles.confettiGlyph}>
                    {icon}
                  </Text>
                ))}
              </View>
            )}

            {isGrandCompletion ? (
              <View style={styles.headerBlock}>
                <View style={styles.grandPill}>
                  <Text style={styles.grandPillText}>✨ TREASURE ROOM UNLOCKED!</Text>
                </View>
                <View style={styles.grandMascots}>
                  <TreasureChest open={true} size={80} />
                  <BodhiOwl mood="celebrate" size={78} />
                </View>
                <Text style={styles.title}>Grand Literacy Champion!</Text>
                <Text style={styles.subtitle}>
                  You conquered all 10 Dyslexia Adventure Levels and unlocked the Final Gold Trophy!
                </Text>
              </View>
            ) : (
              <View style={styles.headerBlock}>
                <BodhiOwl mood={passed ? 'celebrate' : 'happy'} size={80} />
                <View style={styles.levelBadge}>
                  <Text style={styles.levelBadgeText}>
                    LEVEL {levelId}: {levelMeta?.title}
                  </Text>
                </View>
                <Text style={styles.title}>
                  {passed ? 'Level Complete!' : 'Almost There — Keep Going!'}
                </Text>
                <Text style={styles.subtitle}>
                  {passed
                    ? unlockedNextLevel
                      ? `Level ${unlockedNextLevel} is ready on your Adventure Map!`
                      : 'Awesome mastery!'
                    : 'All 10 levels are unlocked. Keep practicing or choose any adventure from the map!'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.bodyPad}>
            <View style={[styles.scoreCard, cardShadow]}>
              <View style={styles.starsRow}>
                {[1, 2, 3].map((idx) => (
                  <Text
                    key={idx}
                    style={[
                      styles.bigStar,
                      { color: idx <= stars ? colors.amber500 : colors.slate300 },
                    ]}
                  >
                    ★
                  </Text>
                ))}
              </View>

              <View style={styles.scoreMidRow}>
                <View style={{ alignItems: 'center' }}>
                  <Text style={styles.percentText}>{percent}%</Text>
                  <Text style={styles.correctSub}>
                    {correctCount} of {totalQuestions} Correct
                  </Text>
                </View>

                {medalStyle ? (
                  <View style={[styles.medalBox, { backgroundColor: medalStyle.bg }]}>
                    <Text style={{ fontSize: 22 }}>{medalStyle.emoji}</Text>
                    <Text style={[styles.medalText, { color: medalStyle.text }]}>{label}</Text>
                  </View>
                ) : (
                  <View style={styles.noMedalBox}>
                    <Text style={{ fontSize: 18 }}>💪</Text>
                    <Text style={styles.noMedalText}>Bronze needs 70%+</Text>
                  </View>
                )}
              </View>

              <PreviousScoreComparison
                percent={percent}
                previousScore={previousScore}
                previousBest={previousBest}
              />

              <View style={styles.rewardsRow}>
                <View style={styles.pointsBadge}>
                  <Text style={styles.pointsText}>+{earnedPoints} Points</Text>
                </View>
                <View style={styles.coinsBadge}>
                  <Text style={styles.coinsText}>+{coinsEarned} Coins</Text>
                </View>
              </View>
            </View>

            <View style={styles.btnStack}>
              {passed && unlockedNextLevel && (
                <TouchableOpacity
                  onPress={() => onNextLevel(unlockedNextLevel)}
                  style={styles.primaryBtn}
                  activeOpacity={0.88}
                >
                  <Text style={styles.primaryBtnText}>Play Level {unlockedNextLevel} →</Text>
                </TouchableOpacity>
              )}

              {isGrandCompletion && (
                <TouchableOpacity onPress={onOpenReport} style={styles.primaryBtn} activeOpacity={0.88}>
                  <Text style={styles.primaryBtnText}>📊 View Final Report</Text>
                </TouchableOpacity>
              )}

              <View style={styles.secondaryRow}>
                <TouchableOpacity
                  onPress={onRetry}
                  style={[styles.retryBtn, !passed && { flex: 1, backgroundColor: colors.forest }]}
                >
                  <Text style={[styles.retryText, !passed && { color: colors.white }]}>
                    ↺ {passed ? 'Replay' : 'Retry Level'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={onBackToMap} style={styles.mapBtn}>
                  <Text style={styles.mapBtnText}>🗺️ Map</Text>
                </TouchableOpacity>
              </View>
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
  container: { maxWidth: 680, width: '100%', alignSelf: 'center', gap: 18 },
  topSheet: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
    alignItems: 'center',
    gap: 12,
  },
  confettiRow: { flexDirection: 'row', gap: 14, opacity: 0.85 },
  confettiGlyph: { fontSize: 14, color: colors.amber500, fontWeight: '800' },
  headerBlock: { alignItems: 'center', gap: 8 },
  grandPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.forest },
  grandPillText: { color: colors.white, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  grandMascots: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  levelBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999, backgroundColor: colors.sageTint },
  levelBadgeText: { color: colors.forest, fontSize: 11, fontWeight: '800' },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  subtitle: { fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 19 },
  bodyPad: { paddingHorizontal: 18, gap: 16 },
  scoreCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  bigStar: { fontSize: 34 },
  scoreMidRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 18, flexWrap: 'wrap' },
  percentText: { fontSize: 44, fontWeight: '800', color: colors.forest },
  correctSub: { fontSize: 12, fontWeight: '700', color: colors.muted },
  medalBox: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 20, alignItems: 'center' },
  medalText: { fontSize: 12, fontWeight: '800', marginTop: 3 },
  noMedalBox: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: colors.rose50, alignItems: 'center' },
  noMedalText: { fontSize: 11, fontWeight: '800', color: colors.rose700, marginTop: 2 },
  rewardsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.sageHairline,
  },
  pointsBadge: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.sageTint },
  pointsText: { color: colors.forest, fontSize: 12, fontWeight: '800' },
  coinsBadge: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.sandCard },
  coinsText: { color: colors.muted, fontSize: 12, fontWeight: '800' },
  btnStack: { gap: 10 },
  primaryBtn: {
    paddingVertical: 15,
    borderRadius: 999,
    backgroundColor: colors.forest,
    alignItems: 'center',
  },
  primaryBtnText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  secondaryRow: { flexDirection: 'row', gap: 10 },
  retryBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    alignItems: 'center',
  },
  retryText: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  mapBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 999,
    backgroundColor: colors.sagePill,
    alignItems: 'center',
  },
  mapBtnText: { color: colors.forest, fontSize: 13, fontWeight: '800' },
});
