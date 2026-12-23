import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Home, Leaf, Menu, Users } from 'lucide-react-native';
import { NavTab, useStore } from '../store/useStore';
import { COLORS } from '../theme';

const NAV_ITEMS: { id: NavTab; label: string; Icon: React.ComponentType<any> }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'children', label: 'Children', Icon: Users },
  { id: 'services', label: 'Services', Icon: Leaf },
  { id: 'more', label: 'More', Icon: Menu },
];

export default function BottomNav() {
  const { activeNavTab, setActiveNavTab, showOnboardingTour, setOnboardingStep } = useStore();

  return (
    <View style={styles.wrapper}>
      <View style={styles.bar}>
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeNavTab === id;
          return (
            <Pressable
              key={id}
              onPress={() => {
                if (showOnboardingTour && id === 'home') {
                  setOnboardingStep(0);
                  return;
                }
                if (showOnboardingTour && id === 'children') {
                  setOnboardingStep(1);
                  return;
                }
                setActiveNavTab(id);
              }}
              style={[styles.item, active && styles.itemActive]}
            >
              <Icon
                size={20}
                color={active ? '#FFFFFF' : '#5C6B61'}
                strokeWidth={active ? 2.4 : 1.9}
              />
              <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    paddingTop: 6,
    backgroundColor: 'rgba(250, 245, 237, 0.96)',
  },
  bar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E9EFE6',
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 22,
  },
  itemActive: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#5C6B61',
    marginTop: 2,
  },
  labelActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
