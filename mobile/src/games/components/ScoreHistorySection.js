import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatPlayedTime } from '../utils/backendSync';
import { cardShadow, colors } from '../theme';

export function ScoreHistorySection({
  attempts = [],
  title = 'Recent Play History',
  maxItems = 6,
  embedded = false,
}) {
  const rows = Array.isArray(attempts) ? attempts.slice(0, maxItems) : [];

  return (
    <View style={[embedded ? styles.embeddedCard : styles.card, !embedded && cardShadow]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.countPill}>
          <Text style={styles.countText}>
            {attempts.length} {attempts.length === 1 ? 'play' : 'plays'}
          </Text>
        </View>
      </View>

      {rows.length === 0 ? (
        <Text style={styles.emptyText}>
          No previous attempts yet. Complete a game to save scores here automatically.
        </Text>
      ) : (
        <View style={styles.list}>
          {rows.map((att, idx) => {
            const passed = Number(att.score || 0) >= 70;
            const metaParts = [formatPlayedTime(att.played_at)];
            if (att.difficulty) metaParts.push(att.difficulty);
            if (att.avg_seconds !== null && att.avg_seconds !== undefined) {
              metaParts.push(`${att.avg_seconds}s avg`);
            }
            return (
              <View
                key={att.id || `${att.level_or_game_id}_${idx}`}
                style={[styles.row, idx > 0 && styles.rowBorder]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.gameName} numberOfLines={1}>
                    {att.game_title || `Activity ${att.level_or_game_id}`}
                  </Text>
                  <Text style={styles.metaText}>{metaParts.join(' · ')}</Text>
                </View>

                <View style={styles.rightCluster}>
                  <Text style={styles.starsText}>
                    {[1, 2, 3].map((s) => (s <= (att.stars || 0) ? '★' : '☆')).join('')}
                  </Text>
                  <View
                    style={[
                      styles.scoreBadge,
                      { backgroundColor: passed ? colors.sagePill : colors.creamGold },
                    ]}
                  >
                    <Text
                      style={[
                        styles.scoreText,
                        { color: passed ? colors.forest : colors.amber800 },
                      ]}
                    >
                      {att.score}%
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  embeddedCard: {
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: { fontSize: 15, fontWeight: '800', color: colors.ink },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.sageTint,
  },
  countText: { fontSize: 11, fontWeight: '800', color: colors.forest },
  emptyText: { fontSize: 12, color: colors.muted, lineHeight: 17 },
  list: { gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 9,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.sageHairline,
  },
  gameName: { fontSize: 13, fontWeight: '800', color: colors.ink },
  metaText: { fontSize: 11, color: colors.muted, marginTop: 1 },
  rightCluster: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  starsText: { fontSize: 12, color: colors.amber500 },
  scoreBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  scoreText: { fontSize: 12, fontWeight: '800' },
});
