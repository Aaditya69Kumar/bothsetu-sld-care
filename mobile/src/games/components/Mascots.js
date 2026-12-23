import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

function useFloatAnim(active = true, amplitude = 6, duration = 1700) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) {
      anim.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: -amplitude,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, amplitude, duration, anim]);
  return anim;
}

export function BodhiOwl({ mood = 'happy', size = 96 }) {
  const isCelebrating = mood === 'celebrate';
  const translateY = useFloatAnim(true, isCelebrating ? 8 : 5, isCelebrating ? 520 : 1600);
  const s = size / 120;

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        transform: [{ translateY }],
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessibilityLabel="Bodhi Owl Mascot"
    >
      {/* Glow */}
      <View
        style={{
          position: 'absolute',
          width: 92 * s,
          height: 92 * s,
          borderRadius: 46 * s,
          backgroundColor: '#EDE9FE',
          opacity: 0.75,
          top: 16 * s,
        }}
      />
      {/* Explorer Hat */}
      <View
        style={{
          position: 'absolute',
          top: 15 * s,
          width: 46 * s,
          height: 14 * s,
          borderTopLeftRadius: 20 * s,
          borderTopRightRadius: 20 * s,
          backgroundColor: '#A855F7',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 26 * s,
          width: 60 * s,
          height: 7 * s,
          borderRadius: 3.5 * s,
          backgroundColor: '#7C3AED',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 17 * s,
          width: 8 * s,
          height: 8 * s,
          borderRadius: 4 * s,
          backgroundColor: '#FDE047',
        }}
      />
      {/* Wings */}
      <View
        style={{
          position: 'absolute',
          left: 14 * s,
          top: (isCelebrating ? 40 : 50) * s,
          width: 20 * s,
          height: 36 * s,
          borderRadius: 10 * s,
          backgroundColor: '#7C3AED',
          transform: [{ rotate: isCelebrating ? '-35deg' : '12deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 14 * s,
          top: (isCelebrating ? 40 : 50) * s,
          width: 20 * s,
          height: 36 * s,
          borderRadius: 10 * s,
          backgroundColor: '#7C3AED',
          transform: [{ rotate: isCelebrating ? '35deg' : '-12deg' }],
        }}
      />
      {/* Body */}
      <View
        style={{
          position: 'absolute',
          top: 32 * s,
          width: 68 * s,
          height: 72 * s,
          borderRadius: 34 * s,
          backgroundColor: '#8B5CF6',
          alignItems: 'center',
        }}
      >
        {/* Belly */}
        <View
          style={{
            position: 'absolute',
            top: 21 * s,
            width: 44 * s,
            height: 46 * s,
            borderRadius: 22 * s,
            backgroundColor: '#FAF5FF',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#C4B5FD', fontSize: 11 * s, fontWeight: '900', marginTop: 6 * s }}>
            ᴗ ᴗ{'\n'}  ᴗ
          </Text>
        </View>
      </View>
      {/* Eyes */}
      <View
        style={{
          position: 'absolute',
          top: 40 * s,
          left: 34 * s,
          width: 24 * s,
          height: 24 * s,
          borderRadius: 12 * s,
          backgroundColor: '#FFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ width: 12 * s, height: 12 * s, borderRadius: 6 * s, backgroundColor: '#1E1B4B' }}>
          <View style={{ width: 4 * s, height: 4 * s, borderRadius: 2 * s, backgroundColor: '#FFFFFF', marginLeft: 5 * s, marginTop: 2 * s }} />
        </View>
      </View>
      <View
        style={{
          position: 'absolute',
          top: 40 * s,
          right: 34 * s,
          width: 24 * s,
          height: 24 * s,
          borderRadius: 12 * s,
          backgroundColor: '#FFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ width: 12 * s, height: 12 * s, borderRadius: 6 * s, backgroundColor: '#1E1B4B' }}>
          <View style={{ width: 4 * s, height: 4 * s, borderRadius: 2 * s, backgroundColor: '#FFFFFF', marginLeft: 5 * s, marginTop: 2 * s }} />
        </View>
      </View>
      {/* Cheeks */}
      <View
        style={{
          position: 'absolute',
          top: 59 * s,
          left: 31 * s,
          width: 10 * s,
          height: 6 * s,
          borderRadius: 5 * s,
          backgroundColor: '#F9A8D4',
          opacity: 0.85,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 59 * s,
          right: 31 * s,
          width: 10 * s,
          height: 6 * s,
          borderRadius: 5 * s,
          backgroundColor: '#F9A8D4',
          opacity: 0.85,
        }}
      />
      {/* Beak */}
      <View
        style={{
          position: 'absolute',
          top: 58 * s,
          width: 0,
          height: 0,
          borderLeftWidth: 5 * s,
          borderRightWidth: 5 * s,
          borderTopWidth: 8 * s,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: '#FBBF24',
        }}
      />
      {/* Feet */}
      <View style={{ position: 'absolute', top: 101 * s, left: 41 * s, width: 10 * s, height: 5 * s, borderRadius: 2.5 * s, backgroundColor: '#F59E0B' }} />
      <View style={{ position: 'absolute', top: 101 * s, right: 41 * s, width: 10 * s, height: 5 * s, borderRadius: 2.5 * s, backgroundColor: '#F59E0B' }} />
    </Animated.View>
  );
}

export function PenciloMascot({ mood = 'happy', size = 80 }) {
  const isCelebrating = mood === 'celebrate';
  const translateY = useFloatAnim(true, isCelebrating ? 7 : 4, isCelebrating ? 500 : 1600);
  const s = size / 120;

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        transform: [{ translateY }],
        alignItems: 'center',
      }}
      accessibilityLabel="Pencilo Mascot"
    >
      <View
        style={{
          position: 'absolute',
          top: 16 * s,
          width: 92 * s,
          height: 92 * s,
          borderRadius: 46 * s,
          backgroundColor: '#F3E8FF',
          opacity: 0.85,
        }}
      />
      {/* Waving arms */}
      <View
        style={{
          position: 'absolute',
          left: 25 * s,
          top: 46 * s,
          width: 22 * s,
          height: 5 * s,
          borderRadius: 2.5 * s,
          backgroundColor: '#7C3AED',
          transform: [{ rotate: isCelebrating ? '35deg' : '24deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 25 * s,
          top: 46 * s,
          width: 22 * s,
          height: 5 * s,
          borderRadius: 2.5 * s,
          backgroundColor: '#7C3AED',
          transform: [{ rotate: isCelebrating ? '-35deg' : '-24deg' }],
        }}
      />
      {/* Eraser */}
      <View
        style={{
          position: 'absolute',
          top: 16 * s,
          width: 34 * s,
          height: 15 * s,
          borderTopLeftRadius: 8 * s,
          borderTopRightRadius: 8 * s,
          backgroundColor: '#F472B6',
        }}
      />
      {/* Ferrule */}
      <View
        style={{
          position: 'absolute',
          top: 29 * s,
          width: 34 * s,
          height: 7 * s,
          backgroundColor: '#CBD5E1',
        }}
      />
      {/* Body */}
      <View
        style={{
          position: 'absolute',
          top: 36 * s,
          width: 34 * s,
          height: 51 * s,
          backgroundColor: '#A855F7',
          alignItems: 'center',
        }}
      >
        <View style={{ position: 'absolute', width: 16 * s, top: 0, bottom: 0, backgroundColor: '#C084FC', opacity: 0.55 }} />
        <View style={{ flexDirection: 'row', gap: 5 * s, marginTop: 13 * s }}>
          <View style={{ width: 11 * s, height: 11 * s, borderRadius: 5.5 * s, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 5.5 * s, height: 5.5 * s, borderRadius: 3 * s, backgroundColor: '#1E1B4B' }} />
          </View>
          <View style={{ width: 11 * s, height: 11 * s, borderRadius: 5.5 * s, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 5.5 * s, height: 5.5 * s, borderRadius: 3 * s, backgroundColor: '#1E1B4B' }} />
          </View>
        </View>
        <View
          style={{
            marginTop: 5 * s,
            width: 14 * s,
            height: 7 * s,
            borderBottomLeftRadius: 7 * s,
            borderBottomRightRadius: 7 * s,
            borderBottomWidth: 3 * s,
            borderLeftWidth: 2 * s,
            borderRightWidth: 2 * s,
            borderColor: '#FFFFFF',
          }}
        />
      </View>
      {/* Wooden Tip */}
      <View
        style={{
          position: 'absolute',
          top: 87 * s,
          width: 0,
          height: 0,
          borderLeftWidth: 17 * s,
          borderRightWidth: 17 * s,
          borderTopWidth: 23 * s,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: '#FDE68A',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 102 * s,
          width: 0,
          height: 0,
          borderLeftWidth: 6 * s,
          borderRightWidth: 6 * s,
          borderTopWidth: 8 * s,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: '#334155',
        }}
      />
    </Animated.View>
  );
}

export function OctopusMascot({ speaking = false, size = 128 }) {
  const translateY = useFloatAnim(true, 5, 1500);
  const s = size / 130;

  return (
    <Animated.View style={{ width: size, height: size * 0.92, transform: [{ translateY }], alignItems: 'center' }}>
      {/* Tentacles */}
      <View style={{ position: 'absolute', bottom: 4 * s, flexDirection: 'row', gap: 8 * s }}>
        {[-16, -5, 5, 16].map((rot, idx) => (
          <View
            key={idx}
            style={{
              width: 12 * s,
              height: 36 * s,
              borderRadius: 6 * s,
              backgroundColor: idx === 0 || idx === 3 ? '#7E22CE' : '#9333EA',
              transform: [{ rotate: `${rot}deg` }],
            }}
          />
        ))}
      </View>
      {/* Head */}
      <View
        style={{
          position: 'absolute',
          top: 14 * s,
          width: 82 * s,
          height: 74 * s,
          borderRadius: 38 * s,
          backgroundColor: '#A855F7',
          alignItems: 'center',
        }}
      >
        <View style={{ position: 'absolute', top: 10 * s, left: 14 * s, width: 24 * s, height: 12 * s, borderRadius: 6 * s, backgroundColor: '#C084FC', opacity: 0.55 }} />
        <View style={{ flexDirection: 'row', gap: 12 * s, marginTop: 22 * s }}>
          <View style={{ width: 20 * s, height: 20 * s, borderRadius: 10 * s, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 10 * s, height: 10 * s, borderRadius: 5 * s, backgroundColor: '#1E1B4B' }}>
              <View style={{ width: 3.5 * s, height: 3.5 * s, borderRadius: 2 * s, backgroundColor: '#FFFFFF', marginLeft: 4 * s, marginTop: 1.5 * s }} />
            </View>
          </View>
          <View style={{ width: 20 * s, height: 20 * s, borderRadius: 10 * s, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 10 * s, height: 10 * s, borderRadius: 5 * s, backgroundColor: '#1E1B4B' }}>
              <View style={{ width: 3.5 * s, height: 3.5 * s, borderRadius: 2 * s, backgroundColor: '#FFFFFF', marginLeft: 4 * s, marginTop: 1.5 * s }} />
            </View>
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 58 * s, marginTop: 2 * s }}>
          <View style={{ width: 11 * s, height: 6 * s, borderRadius: 4 * s, backgroundColor: '#F472B6', opacity: 0.8 }} />
          <View style={{ width: 11 * s, height: 6 * s, borderRadius: 4 * s, backgroundColor: '#F472B6', opacity: 0.8 }} />
        </View>
        {speaking ? (
          <View style={{ width: 16 * s, height: 12 * s, borderRadius: 8 * s, backgroundColor: '#3B0764', marginTop: 1 * s }} />
        ) : (
          <View
            style={{
              width: 20 * s,
              height: 9 * s,
              borderBottomLeftRadius: 10 * s,
              borderBottomRightRadius: 10 * s,
              borderBottomWidth: 3.5 * s,
              borderLeftWidth: 2 * s,
              borderRightWidth: 2 * s,
              borderColor: '#3B0764',
            }}
          />
        )}
      </View>
    </Animated.View>
  );
}

export function VolcanoExplorer({ hopping = false, size = 56 }) {
  const translateY = useFloatAnim(true, hopping ? 7 : 3, hopping ? 350 : 1400);
  const s = size / 110;
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY }], alignItems: 'center' }}>
      <View style={{ position: 'absolute', top: 6 * s, width: 92 * s, height: 92 * s, borderRadius: 46 * s, backgroundColor: '#FFEDD5', opacity: 0.75 }} />
      <View style={{ position: 'absolute', top: 18 * s, width: 34 * s, height: 14 * s, borderTopLeftRadius: 14 * s, borderTopRightRadius: 14 * s, backgroundColor: '#F59E0B' }} />
      <View style={{ position: 'absolute', top: 27 * s, width: 52 * s, height: 8 * s, borderRadius: 4 * s, backgroundColor: '#D97706' }} />
      <View style={{ position: 'absolute', top: 30 * s, width: 36 * s, height: 36 * s, borderRadius: 18 * s, backgroundColor: '#FDBA74', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 10 * s }}>
          <View style={{ width: 6 * s, height: 6 * s, borderRadius: 3 * s, backgroundColor: '#1E293B' }} />
          <View style={{ width: 6 * s, height: 6 * s, borderRadius: 3 * s, backgroundColor: '#1E293B' }} />
        </View>
      </View>
      <View style={{ position: 'absolute', top: 64 * s, width: 36 * s, height: 28 * s, borderRadius: 10 * s, backgroundColor: '#EA580C', alignItems: 'center' }}>
        <View style={{ width: 12 * s, height: 28 * s, backgroundColor: '#FACC15', opacity: 0.85 }} />
      </View>
      <View style={{ position: 'absolute', top: 92 * s, flexDirection: 'row', gap: 8 * s }}>
        <View style={{ width: 14 * s, height: 9 * s, borderRadius: 4.5 * s, backgroundColor: '#78350F' }} />
        <View style={{ width: 14 * s, height: 9 * s, borderRadius: 4.5 * s, backgroundColor: '#78350F' }} />
      </View>
    </Animated.View>
  );
}

export function ChefMascot({ size = 80 }) {
  const translateY = useFloatAnim(true, 4, 1600);
  const s = size / 120;
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY }], alignItems: 'center' }}>
      {/* Chef Hat */}
      <View style={{ position: 'absolute', top: 10 * s, flexDirection: 'row', alignItems: 'flex-end' }}>
        <View style={{ width: 22 * s, height: 22 * s, borderRadius: 11 * s, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E2E8F0', marginRight: -6 * s }} />
        <View style={{ width: 28 * s, height: 28 * s, borderRadius: 14 * s, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E2E8F0', zIndex: 2 }} />
        <View style={{ width: 22 * s, height: 22 * s, borderRadius: 11 * s, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E2E8F0', marginLeft: -6 * s }} />
      </View>
      <View style={{ position: 'absolute', top: 34 * s, width: 44 * s, height: 12 * s, borderRadius: 4 * s, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E2E8F0', zIndex: 3 }} />
      {/* Ears */}
      <View style={{ position: 'absolute', top: 42 * s, left: 30 * s, width: 16 * s, height: 16 * s, borderRadius: 8 * s, backgroundColor: '#D97706' }} />
      <View style={{ position: 'absolute', top: 42 * s, right: 30 * s, width: 16 * s, height: 16 * s, borderRadius: 8 * s, backgroundColor: '#D97706' }} />
      {/* Face */}
      <View style={{ position: 'absolute', top: 40 * s, width: 48 * s, height: 46 * s, borderRadius: 24 * s, backgroundColor: '#F59E0B', alignItems: 'center', zIndex: 2 }}>
        <View style={{ flexDirection: 'row', gap: 14 * s, marginTop: 15 * s }}>
          <View style={{ width: 7 * s, height: 7 * s, borderRadius: 3.5 * s, backgroundColor: '#1E293B' }} />
          <View style={{ width: 7 * s, height: 7 * s, borderRadius: 3.5 * s, backgroundColor: '#1E293B' }} />
        </View>
        <View style={{ width: 24 * s, height: 16 * s, borderRadius: 10 * s, backgroundColor: '#FEF3C7', marginTop: 2 * s, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 8 * s, height: 5 * s, borderRadius: 3 * s, backgroundColor: '#78350F' }} />
        </View>
      </View>
      {/* Apron */}
      <View style={{ position: 'absolute', top: 84 * s, width: 44 * s, height: 26 * s, borderRadius: 10 * s, backgroundColor: '#FFF', borderWidth: 3, borderColor: '#F472B6' }} />
    </Animated.View>
  );
}

export function BeachCrab({ word, selected, state = 'idle', onPress }) {
  const borderStyle =
    state === 'correct'
      ? { borderColor: '#26533D', backgroundColor: '#EEF6ED', borderWidth: 2 }
      : state === 'wrong'
      ? { borderColor: '#DF9EA9', backgroundColor: '#FCF3F4', borderWidth: 1.5 }
      : selected
      ? { borderColor: '#26533D', backgroundColor: '#F3F7F0', borderWidth: 2 }
      : { borderColor: '#E1E8DC', backgroundColor: '#FFFFFF', borderWidth: 1.5 };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.crabCard, borderStyle]}
    >
      <View style={styles.crabWordBadge}>
        <Text style={styles.crabWordText}>{word}</Text>
      </View>
      {/* Crab Graphic */}
      <View style={{ width: 88, height: 58, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 68, marginBottom: -4 }}>
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#F43F5E' }} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E11D48', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: '#0F172A' }} />
            </View>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E11D48', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: '#0F172A' }} />
            </View>
          </View>
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#F43F5E' }} />
        </View>
        <View style={{ width: 58, height: 34, borderRadius: 19, backgroundColor: '#FB7185', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 38, height: 18, borderRadius: 10, backgroundColor: '#FDA4AF', opacity: 0.6 }} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function ParachuteCard({ word, colorIdx = 0, state = 'idle', onPress }) {
  const canopies = [
    ['#A855F7', '#F472B6'],
    ['#38BDF8', '#818CF8'],
    ['#F59E0B', '#FB7185'],
    ['#34D399', '#38BDF8'],
  ];
  const [c1, c2] = canopies[colorIdx % canopies.length];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.parachuteWrap, state === 'wrong' && { opacity: 0.65 }]}
    >
      {/* Canopy */}
      <View style={[styles.canopyOuter, { backgroundColor: c1 }]}>
        <View style={[styles.canopyInner, { backgroundColor: c2 }]} />
      </View>
      {/* Strings */}
      <View style={styles.parachuteStrings}>
        <View style={[styles.pString, { transform: [{ rotate: '-20deg' }] }]} />
        <View style={styles.pString} />
        <View style={[styles.pString, { transform: [{ rotate: '20deg' }] }]} />
      </View>
      {/* Basket Banner */}
      <View
        style={[
          styles.parachuteBasket,
          state === 'correct'
            ? { backgroundColor: '#10B981', borderColor: '#A7F3D0' }
            : state === 'wrong'
            ? { backgroundColor: '#FFE4E6', borderColor: '#FDA4AF' }
            : { backgroundColor: '#FFFFFF', borderColor: '#E1E8DC' },
        ]}
      >
        <Text
          style={[
            styles.parachuteWord,
            state === 'correct' && { color: '#FFFFFF' },
            state === 'wrong' && { color: '#BE123C' },
          ]}
        >
          {word}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export function TreasureChest({ open = true, size = 80 }) {
  const s = size / 120;
  return (
    <View style={{ width: size, height: size * 0.86, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View style={{ width: 92 * s, height: 14 * s, borderRadius: 7 * s, backgroundColor: '#DDD6FE', position: 'absolute', bottom: 0 }} />
      {/* Lid */}
      <View
        style={{
          position: 'absolute',
          top: (open ? 8 : 20) * s,
          width: 84 * s,
          height: 30 * s,
          borderTopLeftRadius: 24 * s,
          borderTopRightRadius: 24 * s,
          backgroundColor: '#B45309',
          borderWidth: 3,
          borderColor: '#F59E0B',
        }}
      />
      {/* Gold & Gems */}
      {open && (
        <View
          style={{
            position: 'absolute',
            top: 34 * s,
            width: 76 * s,
            height: 18 * s,
            borderRadius: 9 * s,
            backgroundColor: '#FDE047',
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'center',
            zIndex: 2,
          }}
        >
          <View style={{ width: 9 * s, height: 9 * s, borderRadius: 4.5 * s, backgroundColor: '#A855F7' }} />
          <View style={{ width: 10 * s, height: 10 * s, borderRadius: 5 * s, backgroundColor: '#EC4899' }} />
          <View style={{ width: 9 * s, height: 9 * s, borderRadius: 4.5 * s, backgroundColor: '#38BDF8' }} />
        </View>
      )}
      {/* Base */}
      <View
        style={{
          width: 84 * s,
          height: 44 * s,
          borderRadius: 10 * s,
          backgroundColor: '#92400E',
          borderWidth: 3,
          borderColor: '#F59E0B',
          marginBottom: 6 * s,
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 3,
        }}
      >
        <View style={{ width: 18 * s, height: 20 * s, borderRadius: 4 * s, backgroundColor: '#FBBF24', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 6 * s, height: 6 * s, borderRadius: 3 * s, backgroundColor: '#78350F' }} />
        </View>
      </View>
    </View>
  );
}

export function StoryIllustration({ type }) {
  if (type === 'forest') {
    return (
      <View style={[styles.storyBox, { backgroundColor: '#234B38' }]}>
        <View style={{ position: 'absolute', top: 14, right: 20, width: 26, height: 26, borderRadius: 13, backgroundColor: '#FDF2D6' }} />
        <Text style={{ fontSize: 38 }}>🌲✨🌲</Text>
        <Text style={{ color: '#FAF5EE', fontSize: 12, fontWeight: '800', marginTop: 6 }}>
          Moonlit Oak Forest
        </Text>
      </View>
    );
  }
  if (type === 'lantern') {
    return (
      <View style={[styles.storyBox, { backgroundColor: '#2B5440' }]}>
        <View style={{ position: 'absolute', width: 78, height: 78, borderRadius: 39, backgroundColor: '#FDF2D6', opacity: 0.18 }} />
        <Text style={{ fontSize: 40 }}>🏮🦔</Text>
        <Text style={{ color: '#FAF5EE', fontSize: 12, fontWeight: '800', marginTop: 6 }}>
          The Golden Lantern
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.storyBox, { backgroundColor: '#375B4B' }]}>
      <Text style={{ fontSize: 40 }}>🦉🍓🦔</Text>
      <Text style={{ color: '#FAF5EE', fontSize: 12, fontWeight: '800', marginTop: 6 }}>
        Woodland Friends
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  crabCard: {
    borderRadius: 24,
    padding: 12,
    alignItems: 'center',
    width: '47%',
    minWidth: 132,
  },
  crabWordBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F3F7F0',
    marginBottom: 8,
  },
  crabWordText: {
    color: '#1A241E',
    fontWeight: '800',
    fontSize: 18,
    letterSpacing: 0.3,
  },
  parachuteWrap: {
    alignItems: 'center',
    width: '47%',
    minWidth: 126,
  },
  canopyOuter: {
    width: 92,
    height: 44,
    borderTopLeftRadius: 46,
    borderTopRightRadius: 46,
    alignItems: 'center',
    overflow: 'hidden',
  },
  canopyInner: {
    width: 42,
    height: 44,
    borderTopLeftRadius: 21,
    borderTopRightRadius: 21,
  },
  parachuteStrings: {
    flexDirection: 'row',
    gap: 18,
    height: 20,
    alignItems: 'center',
  },
  pString: {
    width: 2,
    height: 22,
    backgroundColor: '#64748B',
  },
  parachuteBasket: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 2,
    minWidth: 96,
    alignItems: 'center',
  },
  parachuteWord: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
  },
  storyBox: {
    width: '100%',
    height: 126,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
