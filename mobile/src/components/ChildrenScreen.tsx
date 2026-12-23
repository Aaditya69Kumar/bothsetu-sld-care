import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, ChevronLeft, UserPlus } from 'lucide-react-native';
import { DEMO_CHILDREN, useStore } from '../store/useStore';
import { confirmAction } from '../lib/alerts';
import { COLORS, resolveLocalAsset } from '../theme';
import BottomNav from './BottomNav';

export default function ChildrenScreen() {
  const {
    children,
    setScreen,
    setSelectedChildId,
    setEditingChildId,
    deleteChild,
    user,
    goBack,
    showOnboardingTour,
    setOnboardingStep,
    completeOnboardingTour,
  } = useStore();

  const isTeacher = user.role === 'Teacher';
  const isTourPreview = showOnboardingTour && children.length === 0;
  const displayedChildren = isTourPreview ? [DEMO_CHILDREN[0]] : children;

  const handleViewProfile = (id: string) => {
    setSelectedChildId(id);
    if (showOnboardingTour) {
      setOnboardingStep(2);
      return;
    }
    setScreen('child-detail');
  };

  const handleEdit = (id: string) => {
    setEditingChildId(id);
    setSelectedChildId(id);
    setScreen('edit-child');
  };

  const handleDelete = (id: string, name: string) => {
    confirmAction(
      `Delete ${name}?`,
      `Are you sure you want to delete ${name}'s profile?`,
      () => deleteChild(id),
      'Delete'
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable onPress={goBack} style={styles.backBtn}>
            <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{isTeacher ? 'Students' : 'Children'}</Text>
            <Text style={styles.subtitle}>
              {isTeacher ? "Manage your students' profiles." : "Manage your children's profiles."}
            </Text>
          </View>
          <Pressable
            onPress={() =>
              showOnboardingTour ? completeOnboardingTour('add-child') : setScreen('add-child')
            }
            style={styles.addPill}
          >
            <Text style={styles.addPillText}>{isTeacher ? '+ Add student' : '+ Add child'}</Text>
          </Pressable>
        </View>

        {displayedChildren.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <UserPlus size={28} color={COLORS.green} strokeWidth={2.2} />
            </View>
            <Text style={styles.emptyTitle}>
              {isTeacher ? 'No students added yet' : 'No children added yet'}
            </Text>
            <Text style={styles.emptyDesc}>
              Add a profile to personalize screening tests, track progress, and unlock adaptive learning games.
            </Text>
            <Pressable onPress={() => setScreen('add-child')} style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>
                {isTeacher ? '+ Add Student Profile' : '+ Add Child Profile'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {displayedChildren.map((child) => (
              <View key={child.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Image
                    source={resolveLocalAsset(child.avatar_url)}
                    style={styles.avatar}
                    resizeMode="cover"
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{child.full_name}</Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.meta} numberOfLines={1}>
                        Age: {child.age} • Class: {child.class_grade}
                      </Text>
                      <Pressable
                        onPress={() => handleViewProfile(child.id)}
                        style={styles.viewLink}
                      >
                        <Text style={styles.viewLinkText}>View profile</Text>
                        <ArrowRight size={14} color={COLORS.green} strokeWidth={2.4} />
                      </Pressable>
                    </View>
                  </View>
                </View>

                <View style={styles.actions}>
                  <Pressable
                    onPress={() => handleEdit(child.id)}
                    disabled={isTourPreview}
                    style={[styles.editBtn, isTourPreview && { opacity: 0.5 }]}
                  >
                    <Text style={styles.editText}>Edit details</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(child.id, child.full_name)}
                    disabled={isTourPreview}
                    style={[styles.deleteBtn, isTourPreview && { opacity: 0.5 }]}
                  >
                    <Text style={styles.deleteText}>Delete profile</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 25, fontWeight: '700', color: COLORS.text },
  subtitle: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 1 },
  addPill: { backgroundColor: COLORS.creamBtn, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999 },
  addPillText: { color: COLORS.green, fontSize: 13, fontWeight: '600' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 19, fontWeight: '700', color: COLORS.text },
  emptyDesc: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  emptyBtn: { backgroundColor: COLORS.green, paddingHorizontal: 22, paddingVertical: 13, borderRadius: 999, marginTop: 4 },
  emptyBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '600' },
  list: { gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.creamBtn },
  name: { fontSize: 19, fontWeight: '700', color: COLORS.text },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  meta: { fontSize: 13.5, color: COLORS.textSecondary, flexShrink: 1 },
  viewLink: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 },
  viewLinkText: { color: COLORS.green, fontSize: 13.5, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 10 },
  editBtn: { flex: 1, backgroundColor: COLORS.greenLight, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  editText: { color: COLORS.green, fontSize: 13.5, fontWeight: '600' },
  deleteBtn: { flex: 1, backgroundColor: '#FCEEEB', paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  deleteText: { color: COLORS.terracotta, fontSize: 13.5, fontWeight: '600' },
});
