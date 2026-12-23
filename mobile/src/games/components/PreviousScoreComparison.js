import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export function PreviousScoreComparison({ percent, previousScore, previousBest }) {
  const hasPrev = previousScore !== null && previousScore !== undefined;
  const delta = hasPrev ? Math.round(percent - previousScore) : 0;
  const overallBest = hasPrev
    ? Math.max(percent, Number(previousBest ?? previousScore ?? 0))
    : percent;

  return (
    <View style={styles.wrap}>
      {hasPrev ? (
        <>
          <View style={styles.pill}>
            <Text style={styles.label}>Previous Score: </Text>
            <Text style={styles.value}>{previousScore}%</Text>
          </View>
          <View
            style={[
              styles.deltaPill,
              {
                backgroundColor:
                  delta > 0
                    ? colors.emerald100
                    : delta < 0
                    ? colors.creamGold
                    : colors.sageTint,
              },
            ]}
          >
            <Text
              style={[
                styles.deltaText,
                {
                  color:
                    delta > 0
                      ? colors.forest
                      : delta < 0
                      ? colors.amber800
                      : colors.muted,
                },
              ]}
            >
              {delta > 0 ? `+${delta}% vs prev` : delta < 0 ? `${delta}% vs prev` : 'Matched prev'}
            </Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.label}>Best: </Text>
            <Text style={styles.value}>{overallBest}%</Text>
          </View>
        </>
      ) : (
        <View style={styles.pill}>
          <Text style={styles.value}>First Attempt Saved · Best Score: {percent}%</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.purple50,
  },
  label: { fontSize: 11.5, fontWeight: '700', color: colors.muted },
  value: { fontSize: 11.5, fontWeight: '800', color: colors.ink },
  deltaPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  deltaText: { fontSize: 11, fontWeight: '800' },
});
