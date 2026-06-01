import React, { useState, useContext } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { AuthContext } from '../services/context/AuthContext';
import { addChild, getChildren } from '../services/auth';
import { AvatarPicker } from '../components/AvatarPicker';
import { validateNickname, validateAge } from '../utils/validators';
import { MAX_CHILDREN } from '../utils/constants';
import i18n from '../locales/i18n';

export default function AddChildProfile({ navigation }) {
  const { children, setChildren } = useContext(AuthContext);
  const [nickname, setNickname] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAdd() {
    setError('');
    if (children.length >= MAX_CHILDREN) {
      setError(i18n.t('parent.maxChildrenReached'));
      return;
    }
    const nickValidation = validateNickname(nickname);
    if (!nickValidation.valid) { setError(nickValidation.error); return; }
    const ageValidation = validateAge(birthDate);
    if (!ageValidation.valid) { setError(ageValidation.error); return; }
    if (!avatar) {
      setError('Hitamo ishusho y\'umwana');
      return;
    }
    setLoading(true);
    try {
      await addChild(nickname.trim(), birthDate, avatar);
      const data = await getChildren();
      setChildren(data.children || []);
      navigation.goBack();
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

        <Text style={styles.title}>{i18n.t('parent.addChild')}</Text>
        <Text style={styles.count}>{children.length}/{MAX_CHILDREN}</Text>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.label}>{i18n.t('parent.childNickname')}</Text>
          <Text style={styles.hint}>Ntago ugomba gukoresha izina nyakuri ry'umwana</Text>
          <TextInput
            style={styles.input}
            placeholder={i18n.t('parent.childNicknamePlaceholder')}
            placeholderTextColor="#999"
            value={nickname}
            onChangeText={setNickname}
            maxLength={20}
            autoCapitalize="none"
          />

          <Text style={[styles.label, { marginTop: 20 }]}>{i18n.t('parent.childBirthDate')}</Text>
          <TextInput
            style={styles.input}
            placeholder={i18n.t('parent.childBirthDatePlaceholder')}
            placeholderTextColor="#999"
            value={birthDate}
            onChangeText={setBirthDate}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />

          <Text style={[styles.label, { marginTop: 20 }]}>{i18n.t('chat.avatarLabel')}</Text>
          <AvatarPicker selected={avatar} onSelect={setAvatar} />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleAdd}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>{i18n.t('parent.addChild')}</Text>
            )}
          </TouchableOpacity>
        </View>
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
  count: { fontSize: 14, color: '#888', marginBottom: 20 },
  card: {
    backgroundColor: '#FFF', borderRadius: 24, padding: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  label: { fontSize: 16, fontWeight: '600', color: '#2D2D2D', marginBottom: 6 },
  hint: { fontSize: 12, color: '#999', fontStyle: 'italic', marginBottom: 8 },
  input: {
    backgroundColor: '#F9F9F9', borderRadius: 12, padding: 16, fontSize: 16,
    color: '#2D2D2D', borderWidth: 1, borderColor: '#E8E8E8',
  },
  button: {
    backgroundColor: '#E85D3A', borderRadius: 12, padding: 16, alignItems: 'center',
    justifyContent: 'center', marginTop: 24, minHeight: 52,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFF', fontSize: 17, fontWeight: '600' },
  errorContainer: { backgroundColor: '#FFEBEE', borderRadius: 8, padding: 12, marginBottom: 12 },
  errorText: { color: '#C62828', fontSize: 13, textAlign: 'center' },
});
