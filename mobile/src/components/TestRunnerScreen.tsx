import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Speech from 'expo-speech';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Sparkles,
  Volume2,
} from 'lucide-react-native';
import { useStore } from '../store/useStore';
import {
  ANSWER_OPTIONS,
  AREA_METADATA,
  AnswerValue,
  SCREENING_KIT_INTRO,
  ScreeningArea,
  ScreeningQuestionItem,
  getAreasForTestType,
  getQuestionsForTestType,
} from '../lib/screeningKit';
import { COLORS } from '../theme';

type Phase = 'setup' | 'questions' | 'review';

interface StoredAnswer {
  area: ScreeningArea;
  number: number;
  question: string;
  value: AnswerValue;
  label: string;
}

const KNOWN_DURATION_OPTIONS = [
  'Less than 6 months',
  '6–12 months',
  '1–2 years',
  'More than 2 years',
  'More than 5 years',
];

export default function TestRunnerScreen() {
  const {
    selectedTestType,
    children,
    selectedChildId,
    user,
    goBack,
    setScreen,
    submitScreeningTest,
  } = useStore();

  const child = children.find((c) => c.id === selectedChildId) || children[0];
  const effectiveChildId =
    child?.id || (user.isGuest ? 'child_demo_aarav' : 'quick_test');

  const questions = useMemo(
    () => getQuestionsForTestType(selectedTestType),
    [selectedTestType]
  );
  const assessedAreas = useMemo(
    () => getAreasForTestType(selectedTestType),
    [selectedTestType]
  );

  const [phase, setPhase] = useState<Phase>('setup');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, StoredAnswer>>({});
  const [validationError, setValidationError] = useState<string | null>(null);

  const [childName, setChildName] = useState(child?.full_name || '');
  const [childAge, setChildAge] = useState(child?.age ? String(child.age) : '8');
  const [classGrade, setClassGrade] = useState(child?.class_grade || '');
  const [languageOfInstruction, setLanguageOfInstruction] = useState(
    child?.preferred_language || 'English'
  );
  const [respondentRole, setRespondentRole] = useState<'Parent' | 'Teacher'>(
    user.role === 'Teacher' ? 'Teacher' : 'Parent'
  );
  const [respondentName, setRespondentName] = useState(user.name || '');
  const [knownDuration, setKnownDuration] = useState('1–2 years');

  const [parentConsent, setParentConsent] = useState(false);
  const [strengths, setStrengths] = useState('');
  const [setupError, setSetupError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const currentQuestion: ScreeningQuestionItem = questions[currentIndex] || questions[0];
  const currentAreaMeta = AREA_METADATA[currentQuestion.area];
  const answeredCount = Object.keys(answers).length;
  const missingQuestions = useMemo(
    () => questions.filter((q) => answers[q.id] === undefined),
    [questions, answers]
  );

  const handleStartChecklist = () => {
    if (!childName.trim()) {
      setSetupError("Please enter the child's name before starting.");
      return;
    }
    if (!parentConsent) {
      setSetupError('Parent or guardian consent is required to save screening results.');
      return;
    }
    setSetupError(null);
    setPhase('questions');
  };

  const handleSelectOption = (value: AnswerValue, label: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        area: currentQuestion.area,
        number: currentQuestion.number,
        question: currentQuestion.text,
        value,
        label,
      },
    }));
    setValidationError(null);
  };

  const handleNext = () => {
    if (answers[currentQuestion.id] === undefined) {
      setValidationError('Please select Never, Sometimes, or Often before continuing.');
      return;
    }
    setValidationError(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else if (missingQuestions.length > 0) {
      const firstMissing = questions.findIndex((q) => answers[q.id] === undefined);
      if (firstMissing >= 0) {
        setCurrentIndex(firstMissing);
        setValidationError(`Please answer all questions (${missingQuestions.length} remaining).`);
      }
    } else {
      setPhase('review');
    }
  };

  const handleSubmit = async () => {
    if (missingQuestions.length > 0) {
      const firstMissing = questions.findIndex((q) => answers[q.id] === undefined);
      if (firstMissing >= 0) {
        setPhase('questions');
        setCurrentIndex(firstMissing);
        setValidationError(`Please answer all ${questions.length} questions before saving.`);
      }
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const todayStr = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      await submitScreeningTest({
        child_id: effectiveChildId,
        test_type: selectedTestType,
        answers,
        details: {
          child_name: childName.trim(),
          age: childAge.trim() || '8',
          class_grade: classGrade.trim() || 'Not specified',
          language_of_instruction: languageOfInstruction.trim() || 'English',
          date: todayStr,
          respondent_name: respondentName.trim() || respondentRole,
          respondent_role: respondentRole,
          known_duration: knownDuration,
        },
        strengths: strengths.trim(),
        parent_consent: parentConsent,
      });
      setScreen('screening-report');
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to save screening result. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const playAudio = () => {
    Speech.stop();
    Speech.speak(
      `${currentAreaMeta.title}. Question ${currentQuestion.number}. ${currentQuestion.text}`,
      { rate: 0.92 }
    );
  };

  if (phase === 'setup') {
    return (
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable onPress={goBack} style={styles.backBtn}>
            <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
          <View style={styles.pill}>
            <Text style={styles.pillText}>{selectedTestType.toUpperCase()}</Text>
          </View>
        </View>

        <Text style={styles.setupTitle}>Before You Begin</Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoBold}>{SCREENING_KIT_INTRO.noCorrectAnswerNote}</Text>
          <Text style={styles.infoSub}>• {SCREENING_KIT_INTRO.viewerNotice}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardSection}>CHILD &amp; RESPONDENT DETAILS (FOR REPORT)</Text>

          <View>
            <Text style={styles.fieldLabel}>Child&apos;s name *</Text>
            <TextInput
              value={childName}
              onChangeText={setChildName}
              placeholder="Enter child's name"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Age (7–10 target)</Text>
              <TextInput
                value={childAge}
                onChangeText={setChildAge}
                keyboardType="number-pad"
                style={styles.input}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Class / Grade</Text>
              <TextInput
                value={classGrade}
                onChangeText={setClassGrade}
                placeholder="e.g. Class 3"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
            </View>
          </View>

          <View>
            <Text style={styles.fieldLabel}>Language of instruction</Text>
            <TextInput
              value={languageOfInstruction}
              onChangeText={setLanguageOfInstruction}
              placeholder="e.g. English, Hindi"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>

          <View>
            <Text style={styles.fieldLabel}>Who is answering?</Text>
            <View style={styles.row2}>
              {(['Parent', 'Teacher'] as const).map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setRespondentRole(r)}
                  style={[styles.choiceChip, respondentRole === r && styles.choiceChipActive]}
                >
                  <Text
                    style={[
                      styles.choiceChipText,
                      respondentRole === r && styles.choiceChipTextActive,
                    ]}
                  >
                    {r}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View>
            <Text style={styles.fieldLabel}>Your name</Text>
            <TextInput
              value={respondentName}
              onChangeText={setRespondentName}
              placeholder="Parent/Teacher name"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>

          <View>
            <Text style={styles.fieldLabel}>How long have you known the child?</Text>
            <View style={styles.chipWrap}>
              {KNOWN_DURATION_OPTIONS.map((opt) => (
                <Pressable
                  key={opt}
                  onPress={() => setKnownDuration(opt)}
                  style={[styles.durChip, knownDuration === opt && styles.durChipActive]}
                >
                  <Text
                    style={[
                      styles.durChipText,
                      knownDuration === opt && styles.durChipTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              ))}
            </View>
            {knownDuration === 'Less than 6 months' && (
              <Text style={styles.warnNote}>
                Note: For best accuracy, an adult who has known the child for at least 6 months should complete this checklist.
              </Text>
            )}
          </View>
        </View>

        <Pressable
          onPress={() => {
            setParentConsent((v) => !v);
            setSetupError(null);
          }}
          style={styles.consentBox}
        >
          <View style={[styles.checkbox, parentConsent && styles.checkboxActive]}>
            {parentConsent && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
          </View>
          <Text style={styles.consentText}>
            <Text style={{ fontWeight: '700', color: COLORS.green }}>Parent Consent Required: </Text>
            I am the parent/guardian (or have parent consent) to record this child&apos;s screening responses and save the report.
          </Text>
        </Pressable>

        {setupError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{setupError}</Text>
          </View>
        ) : null}

        <Pressable onPress={handleStartChecklist} style={styles.primaryBtn}>
          <Text style={styles.primaryText}>Start Checklist ({questions.length} Questions)</Text>
          <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.2} />
        </Pressable>
      </ScrollView>
    );
  }

  if (phase === 'review') {
    return (
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable onPress={() => setPhase('questions')} style={styles.backBtn}>
            <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
          <View style={styles.pill}>
            <Text style={styles.pillText}>All {questions.length} Questions Answered</Text>
          </View>
        </View>

        <Text style={styles.setupTitle}>Child&apos;s Strengths &amp; Final Check</Text>
        <Text style={styles.reviewSub}>
          Before saving the result for <Text style={{ fontWeight: '700' }}>{childName}</Text>, note what the child does well so it appears in the full screening report.
        </Text>

        <View style={styles.card}>
          <View style={styles.strengthLabelRow}>
            <Sparkles size={16} color={COLORS.green} />
            <Text style={styles.strengthLabel}>Strengths: What does {childName} do well?</Text>
          </View>
          <TextInput
            value={strengths}
            onChangeText={setStrengths}
            placeholder="e.g. Curious, loves drawing and storytelling, understands ideas well aloud..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            style={[styles.input, styles.textArea]}
          />
          {submitError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{submitError}</Text>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={[styles.primaryBtn, isSubmitting && { opacity: 0.6 }]}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.primaryText}>Save &amp; View Screening Result</Text>
              <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.2} />
            </>
          )}
        </Pressable>

        <Pressable onPress={() => setPhase('questions')} style={styles.secondaryBtn}>
          <Text style={styles.secondaryText}>Back to Checklist Questions</Text>
        </Pressable>
      </ScrollView>
    );
  }

  const currentAnswer = answers[currentQuestion.id];
  const pct = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.topRow}>
        <Pressable onPress={() => setPhase('setup')} style={styles.backBtn}>
          <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
        </Pressable>
        <Text style={styles.progressCount}>
          Question {currentIndex + 1} of {questions.length}
        </Text>
        <Pressable onPress={playAudio} style={styles.audioBtn}>
          <Volume2 size={18} color={COLORS.green} />
        </Pressable>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct}%` }]} />
      </View>

      <View style={styles.areaRow}>
        <Text style={styles.areaTag}>{currentAreaMeta.cardLabel}</Text>
        <Text style={styles.answeredMeta}>
          {answeredCount}/{questions.length} answered • {assessedAreas.length} area
          {assessedAreas.length > 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.qCard}>
        <Text style={styles.qNum}>Q{currentQuestion.number}</Text>
        <Text style={styles.qText}>{currentQuestion.text}</Text>
      </View>

      <View style={styles.optionsList}>
        {ANSWER_OPTIONS.map((opt) => {
          const selected = currentAnswer?.value === opt.value;
          return (
            <Pressable
              key={opt.code}
              onPress={() => handleSelectOption(opt.value, opt.label)}
              style={[styles.optionCard, selected && styles.optionCardSelected]}
            >
              <View style={[styles.optionBadge, selected && styles.optionBadgeSelected]}>
                <Text style={[styles.optionCode, selected && { color: '#FFFFFF' }]}>{opt.code}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.optionLabel, selected && { color: COLORS.green }]}>
                  {opt.label}
                </Text>
                <Text style={styles.optionSub}>{opt.value} pts</Text>
              </View>
              {selected && <CheckCircle2 size={20} color={COLORS.green} />}
            </Pressable>
          );
        })}
      </View>

      {validationError ? (
        <View style={styles.valError}>
          <AlertTriangle size={16} color={COLORS.redDark} />
          <Text style={styles.errorText}>{validationError}</Text>
        </View>
      ) : null}

      <View style={styles.navRow}>
        <Pressable
          onPress={() => {
            setValidationError(null);
            if (currentIndex > 0) setCurrentIndex((i) => i - 1);
            else setPhase('setup');
          }}
          style={styles.prevBtn}
        >
          <ArrowLeft size={16} color={COLORS.green} />
          <Text style={styles.prevText}>Previous</Text>
        </Pressable>

        <Pressable onPress={handleNext} style={styles.nextBtn}>
          <Text style={styles.nextText}>
            {currentIndex === questions.length - 1 ? 'Review & Save' : 'Next'}
          </Text>
          <ArrowRight size={16} color="#FFFFFF" />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 34, gap: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: { backgroundColor: COLORS.greenLight, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  pillText: { color: COLORS.green, fontSize: 12.5, fontWeight: '700' },
  setupTitle: { fontSize: 25, fontWeight: '700', color: COLORS.text },
  reviewSub: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  infoBox: {
    backgroundColor: COLORS.cardSoft,
    borderWidth: 1,
    borderColor: COLORS.borderWarm,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  infoBold: { fontSize: 14, fontWeight: '600', color: COLORS.text, lineHeight: 20 },
  infoSub: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  cardSection: { fontSize: 13.5, fontWeight: '700', color: COLORS.green, letterSpacing: 0.5 },
  fieldLabel: { fontSize: 13.5, fontWeight: '600', color: '#37493D', marginBottom: 5 },
  input: {
    backgroundColor: COLORS.cardSoft,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15.5,
    color: COLORS.text,
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: 10 },
  choiceChip: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    backgroundColor: COLORS.cardSoft,
    paddingVertical: 10,
    alignItems: 'center',
  },
  choiceChipActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  choiceChipText: { fontSize: 14.5, fontWeight: '600', color: COLORS.text },
  choiceChipTextActive: { color: '#FFFFFF' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  durChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    backgroundColor: COLORS.cardSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  durChipActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  durChipText: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  durChipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  warnNote: { fontSize: 13, color: COLORS.amberBadgeText, fontWeight: '500', marginTop: 6 },
  consentBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: 'rgba(235,247,238,0.8)',
    borderWidth: 1,
    borderColor: '#CDE5D3',
    borderRadius: 16,
    padding: 14,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#6B7280',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  consentText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  errorBox: {
    backgroundColor: COLORS.redBg,
    borderWidth: 1,
    borderColor: COLORS.redBorder,
    borderRadius: 12,
    padding: 12,
  },
  valError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.redBg,
    borderWidth: 1,
    borderColor: COLORS.redBorder,
    borderRadius: 12,
    padding: 12,
  },
  errorText: { flex: 1, fontSize: 13.5, fontWeight: '600', color: COLORS.redDark },
  primaryBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  secondaryBtn: { backgroundColor: COLORS.creamBtn, borderRadius: 999, paddingVertical: 13, alignItems: 'center' },
  secondaryText: { color: COLORS.green, fontSize: 14, fontWeight: '600' },
  strengthLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  strengthLabel: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
  progressCount: { fontSize: 14, fontWeight: '700', color: COLORS.green },
  audioBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  progressTrack: { height: 8, backgroundColor: '#EDF2EC', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: COLORS.green, borderRadius: 4 },
  areaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  areaTag: { fontSize: 13, fontWeight: '700', color: COLORS.green },
  answeredMeta: { fontSize: 12, color: COLORS.subtle },
  qCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  qNum: { fontSize: 12.5, fontWeight: '700', color: COLORS.green, letterSpacing: 0.5 },
  qText: { fontSize: 18.5, fontWeight: '700', color: COLORS.text, lineHeight: 26 },
  optionsList: { gap: 10 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  optionCardSelected: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  optionBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBadgeSelected: { backgroundColor: COLORS.green },
  optionCode: { fontSize: 14, fontWeight: '700', color: COLORS.green },
  optionLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  optionSub: { fontSize: 12, color: COLORS.subtle },
  navRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  prevBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.creamBtn,
    borderRadius: 999,
    paddingVertical: 14,
  },
  prevText: { color: COLORS.green, fontSize: 14.5, fontWeight: '600' },
  nextBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 14,
  },
  nextText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
