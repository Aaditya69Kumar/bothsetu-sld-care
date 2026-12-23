import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getLetterStrokes } from '../data/pathsAndLetters';
import { renderPolylineSegments } from './DrawingCanvas';
import { colors } from '../../theme';

export function LetterGuide({
  letter,
  activeStrokeIndex = 0,
  onSelectStroke,
  reduceAnimations = false,
}) {
  const strokes = getLetterStrokes(letter, { x: 25, y: 15, w: 90, h: 100 });
  const [animStep, setAnimStep] = useState(0);

  useEffect(() => {
    setAnimStep(0);
  }, [letter]);

  const playDemo = () => {
    setAnimStep(1);
    let current = 1;
    const interval = setInterval(() => {
      current += 1;
      if (current > strokes.length) {
        clearInterval(interval);
        setTimeout(() => setAnimStep(0), 600);
      } else {
        setAnimStep(current);
      }
    }, 650);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>STROKE GUIDE: {letter}</Text>
        {!reduceAnimations && (
          <TouchableOpacity onPress={playDemo} style={styles.demoBtn}>
            <Text style={styles.demoBtnText}>▶ Demo</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.previewBox}>
        {strokes.map((pts, idx) =>
          renderPolylineSegments(pts, '#CBD5E1', 6, 1, 1, `bg-${idx}`)
        )}
        {strokes.map((pts, idx) => {
          const active = animStep > 0 ? idx < animStep : idx === activeStrokeIndex;
          if (!active) return null;
          const strokeColor = idx === 0 ? '#7C3AED' : idx === 1 ? '#EC4899' : '#10B981';
          return renderPolylineSegments(pts, strokeColor, 7, 1, 1, `act-${idx}`);
        })}
        {strokes[activeStrokeIndex]?.[0] && (
          <View
            style={{
              position: 'absolute',
              left: strokes[activeStrokeIndex][0].x - 6,
              top: strokes[activeStrokeIndex][0].y - 6,
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: '#10B981',
              borderWidth: 2,
              borderColor: '#FFFFFF',
            }}
          />
        )}
      </View>

      <View style={styles.btnRow}>
        {strokes.map((_, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => onSelectStroke?.(idx)}
            style={[
              styles.strokeBtn,
              idx === activeStrokeIndex ? styles.strokeBtnActive : styles.strokeBtnIdle,
            ]}
          >
            <Text
              style={[
                styles.strokeBtnText,
                idx === activeStrokeIndex && { color: colors.white },
              ]}
            >
              Stroke {idx + 1}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.purple200,
    borderRadius: 22,
    padding: 14,
    alignItems: 'center',
    gap: 10,
  },
  header: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 11, fontWeight: '900', color: colors.purple700, letterSpacing: 0.5 },
  demoBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, backgroundColor: colors.purple100 },
  demoBtnText: { fontSize: 11, fontWeight: '900', color: colors.purple800 },
  previewBox: {
    width: 140,
    height: 130,
    borderRadius: 16,
    backgroundColor: colors.purple50,
    borderWidth: 1,
    borderColor: colors.purple100,
    position: 'relative',
    overflow: 'hidden',
  },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  strokeBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1 },
  strokeBtnActive: { backgroundColor: colors.purple600, borderColor: colors.purple600 },
  strokeBtnIdle: { backgroundColor: colors.purple50, borderColor: colors.purple200 },
  strokeBtnText: { fontSize: 11, fontWeight: '800', color: colors.purple700 },
});
