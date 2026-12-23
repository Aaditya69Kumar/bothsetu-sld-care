import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DrawingCanvas, renderPolylineSegments } from './DrawingCanvas';
import { evaluateTracing, samplePolyline } from '../utils/geometryEvaluator';
import { colors } from '../../theme';

function getArrowAngleDeg(pts) {
  if (!pts || pts.length < 2) return 0;
  const p1 = pts[0];
  const p2 = pts[1];
  return (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
}

export function TracingCanvas({
  width = 360,
  height = 220,
  targetStrokes = [],
  corridorMode = false,
  connectDots = null,
  fixedStrokes = [],
  showStartDots = true,
  showArrows = true,
  showRuledLines = false,
  highlightStrokeIndex = null,
  strokes,
  onStrokesChange,
  disabled = false,
  soundEnabled = true,
  reduceAnimations = false,
  onSaveSnapshot = null,
  onDrawingActiveChange = null,
}) {
  const [demoPos, setDemoPos] = useState(null);
  const demoTimerRef = useRef(null);

  const liveEval = useMemo(() => {
    if (!strokes || strokes.length === 0 || targetStrokes.length === 0) {
      return { coverage: 0, passed: false };
    }
    return evaluateTracing(strokes, targetStrokes, corridorMode ? 24 : 20);
  }, [strokes, targetStrokes, corridorMode]);

  useEffect(() => {
    return () => {
      if (demoTimerRef.current) clearInterval(demoTimerRef.current);
    };
  }, [targetStrokes]);

  const startSlowDemo = () => {
    if (demoTimerRef.current) clearInterval(demoTimerRef.current);
    const allSamples = targetStrokes.flatMap((s) => samplePolyline(s, 7));
    if (allSamples.length === 0) return;

    let idx = 0;
    setDemoPos(allSamples[0]);
    demoTimerRef.current = setInterval(() => {
      idx += 1;
      if (idx >= allSamples.length) {
        clearInterval(demoTimerRef.current);
        setTimeout(() => setDemoPos(null), 500);
        return;
      }
      setDemoPos(allSamples[idx]);
    }, 45);
  };

  const renderOverlay = ({ scaleX, scaleY }) => (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Corridor Lane Walls */}
      {corridorMode &&
        targetStrokes.map((pts, idx) => (
          <React.Fragment key={`corridor-${idx}`}>
            {renderPolylineSegments(pts, '#E9D5FF', 48, scaleX, scaleY, `corr-out-${idx}`)}
            {renderPolylineSegments(pts, '#FFFFFF', 40, scaleX, scaleY, `corr-in-${idx}`)}
          </React.Fragment>
        ))}

      {/* Pre-drawn Fixed Strokes (Level 5 partial letters) */}
      {fixedStrokes.map((pts, idx) =>
        renderPolylineSegments(pts, '#7C3AED', 9, scaleX, scaleY, `fixed-${idx}`)
      )}

      {/* Dotted Target Guide Paths */}
      {targetStrokes.map((pts, idx) => {
        const isHighlighted = highlightStrokeIndex === idx;
        const dotColor = liveEval.passed ? '#10B981' : isHighlighted ? '#EC4899' : '#94A3B8';
        const dotSize = (isHighlighted ? 7 : 5) * ((scaleX + scaleY) / 2);
        const sampled = samplePolyline(pts, 11);
        return sampled.map((dot, dIdx) => (
          <View
            key={`guide-${idx}-${dIdx}`}
            style={{
              position: 'absolute',
              left: dot.x * scaleX - dotSize / 2,
              top: dot.y * scaleY - dotSize / 2,
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: dotColor,
              opacity: isHighlighted || liveEval.passed ? 0.95 : 0.72,
            }}
          />
        ));
      })}

      {/* Directional Arrowheads */}
      {showArrows &&
        targetStrokes.map((pts, idx) => {
          if (pts.length < 2) return null;
          const angle = getArrowAngleDeg(pts);
          const mx = ((pts[0].x + pts[1].x) / 2) * scaleX;
          const my = ((pts[0].y + pts[1].y) / 2) * scaleY;
          return (
            <View
              key={`arrow-${idx}`}
              style={{
                position: 'absolute',
                left: mx - 8,
                top: my - 9,
                width: 16,
                height: 18,
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ rotate: `${angle}deg` }],
              }}
            >
              <Text style={{ color: '#26533D', fontSize: 12, fontWeight: '900' }}>▶</Text>
            </View>
          );
        })}

      {/* Numbered Green Start Dots */}
      {showStartDots &&
        targetStrokes.map((pts, idx) => {
          if (pts.length === 0) return null;
          const start = pts[0];
          return (
            <View
              key={`start-${idx}`}
              style={{
                position: 'absolute',
                left: start.x * scaleX - 10,
                top: start.y * scaleY - 10,
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: '#26533D',
                borderWidth: 2,
                borderColor: '#FFFFFF',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900' }}>{idx + 1}</Text>
            </View>
          );
        })}

      {/* Finish Flag for Corridor */}
      {corridorMode && targetStrokes[0]?.length > 1 && (
        <View
          style={{
            position: 'absolute',
            left: targetStrokes[0][targetStrokes[0].length - 1].x * scaleX - 11,
            top: targetStrokes[0][targetStrokes[0].length - 1].y * scaleY - 11,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: '#F59E0B',
            borderWidth: 2,
            borderColor: '#FFFFFF',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>★</Text>
        </View>
      )}

      {/* Connect-the-Dots Numbered Targets */}
      {connectDots &&
        connectDots.map((dot, idx) => (
          <View
            key={`dot-${idx}`}
            style={{
              position: 'absolute',
              left: dot.x * scaleX - 12,
              top: dot.y * scaleY - 12,
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: idx === 0 ? '#26533D' : '#5A846B',
              borderWidth: 2,
              borderColor: '#FFFFFF',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>{dot.label}</Text>
          </View>
        ))}

      {/* Animated Slow Demo Dot */}
      {demoPos && !reduceAnimations && (
        <View
          style={{
            position: 'absolute',
            left: demoPos.x * scaleX - 11,
            top: demoPos.y * scaleY - 11,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: 'rgba(212, 154, 42, 0.25)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: '#D49A2A',
              borderWidth: 2,
              borderColor: '#FFFFFF',
            }}
          />
        </View>
      )}
    </View>
  );

  return (
    <View style={{ gap: 8 }}>
      {targetStrokes.length > 0 && (
        <View style={styles.topRow}>
          <View style={[styles.covBadge, liveEval.passed ? styles.covPass : styles.covIdle]}>
            <Text style={[styles.covText, liveEval.passed && { color: colors.emerald700 }]}>
              {liveEval.passed
                ? `✓ Path Traced: ${liveEval.coverage}% — Tap Check below!`
                : `Path Traced: ${liveEval.coverage}%`}
            </Text>
          </View>

          <TouchableOpacity onPress={startSlowDemo} style={styles.demoBtn}>
            <Text style={styles.demoBtnText}>👁 Watch Slow Guide</Text>
          </TouchableOpacity>
        </View>
      )}

      <DrawingCanvas
        width={width}
        height={height}
        strokes={strokes}
        onStrokesChange={onStrokesChange}
        showRuledLines={showRuledLines}
        disabled={disabled}
        soundEnabled={soundEnabled}
        renderOverlay={renderOverlay}
        onSaveSnapshot={onSaveSnapshot}
        onDrawingActiveChange={onDrawingActiveChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  covBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  covIdle: { backgroundColor: colors.sageTint },
  covPass: { backgroundColor: colors.emerald100 },
  covText: { fontSize: 11, fontWeight: '800', color: colors.forest },
  demoBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.creamPill,
  },
  demoBtnText: { fontSize: 11, fontWeight: '800', color: '#753D1B' },
});
