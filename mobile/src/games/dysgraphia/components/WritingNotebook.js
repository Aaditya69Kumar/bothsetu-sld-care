import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DrawingCanvas } from './DrawingCanvas';
import { PastelSurface } from '../../components/PastelSurface';
import { colors } from '../../theme';

export function WritingNotebook({
  referenceText,
  helperClue,
  strokes,
  onStrokesChange,
  disabled = false,
  soundEnabled = true,
  onSaveSnapshot = null,
  onDrawingActiveChange = null,
  canvasHeight = 220,
}) {
  return (
    <PastelSurface colors={[colors.amber50, colors.white, colors.purple50]} style={styles.card}>
      <View style={styles.refCard}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.eyebrow}>📖 MODEL REFERENCE</Text>
          <Text style={styles.refText}>{referenceText}</Text>
          {helperClue ? <Text style={styles.clueText}>{helperClue}</Text> : null}
        </View>

        <View style={styles.legend}>
          <Text style={styles.legendText}>🔵 Sky Line (Top)</Text>
          <Text style={styles.legendText}>🟣 Midline (Dashed)</Text>
          <Text style={styles.legendText}>🩷 Baseline (Sit letters here)</Text>
        </View>
      </View>

      <DrawingCanvas
        width={480}
        height={220}
        strokes={strokes}
        onStrokesChange={onStrokesChange}
        showRuledLines={true}
        showTools={true}
        showColorPicker={true}
        showSaveReplay={true}
        disabled={disabled}
        soundEnabled={soundEnabled}
        onSaveSnapshot={onSaveSnapshot}
        onDrawingActiveChange={onDrawingActiveChange}
        canvasHeight={canvasHeight}
      />
    </PastelSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 24,
    padding: 14,
    gap: 12,
  },
  refCard: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple100,
    borderRadius: 18,
    padding: 13,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  eyebrow: { fontSize: 10, fontWeight: '900', color: colors.purple600, letterSpacing: 0.5 },
  refText: { fontSize: 24, fontWeight: '900', color: colors.slate900 },
  clueText: { fontSize: 11, fontWeight: '600', color: colors.slate500 },
  legend: {
    backgroundColor: colors.purple50,
    borderWidth: 1,
    borderColor: colors.purple100,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 2,
  },
  legendText: { fontSize: 10, fontWeight: '700', color: colors.slate600 },
});
