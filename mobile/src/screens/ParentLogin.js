import React, { useState, useContext } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { AuthContext } from '../services/context/AuthContext';
import { loginWithPin, requestOtp, loginWithBiometric } from '../services/auth';
import { validateNationalId, validatePIN, validatePhone } from '../utils/validators';
import { setLanguage, getCurrentLanguage } from '../locales/i18n';
import i18n from '../locales/i18n';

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
    if (!nidValidation.valid) {
      setError(nidValidation.error);
      return;
    }
    const pinValidation = validatePIN(pin);
    if (!pinValidation.valid) {
      setError(pinValidation.error);
      return;
    }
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
    if (!phoneValidation.valid) {
      setError(phoneValidation.error);
      return;
    }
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
        <View style={styles.header}>
          <Text style={styles.appName}>{i18n.t('app.name')}</Text>
          <Text style={styles.tagline}>{i18n.t('app.tagline')}</Text>
        </View>

        <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
          <Text style={styles.langText}>
            {lang === 'kin' ? 'English' : 'Ikinyarwanda'}
          </Text>
        </TouchableOpacity>

        <View style={styles.card}>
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
            placeholderTextColor="#999"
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
                placeholderTextColor="#999"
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
                  <ActivityIndicator color="#FFF" />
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
                placeholderTextColor="#999"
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
                  <ActivityIndicator color="#FFF" />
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
                <ActivityIndicator color="#FFF" />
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
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF8F5',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#E85D3A',
    textAlign: 'center',
  },
  tagline: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
    textAlign: 'center',
  },
  langToggle: {
    alignSelf: 'flex-end',
    padding: 8,
  },
  langText: {
    fontSize: 14,
    color: '#E85D3A',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  welcome: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: 20,
  },
  modeTabs: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#F5F0EB',
    borderRadius: 12,
    padding: 4,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  modeTabText: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#E85D3A',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D2D2D',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  button: {
    backgroundColor: '#E85D3A',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    minHeight: 52,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  biometricButton: {
    flexDirection: 'row',
    gap: 8,
  },
  biometricIcon: {
    fontSize: 20,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  errorText: {
    color: '#C62828',
    fontSize: 13,
    textAlign: 'center',
  },
  registerLink: {
    alignItems: 'center',
    marginTop: 16,
    padding: 8,
  },
  registerText: {
    color: '#E85D3A',
    fontSize: 15,
    fontWeight: '500',
  },
});
