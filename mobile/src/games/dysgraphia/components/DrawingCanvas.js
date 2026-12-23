import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { soundEngine } from '../../utils/soundEngine';
import { colors } from '../../theme';

const INK_COLORS = [
  { name: 'Forest', value: '#26533D' },
  { name: 'Charcoal', value: '#1E293B' },
  { name: 'Slate', value: '#475569' },
  { name: 'Teal', value: '#0F766E' },
];

const THICKNESS_OPTIONS = [
  { label: 'Fine', size: 4 },
  { label: 'Medium', size: 7 },
  { label: 'Thick', size: 11 },
];

export function renderPolylineSegments(points, color, strokeWidth, scaleX, scaleY, keyPrefix) {
  if (!points || points.length === 0) return null;
  const scaledW = Math.max(2, strokeWidth * ((scaleX + scaleY) / 2));

  if (points.length === 1) {
    const px = points[0].x * scaleX;
    const py = points[0].y * scaleY;
    return (
      <View
        key={`${keyPrefix}-dot`}
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: px - scaledW / 2,
          top: py - scaledW / 2,
          width: scaledW,
          height: scaledW,
          borderRadius: scaledW / 2,
          backgroundColor: color,
        }}
      />
    );
  }

  return points.map((pt, idx) => {
    const x = pt.x * scaleX;
    const y = pt.y * scaleY;
    const prev = idx > 0 ? points[idx - 1] : null;
    if (!prev) {
      return (
        <View
          key={`${keyPrefix}-cap-${idx}`}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: x - scaledW / 2,
            top: y - scaledW / 2,
            width: scaledW,
            height: scaledW,
            borderRadius: scaledW / 2,
            backgroundColor: color,
          }}
        />
      );
    }

    const px = prev.x * scaleX;
    const py = prev.y * scaleY;
    const dx = x - px;
    const dy = y - py;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    return (
      <React.Fragment key={`${keyPrefix}-seg-${idx}`}>
        {length > 0.5 && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: (px + x - length) / 2,
              top: (py + y - scaledW) / 2,
              width: length,
              height: scaledW,
              borderRadius: scaledW / 2,
              backgroundColor: color,
              transform: [{ rotate: `${angle}rad` }],
            }}
          />
        )}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: x - scaledW / 2,
            top: y - scaledW / 2,
            width: scaledW,
            height: scaledW,
            borderRadius: scaledW / 2,
            backgroundColor: color,
          }}
        />
      </React.Fragment>
    );
  });
}

function eraseAroundPoint(strokeList, erasePt, radius = 16) {
  const result = [];
  for (const stroke of strokeList) {
    if (!stroke || stroke.isEraser || !Array.isArray(stroke.points)) continue;
    let currentSegment = [];
    for (const pt of stroke.points) {
      if (Math.hypot(pt.x - erasePt.x, pt.y - erasePt.y) > radius) {
        currentSegment.push(pt);
      } else {
        if (currentSegment.length >= 2) {
          result.push({ ...stroke, points: currentSegment });
        }
        currentSegment = [];
      }
    }
    if (currentSegment.length >= 2) {
      result.push({ ...stroke, points: currentSegment });
    }
  }
  return result;
}

export function DrawingCanvas({
  width = 360,
  height = 220,
  strokes,
  onStrokesChange,
  showRuledLines = false,
  showTools = true,
  showColorPicker = false,
  showSaveReplay = true,
  initialThickness = 7,
  disabled = false,
  soundEnabled = true,
  renderOverlay = null,
  onSaveSnapshot = null,
  onDrawingActiveChange = null,
  canvasHeight = 230,
}) {
  const [boxLayout, setBoxLayout] = useState({ w: 340, h: canvasHeight });
  const [currentStroke, setCurrentStroke] = useState(null);
  const [redoStack, setRedoStack] = useState([]);
  const [tool, setTool] = useState('pen'); // 'pen' | 'eraser'
  const [penColor, setPenColor] = useState('#26533D');
  const [penSize, setPenSize] = useState(initialThickness);
  const [smoothAssist, setSmoothAssist] = useState(true);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayStrokes, setReplayStrokes] = useState(null);
  const [savedToast, setSavedToast] = useState(false);

  const replayTimerRef = useRef(null);
  const originRef = useRef({ x: 0, y: 0 });
  const canvasBoxRef = useRef(null);
  const stateRef = useRef({});
  stateRef.current = {
    strokes,
    onStrokesChange,
    disabled,
    isReplaying,
    tool,
    penColor,
    penSize,
    smoothAssist,
    boxLayout,
    width,
    height,
    currentStroke,
    onDrawingActiveChange,
  };

  useEffect(() => {
    return () => {
      if (replayTimerRef.current) clearInterval(replayTimerRef.current);
    };
  }, []);

  const toLogicalPoint = (nativeEvent) => {
    const st = stateRef.current;
    let lx = nativeEvent.locationX;
    let ly = nativeEvent.locationY;
    if (
      typeof nativeEvent.pageX === 'number' &&
      typeof nativeEvent.pageY === 'number' &&
      originRef.current.measured
    ) {
      lx = nativeEvent.pageX - originRef.current.x;
      ly = nativeEvent.pageY - originRef.current.y;
    }
    const clampedX = Math.max(0, Math.min(st.boxLayout.w, lx));
    const clampedY = Math.max(0, Math.min(st.boxLayout.h, ly));
    return {
      x: (clampedX / Math.max(1, st.boxLayout.w)) * st.width,
      y: (clampedY / Math.max(1, st.boxLayout.h)) * st.height,
    };
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !stateRef.current.disabled && !stateRef.current.isReplaying,
        onMoveShouldSetPanResponder: () => !stateRef.current.disabled && !stateRef.current.isReplaying,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          const st = stateRef.current;
          if (st.disabled || st.isReplaying) return;
          st.onDrawingActiveChange?.(true);
          if (canvasBoxRef.current?.measureInWindow) {
            canvasBoxRef.current.measureInWindow((wx, wy) => {
              if (typeof wx === 'number' && typeof wy === 'number') {
                originRef.current = { x: wx, y: wy, measured: true };
              }
            });
          }
          const pt = toLogicalPoint(e.nativeEvent);
          if (st.tool === 'eraser') {
            const erased = eraseAroundPoint(st.strokes, pt, Math.max(16, st.penSize * 2));
            if (erased.length !== st.strokes.length) {
              st.onStrokesChange(erased);
            }
            return;
          }
          const nextStroke = {
            points: [pt],
            color: st.penColor,
            size: st.penSize,
            isEraser: false,
          };
          stateRef.current.currentStroke = nextStroke;
          setCurrentStroke(nextStroke);
        },
        onPanResponderMove: (e) => {
          const st = stateRef.current;
          if (st.disabled || st.isReplaying) return;
          const rawPt = toLogicalPoint(e.nativeEvent);

          if (st.tool === 'eraser') {
            const erased = eraseAroundPoint(st.strokes, rawPt, Math.max(16, st.penSize * 2));
            st.onStrokesChange(erased);
            return;
          }

          const active = stateRef.current.currentStroke;
          if (!active) return;
          const last = active.points[active.points.length - 1];
          if (Math.hypot(rawPt.x - last.x, rawPt.y - last.y) < 1.5) return;

          const pt = st.smoothAssist
            ? {
                x: last.x * 0.35 + rawPt.x * 0.65,
                y: last.y * 0.35 + rawPt.y * 0.65,
              }
            : rawPt;

          const updated = { ...active, points: [...active.points, pt] };
          stateRef.current.currentStroke = updated;
          setCurrentStroke(updated);
        },
        onPanResponderRelease: () => {
          const st = stateRef.current;
          st.onDrawingActiveChange?.(false);
          const active = stateRef.current.currentStroke;
          if (!active) return;
          stateRef.current.currentStroke = null;
          setCurrentStroke(null);
          setRedoStack([]);
          st.onStrokesChange([...st.strokes, active]);
        },
        onPanResponderTerminate: () => {
          const st = stateRef.current;
          st.onDrawingActiveChange?.(false);
          const active = stateRef.current.currentStroke;
          if (active) {
            stateRef.current.currentStroke = null;
            setCurrentStroke(null);
            st.onStrokesChange([...st.strokes, active]);
          }
        },
      }),
    []
  );

  const handleUndo = () => {
    if (strokes.length === 0 || isReplaying) return;
    soundEngine.playClick(soundEnabled);
    const last = strokes[strokes.length - 1];
    setRedoStack((r) => [...r, last]);
    onStrokesChange(strokes.slice(0, -1));
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || isReplaying) return;
    soundEngine.playClick(soundEnabled);
    const restored = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    onStrokesChange([...strokes, restored]);
  };

  const handleClear = () => {
    if (isReplaying) return;
    soundEngine.playClick(soundEnabled);
    setRedoStack([]);
    onStrokesChange([]);
  };

  const handleReplay = () => {
    if (strokes.length === 0 || isReplaying) return;
    soundEngine.playPop(soundEnabled);
    setIsReplaying(true);

    let sIdx = 0;
    let pIdx = 1;
    setReplayStrokes([]);

    replayTimerRef.current = setInterval(() => {
      if (sIdx >= strokes.length) {
        clearInterval(replayTimerRef.current);
        setIsReplaying(false);
        setReplayStrokes(null);
        return;
      }
      const stroke = strokes[sIdx];
      const partial = { ...stroke, points: stroke.points.slice(0, pIdx + 1) };
      setReplayStrokes([...strokes.slice(0, sIdx), partial]);

      pIdx += 2;
      if (pIdx >= stroke.points.length) {
        sIdx += 1;
        pIdx = 1;
      }
    }, 28);
  };

  const handleSave = () => {
    if (strokes.length === 0) return;
    soundEngine.playPop(soundEnabled);
    onSaveSnapshot?.(strokes);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const scaleX = boxLayout.w / width;
  const scaleY = boxLayout.h / height;
  const renderedStrokes = replayStrokes || strokes;

  return (
    <View style={styles.wrap}>
      {showTools && (
        <View style={styles.toolbar}>
          <View style={styles.toolGroup}>
            <TouchableOpacity
              onPress={() => setTool('pen')}
              style={[styles.toolBtn, tool === 'pen' ? styles.toolPenActive : styles.toolIdle]}
            >
              <Text style={[styles.toolText, tool === 'pen' && { color: colors.white }]}>✏️ Pencil</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTool('eraser')}
              style={[styles.toolBtn, tool === 'eraser' ? styles.toolEraserActive : styles.toolIdle]}
            >
              <Text style={[styles.toolText, tool === 'eraser' && { color: colors.white }]}>🧽 Eraser</Text>
            </TouchableOpacity>

            <View style={styles.thicknessBox}>
              {THICKNESS_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.size}
                  onPress={() => {
                    setTool('pen');
                    setPenSize(opt.size);
                  }}
                  style={[
                    styles.thicknessDotBtn,
                    penSize === opt.size && tool === 'pen' && styles.thicknessActive,
                  ]}
                >
                  <View
                    style={{
                      width: opt.size + 2,
                      height: opt.size + 2,
                      borderRadius: (opt.size + 2) / 2,
                      backgroundColor: colors.purple800,
                    }}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {showColorPicker && (
              <View style={styles.colorRow}>
                {INK_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c.value}
                    onPress={() => {
                      setTool('pen');
                      setPenColor(c.value);
                    }}
                    style={[
                      styles.colorSwatch,
                      { backgroundColor: c.value },
                      penColor === c.value && tool === 'pen' && styles.colorSwatchActive,
                    ]}
                  />
                ))}
              </View>
            )}

            <TouchableOpacity
              onPress={() => setSmoothAssist((s) => !s)}
              style={[styles.smoothBtn, smoothAssist ? styles.smoothOn : styles.toolIdle]}
            >
              <Text style={[styles.smoothText, smoothAssist && { color: colors.emerald700 }]}>
                Smooth: {smoothAssist ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.toolGroup}>
            <TouchableOpacity
              onPress={handleUndo}
              disabled={strokes.length === 0 || isReplaying}
              style={[styles.actionBtn, (strokes.length === 0 || isReplaying) && { opacity: 0.4 }]}
            >
              <Text style={styles.actionText}>↩</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleRedo}
              disabled={redoStack.length === 0 || isReplaying}
              style={[styles.actionBtn, (redoStack.length === 0 || isReplaying) && { opacity: 0.4 }]}
            >
              <Text style={styles.actionText}>↪</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleClear}
              disabled={strokes.length === 0 || isReplaying}
              style={[styles.actionBtn, (strokes.length === 0 || isReplaying) && { opacity: 0.4 }]}
            >
              <Text style={[styles.actionText, { color: colors.rose600 }]}>🗑 Clear</Text>
            </TouchableOpacity>

            {showSaveReplay && (
              <>
                <TouchableOpacity
                  onPress={handleReplay}
                  disabled={strokes.length === 0 || isReplaying}
                  style={[styles.actionBtn, (strokes.length === 0 || isReplaying) && { opacity: 0.4 }]}
                >
                  <Text style={[styles.actionText, { color: colors.purple800 }]}>
                    ▶ {isReplaying ? 'Playing...' : 'Replay'}
                  </Text>
                </TouchableOpacity>
                {onSaveSnapshot && (
                  <TouchableOpacity
                    onPress={handleSave}
                    disabled={strokes.length === 0}
                    style={[
                      styles.saveBtn,
                      strokes.length === 0 && { opacity: 0.4 },
                    ]}
                  >
                    <Text style={styles.saveText}>{savedToast ? 'Saved!' : '🔖 Save'}</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      )}

      {/* Interactive Drawing Surface */}
      <View
        ref={canvasBoxRef}
        onLayout={(e) => {
          const { width: lw, height: lh } = e.nativeEvent.layout;
          if (lw > 0 && lh > 0) setBoxLayout({ w: lw, h: lh });
        }}
        style={[
          styles.canvasBoard,
          { height: canvasHeight },
          Platform.OS === 'web' && { touchAction: 'none', userSelect: 'none' },
        ]}
      >
        {/* Ruled Handwriting Lines */}
        {showRuledLines && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <View style={[styles.ruledLine, { top: boxLayout.h * 0.22, backgroundColor: '#93C5FD', height: 1.5 }]} />
            <View
              style={[
                styles.ruledLine,
                {
                  top: boxLayout.h * 0.48,
                  borderTopWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: '#C084FC',
                  backgroundColor: 'transparent',
                },
              ]}
            />
            <View style={[styles.ruledLine, { top: boxLayout.h * 0.74, backgroundColor: '#F472B6', height: 2 }]} />
            <View
              style={[
                styles.ruledLine,
                {
                  top: boxLayout.h * 0.9,
                  borderTopWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: '#E2E8F0',
                  backgroundColor: 'transparent',
                },
              ]}
            />
          </View>
        )}

        {/* Guide Overlay (dotted lines, arrows, start dots, slow demo) */}
        {renderOverlay ? (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {renderOverlay({ width, height, scaleX, scaleY })}
          </View>
        ) : null}

        {/* Drawn Strokes */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {renderedStrokes.map((s, idx) =>
            renderPolylineSegments(s.points, s.color || '#26533D', s.size || 7, scaleX, scaleY, `st-${idx}`)
          )}
          {currentStroke &&
            renderPolylineSegments(
              currentStroke.points,
              currentStroke.color || '#26533D',
              currentStroke.size || 7,
              scaleX,
              scaleY,
              'active'
            )}
        </View>

        {/* Top-Level Touch Catcher so locationX/Y is always relative to the board */}
        <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  toolbar: {
    backgroundColor: colors.purple50,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 18,
    padding: 10,
    gap: 8,
  },
  toolGroup: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  toolBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  toolPenActive: { backgroundColor: colors.forest, borderColor: colors.forest },
  toolEraserActive: { backgroundColor: colors.rose600, borderColor: colors.rose600 },
  toolIdle: { backgroundColor: colors.white, borderColor: colors.sageHairline },
  toolText: { fontSize: 11, fontWeight: '800', color: colors.ink },
  thicknessBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  thicknessDotBtn: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  thicknessActive: { backgroundColor: colors.sageTint, borderWidth: 1, borderColor: colors.forest },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 2 },
  colorSwatch: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.white },
  colorSwatchActive: { borderColor: colors.ink },
  smoothBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  smoothOn: { backgroundColor: colors.sageTint, borderColor: colors.sagePill },
  smoothText: { fontSize: 11, fontWeight: '800', color: colors.muted },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sageHairline,
  },
  actionText: { fontSize: 11, fontWeight: '700', color: colors.ink },
  saveBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.sageTint,
  },
  saveText: { fontSize: 11, fontWeight: '800', color: colors.forest },
  canvasBoard: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.sageHairline,
    overflow: 'hidden',
    position: 'relative',
  },
  ruledLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
});
