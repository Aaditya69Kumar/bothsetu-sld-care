import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRight,
  Bell,
  ChevronLeft,
  ClipboardCheck,
  Gamepad2,
  Heart,
  UserPlus,
} from 'lucide-react-native';
import { DEMO_CHILDREN, useStore } from '../store/useStore';
import { showAlert } from '../lib/alerts';
import { COLORS, resolveLocalAsset } from '../theme';
import BottomNav from './BottomNav';

export default function ChildProfileScreen() {
  const {
    children,
    selectedChildId,
    setScreen,
    goBack,
    setEditingChildId,
    setActiveNavTab,
    user,
    showOnboardingTour,
    setOnboardingStep,
  } = useStore();

  const child = children.find((c) => c.id === selectedChildId) || children[0];
  const isTourPreview = showOnboardingTour && !child;

  if (!child && !user.isGuest && !showOnboardingTour) {
    return (
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.topRow}>
            <Pressable onPress={goBack} style={styles.backBtn}>
              <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
            </Pressable>
            <Text style={styles.headerTitle}>Child Profile</Text>
          </View>
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <UserPlus size={28} color={COLORS.green} />
            </View>
            <Text style={styles.emptyTitle}>No Profile Selected</Text>
            <Text style={styles.emptyDesc}>
              Add a child profile to see their learning journey, support strategies, and screening history.
            </Text>
            <Pressable onPress={() => setScreen('add-child')} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>+ Add Child Profile</Text>
            </Pressable>
          </View>
        </ScrollView>
        <BottomNav />
      </View>
    );
  }

  const effectiveChild = child || DEMO_CHILDREN[0];

  const features = [
    {
      id: 'screening',
      title: 'Take Screening Test',
      desc: 'Explore learning strengths and areas of support.',
      bg: '#EBF7EE',
      color: COLORS.green,
      Icon: ClipboardCheck,
      onPress: () => {
        if (showOnboardingTour) setOnboardingStep(3);
        else setScreen('choose-test');
      },
    },
    {
      id: 'games',
      title: 'Exercise & Games',
      desc: 'Fun activities to build reading, writing and math skills.',
      bg: '#FCE4EC',
      color: COLORS.pink,
      Icon: Gamepad2,
      onPress: () => {
        if (showOnboardingTour) setOnboardingStep(5);
        else setScreen('exercise-games');
      },
    },
    {
      id: 'services',
      title: 'Services & Support',
      desc: 'Counselling, remedial tools and therapy support.',
      bg: '#E1F5FE',
      color: COLORS.blue,
      Icon: Heart,
      onPress: () => {
        setActiveNavTab('services');
        setScreen('services');
      },
    },
  ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.navBar}>
          <Pressable onPress={goBack} style={styles.backBtn}>
            <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
          <Text style={styles.headerTitle}>{effectiveChild.full_name}</Text>
          <View style={styles.navRight}>
            <Pressable
              onPress={() =>
                showAlert('Notifications', `No new notifications for ${effectiveChild.full_name}`)
              }
              style={{ padding: 6 }}
            >
              <Bell size={20} color={COLORS.green} strokeWidth={2.2} />
            </Pressable>
            <Pressable
              disabled={isTourPreview}
              onPress={() => {
                setEditingChildId(effectiveChild.id);
                setScreen('edit-child');
              }}
              style={[styles.editPill, isTourPreview && { opacity: 0.5 }]}
            >
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.avatarRing}>
            <Image
              source={resolveLocalAsset(effectiveChild.avatar_url)}
              style={styles.avatar}
              resizeMode="cover"
            />
          </View>
          <Text style={styles.childName}>{effectiveChild.full_name}</Text>
          <Text style={styles.childMeta}>
            Age {effectiveChild.age}  •  Class {effectiveChild.class_grade}
          </Text>
        </View>

        <View style={styles.featureList}>
          {features.map(({ id, title, desc, bg, color, Icon, onPress }) => (
            <Pressable key={id} onPress={onPress} style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: bg }]}>
                <Icon size={24} color={color} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featureTitle}>{title}</Text>
                <Text style={styles.featureDesc}>{desc}</Text>
              </View>
              <ArrowRight size={18} color="#94A3B8" strokeWidth={2} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 24 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  navBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  editPill: { backgroundColor: COLORS.creamBtn, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  editText: { color: COLORS.green, fontSize: 13, fontWeight: '600' },
  hero: { alignItems: 'center', paddingVertical: 14, marginBottom: 10 },
  avatarRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    padding: 5,
    backgroundColor: '#F3D8EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: { width: 102, height: 102, borderRadius: 51, backgroundColor: '#FFFFFF' },
  childName: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginTop: 12 },
  childMeta: { fontSize: 14.5, color: COLORS.textSecondary, marginTop: 2 },
  featureList: { gap: 14 },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featureIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  featureTitle: { fontSize: 16.5, fontWeight: '700', color: COLORS.text },
  featureDesc: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 3, lineHeight: 18 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 12,
    marginTop: 24,
  },
  emptyIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 19, fontWeight: '700', color: COLORS.text },
  emptyDesc: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  primaryBtn: { backgroundColor: COLORS.green, paddingHorizontal: 22, paddingVertical: 13, borderRadius: 999, width: '100%', alignItems: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '600' },
});
