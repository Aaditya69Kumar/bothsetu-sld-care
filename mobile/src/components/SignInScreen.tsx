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
import { AlertCircle, ChevronLeft, Eye, EyeOff, Mail, Phone } from 'lucide-react-native';
import { useStore } from '../store/useStore';
import {
  buildFullPhoneNumber,
  CountryCodeOption,
  DEFAULT_COUNTRY,
  sanitizeLocalPhoneInput,
} from '../lib/phone';
import { COLORS } from '../theme';
import CountryCodeBox from './CountryCodeBox';
import HeaderLogo from './HeaderLogo';

export default function SignInScreen() {
  const { setScreen, signInUser, enterGuestMode, goBack } = useStore();
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const [identifier, setIdentifier] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeOption>(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setErrorMessage('');
    let finalIdentifier = identifier.trim();

    if (loginMethod === 'email') {
      if (!finalIdentifier) {
        setErrorMessage('Please enter your email address or username.');
        return;
      }
    } else {
      const built = buildFullPhoneNumber(phone, selectedCountry);
      if (built.error) {
        setErrorMessage(built.error);
        return;
      }
      finalIdentifier = built.e164;
    }

    setIsSubmitting(true);
    try {
      await signInUser({ identifier: finalIdentifier, password });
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
          <Text style={styles.label}>Sign in using</Text>
          <View style={styles.contactTabs}>
            <Pressable
              onPress={() => {
                setLoginMethod('email');
                setErrorMessage('');
              }}
              style={[
                styles.contactTab,
                loginMethod === 'email' && styles.contactTabActive,
              ]}
            >
              <Mail
                size={15}
                color={loginMethod === 'email' ? '#FFFFFF' : '#37493D'}
              />
              <Text
                style={[
                  styles.contactTabText,
                  loginMethod === 'email' && styles.contactTabTextActive,
                ]}
              >
                Email / Username
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setLoginMethod('phone');
                setErrorMessage('');
              }}
              style={[
                styles.contactTab,
                loginMethod === 'phone' && styles.contactTabActive,
              ]}
            >
              <Phone
                size={15}
                color={loginMethod === 'phone' ? '#FFFFFF' : '#37493D'}
              />
              <Text
                style={[
                  styles.contactTabText,
                  loginMethod === 'phone' && styles.contactTabTextActive,
                ]}
              >
                Phone Number
              </Text>
            </Pressable>
          </View>

          {loginMethod === 'email' ? (
            <View>
              <Text style={styles.label}>Email or Username</Text>
              <TextInput
                value={identifier}
                onChangeText={setIdentifier}
                placeholder="Email address or username"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          ) : (
            <View>
              <Text style={styles.label}>Phone number</Text>
              <View style={styles.phoneInputRow}>
                <CountryCodeBox
                  selected={selectedCountry}
                  onSelect={(opt) => {
                    setSelectedCountry(opt);
                    setPhone((prev) => sanitizeLocalPhoneInput(prev, opt));
                  }}
                />
                <TextInput
                  value={phone}
                  onChangeText={(txt) => setPhone(sanitizeLocalPhoneInput(txt, selectedCountry))}
                  placeholder={selectedCountry.placeholder}
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  maxLength={selectedCountry.digitsLength + 4}
                  style={[styles.input, styles.phoneField]}
                />
              </View>
              <Text style={styles.phoneHint}>
                Country code {selectedCountry.code} ({selectedCountry.country}) selected — enter your {selectedCountry.digitsLength}-digit number.
              </Text>
            </View>
          )}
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
  contactTabs: {
    flexDirection: 'row',
    backgroundColor: '#F1F5EE',
    borderWidth: 1,
    borderColor: '#E4ECE1',
    borderRadius: 999,
    padding: 4,
    gap: 6,
    marginBottom: 12,
  },
  contactTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 999,
  },
  contactTabActive: {
    backgroundColor: COLORS.green,
  },
  contactTabText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#37493D',
  },
  contactTabTextActive: {
    color: '#FFFFFF',
  },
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
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  phoneField: {
    flex: 1,
  },
  phoneHint: {
    fontSize: 12.5,
    color: COLORS.muted,
    marginTop: 6,
    marginLeft: 8,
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
