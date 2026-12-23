import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AlertCircle, ChevronLeft, Eye, EyeOff } from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { COLORS } from '../theme';
import HeaderLogo from './HeaderLogo';

export default function SignInScreen() {
  const { setScreen, signInUser, enterGuestMode, goBack } = useStore();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setErrorMessage('');
    if (!identifier.trim()) {
      setErrorMessage('Please enter your email, username, or phone number.');
      return;
    }
    setIsSubmitting(true);
    try {
      await signInUser({ identifier: identifier.trim(), password });
    } catch (err: any) {
      setErrorMessage(err?.message || 'Invalid email/username/phone or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Pressable onPress={goBack} style={styles.backBtn}>
          <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
        </Pressable>
        <HeaderLogo />
      </View>

      <Text style={styles.title}>Welcome back!</Text>
      <Text style={styles.subtitle}>
        {"Sign in to continue your child's\nlearning journey."}
      </Text>

      {errorMessage ? (
        <View style={styles.errorBox}>
          <AlertCircle size={16} color={COLORS.redDark} />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View>
          <Text style={styles.label}>Email, Username or Phone</Text>
          <TextInput
            value={identifier}
            onChangeText={setIdentifier}
            placeholder="Email address, username or phone number"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <View>
          <Text style={styles.label}>Password</Text>
          <View style={styles.pwWrap}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              style={[styles.input, { paddingRight: 48 }]}
            />
            <Pressable
              onPress={() => setShowPassword((v) => !v)}
              style={styles.eyeBtn}
            >
              {showPassword ? (
                <EyeOff size={18} color={COLORS.subtle} />
              ) : (
                <Eye size={18} color={COLORS.subtle} />
              )}
            </Pressable>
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
            <Text style={styles.submitText}>Sign In</Text>
          )}
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.orText}>or</Text>
          <View style={styles.divider} />
        </View>

        <Pressable onPress={enterGuestMode} style={styles.guestBtn}>
          <Text style={styles.guestText}>Explore as Guest (Demo Mode)</Text>
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerMuted}>New to SLD Care? </Text>
        <Pressable onPress={() => setScreen('signup')}>
          <Text style={styles.footerLink}>Create an account</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32, flexGrow: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.text, marginTop: 32 },
  subtitle: { fontSize: 15, color: COLORS.muted, marginTop: 6, marginBottom: 24, lineHeight: 22 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  errorText: { flex: 1, fontSize: 13, color: '#BE123C', fontWeight: '500' },
  form: { gap: 16 },
  label: { fontSize: 14.5, fontWeight: '600', color: '#37493D', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 15,
    color: COLORS.text,
  },
  pwWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: 16, top: 15 },
  submitBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 },
  divider: { flex: 1, height: 1, backgroundColor: '#E4ECE1' },
  orText: { fontSize: 13, color: COLORS.subtle, fontWeight: '500' },
  guestBtn: {
    backgroundColor: COLORS.creamBtn,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
  },
  guestText: { color: COLORS.green, fontSize: 15, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  footerMuted: { fontSize: 14.5, color: COLORS.muted },
  footerLink: { fontSize: 14.5, color: COLORS.green, fontWeight: '700' },
});
