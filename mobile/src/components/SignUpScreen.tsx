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
import { AlertCircle, Check, ChevronLeft, Eye, EyeOff, Mail, Phone } from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { confirmAction } from '../lib/alerts';
import {
  buildFullPhoneNumber,
  CountryCodeOption,
  DEFAULT_COUNTRY,
  sanitizeLocalPhoneInput,
} from '../lib/phone';
import { COLORS } from '../theme';
import CountryCodeBox from './CountryCodeBox';
import HeaderLogo from './HeaderLogo';

export default function SignUpScreen() {
  const { setScreen, requestSignUpOtp, enterGuestMode, goBack } = useStore();
  const [role, setRole] = useState<'Parent' | 'Teacher'>('Parent');
  const [contactType, setContactType] = useState<'email' | 'phone'>('email');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeOption>(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async () => {
    setErrorMessage('');
    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    let fullPhone = '';
    if (contactType === 'email') {
      if (!email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
        setErrorMessage('Please enter a valid email address.');
        return;
      }
    } else {
      const built = buildFullPhoneNumber(phone, selectedCountry);
      if (built.error) {
        setErrorMessage(built.error);
        return;
      }
      fullPhone = built.e164;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (!agreed) {
      setErrorMessage('Please accept the Terms of Service.');
      return;
    }
    setIsSubmitting(true);
    try {
      await requestSignUpOtp({
        name: fullName.trim(),
        contactType,
        email: contactType === 'email' ? email.trim() : '',
        phone: contactType === 'phone' ? fullPhone : '',
        password,
        role,
      });
    } catch (err: any) {
      setErrorMessage(err?.message || 'An error occurred while sending OTP.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoGuest = () => {
    confirmAction(
      'Explore Demo Mode?',
      'Enter guest mode with sample child profiles Aarav & Anaya.',
      enterGuestMode,
      'Explore'
    );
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

      <Text style={styles.title}>Create account</Text>
      <Text style={styles.subtitle}>Join SLD Care to support your child&apos;s journey.</Text>

      <Text style={styles.label}>I am a</Text>
      <View style={styles.roleRow}>
        {(['Parent', 'Teacher'] as const).map((r) => {
          const active = role === r;
          return (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              style={[styles.rolePill, active && styles.rolePillActive]}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <View style={styles.radioDot} />}
              </View>
              <Text style={[styles.roleText, active && styles.roleTextActive]}>{r}</Text>
            </Pressable>
          );
        })}
      </View>

      {errorMessage ? (
        <View style={styles.errorBox}>
          <AlertCircle size={16} color={COLORS.redDark} />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View>
          <Text style={styles.label}>Full name</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>

        <View>
          <Text style={styles.label}>Sign up using</Text>
          <View style={styles.contactTabs}>
            <Pressable
              onPress={() => {
                setContactType('email');
                setErrorMessage('');
              }}
              style={[
                styles.contactTab,
                contactType === 'email' && styles.contactTabActive,
              ]}
            >
              <Mail
                size={15}
                color={contactType === 'email' ? '#FFFFFF' : '#37493D'}
              />
              <Text
                style={[
                  styles.contactTabText,
                  contactType === 'email' && styles.contactTabTextActive,
                ]}
              >
                Email
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setContactType('phone');
                setErrorMessage('');
              }}
              style={[
                styles.contactTab,
                contactType === 'phone' && styles.contactTabActive,
              ]}
            >
              <Phone
                size={15}
                color={contactType === 'phone' ? '#FFFFFF' : '#37493D'}
              />
              <Text
                style={[
                  styles.contactTabText,
                  contactType === 'phone' && styles.contactTabTextActive,
                ]}
              >
                Phone Number
              </Text>
            </Pressable>
          </View>

          {contactType === 'email' ? (
            <View>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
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
              placeholder="At least 6 characters"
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

        <Pressable onPress={() => setAgreed((v) => !v)} style={styles.termsRow}>
          <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
            {agreed && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
          </View>
          <Text style={styles.termsText}>
            I agree to the Terms of Service &amp; Privacy Policy.
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={[styles.submitBtn, isSubmitting && { opacity: 0.65 }]}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>Create Account</Text>
          )}
        </Pressable>

        <Pressable onPress={handleDemoGuest} style={styles.guestBtn}>
          <Text style={styles.guestText}>Explore as Guest (Demo Mode)</Text>
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerMuted}>Already have an account? </Text>
        <Pressable onPress={() => setScreen('signin')}>
          <Text style={styles.footerLink}>Sign in</Text>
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
  title: { fontSize: 28, fontWeight: '700', color: COLORS.text, marginTop: 22 },
  subtitle: { fontSize: 15, color: COLORS.muted, marginTop: 6, marginBottom: 18 },
  label: { fontSize: 14, fontWeight: '600', color: '#37493D', marginBottom: 6 },
  roleRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  rolePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rolePillActive: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: '#FFFFFF' },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFFFFF' },
  roleText: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  roleTextActive: { color: '#FFFFFF' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { flex: 1, fontSize: 13, color: '#BE123C', fontWeight: '500' },
  form: { gap: 14 },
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
    fontSize: 14,
    fontWeight: '600',
    color: '#37493D',
  },
  contactTabTextActive: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 13,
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
  pwWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: 16, top: 14 },
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 },
  phoneHint: { fontSize: 12.5, color: COLORS.muted, marginTop: 6, marginLeft: 8 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  termsText: { flex: 1, fontSize: 13.5, color: COLORS.textSecondary },
  submitBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  guestBtn: {
    backgroundColor: COLORS.creamBtn,
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: 'center',
  },
  guestText: { color: COLORS.green, fontSize: 14.5, fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
  footerMuted: { fontSize: 14.5, color: COLORS.muted },
  footerLink: { fontSize: 14.5, color: COLORS.green, fontWeight: '700' },
});
