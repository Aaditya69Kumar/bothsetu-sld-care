import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import BodhSetuMark from './BodhSetuMark';

export default function HeaderLogo() {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <BodhSetuMark size={46} showTile />
      </View>
      <View>
        <Text style={styles.title}>Bodh Setu</Text>
        <Text style={styles.brandSub}>SLD CARE APP</Text>
        <Text style={styles.subtitle}>Bridging Learning with Care</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#B85D43',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#23525B',
    lineHeight: 21,
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#2A5C65',
    letterSpacing: 1.2,
    marginTop: 1,
  },
  subtitle: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#5C6E61',
    marginTop: 1,
  },
});
