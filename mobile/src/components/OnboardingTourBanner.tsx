import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Check, ChevronLeft, Sparkles, UserPlus } from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { ONBOARDING_STEPS, TOTAL_ONBOARDING_STEPS } from '../lib/onboarding';

export default function OnboardingTourBanner() {
  const {
    showOnboardingTour,
    onboardingStep,
    user,
    nextOnboardingStep,
    prevOnboardingStep,
    completeOnboardingTour,
  } = useStore();

  if (!showOnboardingTour) return null;

  const safeIndex = Math.max(0, Math.min(onboardingStep, TOTAL_ONBOARDING_STEPS - 1));
  const step = ONBOARDING_STEPS[safeIndex];
  const isTeacher = user.role === 'Teacher';
  const isLastStep = safeIndex === TOTAL_ONBOARDING_STEPS - 1;
  const progressPct = ((safeIndex + 1) / TOTAL_ONBOARDING_STEPS) * 100;

  const title = isTeacher && step.teacherTitle ? step.teacherTitle : step.title;
  const description =
    isTeacher && step.teacherDescription ? step.teacherDescription : step.description;

  return (
    <View style={styles.outer}>
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.badgeWrap}>
            <View style={styles.sparkleBox}>
              <Sparkles size={14} color="#BCEFD0" />
            </View>
            <Text style={styles.badgeText} numberOfLines={1}>
              {step.badge.toUpperCase()}
            </Text>
            <View style={styles.counterPill}>
              <Text style={styles.counterText}>
                {safeIndex + 1} / {TOTAL_ONBOARDING_STEPS}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => completeOnboardingTour('home')}
            style={styles.skipBtn}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>

        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>

        <View style={styles.controls}>
          {safeIndex > 0 ? (
            <Pressable onPress={prevOnboardingStep} style={styles.backBtn}>
              <ChevronLeft size={16} color="#FFFFFF" strokeWidth={2.4} />
              <Text style={styles.backText}>Back</Text>
            </Pressable>
          ) : (
            <View style={styles.dots}>
              {ONBOARDING_STEPS.map((s, idx) => (
                <View
                  key={s.id}
                  style={[styles.dot, idx === safeIndex && styles.dotActive]}
                />
              ))}
            </View>
          )}

          <View style={styles.rightControls}>
            {isLastStep ? (
              <>
                <Pressable
                  onPress={() => completeOnboardingTour('add-child')}
                  style={styles.addBtn}
                >
                  <UserPlus size={14} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.addText}>
                    {isTeacher ? '+ Add Student' : '+ Add Child'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => completeOnboardingTour('home')}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryText}>Finish</Text>
                  <Check size={16} color="#2D5A43" strokeWidth={2.6} />
                </Pressable>
              </>
            ) : (
              <Pressable onPress={nextOnboardingStep} style={styles.primaryBtn}>
                <Text style={styles.primaryText}>Next</Text>
                <ArrowRight size={16} color="#2D5A43" strokeWidth={2.4} />
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 6,
    backgroundColor: '#FAFDF7',
  },
  card: {
    backgroundColor: '#2D5A43',
    borderRadius: 24,
    padding: 16,
    gap: 10,
    shadowColor: '#234937',
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  sparkleBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#BCEFD0',
    letterSpacing: 0.6,
    flexShrink: 1,
  },
  counterPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 999,
  },
  counterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  skipBtn: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  skipText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#A7E3B8',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 23,
  },
  description: {
    fontSize: 14.5,
    color: 'rgba(255,255,255,0.92)',
    lineHeight: 20,
    marginTop: 4,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotActive: {
    width: 16,
    backgroundColor: '#A7E3B8',
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  backText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  addText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  primaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D5A43',
  },
});
