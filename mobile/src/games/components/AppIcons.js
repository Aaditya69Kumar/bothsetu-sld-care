import React from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * Pure React Native outline icon components (Web + iOS + Android, no SVG dependency).
 */

export function HomeIcon({ color = '#5D6860', size = 22 }) {
  const s = size / 24;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Roof */}
      <View
        style={{
          position: 'absolute',
          top: 4 * s,
          width: 13.5 * s,
          height: 13.5 * s,
          borderTopWidth: 2 * s,
          borderLeftWidth: 2 * s,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          borderTopLeftRadius: 2 * s,
        }}
      />
      {/* House Base */}
      <View
        style={{
          position: 'absolute',
          bottom: 3.2 * s,
          width: 14 * s,
          height: 10.5 * s,
          borderLeftWidth: 2 * s,
          borderRightWidth: 2 * s,
          borderBottomWidth: 2 * s,
          borderColor: color,
          borderBottomLeftRadius: 2.5 * s,
          borderBottomRightRadius: 2.5 * s,
          alignItems: 'center',
          justifyContent: 'flex-end',
        }}
      >
        {/* Doorway */}
        <View
          style={{
            width: 5 * s,
            height: 6 * s,
            borderTopWidth: 1.8 * s,
            borderLeftWidth: 1.8 * s,
            borderRightWidth: 1.8 * s,
            borderColor: color,
            borderTopLeftRadius: 1.5 * s,
            borderTopRightRadius: 1.5 * s,
          }}
        />
      </View>
    </View>
  );
}

export function ChildrenIcon({ color = '#5D6860', size = 22 }) {
  const s = size / 24;
  return (
    <View style={{ width: size, height: size }}>
      {/* Main child head */}
      <View
        style={{
          position: 'absolute',
          left: 4 * s,
          top: 4 * s,
          width: 8 * s,
          height: 8 * s,
          borderRadius: 4 * s,
          borderWidth: 1.9 * s,
          borderColor: color,
        }}
      />
      {/* Main child shoulders arc */}
      <View
        style={{
          position: 'absolute',
          left: 2 * s,
          bottom: 3 * s,
          width: 12 * s,
          height: 7.2 * s,
          borderTopLeftRadius: 6 * s,
          borderTopRightRadius: 6 * s,
          borderTopWidth: 1.9 * s,
          borderLeftWidth: 1.9 * s,
          borderRightWidth: 1.9 * s,
          borderColor: color,
        }}
      />
      {/* Companion smaller child head */}
      <View
        style={{
          position: 'absolute',
          right: 4 * s,
          top: 6.5 * s,
          width: 6.4 * s,
          height: 6.4 * s,
          borderRadius: 3.2 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
        }}
      />
      {/* Companion child shoulder */}
      <View
        style={{
          position: 'absolute',
          right: 2.2 * s,
          bottom: 3 * s,
          width: 7.5 * s,
          height: 5.5 * s,
          borderTopRightRadius: 5 * s,
          borderTopWidth: 1.8 * s,
          borderRightWidth: 1.8 * s,
          borderColor: color,
        }}
      />
    </View>
  );
}

export function ServicesIcon({ color = '#5D6860', size = 22 }) {
  const s = size / 24;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Leaf outline */}
      <View
        style={{
          width: 14.5 * s,
          height: 14.5 * s,
          borderWidth: 1.9 * s,
          borderColor: color,
          borderTopLeftRadius: 2 * s,
          borderTopRightRadius: 12 * s,
          borderBottomLeftRadius: 12 * s,
          borderBottomRightRadius: 2 * s,
          transform: [{ rotate: '-6deg' }],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 12 * s,
            height: 1.7 * s,
            borderRadius: 1 * s,
            backgroundColor: color,
            transform: [{ rotate: '-45deg' }],
          }}
        />
      </View>
    </View>
  );
}

export function MoreIcon({ color = '#5D6860', size = 22 }) {
  const s = size / 24;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4 * s,
      }}
    >
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            width: 15.5 * s,
            height: 2 * s,
            borderRadius: 1 * s,
            backgroundColor: color,
          }}
        />
      ))}
    </View>
  );
}

export function BookIcon({ color = '#26533D', size = 22 }) {
  const s = size / 24;
  return (
    <View
      style={{
        width: size,
        height: size,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 9 * s,
          height: 13.5 * s,
          borderWidth: 1.8 * s,
          borderRightWidth: 1 * s,
          borderColor: color,
          borderTopLeftRadius: 3 * s,
          borderBottomLeftRadius: 2 * s,
        }}
      />
      <View
        style={{
          width: 9 * s,
          height: 13.5 * s,
          borderWidth: 1.8 * s,
          borderLeftWidth: 1 * s,
          borderColor: color,
          borderTopRightRadius: 3 * s,
          borderBottomRightRadius: 2 * s,
        }}
      />
    </View>
  );
}

export function PencilIcon({ color = '#26533D', size = 22 }) {
  const s = size / 24;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          transform: [{ rotate: '-45deg' }],
        }}
      >
        <View
          style={{
            width: 0,
            height: 0,
            borderTopWidth: 3.3 * s,
            borderBottomWidth: 3.3 * s,
            borderRightWidth: 4.5 * s,
            borderTopColor: 'transparent',
            borderBottomColor: 'transparent',
            borderRightColor: color,
          }}
        />
        <View
          style={{
            width: 11 * s,
            height: 6.4 * s,
            borderWidth: 1.7 * s,
            borderColor: color,
            borderTopRightRadius: 2 * s,
            borderBottomRightRadius: 2 * s,
          }}
        />
      </View>
    </View>
  );
}

export function CalculatorIcon({ color = '#26533D', size = 22 }) {
  const s = size / 24;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 14.5 * s,
          height: 17.5 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          borderRadius: 3.5 * s,
          padding: 2 * s,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            width: '100%',
            height: 3.2 * s,
            borderRadius: 1 * s,
            borderWidth: 1.3 * s,
            borderColor: color,
          }}
        />
        <View style={styles.calcGrid}>
          {[0, 1, 2, 3].map((idx) => (
            <View
              key={idx}
              style={{
                width: 2.3 * s,
                height: 2.3 * s,
                borderRadius: 1.2 * s,
                backgroundColor: color,
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

export function ChevronRightIcon({ color = '#4A574E', size = 16 }) {
  const s = size / 16;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 7 * s,
          height: 7 * s,
          borderTopWidth: 2 * s,
          borderRightWidth: 2 * s,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginLeft: -2 * s,
        }}
      />
    </View>
  );
}

export function ChevronLeftIcon({ color = '#26533D', size = 16 }) {
  const s = size / 16;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 7 * s,
          height: 7 * s,
          borderBottomWidth: 2 * s,
          borderLeftWidth: 2 * s,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginRight: -2 * s,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  calcGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 2,
  },
});
