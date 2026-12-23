import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Check, ChevronLeft } from 'lucide-react-native';
import { DEMO_CHILDREN, useStore } from '../store/useStore';
import { COLORS, LOCAL_ASSETS } from '../theme';

export default function EditChildScreen() {
  const { children, editingChildId, updateChild, goBack, user } = useStore();
  const isTeacher = user.role === 'Teacher';
  const child = children.find((c) => c.id === editingChildId) || children[0] || DEMO_CHILDREN[0];

  const initialGender: 'Boy' | 'Girl' =
    child.gender === 'Girl' || child.avatar_url?.includes('anaya') ? 'Girl' : 'Boy';

  const [fullName, setFullName] = useState(child.full_name);
  const [gender, setGender] = useState<'Boy' | 'Girl'>(initialGender);
  const [dob, setDob] = useState(child.dob);
  const [classGrade, setClassGrade] = useState(child.class_grade);
  const [schoolName, setSchoolName] = useState(child.school_name || '');
  const [preferredLang, setPreferredLang] = useState(child.preferred_language || '');
  const [about, setAbout] = useState(child.about || '');

  const handleSave = () => {
    updateChild(child.id, {
      full_name: fullName.trim() || child.full_name,
      gender,
      avatar_url: gender === 'Girl' ? '/assets/anaya.png' : '/assets/aarav.png',
      dob: dob.trim() || child.dob,
      class_grade: classGrade.trim() || child.class_grade,
      school_name: schoolName.trim(),
      preferred_language: preferredLang.trim(),
      about: about.trim(),
    });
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
          <Text style={styles.title}>Edit {child.full_name}</Text>
          <Text style={styles.subtitle}>Changes apply wherever this profile appears.</Text>
        </View>
        <Pressable onPress={goBack} style={styles.cancelPill}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <View>
          <Text style={styles.label}>
            {isTeacher ? "Student's full name *" : "Child's full name *"}
          </Text>
          <TextInput value={fullName} onChangeText={setFullName} style={styles.input} />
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
            <TextInput value={dob} onChangeText={setDob} style={styles.input} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Class *</Text>
            <TextInput value={classGrade} onChangeText={setClassGrade} style={styles.input} />
          </View>
        </View>

        <View>
          <Text style={styles.label}>School name</Text>
          <TextInput value={schoolName} onChangeText={setSchoolName} style={styles.input} />
        </View>

        <View>
          <Text style={styles.label}>Preferred language</Text>
          <TextInput value={preferredLang} onChangeText={setPreferredLang} style={styles.input} />
        </View>

        <View>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            value={about}
            onChangeText={setAbout}
            multiline
            numberOfLines={3}
            style={[styles.input, styles.textArea]}
          />
        </View>
      </View>

      <Pressable onPress={handleSave} style={styles.submitBtn}>
        <Text style={styles.submitText}>Save Changes</Text>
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
  subtitle: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 2 },
  cancelPill: { backgroundColor: COLORS.creamBtn, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  cancelText: { color: COLORS.green, fontSize: 13, fontWeight: '600' },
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
