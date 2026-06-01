import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { verifyOtp } from '../services/auth';
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../utils/constants';
import i18n from '../locales/i18n';

export default function VerifyOTP({ route, navigation }) {
  const { phone, nid } = route.params || {};
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(OTP_RESEND_SECONDS);
  const [canResend, setCanResend] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function startTimer() {
    setResendTimer(OTP_RESEND_SECONDS);
    setCanResend(false);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  async function handleVerify() {
    setError('');
    if (otp.length !== OTP_LENGTH) {
      setError(i18n.t('auth.invalidOtp'));
      return;
    }
    setLoading(true);
    try {
      const result = await verifyOtp(phone, otp, nid);
      navigation.reset({ index: 0, routes: [{ name: 'ParentDashboard' }] });
    } catch (err) {
      setError(err.response?.data?.message || i18n.t('auth.invalidOtp'));
    } finally {
      setLoading(false);
    }
  }

  function handleResend() {
    if (!canResend) return;
    startTimer();
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← {i18n.t('common.back')}</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{i18n.t('auth.verifyOtp')}</Text>
        <Text style={styles.subtitle}>{i18n.t('auth.otpSent')}</Text>
        <Text style={styles.phoneText}>{phone}</Text>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.otpContainer}>
          {Array.from({ length: OTP_LENGTH }).map((_, i) => (
            <View key={i} style={[styles.otpSlot, otp[i] ? styles.otpSlotFilled : null]}>
              <Text style={styles.otpDigit}>{otp[i] || ''}</Text>
            </View>
          ))}
        </View>

        <TextInput
          style={styles.hiddenInput}
          value={otp}
          onChangeText={text => {
            const cleaned = text.replace(/\D/g, '').slice(0, OTP_LENGTH);
            setOtp(cleaned);
          }}
          keyboardType="number-pad"
          maxLength={OTP_LENGTH}
          autoFocus
          accessibilityLabel={i18n.t('auth.otpPlaceholder')}
        />

        <TouchableOpacity
          style={[styles.button, (loading || otp.length !== OTP_LENGTH) && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={loading || otp.length !== OTP_LENGTH}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>{i18n.t('auth.verifyOtp')}</Text>
          )}
        </TouchableOpacity>

        <View style={styles.resendContainer}>
          {canResend ? (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendText}>{i18n.t('auth.resendOtp')}</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.timerText}>
              {i18n.t('auth.resendIn')} {resendTimer}s
            </Text>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF8F5' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40, alignItems: 'center' },
  backButton: { alignSelf: 'flex-start', marginBottom: 20 },
  backText: { fontSize: 16, color: '#E85D3A', fontWeight: '500' },
  title: { fontSize: 26, fontWeight: '700', color: '#2D2D2D', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 4 },
  phoneText: { fontSize: 16, color: '#E85D3A', fontWeight: '600', marginBottom: 24 },
  otpContainer: {
    flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 24,
  },
  otpSlot: {
    width: 44, height: 52, borderRadius: 10, backgroundColor: '#F9F9F9',
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E8E8E8',
  },
  otpSlotFilled: {
    borderColor: '#E85D3A', backgroundColor: '#FFF0EB',
  },
  otpDigit: {
    fontSize: 22, fontWeight: '700', color: '#2D2D2D',
  },
  hiddenInput: {
    position: 'absolute', width: 1, height: 1, opacity: 0,
  },
  button: {
    backgroundColor: '#E85D3A', borderRadius: 12, padding: 16, alignItems: 'center',
    justifyContent: 'center', minHeight: 52, width: '100%',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFF', fontSize: 17, fontWeight: '600' },
  errorContainer: { backgroundColor: '#FFEBEE', borderRadius: 8, padding: 12, marginBottom: 16, width: '100%' },
  errorText: { color: '#C62828', fontSize: 13, textAlign: 'center' },
  resendContainer: { marginTop: 20, alignItems: 'center' },
  resendText: { color: '#E85D3A', fontSize: 15, fontWeight: '600' },
  timerText: { color: '#888', fontSize: 14 },
});
