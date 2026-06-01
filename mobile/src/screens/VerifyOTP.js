import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import Svg, { Polygon, Rect, Defs, Pattern } from 'react-native-svg';
import { verifyOtp } from '../services/auth';
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../utils/constants';
import i18n from '../locales/i18n';
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';

function OtpSlotBorder() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 52 60" style={StyleSheet.absoluteFill}>
      <Defs>
        <Pattern id="slotZigzag" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
          <Polygon points="0,0 4,8 8,0" fill={COLORS.imigongoRed} opacity="0.15" />
        </Pattern>
      </Defs>
      <Rect x="0" y="0" width="52" height="60" rx="8" fill="url(#slotZigzag)" />
      <Polygon points="0,0 12,0 0,12" fill={COLORS.imigongoRed} opacity="0.3" />
      <Polygon points="52,0 40,0 52,12" fill={COLORS.imigongoGold} opacity="0.3" />
      <Polygon points="0,60 12,60 0,48" fill={COLORS.imigongoGold} opacity="0.3" />
      <Polygon points="52,60 40,60 52,48" fill={COLORS.imigongoRed} opacity="0.3" />
    </Svg>
  );
}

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
        <ImigongoHeader style={styles.header} />

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← {i18n.t('common.back')}</Text>
        </TouchableOpacity>

        <ImigongoDivider style={{ marginVertical: 16 }} />

        <ImigongoCard>
          <View style={styles.cardInner}>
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
                  <OtpSlotBorder />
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
                <ActivityIndicator color={COLORS.imigongoWhite} />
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
          </View>
        </ImigongoCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.imigongoBlack,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    marginBottom: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  backText: {
    fontSize: 16,
    color: COLORS.imigongoGold,
    fontWeight: '500',
  },
  cardInner: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.imigongoCharcoal,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.imigongoGray,
    textAlign: 'center',
    marginBottom: 4,
  },
  phoneText: {
    fontSize: 16,
    color: COLORS.imigongoRed,
    fontWeight: '600',
    marginBottom: 24,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  otpSlot: {
    width: 52,
    height: 60,
    borderRadius: 8,
    backgroundColor: COLORS.imigongoCharcoal,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.imigongoEarth,
    overflow: 'hidden',
  },
  otpSlotFilled: {
    borderColor: COLORS.imigongoGold,
    backgroundColor: COLORS.imigongoBrown,
  },
  otpDigit: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.imigongoCream,
    zIndex: 1,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  button: {
    backgroundColor: COLORS.imigongoRed,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.imigongoGold,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: COLORS.imigongoGold,
    fontSize: 17,
    fontWeight: '700',
  },
  errorContainer: {
    backgroundColor: COLORS.imigongoRedDark,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    width: '100%',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.imigongoGold,
  },
  errorText: {
    color: COLORS.imigongoCream,
    fontSize: 13,
    textAlign: 'center',
  },
  resendContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  resendText: {
    color: COLORS.imigongoGold,
    fontSize: 15,
    fontWeight: '600',
  },
  timerText: {
    color: COLORS.imigongoGray,
    fontSize: 14,
  },
});
