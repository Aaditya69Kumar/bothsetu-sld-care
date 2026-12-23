import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Puzzle,
  UserPlus,
  X,
} from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { COLORS } from '../theme';
import AppModal from './AppModal';
import BottomNav from './BottomNav';

const TESTS = [
  {
    id: 'all-in-one',
    title: 'All-in-One Test',
    description: 'Covers reading, writing and mathematics.',
    Icon: Puzzle,
    bgColor: '#E5ECD9',
  },
  {
    id: 'dyslexia',
    title: 'Dyslexia Test',
    description: 'Reading, spelling and word recognition.',
    Icon: BookOpen,
    bgColor: '#E2EDF2',
  },
  {
    id: 'dysgraphia',
    title: 'Dysgraphia Test',
    description: 'Handwriting, letter formation and written expression.',
    Icon: Pencil,
    bgColor: '#F3E3E6',
  },
  {
    id: 'dyscalculia',
    title: 'Dyscalculia Test',
    description: 'Number sense and mathematical skills.',
    Icon: Calculator,
    bgColor: '#F4EBD2',
  },
];

export default function ChooseTestScreen() {
  const {
    setScreen,
    goBack,
    setSelectedTestType,
    selectedChildId,
    children,
    user,
    loadScreeningReport,
    showOnboardingTour,
    setOnboardingStep,
  } = useStore();

  const [showPromptModal, setShowPromptModal] = useState(false);
  const [pendingTest, setPendingTest] = useState<string | null>(null);

  const activeChildId =
    selectedChildId || children[0]?.id || (user.isGuest ? 'child_demo_aarav' : 'quick_test');

  useEffect(() => {
    if (activeChildId && !showOnboardingTour) {
      loadScreeningReport(activeChildId);
    }
  }, [activeChildId, loadScreeningReport, showOnboardingTour]);

  const handleSelectTest = (testTitle: string) => {
    if (showOnboardingTour) {
      setSelectedTestType(testTitle);
      setOnboardingStep(4);
      return;
    }
    if (children.length === 0 && !user.isGuest) {
      setPendingTest(testTitle);
      setShowPromptModal(true);
      return;
    }
    setSelectedTestType(testTitle);
    setScreen('test-runner');
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCurve}>
          <Pressable onPress={goBack} style={styles.backBtn}>
            <ChevronLeft size={22} color={COLORS.green} strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.title}>Choose a Screening Test</Text>
        </View>

        <View style={styles.list}>
          {TESTS.map(({ id, title, description, Icon, bgColor }) => (
            <Pressable
              key={id}
              onPress={() => handleSelectTest(title)}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
            >
              <View style={[styles.iconCircle, { backgroundColor: bgColor }]}>
                <Icon size={24} color={COLORS.green} strokeWidth={1.8} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardDesc}>{description}</Text>
              </View>
              <ChevronRight size={20} color={COLORS.subtle} strokeWidth={2} />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <AppModal
        visible={showPromptModal}
        animationType="fade"
        onRequestClose={() => setShowPromptModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalTop}>
              <View style={styles.modalIcon}>
                <UserPlus size={24} color={COLORS.green} strokeWidth={2.4} />
              </View>
              <Pressable onPress={() => setShowPromptModal(false)} style={{ padding: 6 }}>
                <X size={20} color={COLORS.subtle} />
              </Pressable>
            </View>
            <Text style={styles.modalTitle}>Add Child Profile First?</Text>
            <Text style={styles.modalDesc}>
              Adding a profile lets you link every screening test and full report directly to your child. You can also run a quick screening now.
            </Text>
            <Pressable
              onPress={() => {
                setShowPromptModal(false);
                setScreen('add-child');
              }}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryText}>+ Add Child Profile Now</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setShowPromptModal(false);
                if (pendingTest) setSelectedTestType(pendingTest);
                setScreen('test-runner');
              }}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryText}>Continue &amp; Enter Details in Test</Text>
            </Pressable>
          </View>
        </View>
      </AppModal>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#EDF2E7' },
  scroll: { flexGrow: 1, paddingBottom: 20 },
  headerCurve: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 20,
    letterSpacing: -0.3,
  },
  list: { paddingHorizontal: 20, paddingTop: 22, gap: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowColor: COLORS.green,
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  iconCircle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 17, fontWeight: '600', color: COLORS.text },
  cardDesc: { fontSize: 13.5, color: COLORS.muted, marginTop: 2, lineHeight: 18 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 24, gap: 12 },
  modalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 19, fontWeight: '700', color: COLORS.text },
  modalDesc: { fontSize: 13.5, color: COLORS.muted, lineHeight: 20 },
  primaryBtn: { backgroundColor: COLORS.green, borderRadius: 999, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  primaryText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '600' },
  secondaryBtn: { backgroundColor: COLORS.creamBtn, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: COLORS.green, fontSize: 13, fontWeight: '600' },
});
