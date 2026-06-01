import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
  Switch,
} from 'react-native';
import { registerParent } from '../services/auth';
import { validateNationalId, validatePIN, validatePhone } from '../utils/validators';
import i18n from '../locales/i18n';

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
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← {i18n.t('common.back')}</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{i18n.t('auth.register')}</Text>
        <Text style={styles.step}>{step}/3</Text>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>{i18n.t('auth.nationalId')}</Text>
            <TextInput
              style={styles.input}
              placeholder={i18n.t('auth.nationalIdPlaceholder')}
              placeholderTextColor="#999"
              value={nid}
              onChangeText={setNid}
              keyboardType="number-pad"
              maxLength={16}
            />
            <TextInput
              style={styles.input}
              placeholder={i18n.t('auth.phonePlaceholder')}
              placeholderTextColor="#999"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={13}
            />
            <TouchableOpacity
              style={[styles.button, !nid || !phone && styles.buttonDisabled]}
              onPress={() => setStep(2)}
              disabled={!nid || !phone}>
              <Text style={styles.buttonText}>{i18n.t('common.next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>{i18n.t('auth.createPin')}</Text>
            <TextInput
              style={styles.input}
              placeholder={i18n.t('auth.pinPlaceholder')}
              placeholderTextColor="#999"
              value={pin}
              onChangeText={setPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
            />
            <TextInput
              style={styles.input}
              placeholder={i18n.t('auth.confirmPin')}
              placeholderTextColor="#999"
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
                style={[styles.button, !pin || !confirmPin && styles.buttonDisabled]}
                onPress={() => setStep(3)}
                disabled={!pin || !confirmPin}>
                <Text style={styles.buttonText}>{i18n.t('common.next')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContainer}>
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
                trackColor={{ false: '#E8E8E8', true: '#E85D3A' }}
                thumbColor={acceptTerms ? '#FFF' : '#CCC'}
              />
              <Text style={styles.switchLabel}>{i18n.t('auth.terms')}</Text>
            </View>
            <TouchableOpacity
              style={[styles.button, (!acceptTerms || loading) && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={!acceptTerms || loading}>
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>{i18n.t('auth.register')}</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF8F5' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  backButton: { marginBottom: 20 },
  backText: { fontSize: 16, color: '#E85D3A', fontWeight: '500' },
  title: { fontSize: 26, fontWeight: '700', color: '#2D2D2D', marginBottom: 4 },
  step: { fontSize: 14, color: '#888', marginBottom: 24 },
  stepContainer: {},
  stepTitle: { fontSize: 18, fontWeight: '600', color: '#2D2D2D', marginBottom: 16 },
  input: {
    backgroundColor: '#F9F9F9', borderRadius: 12, padding: 16, fontSize: 16,
    color: '#2D2D2D', marginBottom: 12, borderWidth: 1, borderColor: '#E8E8E8',
  },
  button: {
    backgroundColor: '#E85D3A', borderRadius: 12, padding: 16, alignItems: 'center',
    justifyContent: 'center', marginTop: 8, minHeight: 52,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFF', fontSize: 17, fontWeight: '600' },
  secondaryButton: {
    backgroundColor: '#F5F0EB', borderRadius: 12, padding: 16, alignItems: 'center',
    justifyContent: 'center', minHeight: 52, flex: 1, marginRight: 8,
  },
  secondaryButtonText: { color: '#666', fontSize: 16, fontWeight: '500' },
  navButtons: { flexDirection: 'row', marginTop: 8 },
  termsBox: {
    backgroundColor: '#F9F9F9', borderRadius: 12, padding: 16, marginBottom: 16,
  },
  termsText: { fontSize: 13, color: '#666', lineHeight: 20 },
  switchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  switchLabel: { fontSize: 14, color: '#2D2D2D', flex: 1 },
  errorContainer: { backgroundColor: '#FFEBEE', borderRadius: 8, padding: 12, marginBottom: 12 },
  errorText: { color: '#C62828', fontSize: 13, textAlign: 'center' },
});
