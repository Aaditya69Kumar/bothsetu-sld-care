import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Circle, Stop } from 'react-native-svg';
import { ArrowRight } from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { COLORS } from '../theme';
import BodhSetuMark from './BodhSetuMark';

let hasPlayedOpeningSplash = false;

export default function GetStartedScreen() {
  const { setScreen } = useStore();
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();
  const [containerSize, setContainerSize] = useState({ width: winW, height: winH });
  const skipLoading = hasPlayedOpeningSplash;
  const [isReady, setIsReady] = useState(skipLoading);

  const handleRootLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (
      width > 0 &&
      height > 0 &&
      (Math.abs(width - containerSize.width) > 1 ||
        Math.abs(height - containerSize.height) > 1)
    ) {
      setContainerSize({ width, height });
    }
  };

  const bgW = Math.max(1, containerSize.width || winW);
  const bgH = Math.max(1, containerSize.height || winH);
  const compact = bgH < 700 || bgW < 365;
  const ringScale = Math.min(1.06, Math.max(0.72, Math.min(bgW / 380, bgH / 780)));
  const outerSize = Math.round(248 * ringScale);
  const middleSize = Math.round(214 * ringScale);
  const emblemSize = Math.round(184 * ringScale);
  const markSize = Math.round(160 * ringScale);
  const glowRadius = Math.max(bgW, bgH) * 0.34;

  const logoScale = useRef(new Animated.Value(skipLoading ? 1 : 0.78)).current;
  const logoOpacity = useRef(new Animated.Value(skipLoading ? 1 : 0)).current;
  const floatY = useRef(new Animated.Value(0)).current;
  const haloPulse = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(skipLoading ? 1 : 0)).current;
  const textSlide = useRef(new Animated.Value(skipLoading ? 0 : 18)).current;
  const progress = useRef(new Animated.Value(skipLoading ? 1 : 0)).current;
  const loadingFade = useRef(new Animated.Value(skipLoading ? 0 : 1)).current;
  const ctaFade = useRef(new Animated.Value(skipLoading ? 1 : 0)).current;
  const ctaSlide = useRef(new Animated.Value(skipLoading ? 0 : 14)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, {
          toValue: -7,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(floatY, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ])
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(haloPulse, {
          toValue: 1,
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(haloPulse, {
          toValue: 0,
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ])
    );

    floatLoop.start();
    pulseLoop.start();

    if (!skipLoading) {
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 7,
          tension: 48,
          useNativeDriver: false,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 550,
          useNativeDriver: false,
        }),
        Animated.timing(textFade, {
          toValue: 1,
          duration: 650,
          delay: 180,
          useNativeDriver: false,
        }),
        Animated.timing(textSlide, {
          toValue: 0,
          duration: 650,
          delay: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]).start();

      Animated.timing(progress, {
        toValue: 1,
        duration: 2000,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (!finished) return;
        hasPlayedOpeningSplash = true;
        Animated.parallel([
          Animated.timing(loadingFade, {
            toValue: 0,
            duration: 260,
            useNativeDriver: false,
          }),
          Animated.timing(ctaFade, {
            toValue: 1,
            duration: 380,
            delay: 140,
            useNativeDriver: false,
          }),
          Animated.spring(ctaSlide, {
            toValue: 0,
            friction: 8,
            tension: 60,
            delay: 140,
            useNativeDriver: false,
          }),
        ]).start(() => setIsReady(true));
      });
    }

    return () => {
      floatLoop.stop();
      pulseLoop.stop();
    };
  }, [
    ctaFade,
    ctaSlide,
    floatY,
    haloPulse,
    loadingFade,
    logoOpacity,
    logoScale,
    progress,
    skipLoading,
    textFade,
    textSlide,
  ]);

  const outerRingScale = haloPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.05],
  });
  const outerRingOpacity = haloPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.7],
  });
  const innerRingScale = haloPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1.03],
  });
  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['4%', '100%'],
  });

  return (
    <View
      onLayout={handleRootLayout}
      style={[
        styles.root,
        {
          paddingHorizontal: Math.max(20, Math.round(bgW * 0.068)),
          paddingTop: insets.top + (compact ? 14 : 24),
          paddingBottom: Math.max(insets.bottom + 14, compact ? 22 : 30),
        },
      ]}
    >
      {/* Fullscreen Warm Peach -> Cream -> Teal Splash Gradient sized to screen */}
      <View pointerEvents="none" style={styles.bgLayer}>
        <Svg
          width={bgW}
          height={bgH}
          viewBox={`0 0 ${bgW} ${bgH}`}
        >
          <Defs>
            <LinearGradient id="openGrad" x1="0" y1="0" x2="0.82" y2="1">
              <Stop offset="0%" stopColor="#E69E8E" />
              <Stop offset="26%" stopColor="#F6D1B8" />
              <Stop offset="56%" stopColor="#FAF2E7" />
              <Stop offset="78%" stopColor="#D4E3DB" />
              <Stop offset="100%" stopColor="#5E8F8E" />
            </LinearGradient>
            <RadialGradient id="centerGlow" cx="50%" cy="43%" rx="48%" ry="34%">
              <Stop offset="0%" stopColor="#FFFBF7" stopOpacity="0.95" />
              <Stop offset="65%" stopColor="#FFF8F0" stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#FFF8F0" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={bgW} height={bgH} fill="url(#openGrad)" />
          <Circle cx={bgW / 2} cy={bgH * 0.42} r={glowRadius} fill="url(#centerGlow)" />
        </Svg>
      </View>

      {/* Center Hero with Pulsing Halos & Floating Bodh Setu Emblem */}
      <View style={styles.centerStage}>
        <View style={[styles.haloWrapper, { width: outerSize, height: outerSize }]}>
          <Animated.View
            style={[
              styles.outerRing,
              {
                width: outerSize,
                height: outerSize,
                borderRadius: outerSize / 2,
                opacity: outerRingOpacity,
                transform: [{ scale: outerRingScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.middleRing,
              {
                width: middleSize,
                height: middleSize,
                borderRadius: middleSize / 2,
                transform: [{ scale: innerRingScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.emblemArchCard,
              {
                width: emblemSize,
                height: emblemSize,
                borderRadius: emblemSize / 2,
                opacity: logoOpacity,
                transform: [{ scale: logoScale }, { translateY: floatY }],
              },
            ]}
          >
            <BodhSetuMark size={markSize} showTile={false} />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.brandBlock,
            {
              marginTop: compact ? 12 : 18,
              opacity: textFade,
              transform: [{ translateY: textSlide }],
            },
          ]}
        >
          <Text style={[styles.brandTitle, compact && { fontSize: 31, lineHeight: 37 }]}>
            Bodh Setu
          </Text>
          <Text style={[styles.brandApp, compact && { fontSize: 14 }]}>SLD CARE APP</Text>
          <Text style={[styles.brandDesc, compact && { fontSize: 12.5 }]}>
            Specific Learning Disabilities Support
          </Text>
        </Animated.View>
      </View>

      {/* Bottom Dynamic Slot: Loading... bar transitions smoothly into Get Started CTA */}
      <View style={styles.bottomSlot}>
        {!isReady ? (
          <Animated.View style={[styles.loadingWrap, { opacity: loadingFade }]}>
            <Text style={styles.loadingLabel}>Loading...</Text>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, { width: barWidth }]} />
            </View>
            <Text style={styles.tagline}>Bridging Learning with Care</Text>
          </Animated.View>
        ) : null}

        <Animated.View
          pointerEvents={isReady ? 'auto' : 'none'}
          style={[
            styles.ctaWrap,
            {
              opacity: ctaFade,
              transform: [{ translateY: ctaSlide }],
            },
          ]}
        >
          <Pressable
            onPress={() => setScreen('signup')}
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.92 }]}
          >
            <Text style={styles.ctaText}>Get Started</Text>
            <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.taglineCta}>Bridging Learning with Care</Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: '#FAF2E7',
    overflow: 'hidden',
  },
  bgLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    backgroundColor: 'rgba(255, 250, 245, 0.16)',
  },
  middleRing: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.72)',
    backgroundColor: 'rgba(255, 251, 246, 0.34)',
  },
  emblemArchCard: {
    backgroundColor: 'rgba(255, 251, 247, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5E4B',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  brandBlock: {
    alignItems: 'center',
    marginTop: 18,
  },
  brandTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#23525B',
    letterSpacing: -0.6,
    lineHeight: 42,
  },
  brandApp: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#275963',
    letterSpacing: 2.2,
    marginTop: 2,
  },
  brandDesc: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#465A54',
    marginTop: 7,
    textAlign: 'center',
  },
  bottomSlot: {
    height: 98,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  loadingWrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
    gap: 9,
  },
  loadingLabel: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  tagline: {
    fontSize: 12.5,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.94)',
    marginTop: 2,
  },
  ctaWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 10,
  },
  cta: {
    width: '100%',
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 15,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#1B3A2B',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  ctaText: {
    flex: 1,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '600',
    paddingLeft: 20,
  },
  taglineCta: {
    fontSize: 12.5,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.94)',
  },
});
