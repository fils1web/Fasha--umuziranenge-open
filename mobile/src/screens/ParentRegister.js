import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
  Switch,
} from 'react-native';
import Svg, { Polygon, Line } from 'react-native-svg';
import { registerParent } from '../services/auth';
import { validateNationalId, validatePIN, validatePhone } from '../utils/validators';
import i18n from '../locales/i18n';
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';

function ProgressDiamond({ filled }) {
  return (
    <Svg width="24" height="24" viewBox="0 0 24 24">
      <Polygon
        points="12,2 22,12 12,22 2,12"
        fill={filled ? COLORS.imigongoGold : 'transparent'}
        stroke={filled ? COLORS.imigongoGold : COLORS.imigongoGray}
        strokeWidth="2"
      />
    </Svg>
  );
}

export default function ParentRegister({ navigation }) {
  const [nid, setNid] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  async function handleRegister() {
    setError('');
    if (!acceptTerms) {
      setError(i18n.t('auth.termsError'));
      return;
    }
    const nidValidation = validateNationalId(nid);
    if (!nidValidation.valid) { setError(nidValidation.error); return; }
    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) { setError(phoneValidation.error); return; }
    const pinValidation = validatePIN(pin);
    if (!pinValidation.valid) { setError(pinValidation.error); return; }
    if (pin !== confirmPin) {
      setError(i18n.t('auth.pinMismatch'));
      return;
    }
    setLoading(true);
    try {
      const result = await registerParent(nid, phone, pin);
      navigation.reset({ index: 0, routes: [{ name: 'ParentDashboard' }] });
    } catch (err) {
      setError(err.response?.data?.message || i18n.t('errors.server'));
    } finally {
      setLoading(false);
    }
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

        <View style={styles.progressRow}>
          <ProgressDiamond filled={step >= 1} />
          <View style={[styles.progressLine, step >= 2 && styles.progressLineFilled]} />
          <ProgressDiamond filled={step >= 2} />
          <View style={[styles.progressLine, step >= 3 && styles.progressLineFilled]} />
          <ProgressDiamond filled={step >= 3} />
        </View>

        <ImigongoDivider style={{ marginVertical: 16 }} />

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {step === 1 && (
          <ImigongoCard>
            <View style={styles.cardInner}>
              <Text style={styles.stepTitle}>{i18n.t('auth.nationalId')}</Text>
              <TextInput
                style={styles.input}
                placeholder={i18n.t('auth.nationalIdPlaceholder')}
                placeholderTextColor={COLORS.imigongoGray}
                value={nid}
                onChangeText={setNid}
                keyboardType="number-pad"
                maxLength={16}
              />
              <TextInput
                style={styles.input}
                placeholder={i18n.t('auth.phonePlaceholder')}
                placeholderTextColor={COLORS.imigongoGray}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={13}
              />
              <TouchableOpacity
                style={[styles.button, (!nid || !phone) && styles.buttonDisabled]}
                onPress={() => setStep(2)}
                disabled={!nid || !phone}>
                <Text style={styles.buttonText}>{i18n.t('common.next')}</Text>
              </TouchableOpacity>
            </View>
          </ImigongoCard>
        )}

        {step === 2 && (
          <ImigongoCard>
            <View style={styles.cardInner}>
              <Text style={styles.stepTitle}>{i18n.t('auth.createPin')}</Text>
              <TextInput
                style={styles.input}
                placeholder={i18n.t('auth.pinPlaceholder')}
                placeholderTextColor={COLORS.imigongoGray}
                value={pin}
                onChangeText={setPin}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
              />
              <TextInput
                style={styles.input}
                placeholder={i18n.t('auth.confirmPin')}
                placeholderTextColor={COLORS.imigongoGray}
                value={confirmPin}
                onChangeText={setConfirmPin}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
              />
              <View style={styles.navButtons}>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(1)}>
                  <Text style={styles.secondaryButtonText}>{i18n.t('common.back')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, (!pin || !confirmPin) && styles.buttonDisabled]}
                  onPress={() => setStep(3)}
                  disabled={!pin || !confirmPin}>
                  <Text style={styles.buttonText}>{i18n.t('common.next')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ImigongoCard>
        )}

        {step === 3 && (
          <ImigongoCard>
            <View style={styles.cardInner}>
              <Text style={styles.stepTitle}>{i18n.t('auth.terms')}</Text>
              <View style={styles.termsBox}>
                <Text style={styles.termsText}>
                  {i18n.t('auth.terms')} {'\n\n'}
                  Fasha Umuziranenge igenga amakuru yawe ku buryo bwije.
                  Ntabwo dusangiza amakuru yawe n'abandi.
                </Text>
              </View>
              <View style={styles.switchRow}>
                <Switch
                  value={acceptTerms}
                  onValueChange={setAcceptTerms}
                  trackColor={{ false: COLORS.imigongoGrayLight, true: COLORS.imigongoRed }}
                  thumbColor={acceptTerms ? COLORS.imigongoCream : COLORS.imigongoGray}
                />
                <Text style={styles.switchLabel}>{i18n.t('auth.terms')}</Text>
              </View>
              <TouchableOpacity
                style={[styles.button, (!acceptTerms || loading) && styles.buttonDisabled]}
                onPress={handleRegister}
                disabled={!acceptTerms || loading}>
                {loading ? (
                  <ActivityIndicator color={COLORS.imigongoWhite} />
                ) : (
                  <Text style={styles.buttonText}>{i18n.t('auth.register')}</Text>
                )}
              </TouchableOpacity>
            </View>
          </ImigongoCard>
        )}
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
  },
  header: {
    marginBottom: 8,
  },
  backButton: {
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  backText: {
    fontSize: 16,
    color: COLORS.imigongoGold,
    fontWeight: '500',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    marginBottom: 4,
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.imigongoGray,
    marginHorizontal: 4,
  },
  progressLineFilled: {
    backgroundColor: COLORS.imigongoGold,
  },
  cardInner: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.imigongoCharcoal,
    marginBottom: 16,
  },
  input: {
    backgroundColor: COLORS.imigongoCharcoal,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: COLORS.imigongoCream,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.imigongoEarth,
  },
  button: {
    backgroundColor: COLORS.imigongoRed,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    minHeight: 52,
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
  secondaryButton: {
    backgroundColor: COLORS.imigongoEarth,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    flex: 1,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.imigongoEarthLight,
  },
  secondaryButtonText: {
    color: COLORS.imigongoCream,
    fontSize: 16,
    fontWeight: '500',
  },
  navButtons: {
    flexDirection: 'row',
    marginTop: 8,
  },
  termsBox: {
    backgroundColor: COLORS.imigongoGrayBg,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.imigongoRed,
  },
  termsText: {
    fontSize: 13,
    color: COLORS.imigongoCharcoal,
    lineHeight: 20,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  switchLabel: {
    fontSize: 14,
    color: COLORS.imigongoCharcoal,
    flex: 1,
  },
  errorContainer: {
    backgroundColor: COLORS.imigongoRedDark,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.imigongoGold,
  },
  errorText: {
    color: COLORS.imigongoCream,
    fontSize: 13,
    textAlign: 'center',
  },
});
