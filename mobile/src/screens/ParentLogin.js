import React, { useState, useContext } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { AuthContext } from '../services/context/AuthContext';
import { loginWithPin, requestOtp, loginWithBiometric } from '../services/auth';
import { validateNationalId, validatePIN, validatePhone } from '../utils/validators';
import { setLanguage, getCurrentLanguage } from '../locales/i18n';
import i18n from '../locales/i18n';
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';

export default function ParentLogin({ navigation }) {
  const { login } = useContext(AuthContext);
  const [nid, setNid] = useState('');
  const [pin, setPin] = useState('');
  const [phone, setPhone] = useState('');
  const [mode, setMode] = useState('pin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lang, setLang] = useState(getCurrentLanguage());

  function toggleLanguage() {
    const newLang = lang === 'kin' ? 'en' : 'kin';
    setLang(newLang);
    setLanguage(newLang);
  }

  async function handleLoginWithPin() {
    setError('');
    const nidValidation = validateNationalId(nid);
    if (!nidValidation.valid) { setError(nidValidation.error); return; }
    const pinValidation = validatePIN(pin);
    if (!pinValidation.valid) { setError(pinValidation.error); return; }
    setLoading(true);
    try {
      const result = await loginWithPin(nid, pin);
      await login({ nidHash: result.nidHash }, result.token, result.refreshToken);
    } catch (err) {
      setError(err.response?.data?.message || i18n.t('auth.loginError'));
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestOtp() {
    setError('');
    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) { setError(phoneValidation.error); return; }
    setLoading(true);
    try {
      await requestOtp(phone);
      navigation.navigate('VerifyOTP', { phone, nid: mode === 'otp' ? nid : undefined });
    } catch (err) {
      setError(err.response?.data?.message || i18n.t('errors.server'));
    } finally {
      setLoading(false);
    }
  }

  async function handleBiometric() {
    setLoading(true);
    try {
      const result = await loginWithBiometric();
      await login({ nidHash: result.nidHash }, result.token, result.refreshToken);
    } catch (err) {
      setError(err.response?.data?.message || i18n.t('auth.loginError'));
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

        <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
          <Text style={styles.langText}>
            {lang === 'kin' ? 'English' : 'Ikinyarwanda'}
          </Text>
        </TouchableOpacity>

        <ImigongoDivider style={{ marginBottom: 16 }} />

        <ImigongoCard>
          <View style={styles.cardInner}>
            <Text style={styles.welcome}>{i18n.t('auth.welcome')}</Text>

            <View style={styles.modeTabs}>
              <TouchableOpacity
                style={[styles.modeTab, mode === 'pin' && styles.activeTab]}
                onPress={() => setMode('pin')}>
                <Text style={[styles.modeTabText, mode === 'pin' && styles.activeTabText]}>
                  {i18n.t('auth.usePin')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeTab, mode === 'otp' && styles.activeTab]}
                onPress={() => setMode('otp')}>
                <Text style={[styles.modeTabText, mode === 'otp' && styles.activeTabText]}>
                  {i18n.t('auth.useOtp')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeTab, mode === 'biometric' && styles.activeTab]}
                onPress={() => setMode('biometric')}>
                <Text style={[styles.modeTabText, mode === 'biometric' && styles.activeTabText]}>
                  {i18n.t('auth.useBiometric')}
                </Text>
              </TouchableOpacity>
            </View>

            {error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TextInput
              style={styles.input}
              placeholder={i18n.t('auth.nationalIdPlaceholder')}
              placeholderTextColor={COLORS.imigongoGray}
              value={nid}
              onChangeText={setNid}
              keyboardType="number-pad"
              maxLength={16}
              accessibilityLabel={i18n.t('auth.nationalId')}
            />

            {mode === 'pin' && (
              <>
                <TextInput
                  style={styles.input}
                  placeholder={i18n.t('auth.pinPlaceholder')}
                  placeholderTextColor={COLORS.imigongoGray}
                  value={pin}
                  onChangeText={setPin}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={6}
                  accessibilityLabel={i18n.t('auth.pin')}
                />
                <TouchableOpacity
                  style={[styles.button, loading && styles.buttonDisabled]}
                  onPress={handleLoginWithPin}
                  disabled={loading}>
                  {loading ? (
                    <ActivityIndicator color={COLORS.imigongoWhite} />
                  ) : (
                    <Text style={styles.buttonText}>{i18n.t('auth.login')}</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            {mode === 'otp' && (
              <>
                <TextInput
                  style={styles.input}
                  placeholder={i18n.t('auth.phonePlaceholder')}
                  placeholderTextColor={COLORS.imigongoGray}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  maxLength={13}
                  accessibilityLabel={i18n.t('auth.phone')}
                />
                <TouchableOpacity
                  style={[styles.button, loading && styles.buttonDisabled]}
                  onPress={handleRequestOtp}
                  disabled={loading}>
                  {loading ? (
                    <ActivityIndicator color={COLORS.imigongoWhite} />
                  ) : (
                    <Text style={styles.buttonText}>{i18n.t('auth.useOtp')}</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            {mode === 'biometric' && (
              <TouchableOpacity
                style={[styles.button, styles.biometricButton, loading && styles.buttonDisabled]}
                onPress={handleBiometric}
                disabled={loading}>
                {loading ? (
                  <ActivityIndicator color={COLORS.imigongoWhite} />
                ) : (
                  <>
                    <Text style={styles.biometricIcon}>🔓</Text>
                    <Text style={styles.buttonText}>{i18n.t('auth.useBiometric')}</Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.registerLink}
              onPress={() => navigation.navigate('ParentRegister')}>
              <Text style={styles.registerText}>{i18n.t('auth.register')}</Text>
            </TouchableOpacity>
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
  },
  header: {
    marginBottom: 8,
  },
  langToggle: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  langText: {
    fontSize: 14,
    color: COLORS.imigongoGold,
    fontWeight: '600',
  },
  cardInner: {
    padding: 20,
  },
  welcome: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.imigongoCharcoal,
    textAlign: 'center',
    marginBottom: 20,
  },
  modeTabs: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: COLORS.imigongoBlack,
    borderRadius: 12,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.imigongoRed,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: COLORS.imigongoCream,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.imigongoGold,
  },
  modeTabText: {
    fontSize: 11,
    color: COLORS.imigongoGray,
    fontWeight: '500',
  },
  activeTabText: {
    color: COLORS.imigongoRed,
    fontWeight: '700',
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
  biometricButton: {
    flexDirection: 'row',
    gap: 8,
  },
  biometricIcon: {
    fontSize: 20,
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
  registerLink: {
    alignItems: 'center',
    marginTop: 16,
    padding: 8,
  },
  registerText: {
    color: COLORS.imigongoRed,
    fontSize: 15,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
