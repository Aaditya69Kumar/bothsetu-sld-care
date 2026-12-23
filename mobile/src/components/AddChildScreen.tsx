import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Check, ChevronLeft } from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { showAlert } from '../lib/alerts';
import { COLORS, LOCAL_ASSETS } from '../theme';

export default function AddChildScreen() {
  const { addChild, goBack, user } = useStore();
  const isTeacher = user.role === 'Teacher';

  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<'Boy' | 'Girl'>('Boy');
  const [dob, setDob] = useState('');
  const [classGrade, setClassGrade] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [preferredLang, setPreferredLang] = useState('');
  const [about, setAbout] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!fullName.trim()) {
      showAlert('Required Field', `Please enter the ${isTeacher ? "student's" : "child's"} name.`);
      return;
    }
    setIsSubmitting(true);
    await addChild({
      full_name: fullName.trim(),
      gender,
      avatar_url: gender === 'Girl' ? '/assets/anaya.png' : '/assets/aarav.png',
      dob: dob.trim() || '15 / 05 / 2017',
      class_grade: classGrade.trim() || '3',
      school_name: schoolName.trim(),
      preferred_language: preferredLang.trim() || 'English, Hindi',
      about: about.trim(),
    });
    setIsSubmitting(false);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Pressable onPress={goBack} style={styles.backBtn}>
          <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{isTeacher ? 'Add student' : 'Add child'}</Text>
          <Text style={styles.subtitle}>
            Tell us a little about your {isTeacher ? 'student' : 'child'} to personalise their journey.
          </Text>
        </View>
        <Pressable onPress={goBack} style={styles.cancelPill}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Basic details</Text>

      <View style={styles.form}>
        <View>
          <Text style={styles.label}>
            {isTeacher ? "Student's full name *" : "Child's full name *"}
          </Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder={isTeacher ? "Enter student's full name" : "Enter child's full name"}
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>

        <View>
          <Text style={styles.label}>Gender *</Text>
          <View style={styles.genderRow}>
            {(['Boy', 'Girl'] as const).map((g) => {
              const active = gender === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => setGender(g)}
                  style={[styles.genderPill, active && styles.genderPillActive]}
                >
                  <Image
                    source={g === 'Girl' ? LOCAL_ASSETS.anaya : LOCAL_ASSETS.aarav}
                    style={styles.genderAvatar}
                  />
                  <Text style={[styles.genderText, active && styles.genderTextActive]}>{g}</Text>
                  {active && (
                    <View style={styles.checkDot}>
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Date of birth *</Text>
            <TextInput
              value={dob}
              onChangeText={setDob}
              placeholder="DD / MM / YYYY"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Class *</Text>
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
          <Text style={styles.label}>School name</Text>
          <TextInput
            value={schoolName}
            onChangeText={setSchoolName}
            placeholder="Enter school name"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>

        <View>
          <Text style={styles.label}>Preferred language (optional)</Text>
          <TextInput
            value={preferredLang}
            onChangeText={setPreferredLang}
            placeholder="e.g. English, Hindi"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>

        <View>
          <Text style={styles.label}>
            {isTeacher ? 'Observations & notes (optional)' : 'About your child (optional)'}
          </Text>
          <TextInput
            value={about}
            onChangeText={setAbout}
            placeholder="Share interests, strengths, or anything you'd like us to know."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
            style={[styles.input, styles.textArea]}
          />
        </View>
      </View>

      <Pressable
        onPress={handleSubmit}
        disabled={isSubmitting}
        style={[styles.submitBtn, isSubmitting && { opacity: 0.65 }]}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitText}>{isTeacher ? 'Add Student' : 'Add Child'}</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 20 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 25, fontWeight: '700', color: COLORS.text },
  subtitle: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 2, lineHeight: 19 },
  cancelPill: { backgroundColor: COLORS.creamBtn, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  cancelText: { color: COLORS.green, fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  form: { gap: 14 },
  row2: { flexDirection: 'row', gap: 10 },
  label: { fontSize: 14, fontWeight: '600', color: '#37493D', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  textArea: { borderRadius: 22, minHeight: 88, textAlignVertical: 'top' },
  genderRow: { flexDirection: 'row', gap: 10 },
  genderPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  genderPillActive: { backgroundColor: COLORS.greenLight, borderColor: COLORS.green },
  genderAvatar: { width: 32, height: 32, borderRadius: 16 },
  genderText: { flex: 1, fontSize: 15, fontWeight: '500', color: COLORS.textSecondary },
  genderTextActive: { color: COLORS.green, fontWeight: '700' },
  checkDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 999, paddingVertical: 15, alignItems: 'center', marginTop: 22 },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
