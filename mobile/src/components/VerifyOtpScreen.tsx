import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { COLORS } from '../theme';
import HeaderLogo from './HeaderLogo';

export default function VerifyOtpScreen() {
  const {
    pendingOtpVerification,
    verifySignUpOtp,
    resendSignUpOtp,
    setScreen,
    goBack,
  } = useStore();

  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState<number>(
    pendingOtpVerification?.resendCooldownSeconds ?? 30
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const otpInputRef = useRef<TextInput | null>(null);

  useEffect(() => {
    setCooldown(pendingOtpVerification?.resendCooldownSeconds ?? 30);
    setOtpCode('');
    setErrorMessage('');
    setStatusMessage('');
  }, [pendingOtpVerification?.verificationId]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  if (!pendingOtpVerification) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => setScreen('signup')} style={styles.backBtn}>
            <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
          <HeaderLogo />
        </View>
        <View style={styles.emptyWrap}>
          <Text style={styles.title}>No active verification</Text>
          <Text style={styles.subtitle}>
            Please enter your details on the Sign Up screen to receive an OTP.
          </Text>
          <Pressable
            onPress={() => setScreen('signup')}
            style={styles.submitBtn}
          >
            <Text style={styles.submitText}>Back to Sign Up</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  const isEmail = pendingOtpVerification.contactType === 'email';

  const handleOtpChange = (raw: string) => {
    const numeric = raw.replace(/\D/g, '').slice(0, 10);
    setOtpCode(numeric);
    setErrorMessage('');
  };

  const handleVerify = async () => {
    setErrorMessage('');
    setStatusMessage('');

    if (otpCode.length < 6 || otpCode.length > 10) {
      setErrorMessage('Please enter the complete verification OTP code.');
      return;
    }

    setIsVerifying(true);
    try {
      await verifySignUpOtp(otpCode);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Invalid OTP code. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    setErrorMessage('');
    setStatusMessage('');
    setIsResending(true);
    try {
      const updated = await resendSignUpOtp();
      setOtpCode('');
      setCooldown(updated.resendCooldownSeconds ?? 30);
      setStatusMessage(
        `New OTP sent to your ${isEmail ? 'email' : 'phone number'} (${pendingOtpVerification.contactValue}).`
      );
      otpInputRef.current?.focus();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to resend OTP. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const fillDemoOtp = () => {
    if (!pendingOtpVerification.devOtp) return;
    setOtpCode(pendingOtpVerification.devOtp.replace(/\D/g, '').slice(0, 10));
    setErrorMessage('');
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

      <View style={styles.iconBox}>
        {isEmail ? (
          <Mail size={24} color={COLORS.green} />
        ) : (
          <Phone size={24} color={COLORS.green} />
        )}
      </View>

      <Text style={styles.title}>Enter Verification OTP</Text>
      <Text style={styles.subtitle}>
        {pendingOtpVerification.deliveryMode === 'supabase_email'
          ? 'OTP sent via Supabase to your email address:'
          : pendingOtpVerification.deliveryMode === 'supabase_sms'
          ? 'SMS OTP sent via Supabase to your phone number:'
          : `OTP sent to your ${isEmail ? 'email address' : 'phone number'}:`}
      </Text>

      <View style={styles.targetPill}>
        <ShieldCheck size={16} color={COLORS.green} />
        <Text style={styles.targetText}>
          {pendingOtpVerification.contactValue}
        </Text>
      </View>

      {pendingOtpVerification.deliveryMode !== 'demo' ? (
        <Text style={styles.deliveryNote}>
          {isEmail
            ? 'Please check your inbox (and spam folder) for the 6-digit code.'
            : 'Please check your SMS messages for the 6-digit code.'}
        </Text>
      ) : null}

      {pendingOtpVerification.deliveryMode === 'demo' &&
      pendingOtpVerification.devOtp ? (
        <View style={styles.demoCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.demoHeading}>Verification Code Preview</Text>
            <Text style={styles.demoBody}>
              Use OTP:{' '}
              <Text style={styles.demoCode}>
                {pendingOtpVerification.devOtp}
              </Text>
            </Text>
          </View>
          <Pressable onPress={fillDemoOtp} style={styles.autoFillBtn}>
            <Text style={styles.autoFillText}>Auto-fill</Text>
          </Pressable>
        </View>
      ) : null}

      {statusMessage ? (
        <View style={styles.statusBox}>
          <CheckCircle2 size={16} color="#047857" />
          <Text style={styles.statusText}>{statusMessage}</Text>
        </View>
      ) : null}

      {errorMessage ? (
        <View style={styles.errorBox}>
          <AlertCircle size={16} color={COLORS.redDark} />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <Text style={styles.label}>Verification OTP code</Text>
      <TextInput
        ref={otpInputRef}
        value={otpCode}
        onChangeText={handleOtpChange}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        placeholder="Enter 6 or 8-digit OTP"
        placeholderTextColor="#9CA3AF"
        maxLength={10}
        style={[styles.otpSingleInput, otpCode.length >= 6 ? styles.otpBoxFilled : null]}
      />

      <Pressable
        onPress={handleVerify}
        disabled={isVerifying || otpCode.length < 6}
        style={[
          styles.submitBtn,
          (isVerifying || otpCode.length < 6) && { opacity: 0.65 },
        ]}
      >
        {isVerifying ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitText}>Verify &amp; Continue</Text>
        )}
      </Pressable>

      <View style={styles.resendWrap}>
        <Text style={styles.resendPrompt}>
          Didn&apos;t receive the verification code?
        </Text>
        {cooldown > 0 ? (
          <Text style={styles.cooldownText}>Resend OTP in {cooldown}s</Text>
        ) : (
          <Pressable
            onPress={handleResend}
            disabled={isResending}
            style={styles.resendBtn}
          >
            <RefreshCw size={15} color={COLORS.green} />
            <Text style={styles.resendBtnText}>
              {isResending ? 'Sending new OTP...' : 'Resend OTP'}
            </Text>
          </Pressable>
        )}
      </View>

      <Pressable
        onPress={() => setScreen('signup')}
        style={styles.changeTargetBtn}
      >
        <Text style={styles.changeTargetText}>
          Use a different {isEmail ? 'email address' : 'phone number'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 36,
    flexGrow: 1,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: { marginTop: 40, gap: 12 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#EEF5EE',
    borderWidth: 1,
    borderColor: '#DCE8D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
  },
  title: {
    fontSize: 27,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 14,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.muted,
    marginTop: 6,
    lineHeight: 22,
  },
  targetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.creamBtn,
    borderWidth: 1,
    borderColor: '#E6DFD3',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  targetText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.text,
  },
  deliveryNote: {
    fontSize: 13.5,
    color: COLORS.muted,
    marginBottom: 18,
    lineHeight: 19,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EEF5EE',
    borderWidth: 1,
    borderColor: '#CDE0CC',
    borderRadius: 16,
    padding: 13,
    marginBottom: 14,
  },
  demoHeading: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.green,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  demoBody: {
    fontSize: 14,
    color: '#37493D',
    marginTop: 2,
  },
  demoCode: {
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: 2,
  },
  autoFillBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  autoFillText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  statusText: { flex: 1, fontSize: 13, color: '#065F46', fontWeight: '500' },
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
  label: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#37493D',
    marginBottom: 10,
  },
  otpSingleInput: {
    height: 56,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: COLORS.borderInput,
    borderRadius: 16,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 6,
    color: COLORS.text,
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  otpBoxFilled: {
    borderColor: COLORS.green,
  },
  submitBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  resendWrap: {
    alignItems: 'center',
    marginTop: 22,
    gap: 6,
  },
  resendPrompt: { fontSize: 14, color: COLORS.muted },
  cooldownText: { fontSize: 14.5, fontWeight: '600', color: '#4A5D4F' },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  resendBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.green,
  },
  changeTargetBtn: {
    alignItems: 'center',
    marginTop: 28,
  },
  changeTargetText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.muted,
    textDecorationLine: 'underline',
  },
});
