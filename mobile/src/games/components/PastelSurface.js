import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

/**
 * Cross-platform pastel gradient container.
 * Uses CSS linear-gradient on Web and layered soft pastel bands on native iOS/Android.
 */
export function PastelSurface({
  colors = ['#FAF9FD', '#F3E8FF', '#FDF2F8'],
  direction = 'vertical',
  style,
  children,
}) {
  const start = colors[0] || '#FAF9FD';
  const mid = colors[1] || start;
  const end = colors[2] || mid;

  if (Platform.OS === 'web') {
    const angle = direction === 'horizontal' ? '90deg' : direction === 'diagonal' ? '135deg' : '180deg';
    return (
      <View
        style={[
          style,
          {
            backgroundColor: start,
            backgroundImage: `linear-gradient(${angle}, ${start}, ${mid}, ${end})`,
          },
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <View style={[{ backgroundColor: start, overflow: 'hidden' }, style]}>
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: mid,
            opacity: 0.52,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.bottomGlow,
          {
            backgroundColor: end,
            opacity: 0.6,
          },
        ]}
      />
      {children}
    </View>
  );
}

/**
 * Cross-platform gradient pill/button surface matching Tailwind violet/purple/pink buttons.
 */
export function GradientFill({
  colors = ['#7C3AED', '#9333EA', '#EC4899'],
  style,
  children,
}) {
  const c0 = colors[0];
  const c1 = colors[1] || c0;
  const c2 = colors[2] || c1;

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          style,
          {
            backgroundColor: c1,
            backgroundImage: `linear-gradient(90deg, ${c0}, ${c1}, ${c2})`,
          },
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <View style={[{ backgroundColor: c1, overflow: 'hidden' }, style]}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '45%',
          backgroundColor: c0,
          opacity: 0.65,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: '45%',
          backgroundColor: c2,
          opacity: 0.65,
        }}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomGlow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '52%',
  },
});
